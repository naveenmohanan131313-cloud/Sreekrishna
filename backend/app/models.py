"""
SQLAlchemy models.

A Day is the central unit of the Sadhana (one offering, made of many acts).
Each Day holds many Activities, plus a single end-of-day Offering (the
reflection where the whole day is surrendered to Krishna).
"""
from sqlalchemy import Column, Integer, String, Boolean, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime

from .database import Base


class Day(Base):
    __tablename__ = "days"

    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, unique=True, index=True, nullable=False)

    # Free-form personal diary notes for the day.
    notes = Column(Text, default="")

    activities = relationship(
        "Activity", back_populates="day", cascade="all, delete-orphan"
    )
    offering = relationship(
        "Offering", back_populates="day", uselist=False, cascade="all, delete-orphan"
    )


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    day_id = Column(Integer, ForeignKey("days.id"), nullable=False)

    title = Column(String, nullable=False)
    category = Column(String, default="general")  # study, work, exercise, family, personal, spiritual, other
    notes = Column(Text, default="")
    completed = Column(Boolean, default=False)
    offered = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    day = relationship("Day", back_populates="activities")


class Offering(Base):
    """The end-of-day surrender: one reflection covering the whole day."""
    __tablename__ = "offerings"

    id = Column(Integer, primary_key=True, index=True)
    day_id = Column(Integer, ForeignKey("days.id"), unique=True, nullable=False)

    reflection = Column(Text, default="")       # free reflection on the day
    gratitude = Column(Text, default="")        # what I'm grateful for
    shortcomings = Column(Text, default="")      # mistakes, offered up honestly
    is_offered = Column(Boolean, default=False)  # has the day been formally offered
    offered_at = Column(DateTime, nullable=True)

    day = relationship("Day", back_populates="offering")
