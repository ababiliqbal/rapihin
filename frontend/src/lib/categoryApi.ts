import { apiRequest } from "@/lib/api";
import {
  CategoryCreateRequest,
  CategoryEnvelopeResponse,
  CategoryListEnvelopeResponse,
  CategoryUpdateRequest,
  MessageResponse,
} from "@/types/category";

export const categoryApi = {
  list(signal?: AbortSignal): Promise<CategoryListEnvelopeResponse> {
    return apiRequest<CategoryListEnvelopeResponse>("/categories", {
      method: "GET",
      signal,
    });
  },

  create(payload: CategoryCreateRequest): Promise<CategoryEnvelopeResponse> {
    return apiRequest<CategoryEnvelopeResponse>("/categories", {
      method: "POST",
      body: { name: payload.name.trim() },
    });
  },

  update(
    categoryId: string,
    payload: CategoryUpdateRequest,
  ): Promise<CategoryEnvelopeResponse> {
    return apiRequest<CategoryEnvelopeResponse>(`/categories/${categoryId}`, {
      method: "PATCH",
      body: { name: payload.name.trim() },
    });
  },

  remove(categoryId: string): Promise<MessageResponse> {
    return apiRequest<MessageResponse>(`/categories/${categoryId}`, {
      method: "DELETE",
    });
  },
};
