import uuid

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.user import User


def test_auth_flow_register_login_and_me(
    client: TestClient,
    db_session: Session,
) -> None:
    # 1. Register valid user (201)
    register_res = client.post(
        "/api/v1/auth/register",
        json={
            "name": "  Alice Wijaya  ",
            "email": "Alice.Wijaya@Example.com",
            "password": "StrongPassword123!",
        },
    )
    assert register_res.status_code == 201
    register_body = register_res.json()
    assert register_body["message"] == "Registrasi berhasil"
    user_data = register_body["data"]
    assert user_data["name"] == "Alice Wijaya"
    assert user_data["email"] == "alice.wijaya@example.com"
    assert "password_hash" not in user_data

    # Verify Argon2 hash stored in DB
    db_user = db_session.get(User, uuid.UUID(user_data["id"]))
    assert db_user is not None
    assert db_user.password_hash.startswith("$argon2")

    # 2. Duplicate email case-insensitive (409)
    dup_res = client.post(
        "/api/v1/auth/register",
        json={
            "name": "Alice Duplikat",
            "email": "ALICE.WIJAYA@EXAMPLE.COM",
            "password": "AnotherPassword123!",
        },
    )
    assert dup_res.status_code == 409
    assert "message" in dup_res.json()

    # 3. Login with wrong password (401)
    wrong_pw_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "alice.wijaya@example.com",
            "password": "WrongPassword999!",
        },
    )
    assert wrong_pw_res.status_code == 401
    assert "message" in wrong_pw_res.json()

    # 4. Login with valid credentials (200)
    login_res = client.post(
        "/api/v1/auth/login",
        json={
            "email": "ALICE.WIJAYA@example.com",
            "password": "StrongPassword123!",
        },
    )
    assert login_res.status_code == 200
    login_data = login_res.json()["data"]
    assert login_data["token_type"] == "bearer"
    assert login_data["access_token"]
    assert login_data["user"]["id"] == user_data["id"]
    assert "password_hash" not in login_data["user"]

    # 5. Access /api/v1/auth/me without token & with invalid token (401)
    no_token_res = client.get("/api/v1/auth/me")
    assert no_token_res.status_code == 401

    invalid_token_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert invalid_token_res.status_code == 401

    # 6. Access /api/v1/auth/me with valid Bearer token (200, no password_hash)
    me_res = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {login_data['access_token']}"},
    )
    assert me_res.status_code == 200
    me_data = me_res.json()["data"]
    assert me_data["id"] == user_data["id"]
    assert me_data["email"] == "alice.wijaya@example.com"
    assert me_data["name"] == "Alice Wijaya"
    assert "password_hash" not in me_data


def test_auth_register_validation_per_field(client: TestClient) -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "name": "   ",
            "email": "bukan-email",
            "password": "short",
        },
    )
    assert res.status_code == 422
    body = res.json()
    assert body["message"] == "Validasi input gagal"
    assert set(body["errors"].keys()) == {"name", "email", "password"}
