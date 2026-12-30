import { apiRequest } from "@/lib/api";
import { MessageResponse } from "@/types/category";
import {
  TaskDetailEnvelopeResponse,
  TaskEnvelopeResponse,
  TaskFormPayload,
  TaskListResponse,
  TaskPatchPayload,
  TaskQueryParams,
} from "@/types/task";

/**
 * Mengonversi nilai dari <input type="datetime-local"> (waktu lokal)
 * menjadi string ISO-8601 UTC yang valid, atau null bila kosong.
 */
export function localDateTimeToUtcIso(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }
  return parsed.toISOString();
}

/**
 * Mengonversi string ISO-8601 UTC dari backend menjadi format lokal
 * "YYYY-MM-DDTHH:mm" yang kompatibel dengan <input type="datetime-local">.
 */
export function utcIsoToLocalDateTimeInput(value: string | null | undefined): string {
  if (!value) {
    return "";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function normalizeNullableText(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function normalizeNullableId(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function serializeCreatePayload(payload: TaskFormPayload): TaskFormPayload {
  return {
    title: payload.title.trim(),
    description: normalizeNullableText(payload.description),
    status: payload.status,
    priority: payload.priority,
    due_date: localDateTimeToUtcIso(payload.due_date),
    category_id: normalizeNullableId(payload.category_id),
  };
}

function serializePatchPayload(payload: TaskPatchPayload): TaskPatchPayload {
  const body: TaskPatchPayload = {};

  if ("title" in payload && payload.title !== undefined) {
    body.title = payload.title.trim();
  }
  if ("description" in payload) {
    body.description = normalizeNullableText(payload.description);
  }
  if ("status" in payload && payload.status !== undefined) {
    body.status = payload.status;
  }
  if ("priority" in payload && payload.priority !== undefined) {
    body.priority = payload.priority;
  }
  if ("due_date" in payload) {
    body.due_date = localDateTimeToUtcIso(payload.due_date);
  }
  if ("category_id" in payload) {
    body.category_id = normalizeNullableId(payload.category_id);
  }

  return body;
}

export const taskApi = {
  list(params: TaskQueryParams = {}, signal?: AbortSignal): Promise<TaskListResponse> {
    const query = new URLSearchParams();

    if (params.search && params.search.trim()) {
      query.set("search", params.search.trim());
    }
    if (params.status) {
      query.set("status", params.status);
    }
    if (params.priority) {
      query.set("priority", params.priority);
    }
    if (params.category_id) {
      query.set("category_id", params.category_id);
    }
    if (params.sort_by) {
      query.set("sort_by", params.sort_by);
    }
    if (params.order) {
      query.set("order", params.order);
    }
    if (params.page !== undefined) {
      query.set("page", String(params.page));
    }
    if (params.limit !== undefined) {
      query.set("limit", String(params.limit));
    }

    const qs = query.toString();
    const endpoint = qs ? `/tasks?${qs}` : "/tasks";

    return apiRequest<TaskListResponse>(endpoint, {
      method: "GET",
      signal,
    });
  },

  getDetail(taskId: string, signal?: AbortSignal): Promise<TaskDetailEnvelopeResponse> {
    return apiRequest<TaskDetailEnvelopeResponse>(`/tasks/${taskId}`, {
      method: "GET",
      signal,
    });
  },

  create(payload: TaskFormPayload): Promise<TaskEnvelopeResponse> {
    return apiRequest<TaskEnvelopeResponse>("/tasks", {
      method: "POST",
      body: serializeCreatePayload(payload),
    });
  },

  update(taskId: string, payload: TaskPatchPayload): Promise<TaskEnvelopeResponse> {
    return apiRequest<TaskEnvelopeResponse>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: serializePatchPayload(payload),
    });
  },

  remove(taskId: string): Promise<MessageResponse> {
    return apiRequest<MessageResponse>(`/tasks/${taskId}`, {
      method: "DELETE",
    });
  },
};
