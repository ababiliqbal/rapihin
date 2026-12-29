import uuid
from collections.abc import Callable
from typing import Any

from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.task_log import TaskLog


def test_categories_crud_and_validation(
    client: TestClient,
    create_auth_user: Callable[[str, str, str], dict[str, Any]],
) -> None:
    user = create_auth_user("Budi", "budi.cat@example.com", "Password123!")
    headers = user["headers"]

    # Create category (201)
    create_res = client.post(
        "/api/v1/categories",
        json={"name": "  Kuliah  "},
        headers=headers,
    )
    assert create_res.status_code == 201
    cat = create_res.json()["data"]
    assert cat["name"] == "Kuliah"

    # Reject case-insensitive duplicate (409)
    dup_res = client.post(
        "/api/v1/categories",
        json={"name": "kUlIaH"},
        headers=headers,
    )
    assert dup_res.status_code == 409

    # Update category (200)
    update_res = client.patch(
        f"/api/v1/categories/{cat['id']}",
        json={"name": "Kuliah Teknik"},
        headers=headers,
    )
    assert update_res.status_code == 200
    assert update_res.json()["data"]["name"] == "Kuliah Teknik"

    # List categories returns updated category
    list_res = client.get("/api/v1/categories", headers=headers)
    assert list_res.status_code == 200
    assert [c["name"] for c in list_res.json()["data"]] == ["Kuliah Teknik"]

    # Validation error on empty/whitespace input (422 per-field)
    empty_post = client.post(
        "/api/v1/categories",
        json={"name": "   "},
        headers=headers,
    )
    assert empty_post.status_code == 422
    assert "name" in empty_post.json()["errors"]

    empty_patch = client.patch(
        f"/api/v1/categories/{cat['id']}",
        json={"name": ""},
        headers=headers,
    )
    assert empty_patch.status_code == 422
    assert "name" in empty_patch.json()["errors"]


def test_double_anti_idor_across_categories_and_tasks(
    client: TestClient,
    create_auth_user: Callable[[str, str, str], dict[str, Any]],
) -> None:
    user_a = create_auth_user("User A", "user.a@example.com", "Password123!")
    user_b = create_auth_user("User B", "user.b@example.com", "Password123!")
    hdr_a = user_a["headers"]
    hdr_b = user_b["headers"]

    # User A creates a category and a task
    cat_a = client.post(
        "/api/v1/categories",
        json={"name": "Rahasia A"},
        headers=hdr_a,
    ).json()["data"]

    task_a = client.post(
        "/api/v1/tasks",
        json={"title": "Tugas Rahasia A", "category_id": cat_a["id"]},
        headers=hdr_a,
    ).json()["data"]

    # User B cannot access/modify/delete User A's category
    assert (
        client.patch(
            f"/api/v1/categories/{cat_a['id']}",
            json={"name": "Dibajak"},
            headers=hdr_b,
        ).status_code
        in {403, 404}
    )
    assert (
        client.delete(
            f"/api/v1/categories/{cat_a['id']}",
            headers=hdr_b,
        ).status_code
        in {403, 404}
    )

    # User B cannot read/update/delete User A's task
    assert (
        client.get(f"/api/v1/tasks/{task_a['id']}", headers=hdr_b).status_code
        in {403, 404}
    )
    assert (
        client.patch(
            f"/api/v1/tasks/{task_a['id']}",
            json={"title": "Dibajak B"},
            headers=hdr_b,
        ).status_code
        in {403, 404}
    )
    assert (
        client.delete(f"/api/v1/tasks/{task_a['id']}", headers=hdr_b).status_code
        in {403, 404}
    )

    # User B's list endpoints do not leak User A's resources
    assert client.get("/api/v1/categories", headers=hdr_b).json()["data"] == []
    assert client.get("/api/v1/tasks", headers=hdr_b).json()["data"] == []

    # Double Anti-IDOR on POST /api/v1/tasks with User A's category_id
    post_idor = client.post(
        "/api/v1/tasks",
        json={"title": "Inject Cat A", "category_id": cat_a["id"]},
        headers=hdr_b,
    )
    assert post_idor.status_code in {403, 404}

    # Double Anti-IDOR on PATCH /api/v1/tasks/{id} with User A's category_id
    task_b = client.post(
        "/api/v1/tasks",
        json={"title": "Tugas Milik B"},
        headers=hdr_b,
    ).json()["data"]

    patch_idor = client.patch(
        f"/api/v1/tasks/{task_b['id']}",
        json={"category_id": cat_a["id"]},
        headers=hdr_b,
    )
    assert patch_idor.status_code in {403, 404}

    # Verify User A's task remains intact
    still_there = client.get(f"/api/v1/tasks/{task_a['id']}", headers=hdr_a)
    assert still_there.status_code == 200
    assert still_there.json()["data"]["title"] == "Tugas Rahasia A"


