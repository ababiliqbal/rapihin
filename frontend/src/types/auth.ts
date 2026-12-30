export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface AuthTokenData {
  access_token: string;
  token_type: string;
  user: User;
}

export interface AuthResponse {
  message: string;
  data: AuthTokenData;
}

export interface UserEnvelopeResponse {
  message: string;
  data: User;
}

export interface ApiErrorShape {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
}

export class ApiError extends Error implements ApiErrorShape {
  public readonly status: number;
  public readonly fieldErrors: Record<string, string>;

  constructor(
    status: number,
    message: string,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}
