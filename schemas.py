"""Pydantic schemas for HRMS-Lite API validation and serialization."""

from datetime import date as DateType
from datetime import datetime
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class AttendanceStatus(str, Enum):
    """Allowed attendance status values."""
    PRESENT = "Present"
    ABSENT = "Absent"


# ============================================
# Department Schemas
# ============================================
class DepartmentBase(BaseModel):
    """Base department schema."""
    name: str = Field(..., min_length=1, max_length=120, description="Department name")


class DepartmentCreate(DepartmentBase):
    """Schema for creating a department."""
    pass


class DepartmentResponse(DepartmentBase):
    """Schema for department response."""
    id: str

    model_config = ConfigDict(from_attributes=True)


# ============================================
# Admin Schemas
# ============================================
class AdminBase(BaseModel):
    """Base admin schema."""
    email: EmailStr = Field(..., description="Admin email address")
    full_name: str = Field(..., min_length=1, max_length=120, description="Admin full name")


class AdminCreate(AdminBase):
    """Schema for creating an admin."""
    sso_id: str = Field(..., min_length=1, description="SSO identifier")


class AdminResponse(AdminBase):
    """Schema for admin response."""
    id: str
    sso_id: str

    model_config = ConfigDict(from_attributes=True)


# ============================================
# Employee Schemas
# ============================================
class EmployeeBase(BaseModel):
    """Base employee schema."""
    employee_id: str = Field(
        ...,
        min_length=1,
        max_length=50,
        description="Unique employee identifier"
    )
    full_name: str = Field(
        ...,
        min_length=1,
        max_length=120,
        description="Employee full name"
    )
    email: EmailStr = Field(..., description="Employee email address")
    department: str = Field(
        ...,
        min_length=1,
        max_length=120,
        description="Department name"
    )


class EmployeeCreate(EmployeeBase):
    """Schema for creating an employee."""
    pass


class EmployeeUpdate(BaseModel):
    """Schema for updating an employee."""
    full_name: Optional[str] = Field(
        None,
        min_length=1,
        max_length=120,
        description="Employee full name"
    )
    email: Optional[EmailStr] = Field(None, description="Employee email address")
    department: Optional[str] = Field(
        None,
        min_length=1,
        max_length=120,
        description="Department name"
    )


class EmployeeResponse(EmployeeBase):
    """Schema for employee response."""
    created_at: Optional[datetime] = None
    is_deleted: bool = False

    model_config = ConfigDict(from_attributes=True)


class EmployeeListResponse(BaseModel):
    """Schema for employee list response."""
    data: list[EmployeeResponse]


# ============================================
# Attendance Schemas
# ============================================
class AttendanceBase(BaseModel):
    """Base attendance schema."""
    date: DateType = Field(..., description="Attendance date")
    status: AttendanceStatus = Field(..., description="Attendance status")


class AttendanceCreate(BaseModel):
    """Schema for creating an attendance record."""
    date: str = Field(..., description="Attendance date in YYYY-MM-DD format")
    status: str = Field(..., description="Attendance status (Present/Absent)")


class AttendanceResponse(BaseModel):
    """Schema for attendance response."""
    id: Optional[str] = None
    employee_id: str
    date: Optional[DateType] = None
    status: str
    created_at: Optional[datetime] = None
    marked_by_admin_id: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class AttendanceListResponse(BaseModel):
    """Schema for attendance list response."""
    data: list[AttendanceResponse]


# ============================================
# Dashboard Schemas
# ============================================
class DashboardSummary(BaseModel):
    """Schema for dashboard summary."""
    id: str
    total_employees: int = Field(..., ge=0, description="Total number of employees")
    total_present_today: int = Field(..., ge=0, description="Employees present today")
    total_absent_today: int = Field(..., ge=0, description="Employees absent today")
    last_updated: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


# ============================================
# API Response Schemas
# ============================================
class ErrorDetail(BaseModel):
    """Schema for individual field error."""
    field: str
    message: str


class APIError(BaseModel):
    """Schema for API error response."""
    message: str
    errors: Optional[dict[str, str]] = None


class APISuccess(BaseModel):
    """Schema for API success response with message."""
    message: str


class EmployeeDataResponse(BaseModel):
    """Schema for single employee data response."""
    data: EmployeeResponse


class AttendanceDataResponse(BaseModel):
    """Schema for single attendance data response."""
    data: AttendanceResponse
