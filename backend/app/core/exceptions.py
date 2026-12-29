import logging
from typing import Any

from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from starlette.exceptions import HTTPException as StarletteHTTPException

logger = logging.getLogger(__name__)


class AppException(Exception):
    def __init__(
        self,
        status_code: int,
        message: str,
        errors: dict[str, str] | None = None,
    ) -> None:
        self.status_code = status_code
        self.message = message
        self.errors = errors
        super().__init__(message)


def _format_validation_error_message(error: dict[str, Any]) -> str:
    err_type = error.get("type", "")
    msg = str(error.get("msg", "Input tidak valid"))
    ctx = error.get("ctx") or {}

    if msg.startswith("Value error, "):
        return msg.removeprefix("Value error, ")

    if err_type == "missing":
        return "Field ini wajib diisi"
    if err_type == "string_too_short":
        min_length = ctx.get("min_length")
        if min_length is not None:
            return f"Minimal {min_length} karakter"
    if err_type == "string_too_long":
        max_length = ctx.get("max_length")
        if max_length is not None:
            return f"Maksimal {max_length} karakter"
    if err_type == "enum":
        expected = ctx.get("expected")
        if expected:
            return f"Nilai harus salah satu dari: {expected}"
        return "Nilai pilihan tidak valid"
    if err_type == "uuid_parsing":
        return "Format UUID tidak valid"
    if err_type in {"datetime_from_date_parsing", "datetime_parsing"}:
        return "Format tanggal/waktu tidak valid (gunakan ISO 8601)"
    if err_type == "greater_than_equal":
        ge = ctx.get("ge")
        if ge is not None:
            return f"Nilai minimal {ge}"
    if err_type == "less_than_equal":
        le = ctx.get("le")
        if le is not None:
            return f"Nilai maksimal {le}"
    if err_type == "int_parsing":
        return "Nilai harus berupa bilangan bulat"
    if err_type == "string_type":
        return "Nilai harus berupa teks"
    if err_type == "value_error" and "email" in msg.lower():
        return "Format email tidak valid"
    if err_type == "json_invalid":
        return "Format JSON pada request tidak valid"

    return msg


def _extract_field_name(loc: tuple[Any, ...] | list[Any]) -> str:
    parts = [str(part) for part in loc]
    if parts and parts[0] in {"body", "query", "path", "header", "cookie"}:
        parts = parts[1:]
    return ".".join(parts) if parts else "body"


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def app_exception_handler(
        request: Request,
        exc: AppException,
    ) -> JSONResponse:
        content: dict[str, Any] = {"message": exc.message}
        if exc.errors:
            content["errors"] = exc.errors
        return JSONResponse(status_code=exc.status_code, content=content)

    @app.exception_handler(RequestValidationError)
    async def request_validation_exception_handler(
        request: Request,
        exc: RequestValidationError,
    ) -> JSONResponse:
        field_errors: dict[str, str] = {}
        for error in exc.errors():
            field = _extract_field_name(error.get("loc", ()))
            if field not in field_errors:
                field_errors[field] = _format_validation_error_message(error)

        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            content={
                "message": "Validasi input gagal",
                "errors": field_errors,
            },
        )

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(
        request: Request,
        exc: StarletteHTTPException,
    ) -> JSONResponse:
        message = exc.detail if isinstance(exc.detail, str) else "Permintaan tidak dapat diproses"
        return JSONResponse(
            status_code=exc.status_code,
            content={"message": message},
            headers=exc.headers,
        )

    @app.exception_handler(RateLimitExceeded)
    async def rate_limit_exceeded_handler(
        request: Request,
        exc: RateLimitExceeded,
    ) -> JSONResponse:
        return JSONResponse(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            content={
                "message": "Terlalu banyak permintaan. Silakan coba beberapa saat lagi.",
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(
        request: Request,
        exc: Exception,
    ) -> JSONResponse:
        logger.exception("Unhandled server error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"message": "Terjadi kesalahan internal pada server"},
        )
