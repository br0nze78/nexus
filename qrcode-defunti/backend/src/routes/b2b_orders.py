from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from ..models import Order, OrderResponse, OrderUpdate, Deceased, User
from ..auth import get_current_user
from ..database import get_session

router = APIRouter(prefix="/api/b2b/orders", tags=["B2B Orders"])


@router.get("/", response_model=list[OrderResponse])
def list_orders(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """List all orders for user's deceased"""
    deceased_ids = [d.id for d in session.exec(
        select(Deceased).where(Deceased.user_id == current_user.id)
    ).all()]

    orders = session.exec(
        select(Order).where(Order.deceased_id.in_(deceased_ids))
    ).all()
    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get order by ID"""
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    deceased = session.get(Deceased, order.deceased_id)
    if not deceased or deceased.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized",
        )
    return order


@router.put("/{order_id}", response_model=OrderResponse)
def update_order(
    order_id: int,
    order_update: OrderUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Update order status"""
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    deceased = session.get(Deceased, order.deceased_id)
    if not deceased or deceased.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized",
        )

    order_data = order_update.dict(exclude_unset=True)
    for key, value in order_data.items():
        setattr(order, key, value)
    session.add(order)
    session.commit()
    session.refresh(order)
    return order
