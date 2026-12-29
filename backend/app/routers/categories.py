import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.category import (
    CategoryCreateRequest,
    CategoryEnvelopeResponse,
    CategoryListEnvelopeResponse,
    CategoryResponse,
    CategoryUpdateRequest,
    MessageResponse,
)
from app.services import category_service

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=CategoryListEnvelopeResponse,
)
def list_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryListEnvelopeResponse:
    categories = category_service.list_categories(db, current_user.id)
    return CategoryListEnvelopeResponse(
        message="Berhasil mengambil daftar kategori",
        data=[CategoryResponse.model_validate(item) for item in categories],
    )


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=CategoryEnvelopeResponse,
)
def create_category(
    payload: CategoryCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryEnvelopeResponse:
    category = category_service.create_category(db, current_user.id, payload)
    return CategoryEnvelopeResponse(
        message="Kategori berhasil dibuat",
        data=CategoryResponse.model_validate(category),
    )


@router.patch(
    "/{category_id}",
    status_code=status.HTTP_200_OK,
    response_model=CategoryEnvelopeResponse,
)
def update_category(
    category_id: uuid.UUID,
    payload: CategoryUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> CategoryEnvelopeResponse:
    category = category_service.update_category(
        db,
        current_user.id,
        category_id,
        payload,
    )
    return CategoryEnvelopeResponse(
        message="Kategori berhasil diperbarui",
        data=CategoryResponse.model_validate(category),
    )


@router.delete(
    "/{category_id}",
    status_code=status.HTTP_200_OK,
    response_model=MessageResponse,
)
def delete_category(
    category_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    category_service.delete_category(db, current_user.id, category_id)
    return MessageResponse(message="Kategori berhasil dihapus")
