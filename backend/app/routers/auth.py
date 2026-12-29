from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.core.limiter import limiter
from app.dependencies import get_current_user, get_db
from app.models.user import User
from app.schemas.auth import (
    AuthTokenData,
    LoginEnvelopeResponse,
    LoginRequest,
    RegisterRequest,
    UserEnvelopeResponse,
    UserResponse,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    status_code=status.HTTP_201_CREATED,
    response_model=UserEnvelopeResponse,
)
@limiter.limit("5/minute")
def register(
    request: Request,
    payload: RegisterRequest,
    db: Session = Depends(get_db),
) -> UserEnvelopeResponse:
    user = auth_service.register_user(db, payload)
    return UserEnvelopeResponse(
        message="Registrasi berhasil",
        data=UserResponse.model_validate(user),
    )


@router.post(
    "/login",
    status_code=status.HTTP_200_OK,
    response_model=LoginEnvelopeResponse,
)
@limiter.limit("10/minute")
def login(
    request: Request,
    payload: LoginRequest,
    db: Session = Depends(get_db),
) -> LoginEnvelopeResponse:
    access_token, user = auth_service.authenticate_user(db, payload)
    return LoginEnvelopeResponse(
        message="Login berhasil",
        data=AuthTokenData(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse.model_validate(user),
        ),
    )


@router.get(
    "/me",
    status_code=status.HTTP_200_OK,
    response_model=UserEnvelopeResponse,
)
@limiter.limit("60/minute")
def get_me(
    request: Request,
    current_user: User = Depends(get_current_user),
) -> UserEnvelopeResponse:
    return UserEnvelopeResponse(
        message="Berhasil mengambil profil user",
        data=UserResponse.model_validate(current_user),
    )
