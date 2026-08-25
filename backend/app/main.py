"""
SreeKrishna Sadhana — backend entry point.

"Whatever you do, whatever you eat, whatever you offer or give away,
whatever austerities you perform - do that, O Kaunteya, as an offering to Me."
                                                          — Bhagavad Gita 9.27
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os

from .database import Base, engine
from . import models  # Ensures all models are registered with Base metadata
from .routers import days, activities, auth

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SreeKrishna Sadhana API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", os.getenv("FRONTEND_ORIGIN", "https://sreekrishna-bice.vercel.app")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(days.router)
app.include_router(activities.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "message": "Om Namo Narayanaya 🪷"}
