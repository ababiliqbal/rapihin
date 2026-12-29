import math
import uuid

from fastapi import status
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.models.task import Task, TaskPriority, TaskStatus
from app.models.task_log import TaskLog, TaskLogAction
from app.repositories import task_repo
from app.schemas.task import (
    PaginationMeta,
    SortOrder,
    TaskCreateRequest,
    TaskSortBy,
    TaskUpdateRequest,
)
from app.services import category_service


def list_tasks(
    db: Session,
    *,
    user_id: uuid.UUID,
    search: str | None = None,
    task_status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    category_id: uuid.UUID | None = None,
    sort_by: TaskSortBy = TaskSortBy.CREATED_AT,
    order: SortOrder = SortOrder.DESC,
    page: int = 1,
    limit: int = 10,
) -> tuple[list[Task], PaginationMeta]:
    tasks, total_items = task_repo.list_by_user(
        db,
        user_id=user_id,
        search=search,
        task_status=task_status,
        priority=priority,
        category_id=category_id,
        sort_by=sort_by,
        order=order,
        page=page,
        limit=limit,
    )
    total_pages = math.ceil(total_items / limit) if total_items > 0 else 0
    meta = PaginationMeta(
        page=page,
        limit=limit,
        total_items=total_items,
        total_pages=total_pages,
    )
    return tasks, meta


def create_task(
    db: Session,
    user_id: uuid.UUID,
    payload: TaskCreateRequest,
) -> Task:
    if payload.category_id is not None:
        category_service.get_owned_category_or_404(db, payload.category_id, user_id)

    try:
        task = task_repo.create_task(
            db,
            user_id=user_id,
            title=payload.title,
            description=payload.description,
            status=payload.status,
            priority=payload.priority,
            due_date=payload.due_date,
            category_id=payload.category_id,
        )
        task_repo.create_task_log(
            db,
            task_id=task.id,
            action=TaskLogAction.CREATED,
            old_status=None,
            new_status=task.status,
        )
        db.commit()
    except Exception:
        db.rollback()
        raise

    created_task = task_repo.get_by_id_and_user(db, task.id, user_id)
    assert created_task is not None
    return created_task


def get_task_detail(
    db: Session,
    user_id: uuid.UUID,
    task_id: uuid.UUID,
) -> tuple[Task, list[TaskLog]]:
    task = task_repo.get_by_id_and_user(db, task_id, user_id)
    if task is None:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="Tugas tidak ditemukan",
        )
    logs = task_repo.list_logs_by_task(db, task.id)
    return task, logs


def update_task(
    db: Session,
    user_id: uuid.UUID,
    task_id: uuid.UUID,
    payload: TaskUpdateRequest,
) -> Task:
    task = task_repo.get_by_id_and_user(db, task_id, user_id)
    if task is None:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="Tugas tidak ditemukan",
        )

    fields_set = payload.model_fields_set
    if "category_id" in fields_set and payload.category_id is not None:
        category_service.get_owned_category_or_404(db, payload.category_id, user_id)

    old_status = task.status
    status_changed = False

    if "title" in fields_set and payload.title is not None:
        task.title = payload.title
    if "description" in fields_set:
        task.description = payload.description
    if "priority" in fields_set and payload.priority is not None:
        task.priority = payload.priority
    if "due_date" in fields_set:
        task.due_date = payload.due_date
    if "category_id" in fields_set:
        task.category_id = payload.category_id
    if "status" in fields_set and payload.status is not None:
        if payload.status != old_status:
            task.status = payload.status
            status_changed = True

    try:
        if fields_set:
            db.flush()
        if status_changed:
            task_repo.create_task_log(
                db,
                task_id=task.id,
                action=TaskLogAction.STATUS_CHANGED,
                old_status=old_status,
                new_status=task.status,
            )
        db.commit()
    except Exception:
        db.rollback()
        raise

    db.expire(task)
    updated_task = task_repo.get_by_id_and_user(db, task.id, user_id)
    assert updated_task is not None
    return updated_task


def delete_task(
    db: Session,
    user_id: uuid.UUID,
    task_id: uuid.UUID,
) -> None:
    task = task_repo.get_by_id_and_user(db, task_id, user_id)
    if task is None:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="Tugas tidak ditemukan",
        )

    try:
        task_repo.delete_task(db, task)
        db.commit()
    except Exception:
        db.rollback()
        raise
