"""Database access helpers, kept separate from route wiring for clarity."""
from datetime import date as date_type, datetime
from sqlalchemy.orm import Session
from sqlalchemy import extract

from . import models, schemas


def get_or_create_day(db: Session, the_date: date_type) -> models.Day:
    day = db.query(models.Day).filter(models.Day.date == the_date).first()
    if day:
        return day
    day = models.Day(date=the_date, notes="")
    db.add(day)
    db.commit()
    db.refresh(day)
    # Every day gets a waiting Offering record so the end-of-day ritual
    # always has somewhere to write to.
    offering = models.Offering(day_id=day.id)
    db.add(offering)
    db.commit()
    db.refresh(day)
    return day


def update_day_notes(db: Session, the_date: date_type, notes: str) -> models.Day:
    day = get_or_create_day(db, the_date)
    day.notes = notes
    db.commit()
    db.refresh(day)
    return day


def add_activity(db: Session, the_date: date_type, activity_in: schemas.ActivityCreate) -> models.Activity:
    day = get_or_create_day(db, the_date)
    activity = models.Activity(day_id=day.id, **activity_in.model_dump())
    db.add(activity)
    db.commit()
    db.refresh(activity)
    return activity


def update_activity(db: Session, activity_id: int, activity_in: schemas.ActivityUpdate):
    activity = db.query(models.Activity).filter(models.Activity.id == activity_id).first()
    if not activity:
        return None
    for field, value in activity_in.model_dump(exclude_unset=True).items():
        setattr(activity, field, value)
    db.commit()
    db.refresh(activity)
    return activity


def delete_activity(db: Session, activity_id: int) -> bool:
    activity = db.query(models.Activity).filter(models.Activity.id == activity_id).first()
    if not activity:
        return False
    db.delete(activity)
    db.commit()
    return True


def toggle_offer_all(db: Session, the_date: date_type, offered: bool):
    day = get_or_create_day(db, the_date)
    for activity in day.activities:
        activity.offered = offered
    db.commit()
    db.refresh(day)
    return day


def submit_offering(db: Session, the_date: date_type, offering_in: schemas.OfferingUpdate) -> models.Offering:
    day = get_or_create_day(db, the_date)
    offering = day.offering
    if not offering:
        offering = models.Offering(day_id=day.id)
        db.add(offering)
    offering.reflection = offering_in.reflection
    offering.gratitude = offering_in.gratitude
    offering.shortcomings = offering_in.shortcomings
    offering.is_offered = True
    offering.offered_at = datetime.utcnow()
    db.commit()
    db.refresh(offering)
    return offering


def month_summary(db: Session, year: int, month: int):
    days = (
        db.query(models.Day)
        .filter(extract("year", models.Day.date) == year)
        .filter(extract("month", models.Day.date) == month)
        .all()
    )
    summaries = []
    for day in days:
        summaries.append(
            schemas.DaySummary(
                date=day.date,
                activity_count=len(day.activities),
                offered_count=sum(1 for a in day.activities if a.offered),
                day_offered=bool(day.offering and day.offering.is_offered),
            )
        )
    return summaries
