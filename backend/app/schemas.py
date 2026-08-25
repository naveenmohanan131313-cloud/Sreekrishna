"""Pydantic schemas — the shapes of data moving between frontend and backend."""
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import date as date_type, datetime
from typing import Optional, List


# ---------- User & Auth ----------
class UserCreate(BaseModel):
    email: str = Field(..., description="User email address")
    username: str = Field(..., min_length=3, max_length=50, description="Unique username")
    password: str = Field(..., min_length=6, description="Account password")
    full_name: str = ""


class UserLogin(BaseModel):
    username_or_email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    email: str
    username: str
    full_name: str = ""
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Activity ----------
class ActivityBase(BaseModel):
    title: str
    category: str = "general"
    notes: str = ""
    completed: bool = False
    offered: bool = False


class ActivityCreate(ActivityBase):
    pass


class ActivityUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    notes: Optional[str] = None
    completed: Optional[bool] = None
    offered: Optional[bool] = None


class ActivityOut(ActivityBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_id: int
    created_at: datetime


# ---------- Offering ----------
class OfferingBase(BaseModel):
    reflection: str = ""
    gratitude: str = ""
    shortcomings: str = ""


class OfferingUpdate(OfferingBase):
    pass


class OfferingOut(OfferingBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    day_id: int
    is_offered: bool
    offered_at: Optional[datetime] = None


# ---------- Day ----------
class DayOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    user_id: int
    date: date_type
    notes: str
    activities: List[ActivityOut] = []
    offering: Optional[OfferingOut] = None


class DayNotesUpdate(BaseModel):
    notes: str


class DaySummary(BaseModel):
    """Lightweight record used to paint the calendar (dots/markers)."""
    date: date_type
    activity_count: int
    offered_count: int
    day_offered: bool
