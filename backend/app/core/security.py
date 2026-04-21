from dataclasses import dataclass
from typing import Annotated, Any

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.config import get_settings
from app.services.supabase_client import get_supabase


bearer_scheme = HTTPBearer(auto_error=False)

HR_ROLES = {"HR", "ADMIN"}
WRITE_ROLES = {"HR", "ADMIN"}


@dataclass(frozen=True)
class AuthenticatedUser:
    user_id: str
    email: str | None
    role: str
    claims: dict[str, Any]


def _extract_role(claims: dict[str, Any]) -> str:
    app_metadata = claims.get("app_metadata") or {}
    user_metadata = claims.get("user_metadata") or {}
    role = (
        app_metadata.get("role")
        or app_metadata.get("user_role")
        or user_metadata.get("role")
        or claims.get("role")
        or "USER"
    )
    return str(role).upper()


def _validate_locally(token: str) -> AuthenticatedUser:
    settings = get_settings()
    claims = jwt.decode(
        token,
        settings.supabase_jwt_secret,
        algorithms=["HS256"],
        audience="authenticated",
        options={"require": ["sub", "exp"]},
    )

    return AuthenticatedUser(
        user_id=str(claims["sub"]),
        email=claims.get("email"),
        role=_extract_role(claims),
        claims=claims,
    )


def _validate_with_supabase(token: str) -> AuthenticatedUser:
    try:
        response = get_supabase().auth.get_user(token)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

    user = getattr(response, "user", None) or getattr(response, "data", None)
    if user is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    app_metadata = getattr(user, "app_metadata", None) or {}
    user_metadata = getattr(user, "user_metadata", None) or {}
    claims = {
        "sub": str(getattr(user, "id", "")),
        "email": getattr(user, "email", None),
        "app_metadata": app_metadata,
        "user_metadata": user_metadata,
    }

    if not claims["sub"]:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    return AuthenticatedUser(
        user_id=claims["sub"],
        email=claims["email"],
        role=_extract_role(claims),
        claims=claims,
    )


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer_scheme)],
) -> AuthenticatedUser:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")

    token = credentials.credentials
    try:
        return _validate_locally(token)
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has expired") from exc
    except jwt.InvalidTokenError:
        return _validate_with_supabase(token)


def require_write_role(user: Annotated[AuthenticatedUser, Depends(get_current_user)]) -> AuthenticatedUser:
    if user.role not in WRITE_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="HR or Admin role required")
    return user


def require_salary_role(user: Annotated[AuthenticatedUser, Depends(get_current_user)]) -> AuthenticatedUser:
    if user.role not in HR_ROLES:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="HR or Admin role required")
    return user
