"""
Authentication utilities for SreeKrishna Sadhana.
Handles Firebase ID Token verification, user auto-provisioning, and FastAPI dependencies.
"""
import os
import json
import logging
from typing import Optional, Dict, Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

try:
    import firebase_admin
    from firebase_admin import auth as fb_auth, credentials
    _has_firebase_admin = True
except ImportError:
    firebase_admin = None
    fb_auth = None
    credentials = None
    _has_firebase_admin = False

from . import models
from .database import get_db

logger = logging.getLogger("sadhana.auth")

# Initialize Firebase Admin SDK
FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "")
FIREBASE_SERVICE_ACCOUNT_JSON = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "")

_firebase_initialized = False

if _has_firebase_admin and firebase_admin:
    try:
        if not firebase_admin._apps:
            if FIREBASE_SERVICE_ACCOUNT_JSON:
                try:
                    cert_dict = json.loads(FIREBASE_SERVICE_ACCOUNT_JSON)
                    cred = credentials.Certificate(cert_dict)
                    firebase_admin.initialize_app(cred)
                    _firebase_initialized = True
                except Exception as e:
                    logger.warning("Failed to initialize Firebase Admin with service account JSON: %s", e)

            if not _firebase_initialized and FIREBASE_PROJECT_ID:
                firebase_admin.initialize_app(options={"projectId": FIREBASE_PROJECT_ID})
                _firebase_initialized = True
            elif not _firebase_initialized:
                try:
                    firebase_admin.initialize_app()
                    _firebase_initialized = True
                except Exception:
                    logger.info("Firebase Admin initialized without default credentials.")
    except Exception as init_err:
        logger.warning("Firebase Admin initialization notice: %s", init_err)

security = HTTPBearer(auto_error=False)


def verify_firebase_token(token: str) -> Optional[Dict[str, Any]]:
    """Verify Firebase ID token and return claims dictionary."""
    if not _has_firebase_admin or not fb_auth:
        logger.debug("firebase_admin package is not installed.")
        return None
    try:
        # Standard Firebase ID token verification
        decoded_token = fb_auth.verify_id_token(token, check_revoked=False)
        return decoded_token
    except Exception as e:
        logger.debug("Firebase token verification attempt failed: %s", e)
        return None



def get_or_create_devotee(db: Session, claims: Dict[str, Any]) -> models.User:
    """Find or auto-create a devotee User record from verified token claims."""
    uid = claims.get("uid") or claims.get("sub") or claims.get("user_id")
    email = claims.get("email") or f"{uid}@devotee.krishna"
    email_clean = email.strip().lower()
    name = claims.get("name") or claims.get("display_name") or email_clean.split("@")[0]

    # Look up by firebase_uid first
    user = db.query(models.User).filter(models.User.firebase_uid == uid).first()
    if user:
        if not user.is_active:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Devotee account is deactivated.",
            )
        return user

    # Look up by email
    user = db.query(models.User).filter(models.User.email == email_clean).first()
    if user:
        # Link existing user to firebase_uid
        user.firebase_uid = uid
        if not user.full_name and name:
            user.full_name = name
        db.commit()
        db.refresh(user)
        return user

    # Auto-provision new devotee user
    username = email_clean.split("@")[0]
    # Ensure username is reasonably unique if needed
    base_username = username
    counter = 1
    while db.query(models.User).filter(models.User.username == username).first():
        username = f"{base_username}_{counter}"
        counter += 1

    new_user = models.User(
        firebase_uid=uid,
        email=email_clean,
        username=username,
        full_name=name,
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


def get_current_user(
    auth_header: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> models.User:
    """Dependency: Extract and verify devotee user from Firebase Bearer token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or token expired",
        headers={"WWW-Authenticate": "Bearer"},
    )

    if not auth_header or not auth_header.credentials:
        raise credentials_exception

    token = auth_header.credentials
    claims = verify_firebase_token(token)

    if not claims:
        raise credentials_exception

    return get_or_create_devotee(db, claims)


def get_optional_user(
    auth_header: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: Session = Depends(get_db)
) -> Optional[models.User]:
    """Dependency: Return user if valid token present, else None."""
    if not auth_header or not auth_header.credentials:
        return None

    claims = verify_firebase_token(auth_header.credentials)
    if not claims:
        return None

    try:
        return get_or_create_devotee(db, claims)
    except Exception:
        return None
