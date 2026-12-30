export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface CategoryCreateRequest {
  name: string;
}

export interface CategoryUpdateRequest {
  name: string;
}

export interface CategoryEnvelopeResponse {
  message: string;
  data: Category;
}

export interface CategoryListEnvelopeResponse {
  message: string;
  data: Category[];
}

export interface MessageResponse {
  message: string;
}
