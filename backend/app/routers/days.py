"""Routes for reading/writing a whole Day (the calendar + diary view)."""
from datetime import date as date_type
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import auth, crud, models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/days", tags=["days"])


@router.get("/{the_date}", response_model=schemas.DayOut)
def read_day(
    the_date: date_type,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch (or lazily create) a day, with all its activities and offering for current user."""
    return crud.get_or_create_day(db, current_user.id, the_date)


@router.put("/{the_date}/notes", response_model=schemas.DayOut)
def update_notes(
    the_date: date_type,
    payload: schemas.DayNotesUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return crud.update_day_notes(db, current_user.id, the_date, payload.notes)


@router.get("/summary/{year}/{month}", response_model=list[schemas.DaySummary])
def read_month_summary(
    year: int,
    month: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Used to paint dots on the calendar for a given month."""
    return crud.month_summary(db, current_user.id, year, month)


@router.post("/{the_date}/offering", response_model=schemas.OfferingOut)
def submit_offering(
    the_date: date_type,
    payload: schemas.OfferingUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """The end-of-day ritual: surrender the whole day to Krishna."""
    return crud.submit_offering(db, current_user.id, the_date, payload)


@router.post("/{the_date}/offer-all", response_model=schemas.DayOut)
def offer_all_activities(
    the_date: date_type,
    offered: bool = True,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    """Quickly mark every activity of the day as offered (or un-offered)."""
    return crud.toggle_offer_all(db, current_user.id, the_date, offered)
