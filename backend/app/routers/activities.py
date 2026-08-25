"""Routes for individual activities within a day."""
from datetime import date as date_type
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import auth, crud, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/activities", tags=["activities"])


@router.post("/{the_date}", response_model=schemas.ActivityOut)
def create_activity(
    the_date: date_type,
    activity: schemas.ActivityCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return crud.add_activity(db, current_user.id, the_date, activity)


@router.patch("/{activity_id}", response_model=schemas.ActivityOut)
def patch_activity(
    activity_id: int,
    activity: schemas.ActivityUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    updated = crud.update_activity(db, current_user.id, activity_id, activity)
    if not updated:
        raise HTTPException(status_code=404, detail="Activity not found")
    return updated


@router.delete("/{activity_id}")
def remove_activity(
    activity_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    ok = crud.delete_activity(db, current_user.id, activity_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Activity not found")
    return {"ok": True}
