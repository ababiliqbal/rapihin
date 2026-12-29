import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.category import Category


def list_by_user(db: Session, user_id: uuid.UUID) -> list[Category]:
    stmt = (
        select(Category)
        .where(Category.user_id == user_id)
        .order_by(func.lower(Category.name).asc(), Category.created_at.asc())
    )
    return list(db.execute(stmt).scalars().all())


def get_by_id_and_user(
    db: Session,
    category_id: uuid.UUID,
    user_id: uuid.UUID,
) -> Category | None:
    stmt = select(Category).where(
        Category.id == category_id,
        Category.user_id == user_id,
    )
    return db.execute(stmt).scalar_one_or_none()


def get_by_name_ci(
    db: Session,
    user_id: uuid.UUID,
    name: str,
    exclude_id: uuid.UUID | None = None,
) -> Category | None:
    stmt = select(Category).where(
        Category.user_id == user_id,
        func.lower(Category.name) == name.lower(),
    )
    if exclude_id is not None:
        stmt = stmt.where(Category.id != exclude_id)
    return db.execute(stmt).scalar_one_or_none()


def create(db: Session, *, user_id: uuid.UUID, name: str) -> Category:
    category = Category(user_id=user_id, name=name)
    db.add(category)
    db.flush()
    return category


def update_name(db: Session, category: Category, *, name: str) -> Category:
    category.name = name
    db.flush()
    return category


def delete(db: Session, category: Category) -> None:
    db.delete(category)
    db.flush()