def test_atomic_activity_log_and_anti_spam(
    client: TestClient,
    create_auth_user: Callable[[str, str, str], dict[str, Any]],
) -> None:
    user = create_auth_user("Citra", "citra.logs@example.com", "Password123!")
    headers = user["headers"]

    # POST creates task + 1 CREATED log atomically
    create_res = client.post(
        "/api/v1/tasks",
        json={"title": "Setup CI Pipeline", "status": "TODO"},
        headers=headers,
    )
    assert create_res.status_code == 201
    task_id = create_res.json()["data"]["id"]

    detail_1 = client.get(f"/api/v1/tasks/{task_id}", headers=headers)
    assert detail_1.status_code == 200
    logs_1 = detail_1.json()["data"]["logs"]
    assert len(logs_1) == 1
    assert logs_1[0]["action"] == "CREATED"
    assert logs_1[0]["old_status"] is None
    assert logs_1[0]["new_status"] == "TODO"

    # PATCH only title must NOT add a log (anti-spam)
    patch_title = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"title": "Setup CI/CD Pipeline"},
        headers=headers,
    )
    assert patch_title.status_code == 200
    assert patch_title.json()["data"]["title"] == "Setup CI/CD Pipeline"

    detail_2 = client.get(f"/api/v1/tasks/{task_id}", headers=headers)
    assert len(detail_2.json()["data"]["logs"]) == 1

    # PATCH with identical status must NOT add a log
    patch_same_status = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"status": "TODO"},
        headers=headers,
    )
    assert patch_same_status.status_code == 200
    assert len(client.get(f"/api/v1/tasks/{task_id}", headers=headers).json()["data"]["logs"]) == 1

    # PATCH changing status adds exactly 1 STATUS_CHANGED log
    patch_status = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"status": "IN_PROGRESS"},
        headers=headers,
    )
    assert patch_status.status_code == 200
    assert patch_status.json()["data"]["status"] == "IN_PROGRESS"

    detail_3 = client.get(f"/api/v1/tasks/{task_id}", headers=headers)
    logs_3 = detail_3.json()["data"]["logs"]
    assert len(logs_3) == 2

    logs_by_action = {log["action"]: log for log in logs_3}
    assert set(logs_by_action.keys()) == {"CREATED", "STATUS_CHANGED"}
    assert logs_by_action["STATUS_CHANGED"]["old_status"] == "TODO"
    assert logs_by_action["STATUS_CHANGED"]["new_status"] == "IN_PROGRESS"


