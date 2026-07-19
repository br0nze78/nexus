from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from ..models import Service, ServiceCreate, ServiceResponse, ServiceUpdate, User
from ..auth import get_current_user
from ..database import get_session

router = APIRouter(prefix="/api/b2b/services", tags=["B2B Services"])


@router.get("/", response_model=list[ServiceResponse])
def list_services(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """List all available services for current user"""
    services = session.exec(
        select(Service).where(
            (Service.user_id == current_user.id) | (Service.user_id.is_(None))
        )
    ).all()
    return services


@router.post("/", response_model=ServiceResponse)
def create_service(
    service: ServiceCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Create a custom service for funeral home"""
    service_data = service.dict()
    service_data["user_id"] = current_user.id
    db_service = Service(**service_data)
    session.add(db_service)
    session.commit()
    session.refresh(db_service)
    return db_service


@router.get("/{service_id}", response_model=ServiceResponse)
def get_service(
    service_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get service by ID"""
    service = session.get(Service, service_id)
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )
    if service.user_id and service.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized",
        )
    return service


@router.put("/{service_id}", response_model=ServiceResponse)
def update_service(
    service_id: int,
    service_update: ServiceUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Update service"""
    service = session.get(Service, service_id)
    if not service or (service.user_id and service.user_id != current_user.id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )
    service_data = service_update.dict(exclude_unset=True)
    for key, value in service_data.items():
        setattr(service, key, value)
    session.add(service)
    session.commit()
    session.refresh(service)
    return service


@router.delete("/{service_id}")
def delete_service(
    service_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Delete service"""
    service = session.get(Service, service_id)
    if not service or (service.user_id and service.user_id != current_user.id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )
    session.delete(service)
    session.commit()
    return {"message": "Service deleted"}
