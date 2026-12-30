import {
  ApiError,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UserEnvelopeResponse,
} from "@/types/auth";

export const ACCESS_TOKEN_STORAGE_KEY = "rapihin_access_token";

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
  } catch {
    // Abaikan jika storage diblokir browser
  }
}

function getApiBaseUrl(): string {
  const raw = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").trim();
  const normalized = raw.replace(/\/+$/, "");
  if (normalized.endsWith("/api/v1")) {
    return normalized;
  }
  return `${normalized}/api/v1`;
}

interface FastApiValidationDetailItem {
  loc?: Array<string | number>;
  msg?: string;
}

interface RawErrorPayload {
  message?: unknown;
  errors?: unknown;
  detail?: unknown;
}

function getDefaultErrorMessage(status: number): string {
  switch (status) {
    case 400:
      return "Permintaan tidak valid. Periksa kembali data yang Anda kirim.";
    case 401:
      return "Sesi Anda tidak valid atau telah berakhir. Silakan masuk kembali.";
    case 403:
      return "Anda tidak memiliki izin untuk mengakses sumber daya ini.";
    case 404:
      return "Data yang diminta tidak ditemukan.";
    case 409:
      return "Data sudah terdaftar sebelumnya.";
    case 422:
      return "Validasi input gagal. Periksa kembali kolom yang ditandai.";
    case 429:
      return "Terlalu banyak permintaan. Silakan coba beberapa saat lagi.";
    default:
      return status >= 500
        ? "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
        : "Permintaan gagal diproses.";
  }
}

function extractFieldErrors(payload: RawErrorPayload | null): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  if (!payload) {
    return fieldErrors;
  }

  // Format utama dari backend global exception handler: { message, errors: { field: "pesan" } }
  if (payload.errors && typeof payload.errors === "object" && !Array.isArray(payload.errors)) {
    for (const [key, value] of Object.entries(payload.errors as Record<string, unknown>)) {
      if (typeof value === "string" && value.trim()) {
        fieldErrors[key] = value.trim();
      }
    }
    return fieldErrors;
  }

  // Fallback jika FastAPI mengembalikan detail array bawaan Pydantic
  if (Array.isArray(payload.detail)) {
    for (const item of payload.detail as FastApiValidationDetailItem[]) {
      if (!item || !Array.isArray(item.loc) || typeof item.msg !== "string") {
        continue;
      }
      const locParts = item.loc.map(String);
      const cleanedParts =
        locParts.length > 0 &&
        ["body", "query", "path", "header", "cookie"].includes(locParts[0])
          ? locParts.slice(1)
          : locParts;
      const fieldKey = cleanedParts.join(".") || "body";
      if (!fieldErrors[fieldKey]) {
        fieldErrors[fieldKey] = item.msg.replace(/^Value error,\s*/i, "").trim();
      }
    }
  }

  return fieldErrors;
}

function extractErrorMessage(status: number, payload: RawErrorPayload | null): string {
  if (payload) {
    if (typeof payload.message === "string" && payload.message.trim()) {
      return payload.message.trim();
    }
    if (typeof payload.detail === "string" && payload.detail.trim()) {
      return payload.detail.trim();
    }
  }
  return getDefaultErrorMessage(status);
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Lewati penghapusan sesi otomatis ketika 401 (mis. saat login salah password). */
  skipAuthErrorHandling?: boolean;
  /** Jangan sisipkan header Authorization Bearer. */
  skipAuthHeader?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const {
    body,
    headers: customHeaders,
    skipAuthErrorHandling = false,
    skipAuthHeader = false,
    ...restOptions
  } = options;

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${getApiBaseUrl()}${normalizedEndpoint}`;

  const headers = new Headers(customHeaders);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (!skipAuthHeader) {
    const token = getStoredToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...restOptions,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(
      0,
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda dan coba lagi.",
    );
  }

  let parsedPayload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      parsedPayload = await response.json();
    } catch {
      parsedPayload = null;
    }
  }

  if (!response.ok) {
    const rawPayload =
      parsedPayload && typeof parsedPayload === "object"
        ? (parsedPayload as RawErrorPayload)
        : null;

    if (response.status === 401 && !skipAuthErrorHandling) {
      clearStoredToken();
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    const message = extractErrorMessage(response.status, rawPayload);
    const fieldErrors = extractFieldErrors(rawPayload);
    throw new ApiError(response.status, message, fieldErrors);
  }

  return parsedPayload as T;
}

export const authApi = {
  register(payload: RegisterRequest): Promise<UserEnvelopeResponse> {
    return apiRequest<UserEnvelopeResponse>("/auth/register", {
      method: "POST",
      body: payload,
      skipAuthHeader: true,
      skipAuthErrorHandling: true,
    });
  },

  login(payload: LoginRequest): Promise<AuthResponse> {
    return apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      body: payload,
      skipAuthHeader: true,
      skipAuthErrorHandling: true,
    });
  },

  me(): Promise<UserEnvelopeResponse> {
    return apiRequest<UserEnvelopeResponse>("/auth/me", {
      method: "GET",
    });
  },
};
