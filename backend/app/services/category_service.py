import uuid

from fastapi import status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import AppException
from app.models.category import Category
from app.repositories import category_repo
from app.schemas.category import CategoryCreateRequest, CategoryUpdateRequest


def list_categories(db: Session, user_id: uuid.UUID) -> list[Category]:
    return category_repo.list_by_user(db, user_id)


def get_owned_category_or_404(
    db: Session,
    category_id: uuid.UUID,
    user_id: uuid.UUID,
) -> Category:
    category = category_repo.get_by_id_and_user(db, category_id, user_id)
    if category is None:
        raise AppException(
            status_code=status.HTTP_404_NOT_FOUND,
            message="Kategori tidak ditemukan",
        )
    return category


def create_category(
    db: Session,
    user_id: uuid.UUID,
    payload: CategoryCreateRequest,
) -> Category:
    existing = category_repo.get_by_name_ci(db, user_id, payload.name)
    if existing is not None:
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            message="Nama kategori sudah digunakan",
        )

    try:
        category = category_repo.create(db, user_id=user_id, name=payload.name)
        db.commit()
        db.refresh(category)
        return category
    except IntegrityError:
        db.rollback()
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            message="Nama kategori sudah digunakan",
        )
    except Exception:
        db.rollback()
        raise


def update_category(
    db: Session,
    user_id: uuid.UUID,
    category_id: uuid.UUID,
    payload: CategoryUpdateRequest,
) -> Category:
    category = get_owned_category_or_404(db, category_id, user_id)

    duplicate = category_repo.get_by_name_ci(
        db,
        user_id,
        payload.name,
        exclude_id=category.id,
    )
    if duplicate is not None:
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            message="Nama kategori sudah digunakan",
        )

    try:
        category_repo.update_name(db, category, name=payload.name)
        db.commit()
        db.refresh(category)
        return category
    except IntegrityError:
        db.rollback()
        raise AppException(
            status_code=status.HTTP_409_CONFLICT,
            message="Nama kategori sudah digunakan",
        )
    except Exception:
        db.rollback()
        raise


def delete_category(
    db: Session,
    user_id: uuid.UUID,
    category_id: uuid.UUID,
) -> None:
    category = get_owned_category_or_404(db, category_id, user_id)

    try:
        category_repo.delete(db, category)
        db.commit()
    except Exception:
        db.rollback()
        raise
