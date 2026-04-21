from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class EmployeeStatus(StrEnum):
    INACTIVE = "INACTIVE"
    ACTIVE = "ACTIVE"
    ONBOARDING = "ONBOARDING"


class EmployeeBase(BaseModel):
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr | None = None
    mobile_number: str = Field(..., min_length=7, max_length=30)
    phone_number: str | None = Field(default=None, max_length=30)
    address_line1: str = Field(..., min_length=1, max_length=255)
    address_line2: str | None = Field(default=None, max_length=255)
    city: str = Field(..., min_length=1, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    zip_code: str | None = Field(default=None, max_length=20)
    country: str = Field(..., min_length=1, max_length=100)
    department: str = Field(..., min_length=1, max_length=100)
    role: str = Field(..., min_length=1, max_length=100)
    status: EmployeeStatus = EmployeeStatus.INACTIVE
    start_date: date | None = None

    @field_validator("*", mode="before")
    @classmethod
    def normalize_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(BaseModel):
    first_name: str | None = Field(default=None, min_length=1, max_length=100)
    last_name: str | None = Field(default=None, min_length=1, max_length=100)
    email: EmailStr | None = None
    mobile_number: str | None = Field(default=None, min_length=7, max_length=30)
    phone_number: str | None = Field(default=None, max_length=30)
    address_line1: str | None = Field(default=None, min_length=1, max_length=255)
    address_line2: str | None = Field(default=None, max_length=255)
    city: str | None = Field(default=None, min_length=1, max_length=100)
    state: str | None = Field(default=None, max_length=100)
    zip_code: str | None = Field(default=None, max_length=20)
    country: str | None = Field(default=None, min_length=1, max_length=100)
    department: str | None = Field(default=None, min_length=1, max_length=100)
    role: str | None = Field(default=None, min_length=1, max_length=100)
    status: EmployeeStatus | None = None
    start_date: date | None = None

    @field_validator("*", mode="before")
    @classmethod
    def normalize_strings(cls, value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return value


class EmployeePublic(EmployeeBase):
    model_config = ConfigDict(from_attributes=True)

    employee_id: str = Field(..., pattern=r"^US\d{4,}$")
    created_at: datetime
    updated_at: datetime


class EmployeeSearchResult(BaseModel):
    employee_id: str = Field(..., pattern=r"^US\d{4,}$")
    first_name: str
    last_name: str
    email: EmailStr | None = None
    mobile_number: str
    city: str
    country: str
    department: str
    role: str
    status: EmployeeStatus
    start_date: date | None = None


class OnboardEmployeeRequest(BaseModel):
    start_date: date


class SalaryUpsert(BaseModel):
    salary: Decimal = Field(..., gt=0, max_digits=12, decimal_places=2)
    currency: str = Field(default="USD", min_length=3, max_length=3)

    @field_validator("currency")
    @classmethod
    def normalize_currency(cls, value: str) -> str:
        return value.strip().upper()


class SalaryResponse(SalaryUpsert):
    id: UUID
    employee_id: str = Field(..., pattern=r"^US\d{4,}$")
    created_at: datetime


class PaginatedEmployees(BaseModel):
    items: list[EmployeeSearchResult]
    limit: int
    offset: int
