"""
Comprehensive verification test suite for SemOS Backend API.
Tests Tasks, Subjects, Deadlines, Daily Reviews, Summary Stats, and CORS.
"""

from fastapi.testclient import TestClient
from main import app
import database

# Initialize database
database.init_db()
client = TestClient(app)


def test_health():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"
    print("[PASS] GET / (Health Check)")


def test_cors():
    res = client.get("/", headers={"Origin": "http://localhost:5173"})
    assert res.status_code == 200
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"
    print("[PASS] CORS configuration")


def test_tasks_crud():
    # 1. List
    res = client.get("/api/tasks")
    assert res.status_code == 200
    tasks = res.json()
    assert len(tasks) >= 8

    # 2. Create
    payload = {
        "title": "Build full-stack SemOS test suite",
        "subjectId": "cs301",
        "priority": "high",
        "dueDate": "2026-10-29",
        "dueTime": "10:00 PM",
        "isToday": False,
        "type": "project",
        "estimatedMinutes": 60,
    }
    res = client.post("/api/tasks", json=payload)
    assert res.status_code == 201
    task_id = res.json()["id"]

    # 3. Update completion
    res = client.patch(f"/api/tasks/{task_id}", json={"completed": True})
    assert res.status_code == 200
    assert res.json()["completed"] is True

    # 4. Delete
    res = client.delete(f"/api/tasks/{task_id}")
    assert res.status_code == 200

    # 5. Verify 404
    res = client.delete(f"/api/tasks/{task_id}")
    assert res.status_code == 404
    print("[PASS] Tasks CRUD and validation")


def test_subjects_endpoints():
    # 1. List
    res = client.get("/api/subjects")
    assert res.status_code == 200
    subs = res.json()
    assert len(subs) >= 5
    assert any(s["code"] == "CS 301" for s in subs)

    # 2. Create subject
    new_sub = {
        "id": "chem101",
        "code": "CHEM 101",
        "name": "General Chemistry I",
        "instructor": "Dr. Sarah Paul",
        "credits": 4,
        "color": "#ffffff",
        "room": "Science Hall 204",
        "semesterProgress": 40,
    }
    res = client.post("/api/subjects", json=new_sub)
    assert res.status_code == 201

    # 3. Update subject
    res = client.patch("/api/subjects/chem101", json={"instructor": "Dr. Sarah Paul (Updated)"})
    assert res.status_code == 200
    assert res.json()["instructor"] == "Dr. Sarah Paul (Updated)"

    # 4. Delete subject
    res = client.delete("/api/subjects/chem101")
    assert res.status_code == 200

    print(f"[PASS] Subjects CRUD (List, Create, Update, Delete verified)")


def test_deadlines_endpoints():
    res = client.get("/api/deadlines")
    assert res.status_code == 200
    deadlines = res.json()
    assert len(deadlines) >= 4

    # Create new deadline
    dl_payload = {
        "title": "CS 301 Final Project Defense",
        "subjectId": "cs301",
        "dueDate": "Dec 10",
        "dueTime": "2:00 PM",
        "daysRemaining": 45,
        "weight": "35% of Grade",
        "type": "project",
    }
    res = client.post("/api/deadlines", json=dl_payload)
    assert res.status_code == 201
    dl_id = res.json()["id"]

    # Delete deadline
    res = client.delete(f"/api/deadlines/{dl_id}")
    assert res.status_code == 200
    print("[PASS] Deadlines endpoints")


def test_daily_review_endpoints():
    res = client.get("/api/review")
    assert res.status_code == 200
    review = res.json()
    assert review is not None

    # Post review
    new_review = {
        "date": "2026-10-28",
        "reflectionText": "Completed FastAPI backend architecture and integrated with frontend.",
        "focusScore": 98,
        "deepFocusHours": 5.0,
        "streakDays": 5,
        "onTimeRate": 96,
    }
    res = client.post("/api/review", json=new_review)
    assert res.status_code == 200
    assert res.json()["reflectionText"] == new_review["reflectionText"]
    print("[PASS] Daily Review endpoints")


def test_summary_stats():
    res = client.get("/api/summary")
    assert res.status_code == 200
    data = res.json()
    assert "tasksToday" in data
    assert "completedThisWeek" in data
    assert "overdueCount" in data
    assert "upcomingDeadlines" in data
    print("[PASS] Summary / Analytics stats endpoint")


if __name__ == "__main__":
    print("Testing SemOS Complete Backend API...")
    test_health()
    test_cors()
    test_tasks_crud()
    test_subjects_endpoints()
    test_deadlines_endpoints()
    test_daily_review_endpoints()
    test_summary_stats()
    print("\nALL BACKEND API TESTS PASSED SUCCESSFULLY!")
