import sys
from collections.abc import Callable, Generator
from pathlib import Path
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

BACKEND_ROOT = str(Path(__file__).resolve().parent.parent)
if BACKEND_ROOT not in sys.path:
    sys.path.insert(0, BACKEND_ROOT)

from app.core.database import engine
from app.core.limiter import limiter
from app.dependencies import get_db
from app.main import app


@pytest.fixture(scope="session", autouse=True)
def disable_rate_limiter_for_tests() -> Generator[None, None, None]:
    original_enabled = limiter.enabled
    limiter.enabled = False
    try:
        yield
    finally:
        limiter.enabled = original_enabled


@pytest.fixture()
def db_session() -> Generator[Session, None, None]:
    connection = engine.connect()
    outer_transaction = connection.begin()
    session = Session(
        bind=connection,
        join_transaction_mode="create_savepoint",
        autocommit=False,
        autoflush=False,
        expire_on_commit=False,
    )
    try:
        yield session
    finally:
        session.close()
        outer_transaction.rollback()
        connection.close()


@pytest.fixture()
def client(db_session: Session) -> Generator[TestClient, None, None]:
    def override_get_db() -> Generator[Session, None, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture()
def create_auth_user(client: TestClient) -> Callable[[str, str, str], dict[str, Any]]:
    def _factory(
        name: str = "Test User",
        email: str = "user@example.com",
        password: str = "Password123!",
    ) -> dict[str, Any]:
        reg_res = client.post(
            "/api/v1/auth/register",
            json={"name": name, "email": email, "password": password},
        )
        assert reg_res.status_code == 201, reg_res.text

        login_res = client.post(
            "/api/v1/auth/login",
            json={"email": email, "password": password},
        )
        assert login_res.status_code == 200, login_res.text

        data = login_res.json()["data"]
        token = data["access_token"]
        return {
            "user": data["user"],
            "token": token,
            "headers": {"Authorization": f"Bearer {token}"},
        }

    return _factory
