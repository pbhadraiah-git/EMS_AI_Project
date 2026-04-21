from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, status
from postgrest.exceptions import APIError
from supabase import Client

from app.core.security import AuthenticatedUser, get_current_user, require_salary_role, require_write_role
from app.models.employee import (
    EmployeeCreate,
    EmployeePublic,
    EmployeeSearchResult,
    EmployeeStatus,
    EmployeeUpdate,
    OnboardEmployeeRequest,
    PaginatedEmployees,
    SalaryResponse,
    SalaryUpsert,
)
from app.services.supabase_client import first_or_404, get_supabase, raise_for_supabase_error

router = APIRouter(prefix="/employees", tags=["employees"])

EMPLOYEE_PUBLIC_COLUMNS = (
    "employee_id,first_name,last_name,email,mobile_number,phone_number,address_line1,address_line2,"
    "city,state,zip_code,country,department,role,status,start_date,created_at,updated_at"
)
EMPLOYEE_SEARCH_COLUMNS = (
    "employee_id,first_name,last_name,email,mobile_number,city,country,department,role,status,start_date"
)
EmployeeIdPath = Annotated[str, Path(pattern=r"^US\d{4,}$")]


def _payload(model) -> dict:
    payload = model.model_dump(mode="json", exclude_unset=True)
    return {key: value for key, value in payload.items() if value is not None}


@router.post("", response_model=EmployeePublic, status_code=status.HTTP_201_CREATED)
def create_employee(
    employee: EmployeeCreate,
    _user: AuthenticatedUser = Depends(require_write_role),
    supabase: Client = Depends(get_supabase),
):
    try:
        response = supabase.table("employees").insert(_payload(employee)).execute()
    except APIError as exc:
        raise_for_supabase_error(exc)
    return first_or_404(response.data, "Employee could not be created")


@router.get("", response_model=PaginatedEmployees)
def list_employees(
    _user: AuthenticatedUser = Depends(get_current_user),
    supabase: Client = Depends(get_supabase),
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    try:
        response = (
            supabase.table("employees")
            .select(EMPLOYEE_SEARCH_COLUMNS)
            .order("created_at", desc=True)
            .range(offset, offset + limit - 1)
            .execute()
        )
    except APIError as exc:
        raise_for_supabase_error(exc)
    return {"items": response.data, "limit": limit, "offset": offset}


@router.get("/search", response_model=PaginatedEmployees)
def search_employees(
    _user: AuthenticatedUser = Depends(get_current_user),
    supabase: Client = Depends(get_supabase),
    q: str = Query(default="", max_length=100),
    limit: int = Query(default=10, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
):
    query = (
        supabase.table("employees")
        .select(EMPLOYEE_SEARCH_COLUMNS)
        .order("last_name")
        .order("first_name")
        .range(offset, offset + limit - 1)
    )

    term = q.strip()
    if term:
        safe_term = term.replace("%", "\\%").replace("_", "\\_")
        query = query.or_(
            f"first_name.ilike.%{safe_term}%,last_name.ilike.%{safe_term}%,"
            f"email.ilike.%{safe_term}%,department.ilike.%{safe_term}%"
        )

    try:
        response = query.execute()
    except APIError as exc:
        raise_for_supabase_error(exc)
    return {"items": response.data, "limit": limit, "offset": offset}


@router.get("/{employee_id}", response_model=EmployeePublic)
def get_employee(
    employee_id: EmployeeIdPath,
    _user: AuthenticatedUser = Depends(get_current_user),
    supabase: Client = Depends(get_supabase),
):
    try:
        response = (
            supabase.table("employees")
            .select(EMPLOYEE_PUBLIC_COLUMNS)
            .eq("employee_id", employee_id)
            .limit(1)
            .execute()
        )
    except APIError as exc:
        raise_for_supabase_error(exc)
    return first_or_404(response.data)


@router.put("/{employee_id}", response_model=EmployeePublic)
def update_employee(
    employee_id: EmployeeIdPath,
    employee: EmployeeUpdate,
    _user: AuthenticatedUser = Depends(require_write_role),
    supabase: Client = Depends(get_supabase),
):
    payload = _payload(employee)
    if not payload:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="At least one field is required")
    payload["updated_at"] = datetime.now(UTC).isoformat()

    try:
        response = (
            supabase.table("employees")
            .update(payload)
            .eq("employee_id", employee_id)
            .execute()
        )
    except APIError as exc:
        raise_for_supabase_error(exc)
    return first_or_404(response.data)


@router.post("/{employee_id}/onboard", response_model=EmployeePublic)
def onboard_employee(
    employee_id: EmployeeIdPath,
    request: OnboardEmployeeRequest,
    _user: AuthenticatedUser = Depends(require_write_role),
    supabase: Client = Depends(get_supabase),
):
    payload = {
        "start_date": request.start_date.isoformat(),
        "status": EmployeeStatus.ACTIVE.value,
        "updated_at": datetime.now(UTC).isoformat(),
    }
    try:
        response = (
            supabase.table("employees")
            .update(payload)
            .eq("employee_id", employee_id)
            .execute()
        )
    except APIError as exc:
        raise_for_supabase_error(exc)
    return first_or_404(response.data)


@router.get("/{employee_id}/salary", response_model=SalaryResponse)
def get_salary(
    employee_id: EmployeeIdPath,
    _user: AuthenticatedUser = Depends(require_salary_role),
    supabase: Client = Depends(get_supabase),
):
    try:
        response = (
            supabase.table("salaries")
            .select("id,employee_id,salary,currency,created_at")
            .eq("employee_id", employee_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
    except APIError as exc:
        raise_for_supabase_error(exc)
    return first_or_404(response.data, "Salary not found")


@router.post("/{employee_id}/salary", response_model=SalaryResponse, status_code=status.HTTP_201_CREATED)
def create_salary(
    employee_id: EmployeeIdPath,
    salary: SalaryUpsert,
    _user: AuthenticatedUser = Depends(require_salary_role),
    supabase: Client = Depends(get_supabase),
):
    employee_response = (
        supabase.table("employees")
        .select("employee_id")
        .eq("employee_id", employee_id)
        .limit(1)
        .execute()
    )
    first_or_404(employee_response.data)

    payload = salary.model_dump(mode="json")
    payload["employee_id"] = employee_id

    try:
        response = supabase.table("salaries").insert(payload).execute()
    except APIError as exc:
        raise_for_supabase_error(exc)
    return first_or_404(response.data, "Salary could not be created")
