from typing import Optional, List
from datetime import datetime
from sqlmodel import SQLModel, Field, Relationship
from enum import Enum


class OrderStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    PROCESSING = "processing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class OrderPaymentMethod(str, Enum):
    STRIPE = "stripe"
    PAYPAL = "paypal"
    BANK_TRANSFER = "bank_transfer"


class OrderItemBase(SQLModel):
    service_id: int
    quantity: int = 1
    unit_price: float
    custom_message: Optional[str] = None


class OrderBase(SQLModel):
    deceased_id: int
    customer_email: str
    customer_name: str
    status: OrderStatus = OrderStatus.PENDING
    total_amount: float
    payment_method: Optional[OrderPaymentMethod] = None
    stripe_payment_id: Optional[str] = None
    notes: Optional[str] = None


class Order(OrderBase, table=True):
    __tablename__ = "orders"

    id: Optional[int] = Field(default=None, primary_key=True)
    items: List["OrderItem"] = Relationship(back_populates="order")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    paid_at: Optional[datetime] = None


class OrderItem(OrderItemBase, table=True):
    __tablename__ = "order_items"

    id: Optional[int] = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="orders.id")
    order: Optional[Order] = Relationship(back_populates="items")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    @property
    def total_price(self) -> float:
        return self.unit_price * self.quantity


class OrderCreate(SQLModel):
    deceased_id: int
    customer_email: str
    customer_name: str
    items: List[OrderItemBase]


class OrderItemResponse(OrderItemBase):
    id: int
    service_id: int
    created_at: datetime

    @property
    def total_price(self) -> float:
        return self.unit_price * self.quantity


class OrderResponse(OrderBase):
    id: int
    items: List[OrderItemResponse]
    created_at: datetime
    updated_at: datetime
    paid_at: Optional[datetime] = None


class OrderUpdate(SQLModel):
    status: Optional[OrderStatus] = None
    payment_method: Optional[OrderPaymentMethod] = None
    stripe_payment_id: Optional[str] = None
    notes: Optional[str] = None
