import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class CategoryCreateRequest(BaseModel):
    name: str = Field(..., max_length=100)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Nama kategori wajib diisi")
        return cleaned


class CategoryUpdateRequest(BaseModel):
    name: str = Field(..., max_length=100)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Nama kategori wajib diisi")
        return cleaned


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    created_at: datetime


class CategoryEnvelopeResponse(BaseModel):
    message: str
    data: CategoryResponse


class CategoryListEnvelopeResponse(BaseModel):
    message: str
    data: list[CategoryResponse]


class MessageResponse(BaseModel):
    message: str
