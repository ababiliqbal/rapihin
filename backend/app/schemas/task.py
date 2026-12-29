import enum
import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.models.task import TaskPriority, TaskStatus


class TaskSortBy(str, enum.Enum):
    DUE_DATE = "due_date"
    PRIORITY = "priority"
    CREATED_AT = "created_at"


class SortOrder(str, enum.Enum):
    ASC = "asc"
    DESC = "desc"


class TaskCreateRequest(BaseModel):
    title: str = Field(..., max_length=255)
    description: str | None = Field(default=None, max_length=5000)
    status: TaskStatus = TaskStatus.TODO
    priority: TaskPriority = TaskPriority.MEDIUM
    due_date: datetime | None = None
    category_id: uuid.UUID | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Judul tugas wajib diisi")
        return cleaned

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None


class TaskUpdateRequest(BaseModel):
    title: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=5000)
    status: TaskStatus | None = None
    priority: TaskPriority | None = None
    due_date: datetime | None = None
    category_id: uuid.UUID | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str:
        if value is None or not value.strip():
            raise ValueError("Judul tugas wajib diisi")
        return value.strip()

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip()
        return cleaned if cleaned else None

    @field_validator("status")
    @classmethod
    def validate_status_not_null(cls, value: TaskStatus | None) -> TaskStatus:
        if value is None:
            raise ValueError("Status harus TODO, IN_PROGRESS, atau DONE")
        return value

    @field_validator("priority")
    @classmethod
    def validate_priority_not_null(cls, value: TaskPriority | None) -> TaskPriority:
        if value is None:
            raise ValueError("Prioritas harus LOW, MEDIUM, atau HIGH")
        return value


class TaskCategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str


class TaskLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    action: str
    old_status: TaskStatus | None
    new_status: TaskStatus
    created_at: datetime


class TaskResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    title: str
    description: str | None
    status: TaskStatus
    priority: TaskPriority
    due_date: datetime | None
    category_id: uuid.UUID | None
    category: TaskCategoryResponse | None
    created_at: datetime
    updated_at: datetime


class TaskDetailResponse(TaskResponse):
    logs: list[TaskLogResponse]


class PaginationMeta(BaseModel):
    page: int
    limit: int
    total_items: int
    total_pages: int


class TaskListResponse(BaseModel):
    data: list[TaskResponse]
    meta: PaginationMeta


class TaskEnvelopeResponse(BaseModel):
    message: str
    data: TaskResponse


class TaskDetailEnvelopeResponse(BaseModel):
    message: str
    data: TaskDetailResponse
