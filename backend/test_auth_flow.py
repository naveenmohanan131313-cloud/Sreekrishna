"""
Comprehensive test script for SreeKrishna Sadhana Authentication & Multi-Tenancy Isolation.
Uses FastAPI TestClient to test endpoints in-memory with a temporary SQLite database.
"""
import os
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Set test environment
os.environ["JWT_SECRET"] = "test-sacred-key-krishna-2026-radhe-govinda-vrindavan"
TEST_DB_URL = "sqlite:///./test_sadhana.db"

# Remove old test db if exists
if os.path.exists("./test_sadhana.db"):
    os.remove("./test_sadhana.db")

from app.database import Base, get_db
from app.main import app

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

client = TestClient(app)

def run_tests():
    print("\n=== RUNNING AUTHENTICATION & MULTI-TENANCY TESTS ===\n")

    # 1. Health check
    res = client.get("/api/health")
    assert res.status_code == 200
    print("[PASS] Health check passed:", res.json())

    # 2. Register Devotee Arjuna
    reg_a = client.post("/api/auth/register", json={
        "email": "arjuna@pandava.org",
        "username": "arjuna",
        "password": "gitaPassword123",
        "full_name": "Nara Arjuna",
    })
    assert reg_a.status_code == 201, f"Reg A failed: {reg_a.text}"
    token_a = reg_a.json()["access_token"]
    user_a = reg_a.json()["user"]
    assert user_a["username"] == "arjuna"
    print("[PASS] Devotee Arjuna registered successfully. Token issued.")

    # 3. Duplicate registration check
    dup_res = client.post("/api/auth/register", json={
        "email": "arjuna@pandava.org",
        "username": "arjuna2",
        "password": "password123",
    })
    assert dup_res.status_code == 400
    print("[PASS] Duplicate email rejected properly (400 Bad Request).")

    # 4. Login Devotee Arjuna
    login_res = client.post("/api/auth/login", json={
        "username_or_email": "arjuna",
        "password": "gitaPassword123",
    })
    assert login_res.status_code == 200
    assert "access_token" in login_res.json()
    print("[PASS] Login with username succeeded.")

    # Login with email
    login_email_res = client.post("/api/auth/login", json={
        "username_or_email": "arjuna@pandava.org",
        "password": "gitaPassword123",
    })
    assert login_email_res.status_code == 200
    print("[PASS] Login with email succeeded.")

    # Invalid password login
    invalid_login = client.post("/api/auth/login", json={
        "username_or_email": "arjuna",
        "password": "wrongPassword",
    })
    assert invalid_login.status_code == 401
    print("[PASS] Invalid password rejected properly (401 Unauthorized).")

    # 5. Profile check /api/auth/me
    me_res = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token_a}"})
    assert me_res.status_code == 200
    assert me_res.json()["username"] == "arjuna"
    print("[PASS] /api/auth/me returned authenticated profile for Arjuna.")

    # 6. Unauthenticated access blocked
    unauth_day = client.get("/api/days/2026-08-25")
    assert unauth_day.status_code == 401
    print("[PASS] Protected route /api/days rejected unauthenticated request (401).")

    # 7. Arjuna creates activities and offering for today
    auth_headers_a = {"Authorization": f"Bearer {token_a}"}
    act_a1 = client.post("/api/activities/2026-08-25", json={
        "title": "Chant 16 Rounds of Hare Krishna Mahamantra",
        "category": "spiritual",
        "notes": "Focused morning japa at Brahmamuhurta",
        "completed": True,
        "offered": True,
    }, headers=auth_headers_a)
    assert act_a1.status_code == 200
    act_a1_id = act_a1.json()["id"]

    act_a2 = client.post("/api/activities/2026-08-25", json={
        "title": "Read Srimad Bhagavad Gita Chapter 9",
        "category": "study",
        "notes": "Raja Vidya Raja Guhya Yoga",
        "completed": True,
        "offered": True,
    }, headers=auth_headers_a)
    assert act_a2.status_code == 200

    # Arjuna submits end-of-day offering
    offering_a = client.post("/api/days/2026-08-25/offering", json={
        "reflection": "Surrendering all results of today to the lotus feet of Krishna.",
        "gratitude": "Grateful for peaceful japa and clarity of mind.",
        "shortcomings": "A few moments of distraction during afternoon work.",
    }, headers=auth_headers_a)
    assert offering_a.status_code == 200
    assert offering_a.json()["is_offered"] is True
    print("[PASS] Arjuna created 2 activities and completed end-of-day offering.")

    # 8. Register Devotee Radha
    reg_b = client.post("/api/auth/register", json={
        "email": "radha@vrindavan.org",
        "username": "radharani",
        "password": "premaPassword123",
        "full_name": "Srimati Radharani",
    })
    assert reg_b.status_code == 201
    token_b = reg_b.json()["access_token"]
    auth_headers_b = {"Authorization": f"Bearer {token_b}"}
    print("[PASS] Devotee Radha registered successfully.")

    # 9. Verify Multi-Tenancy Data Isolation
    day_b = client.get("/api/days/2026-08-25", headers=auth_headers_b)
    assert day_b.status_code == 200
    assert len(day_b.json()["activities"]) == 0, "Radha should see 0 activities initially!"
    assert day_b.json()["offering"]["is_offered"] is False, "Radha's offering should not be marked as offered yet!"
    print("[PASS] Data Isolation verified: Radha cannot see Arjuna's activities or offering.")

    # Verify Radha cannot update Arjuna's activity
    hacked_act = client.patch(f"/api/activities/{act_a1_id}", json={
        "title": "Malicious edit attempt"
    }, headers=auth_headers_b)
    assert hacked_act.status_code == 404
    print("[PASS] Access Control verified: Cross-user activity modification prevented (404).")

    # Radha adds her own activity
    act_b = client.post("/api/activities/2026-08-25", json={
        "title": "Prepare evening flower garlands for Sri Krishna",
        "category": "spiritual",
        "notes": "Fresh jasmine and tulasi leaves",
        "completed": True,
        "offered": True,
    }, headers=auth_headers_b)
    assert act_b.status_code == 200

    day_b_after = client.get("/api/days/2026-08-25", headers=auth_headers_b)
    assert len(day_b_after.json()["activities"]) == 1
    assert day_b_after.json()["activities"][0]["title"] == "Prepare evening flower garlands for Sri Krishna"

    day_a_after = client.get("/api/days/2026-08-25", headers=auth_headers_a)
    assert len(day_a_after.json()["activities"]) == 2
    print("[PASS] Devotee Radha and Arjuna both have independent Sadhana logs.")

    test_engine.dispose()
    if os.path.exists("./test_sadhana.db"):
        try:
            os.remove("./test_sadhana.db")
        except Exception:
            pass

    print("\n=== ALL AUTHENTICATION AND DATA ISOLATION TESTS PASSED! ===\n")

if __name__ == "__main__":
    run_tests()
