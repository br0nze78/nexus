from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from ..models import Deceased, DeceasedCreate, DeceasedResponse, DeceasedUpdate, User
from ..auth import get_current_user
from ..database import get_session
import qrcode
from io import BytesIO
import base64

router = APIRouter(prefix="/api/b2b/deceased", tags=["B2B Deceased"])


@router.post("/", response_model=DeceasedResponse)
def create_deceased(
    deceased: DeceasedCreate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Create a new deceased profile"""
    db_deceased = Deceased(**deceased.dict(), user_id=current_user.id)
    session.add(db_deceased)
    session.commit()
    session.refresh(db_deceased)
    return db_deceased


@router.get("/", response_model=list[DeceasedResponse])
def list_deceased(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """List all deceased for current user"""
    deceased_list = session.exec(
        select(Deceased).where(Deceased.user_id == current_user.id)
    ).all()
    return deceased_list


@router.get("/{deceased_id}", response_model=DeceasedResponse)
def get_deceased(
    deceased_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Get deceased by ID"""
    deceased = session.get(Deceased, deceased_id)
    if not deceased or deceased.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )
    return deceased


@router.put("/{deceased_id}", response_model=DeceasedResponse)
def update_deceased(
    deceased_id: int,
    deceased_update: DeceasedUpdate,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Update deceased profile"""
    deceased = session.get(Deceased, deceased_id)
    if not deceased or deceased.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )

    deceased_data = deceased_update.dict(exclude_unset=True)
    for key, value in deceased_data.items():
        setattr(deceased, key, value)
    deceased.update_timestamp()
    session.add(deceased)
    session.commit()
    session.refresh(deceased)
    return deceased


@router.delete("/{deceased_id}")
def delete_deceased(
    deceased_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Soft delete deceased (deactivate)"""
    deceased = session.get(Deceased, deceased_id)
    if not deceased or deceased.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )
    deceased.is_active = False
    deceased.update_timestamp()
    session.add(deceased)
    session.commit()
    return {"message": "Deceased deactivated"}


@router.get("/{deceased_id}/qrcode")
def generate_qrcode(
    deceased_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session),
):
    """Generate QR code for deceased"""
    deceased = session.get(Deceased, deceased_id)
    if not deceased or deceased.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Deceased not found",
        )

    qr_url = f"https://qrcode-defunti.it/d/{deceased.unique_code}"
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(qr_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    img_bytes = BytesIO()
    img.save(img_bytes, format="PNG")
    img_bytes.seek(0)
    img_base64 = base64.b64encode(img_bytes.getvalue()).decode()

    return {
        "deceased_id": deceased_id,
        "unique_code": deceased.unique_code,
        "qr_url": qr_url,
        "qr_code": f"data:image/png;base64,{img_base64}",
    }
