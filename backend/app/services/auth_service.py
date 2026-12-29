import uuid

from fastapi import status
from jwt import ExpiredSignatureError, InvalidTokenError
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.core.security import create_access_token, decode_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories import user_repo
from app.schemas.auth import LoginRequest, RegisterRequest


def register_user(db: Session, payload: RegisterRequest) -> User:
    existing_user = user_repo.get_by_email(db, payload.email)
    if existing_user is not None:
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            message="Email sudah terdaftar",
        )

    hashed_password = hash_password(payload.password)

    try:
        user = user_repo.create(
            db,
            name=payload.name,
            email=payload.email,
            password_hash=hashed_password,
        )
        db.commit()
        db.refresh(user)
        return user
    except IntegrityError:
        db.rollback()
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            message="Email sudah terdaftar",
        )
    except Exception:
        db.rollback()
        raise


def authenticate_user(db: Session, payload: LoginRequest) -> tuple[str, User]:
    user = user_repo.get_by_email(db, payload.email)
    if user is None or not verify_password(payload.password, user.password_hash):
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Email atau password salah",
        )

    access_token = create_access_token(subject=str(user.id))
    return access_token, user


def get_user_from_token(db: Session, token: str) -> User:
    try:
        payload = decode_access_token(token)
        user_id = uuid.UUID(str(payload["sub"]))
    except ExpiredSignatureError:
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Sesi telah berakhir. Silakan login kembali.",
        )
    except (InvalidTokenError, ValueError, KeyError):
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="Token autentikasi tidak valid.",
        )

    user = user_repo.get_by_id(db, user_id)
    if user is None:
        raise AppException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            message="User tidak ditemukan atau sesi tidak valid.",
        )

    return user
