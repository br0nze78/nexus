from fastapi import APIRouter, HTTPException, status, Depends
from sqlmodel import Session, select
from datetime import datetime
from ..models import Order, OrderStatus
from ..database import get_session
import uuid

router = APIRouter(prefix="/api/b2c/payments", tags=["B2C Payments"])


@router.post("/create-checkout-session/{order_id}")
def create_checkout_session(
    order_id: int,
    session: Session = Depends(get_session),
):
    """Create a mock Stripe checkout session"""
    order = session.get(Order, order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    if order.status != OrderStatus.PENDING:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order has already been processed",
        )

    # Mock Stripe payment ID
    mock_payment_id = f"stripe_mock_{uuid.uuid4().hex[:12]}"

    return {
        "session_id": mock_payment_id,
        "order_id": order_id,
        "amount": order.total_amount,
        "currency": "EUR",
        "customer_email": order.customer_email,
        "redirect_url": f"http://localhost:3000/checkout/{mock_payment_id}",
    }


@router.post("/confirm-payment/{session_id}")
def confirm_payment(
    session_id: str,
    session: Session = Depends(get_session),
):
    """Mock Stripe payment confirmation"""
    orders = session.exec(
        select(Order)
    ).all()

    order = None
    for o in orders:
        if o.stripe_payment_id == session_id:
            order = o
            break

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Simulate payment success
    order.status = OrderStatus.PAID
    order.payment_method = "stripe"
    order.stripe_payment_id = session_id
    order.paid_at = datetime.utcnow()

    session.add(order)
    session.commit()
    session.refresh(order)

    return {
        "status": "success",
        "order_id": order.id,
        "payment_id": session_id,
        "amount": order.total_amount,
        "message": "Pagamento completato con successo (mock)",
    }


@router.get("/session-status/{session_id}")
def get_session_status(
    session_id: str,
    session: Session = Depends(get_session),
):
    """Get payment session status"""
    orders = session.exec(
        select(Order)
    ).all()

    order = None
    for o in orders:
        if o.stripe_payment_id == session_id:
            order = o
            break

    if not order:
        return {
            "status": "open",
            "payment_status": "unpaid",
        }

    return {
        "status": "complete" if order.status == OrderStatus.PAID else "open",
        "payment_status": "paid" if order.status == OrderStatus.PAID else "unpaid",
        "order_id": order.id,
        "amount": order.total_amount,
    }
