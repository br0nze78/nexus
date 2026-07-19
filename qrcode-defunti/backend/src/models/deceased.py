from typing import Optional
from datetime import datetime, date
from sqlmodel import SQLModel, Field, JSON
from uuid import UUID, uuid4


class DeceasedBase(SQLModel):
    first_name: str
    last_name: str
    birth_date: date
    death_date: date
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    location: str
    funeral_date: Optional[date] = None
    funeral_location: Optional[str] = None


class Deceased(DeceasedBase, table=True):
    __tablename__ = "deceased"

    id: Optional[int] = Field(default=None, primary_key=True)
    unique_code: str = Field(default_factory=lambda: str(uuid4()), unique=True, index=True)
    user_id: int = Field(foreign_key="users.id")
    available_service_ids: list[int] = Field(default_factory=list, sa_type=JSON)
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class DeceasedCreate(DeceasedBase):
    pass


class DeceasedUpdate(SQLModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    birth_date: Optional[date] = None
    death_date: Optional[date] = None
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    location: Optional[str] = None
    funeral_date: Optional[date] = None
    funeral_location: Optional[str] = None
    available_service_ids: Optional[list[int]] = None
    is_active: Optional[bool] = None


class DeceasedResponse(DeceasedBase):
    id: int
    unique_code: str
    user_id: int
    available_service_ids: list[int]
    is_active: bool
    created_at: datetime
    updated_at: datetime


class DeceasedPublic(SQLModel):
    """Public profile visible to B2C users via QR code"""
    id: int
    first_name: str
    last_name: str
    birth_date: date
    death_date: date
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    location: str
    funeral_date: Optional[date] = None
    funeral_location: Optional[str] = None
