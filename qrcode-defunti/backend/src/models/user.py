from typing import Optional
from datetime import datetime
from sqlmodel import SQLModel, Field
from enum import Enum


class UserRole(str, Enum):
    ADMIN = "admin"
    OPERATOR = "operator"
    VIEWER = "viewer"
    ACCOUNTANT = "accountant"


class UserBase(SQLModel):
    email: str = Field(unique=True, index=True)
    full_name: str
    company_name: str
    phone: str
    address: str
    vat_number: str
    is_active: bool = True
    role: UserRole = UserRole.OPERATOR


class User(UserBase, table=True):
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    password_hash: str
    email_verified: bool = False
    two_factor_enabled: bool = False
    two_factor_method: Optional[str] = None  # "sms" or "authenticator"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None

    def update_timestamp(self):
        self.updated_at = datetime.utcnow()


class UserCreate(UserBase):
    password: str


class UserUpdate(SQLModel):
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    role: Optional[UserRole] = None
    is_active: Optional[bool] = None


class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime] = None
