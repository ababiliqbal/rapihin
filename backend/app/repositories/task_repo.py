import uuid
from datetime import datetime

from sqlalchemy import case, func, select
from sqlalchemy.orm import Session, joinedload

from app.models.task import Task, TaskPriority, TaskStatus
from app.models.task_log import TaskLog, TaskLogAction
from app.schemas.task import SortOrder, TaskSortBy


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def list_by_user(
    db: Session,
    *,
    user_id: uuid.UUID,
    search: str | None = None,
    task_status: TaskStatus | None = None,
    priority: TaskPriority | None = None,
    category_id: uuid.UUID | None = None,
    sort_by: TaskSortBy = TaskSortBy.CREATED_AT,
    order: SortOrder = SortOrder.DESC,
    page: int = 1,
    limit: int = 10,
) -> tuple[list[Task], int]:
    conditions = [Task.user_id == user_id]

    if search is not None and search.strip():
        pattern = f"%{_escape_like(search.strip())}%"
        conditions.append(Task.title.ilike(pattern, escape="\\"))
    if task_status is not None:
        conditions.append(Task.status == task_status)
    if priority is not None:
        conditions.append(Task.priority == priority)
    if category_id is not None:
        conditions.append(Task.category_id == category_id)

    count_stmt = select(func.count(Task.id)).where(*conditions)
    total_items = int(db.execute(count_stmt).scalar_one())

    if sort_by == TaskSortBy.PRIORITY:
        priority_rank = case(
            (Task.priority == TaskPriority.HIGH, 3),
            (Task.priority == TaskPriority.MEDIUM, 2),
            (Task.priority == TaskPriority.LOW, 1),
            else_=0,
        )
        primary_order = (
            priority_rank.asc() if order == SortOrder.ASC else priority_rank.desc()
        )
        order_clauses = [primary_order, Task.created_at.desc(), Task.id.desc()]
    elif sort_by == TaskSortBy.DUE_DATE:
        primary_order = (
            Task.due_date.asc().nullslast()
            if order == SortOrder.ASC
            else Task.due_date.desc().nullslast()
        )
        order_clauses = [primary_order, Task.created_at.desc(), Task.id.desc()]
    else:
        primary_order = (
            Task.created_at.asc() if order == SortOrder.ASC else Task.created_at.desc()
        )
        order_clauses = [primary_order, Task.id.desc()]

    offset = (page - 1) * limit
    items_stmt = (
        select(Task)
        .options(joinedload(Task.category))
        .where(*conditions)
        .order_by(*order_clauses)
        .offset(offset)
        .limit(limit)
    )
    tasks = list(db.execute(items_stmt).scalars().all())
    return tasks, total_items


def get_by_id_and_user(
    db: Session,
    task_id: uuid.UUID,
    user_id: uuid.UUID,
) -> Task | None:
    stmt = (
        select(Task)
        .options(joinedload(Task.category))
        .where(
            Task.id == task_id,
            Task.user_id == user_id,
        )
    )
    return db.execute(stmt).scalar_one_or_none()


def list_logs_by_task(db: Session, task_id: uuid.UUID) -> list[TaskLog]:
    stmt = (
        select(TaskLog)
        .where(TaskLog.task_id == task_id)
        .order_by(TaskLog.created_at.desc(), TaskLog.id.desc())
    )
    return list(db.execute(stmt).scalars().all())


def create_task(
    db: Session,
    *,
    user_id: uuid.UUID,
    title: str,
    description: str | None,
    status: TaskStatus,
    priority: TaskPriority,
    due_date: datetime | None,
    category_id: uuid.UUID | None,
) -> Task:
    task = Task(
        user_id=user_id,
        title=title,
        description=description,
        status=status,
        priority=priority,
        due_date=due_date,
        category_id=category_id,
    )
    db.add(task)
    db.flush()
    return task


def create_task_log(
    db: Session,
    *,
    task_id: uuid.UUID,
    action: TaskLogAction,
    old_status: TaskStatus | None,
    new_status: TaskStatus,
) -> TaskLog:
    log = TaskLog(
        task_id=task_id,
        action=action.value,
        old_status=old_status,
        new_status=new_status,
    )
    db.add(log)
    db.flush()
    return log


def delete_task(db: Session, task: Task) -> None:
    db.delete(task)
    db.flush()
