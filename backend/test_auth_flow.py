"""
Comprehensive test script for SreeKrishna Sadhana Authentication & Multi-Tenancy Isolation.
Tests Firebase token verification, devotee auto-provisioning, profile synchronization,
and multi-tenant Sadhana day/activity isolation.
"""
import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

TEST_DB_URL = "sqlite:///./test_sadhana.db"

if os.path.exists("./test_sadhana.db"):
    try:
        os.remove("./test_sadhana.db")
    except Exception:
        pass

from app.database import Base, get_db
from app.main import app
from app import auth

test_engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)

Base.metadata.create_all(bind=test_engine)

def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

# Mock Firebase token verification for testing
MOCK_TOKENS = {
    "firebase_token_arjuna": {
        "uid": "fb_uid_arjuna_108",
        "email": "arjuna@pandava.org",
        "name": "Nara Arjuna",
    },
    "firebase_token_radha": {
        "uid": "fb_uid_radha_108",
        "email": "radha@vrindavan.org",
        "name": "Srimati Radharani",
    },
}

def mock_verify_firebase_token(token: str):
    return MOCK_TOKENS.get(token, None)

auth.verify_firebase_token = mock_verify_firebase_token

client = TestClient(app)

def run_tests():
    print("\n=== RUNNING FIREBASE AUTHENTICATION & MULTI-TENANCY TESTS ===\n")

    # 1. Health check
    res = client.get("/api/health")
    assert res.status_code == 200
    print("[PASS] Health check passed successfully.")

    # 2. Unauthenticated access blocked on protected routes
    unauth_day = client.get("/api/days/2026-08-25")
    assert unauth_day.status_code == 401
    print("[PASS] Protected route /api/days rejected unauthenticated request (401).")

    # 3. Devotee Arjuna auto-provisioning via Firebase token
    headers_arjuna = {"Authorization": "Bearer firebase_token_arjuna"}
    me_a = client.get("/api/auth/me", headers=headers_arjuna)
    assert me_a.status_code == 200
    user_a = me_a.json()
    assert user_a["email"] == "arjuna@pandava.org"
    assert user_a["firebase_uid"] == "fb_uid_arjuna_108"
    print("[PASS] Devotee Arjuna auto-provisioned successfully from Firebase token.")

    # 4. Sync profile metadata
    sync_res = client.post(
        "/api/auth/sync",
        json={"full_name": "Partha Arjuna", "username": "dhananjaya"},
        headers=headers_arjuna,
    )
    assert sync_res.status_code == 200
    assert sync_res.json()["full_name"] == "Partha Arjuna"
    assert sync_res.json()["username"] == "dhananjaya"
    print("[PASS] Devotee Arjuna profile synced successfully.")

    # 5. Arjuna creates activities and offering for today
    act_a1 = client.post(
        "/api/activities/2026-08-25",
        json={
            "title": "Chant 16 Rounds of Hare Krishna Mahamantra",
            "category": "spiritual",
            "notes": "Focused morning japa at Brahmamuhurta",
            "completed": True,
            "offered": True,
        },
        headers=headers_arjuna,
    )
    assert act_a1.status_code == 200
    act_a1_id = act_a1.json()["id"]

    act_a2 = client.post(
        "/api/activities/2026-08-25",
        json={
            "title": "Read Srimad Bhagavad Gita Chapter 9",
            "category": "study",
            "notes": "Raja Vidya Raja Guhya Yoga",
            "completed": True,
            "offered": True,
        },
        headers=headers_arjuna,
    )
    assert act_a2.status_code == 200

    offering_a = client.post(
        "/api/days/2026-08-25/offering",
        json={
            "reflection": "Surrendering all results of today to the lotus feet of Krishna.",
            "gratitude": "Grateful for peaceful japa and clarity of mind.",
            "shortcomings": "A few moments of distraction during afternoon work.",
        },
        headers=headers_arjuna,
    )
    assert offering_a.status_code == 200
    assert offering_a.json()["is_offered"] is True
    print("[PASS] Arjuna created 2 activities and completed end-of-day offering.")

    # 6. Devotee Radha signs in
    headers_radha = {"Authorization": "Bearer firebase_token_radha"}
    me_b = client.get("/api/auth/me", headers=headers_radha)
    assert me_b.status_code == 200
    print("[PASS] Devotee Radha authenticated.")

    # 7. Verify Multi-Tenancy Data Isolation
    day_b = client.get("/api/days/2026-08-25", headers=headers_radha)
    assert day_b.status_code == 200
    assert len(day_b.json()["activities"]) == 0, "Radha should see 0 activities initially!"
    assert day_b.json()["offering"]["is_offered"] is False
    print("[PASS] Data Isolation verified: Radha cannot see Arjuna's activities or offering.")

    # Verify cross-user modification is blocked
    hacked_act = client.patch(
        f"/api/activities/{act_a1_id}",
        json={"title": "Malicious edit attempt"},
        headers=headers_radha,
    )
    assert hacked_act.status_code == 404
    print("[PASS] Access Control verified: Cross-user activity modification prevented (404).")

    # Radha adds her own activity
    act_b = client.post(
        "/api/activities/2026-08-25",
        json={
            "title": "Prepare flower garlands for Sri Krishna",
            "category": "spiritual",
            "notes": "Fresh jasmine and tulasi leaves",
            "completed": True,
            "offered": True,
        },
        headers=headers_radha,
    )
    assert act_b.status_code == 200

    day_b_after = client.get("/api/days/2026-08-25", headers=headers_radha)
    assert len(day_b_after.json()["activities"]) == 1

    day_a_after = client.get("/api/days/2026-08-25", headers=headers_arjuna)
    assert len(day_a_after.json()["activities"]) == 2
    print("[PASS] Devotees Radha and Arjuna both have isolated, persistent Sadhana logs.")

    test_engine.dispose()
    if os.path.exists("./test_sadhana.db"):
        try:
            os.remove("./test_sadhana.db")
        except Exception:
            pass

    print("\n=== ALL FIREBASE AUTHENTICATION & DATA ISOLATION TESTS PASSED! ===\n")

if __name__ == "__main__":
    run_tests()

