"""
Authentication & Devotee Profile routes.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import auth, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/me", response_model=schemas.UserOut)
def read_current_user(current_user: models.User = Depends(auth.get_current_user)):
    """Return the profile of the currently authenticated devotee user."""
    return current_user


@router.post("/sync", response_model=schemas.UserOut)
def sync_user_profile(
    payload: schemas.UserSync,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    """Update profile metadata (e.g. name, username) for current devotee."""
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()
    if payload.username is not None and payload.username.strip():
        new_username = payload.username.strip()
        existing = (
            db.query(models.User)
            .filter(models.User.username == new_username, models.User.id != current_user.id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username is already taken.",
            )
        current_user.username = new_username

    db.commit()
    db.refresh(current_user)
    return current_user
