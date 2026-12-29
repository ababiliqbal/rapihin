import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.task import TaskPriority, TaskStatus
from app.models.user import User
from app.schemas.category import MessageResponse
from app.schemas.task import (
    SortOrder,
    TaskCreateRequest,
    TaskDetailEnvelopeResponse,
    TaskDetailResponse,
    TaskEnvelopeResponse,
    TaskListResponse,
    TaskLogResponse,
    TaskResponse,
    TaskSortBy,
    TaskUpdateRequest,
)
from app.services import task_service

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get(
    "",
    status_code=status.HTTP_200_OK,
    response_model=TaskListResponse,
)
def list_tasks(
    search: str | None = Query(default=None, max_length=255),
    task_status: TaskStatus | None = Query(default=None, alias="status"),
    priority: TaskPriority | None = Query(default=None),
    category_id: uuid.UUID | None = Query(default=None),
    sort_by: TaskSortBy = Query(default=TaskSortBy.CREATED_AT),
    order: SortOrder = Query(default=SortOrder.DESC),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskListResponse:
    tasks, meta = task_service.list_tasks(
        db,
        user_id=current_user.id,
        search=search,
        task_status=task_status,
        priority=priority,
        category_id=category_id,
        sort_by=sort_by,
        order=order,
        page=page,
        limit=limit,
    )
    return TaskListResponse(
        data=[TaskResponse.model_validate(item) for item in tasks],
        meta=meta,
    )


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=TaskEnvelopeResponse,
)
def create_task(
    payload: TaskCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskEnvelopeResponse:
    task = task_service.create_task(db, current_user.id, payload)
    return TaskEnvelopeResponse(
        message="Tugas berhasil dibuat",
        data=TaskResponse.model_validate(task),
    )


@router.get(
    "/{task_id}",
    status_code=status.HTTP_200_OK,
    response_model=TaskDetailEnvelopeResponse,
)
def get_task_detail(
    task_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskDetailEnvelopeResponse:
    task, logs = task_service.get_task_detail(db, current_user.id, task_id)
    base_data = TaskResponse.model_validate(task).model_dump()
    detail = TaskDetailResponse(
        **base_data,
        logs=[TaskLogResponse.model_validate(log) for log in logs],
    )
    return TaskDetailEnvelopeResponse(
        message="Berhasil mengambil detail tugas",
        data=detail,
    )


@router.patch(
    "/{task_id}",
    status_code=status.HTTP_200_OK,
    response_model=TaskEnvelopeResponse,
)
def update_task(
    task_id: uuid.UUID,
    payload: TaskUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TaskEnvelopeResponse:
    task = task_service.update_task(db, current_user.id, task_id, payload)
    return TaskEnvelopeResponse(
        message="Tugas berhasil diperbarui",
        data=TaskResponse.model_validate(task),
    )


@router.delete(
    "/{task_id}",
    status_code=status.HTTP_200_OK,
    response_model=MessageResponse,
)
def delete_task(
    task_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> MessageResponse:
    task_service.delete_task(db, current_user.id, task_id)
    return MessageResponse(message="Tugas berhasil dihapus")
