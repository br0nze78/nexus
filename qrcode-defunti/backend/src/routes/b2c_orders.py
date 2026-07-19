from fastapi import APIRouter, HTTPException, status, Depends
from sqlmodel import Session, select
from ..models import Order, OrderCreate, OrderResponse, OrderItem, Deceased, Service
from ..database import get_session

router = APIRouter(prefix="/api/b2c/orders", tags=["B2C Orders"])


@router.post("/", response_model=OrderResponse)
def create_order(
    order: OrderCreate,
    session: Session = Depends(get_session),
):
    """Create order for deceased services"""
    deceased = session.get(Deceased, order.deceased_id)
    if not deceased or not deceased.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )

    total_amount = 0.0
    order_items = []

    for item in order.items:
        service = session.get(Service, item.service_id)
        if not service or not service.is_available:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Service {item.service_id} not available",
            )

        item_total = service.price * item.quantity
        total_amount += item_total

        order_items.append(
            OrderItem(
                service_id=service.id,
                quantity=item.quantity,
                unit_price=service.price,
                custom_message=item.custom_message,
            )
        )

    db_order = Order(
        deceased_id=order.deceased_id,
        customer_email=order.customer_email,
        customer_name=order.customer_name,
        total_amount=total_amount,
        items=order_items,
    )

    session.add(db_order)
    session.commit()
    session.refresh(db_order)
    return db_order


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    session: Session = Depends(get_session),
):
    """Get order details (public - no auth required but limited info)"""
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )
    return order
