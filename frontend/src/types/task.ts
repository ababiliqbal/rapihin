export type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export type TaskSortBy = "due_date" | "priority" | "created_at";

export type SortOrder = "asc" | "desc";

export interface TaskCategorySummary {
  id: string;
  name: string;
}

export interface TaskLog {
  id: string;
  action: "CREATED" | "STATUS_CHANGED" | string;
  old_status: TaskStatus | null;
  new_status: TaskStatus;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  category_id: string | null;
  category: TaskCategorySummary | null;
  created_at: string;
  updated_at: string;
}

export interface TaskDetail extends Task {
  logs: TaskLog[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface TaskListResponse {
  data: Task[];
  meta: PaginationMeta;
}

export interface TaskEnvelopeResponse {
  message: string;
  data: Task;
}

export interface TaskDetailEnvelopeResponse {
  message: string;
  data: TaskDetail;
}

export interface TaskQueryParams {
  search?: string;
  status?: TaskStatus | null;
  priority?: TaskPriority | null;
  category_id?: string | null;
  sort_by?: TaskSortBy;
  order?: SortOrder;
  page?: number;
  limit?: number;
}

export interface TaskFormPayload {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  category_id: string | null;
}

export interface TaskPatchPayload {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  due_date?: string | null;
  category_id?: string | null;
}
