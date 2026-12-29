import os
from typing import Any

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from sqlalchemy.pool import NullPool

from app.core.config import settings


def _should_use_null_pool() -> bool:
    return (
        os.getenv("VERCEL") == "1"
        or os.getenv("USE_NULL_POOL", "").strip().lower() == "true"
    )


_engine_kwargs: dict[str, Any] = {"pool_pre_ping": True}
if _should_use_null_pool():
    _engine_kwargs["poolclass"] = NullPool

engine = create_engine(
    settings.sqlalchemy_database_url,
    **_engine_kwargs,
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=Session,
)


class Base(DeclarativeBase):
    pass