def test_server_side_query_sorting_and_pagination(
    client: TestClient,
    create_auth_user: Callable[[str, str, str], dict[str, Any]],
) -> None:
    user = create_auth_user("Dina", "dina.query@example.com", "Password123!")
    headers = user["headers"]

    cat_work = client.post(
        "/api/v1/categories",
        json={"name": "Kerja"},
        headers=headers,
    ).json()["data"]
    cat_study = client.post(
        "/api/v1/categories",
        json={"name": "Belajar"},
        headers=headers,
    ).json()["data"]

    t_high_mid_due = client.post(
        "/api/v1/tasks",
        json={
            "title": "Laporan Akhir Magang",
            "status": "TODO",
            "priority": "HIGH",
            "due_date": "2026-12-30T10:00:00Z",
            "category_id": cat_work["id"],
        },
        headers=headers,
    ).json()["data"]

    t_low_early_due = client.post(
        "/api/v1/tasks",
        json={
            "title": "Belajar SQLAlchemy",
            "status": "IN_PROGRESS",
            "priority": "LOW",
            "due_date": "2026-12-29T08:00:00Z",
            "category_id": cat_study["id"],
        },
        headers=headers,
    ).json()["data"]

    t_med_no_due = client.post(
        "/api/v1/tasks",
        json={
            "title": "Rapikan Dokumentasi",
            "status": "TODO",
            "priority": "MEDIUM",
            "due_date": None,
            "category_id": None,
        },
        headers=headers,
    ).json()["data"]

    t_high_late_due = client.post(
        "/api/v1/tasks",
        json={
            "title": "laporan mingguan proyek",
            "status": "DONE",
            "priority": "HIGH",
            "due_date": "2027-01-05T15:00:00Z",
            "category_id": cat_work["id"],
        },
        headers=headers,
    ).json()["data"]

    # Case-insensitive search + category filter
    search_res = client.get(
        f"/api/v1/tasks?search=LAPORAN&category_id={cat_work['id']}",
        headers=headers,
    )
    assert search_res.status_code == 200
    search_body = search_res.json()
    assert search_body["meta"]["total_items"] == 2
    assert {t["id"] for t in search_body["data"]} == {
        t_high_mid_due["id"],
        t_high_late_due["id"],
    }
    assert all(t["category"]["id"] == cat_work["id"] for t in search_body["data"])

    # Combined filter: search + status + priority
    combo_res = client.get(
        "/api/v1/tasks?search=laporan&status=DONE&priority=HIGH",
        headers=headers,
    )
    assert combo_res.status_code == 200
    combo_body = combo_res.json()
    assert combo_body["meta"]["total_items"] == 1
    assert combo_body["data"][0]["id"] == t_high_late_due["id"]

    # Explicit priority sort: HIGH(3) > MEDIUM(2) > LOW(1)
    prio_desc = client.get(
        "/api/v1/tasks?sort_by=priority&order=desc",
        headers=headers,
    ).json()
    assert [t["priority"] for t in prio_desc["data"]] == [
        "HIGH",
        "HIGH",
        "MEDIUM",
        "LOW",
    ]

    prio_asc = client.get(
        "/api/v1/tasks?sort_by=priority&order=asc",
        headers=headers,
    ).json()
    assert [t["priority"] for t in prio_asc["data"]] == [
        "LOW",
        "MEDIUM",
        "HIGH",
        "HIGH",
    ]

    # due_date sort with NULLS LAST for both asc and desc
    due_asc = client.get(
        "/api/v1/tasks?sort_by=due_date&order=asc",
        headers=headers,
    ).json()
    assert [t["id"] for t in due_asc["data"]] == [
        t_low_early_due["id"],
        t_high_mid_due["id"],
        t_high_late_due["id"],
        t_med_no_due["id"],
    ]

    due_desc = client.get(
        "/api/v1/tasks?sort_by=due_date&order=desc",
        headers=headers,
    ).json()
    assert [t["id"] for t in due_desc["data"]] == [
        t_high_late_due["id"],
        t_high_mid_due["id"],
        t_low_early_due["id"],
        t_med_no_due["id"],
    ]

    # Pagination metadata accuracy & non-overlapping slices
    page_1 = client.get("/api/v1/tasks?page=1&limit=2", headers=headers).json()
    page_2 = client.get("/api/v1/tasks?page=2&limit=2", headers=headers).json()
    assert page_1["meta"] == {
        "page": 1,
        "limit": 2,
        "total_items": 4,
        "total_pages": 2,
    }
    assert page_2["meta"] == {
        "page": 2,
        "limit": 2,
        "total_items": 4,
        "total_pages": 2,
    }
    assert len(page_1["data"]) == 2
    assert len(page_2["data"]) == 2
    assert {t["id"] for t in page_1["data"]}.isdisjoint(
        {t["id"] for t in page_2["data"]}
    )


def test_relational_integrity_on_delete_set_null_and_cascade(
    client: TestClient,
    db_session: Session,
    create_auth_user: Callable[[str, str, str], dict[str, Any]],
) -> None:
    user = create_auth_user("Eko", "eko.rel@example.com", "Password123!")
    headers = user["headers"]

    cat = client.post(
        "/api/v1/categories",
        json={"name": "Sementara"},
        headers=headers,
    ).json()["data"]

    task = client.post(
        "/api/v1/tasks",
        json={"title": "Tugas Terhubung Kategori", "category_id": cat["id"]},
        headers=headers,
    ).json()["data"]
    task_id = task["id"]

    # Add a second log via status change
    assert (
        client.patch(
            f"/api/v1/tasks/{task_id}",
            json={"status": "DONE"},
            headers=headers,
        ).status_code
        == 200
    )

    # Delete category -> task survives with category_id = None (ON DELETE SET NULL)
    del_cat = client.delete(f"/api/v1/categories/{cat['id']}", headers=headers)
    assert del_cat.status_code == 200

    task_after_cat_delete = client.get(f"/api/v1/tasks/{task_id}", headers=headers)
    assert task_after_cat_delete.status_code == 200
    task_detail = task_after_cat_delete.json()["data"]
    assert task_detail["category_id"] is None
    assert task_detail["category"] is None
    assert len(task_detail["logs"]) == 2

    # Delete task -> task_logs cleaned up automatically (ON DELETE CASCADE)
    del_task = client.delete(f"/api/v1/tasks/{task_id}", headers=headers)
    assert del_task.status_code == 200
    assert client.get(f"/api/v1/tasks/{task_id}", headers=headers).status_code == 404

    remaining_logs = db_session.execute(
        select(func.count(TaskLog.id)).where(TaskLog.task_id == uuid.UUID(task_id))
    ).scalar_one()
    assert remaining_logs == 0
