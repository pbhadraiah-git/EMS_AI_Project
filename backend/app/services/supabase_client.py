from functools import lru_cache
from typing import Any

from fastapi import HTTPException, status
from postgrest.exceptions import APIError
from supabase import Client, create_client

from app.core.config import get_settings


@lru_cache
def get_supabase() -> Client:
    settings = get_settings()
    return create_client(str(settings.supabase_url), settings.supabase_service_role_key)


def raise_for_supabase_error(exc: APIError) -> None:
    message = getattr(exc, "message", None) or str(exc)
    code = getattr(exc, "code", None)

    if code == "23505":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Employee email already exists") from exc
    if code == "23503":
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Referenced employee does not exist") from exc

    raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=message) from exc


def first_or_404(data: list[dict[str, Any]], detail: str = "Employee not found") -> dict[str, Any]:
    if not data:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=detail)
    return data[0]

