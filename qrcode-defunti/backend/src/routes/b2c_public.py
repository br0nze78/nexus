from fastapi import APIRouter, HTTPException, status, Depends
from sqlmodel import Session, select
from ..models import Deceased, DeceasedPublic, Service
from ..database import get_session

router = APIRouter(prefix="/api/b2c", tags=["B2C Public"])


@router.get("/deceased/{unique_code}", response_model=DeceasedPublic)
def get_deceased_public(
    unique_code: str,
    session: Session = Depends(get_session),
):
    """Get deceased public profile via QR code"""
    deceased = session.exec(
        select(Deceased).where(Deceased.unique_code == unique_code)
    ).first()

    if not deceased or not deceased.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )
    return deceased


@router.get("/deceased/{unique_code}/services", response_model=list)
def get_deceased_services(
    unique_code: str,
    session: Session = Depends(get_session),
):
    """Get available services for deceased"""
    deceased = session.exec(
        select(Deceased).where(Deceased.unique_code == unique_code)
    ).first()

    if not deceased or not deceased.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )

    services = session.exec(
        select(Service).where(
            (Service.user_id == deceased.user_id) |
            (Service.user_id.is_(None))
        ).where(Service.is_available)
    ).all()

    return [
        {
            "id": s.id,
            "name": s.name,
            "category": s.category,
            "description": s.description,
            "price": s.price,
            "image_url": s.image_url,
        }
        for s in services
    ]
