from typing import Optional
from datetime import datetime
from sqlmodel import SQLModel, Field
from enum import Enum


class ServiceCategory(str, Enum):
    FLOWERS = "flowers"
    MESSAGES = "messages"
    CANDLES = "candles"
    PHOTO_VIDEO = "photo_video"
    MUSIC = "music"
    GUEST_BOOK = "guest_book"
    DONATIONS = "donations"


class ServiceBase(SQLModel):
    name: str
    category: ServiceCategory
    description: Optional[str] = None
    price: float
    image_url: Optional[str] = None
    is_available: bool = True


class Service(ServiceBase, table=True):
    __tablename__ = "services"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: Optional[int] = Field(default=None, foreign_key="users.id")  # None = global service
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class ServiceCreate(ServiceBase):
    user_id: Optional[int] = None


class ServiceUpdate(SQLModel):
    name: Optional[str] = None
    category: Optional[ServiceCategory] = None
    description: Optional[str] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    is_available: Optional[bool] = None


class ServiceResponse(ServiceBase):
    id: int
    created_at: datetime
    updated_at: datetime


# Predefined services catalog
PREDEFINED_SERVICES = [
    {
        "name": "Fiori Mini",
        "category": ServiceCategory.FLOWERS,
        "description": "Mazzo di fiori elegante per il ricordo",
        "price": 25.00,
        "image_url": None,
    },
    {
        "name": "Fiori Standard",
        "category": ServiceCategory.FLOWERS,
        "description": "Mazzo di fiori classico e commemorativo",
        "price": 50.00,
        "image_url": None,
    },
    {
        "name": "Fiori Premium",
        "category": ServiceCategory.FLOWERS,
        "description": "Composizione floreale lussuosa e personalizzata",
        "price": 100.00,
        "image_url": None,
    },
    {
        "name": "Messaggio Commemorativo",
        "category": ServiceCategory.MESSAGES,
        "description": "Scrivi un messaggio di ricordo permanente",
        "price": 0.00,
        "image_url": None,
    },
    {
        "name": "Candela Commemorativa",
        "category": ServiceCategory.CANDLES,
        "description": "Candela accesa in memoria del defunto",
        "price": 15.00,
        "image_url": None,
    },
    {
        "name": "Pulizia e Preparazione Bara",
        "category": ServiceCategory.PHOTO_VIDEO,
        "description": "Servizio completo di pulizia e preparazione",
        "price": 75.00,
        "image_url": None,
    },
]
