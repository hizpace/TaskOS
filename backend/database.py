"""
SemOS SQLite Database Management & Data Access Layer
===================================================
Provides persistent local storage using Python's built-in sqlite3.
Handles automatic schema creation and seed data initialization.
"""

import os
from pathlib import Path
import sqlite3
from typing import Any, Dict, List, Optional

# Database file location: SemOS/backend/sem_os.db
DB_FILE = Path(__file__).parent / "sem_os.db"


def get_connection() -> sqlite3.Connection:
    """Creates a database connection with dict-like row access."""
    conn = sqlite3.connect(str(DB_FILE))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def init_db():
    """Initializes tables and seeds initial mock data if tables are empty."""
    conn = get_connection()
    cursor = conn.cursor()

    # 1. Subjects table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS subjects (
            id TEXT PRIMARY KEY,
            code TEXT NOT NULL,
            name TEXT NOT NULL,
            instructor TEXT NOT NULL,
            credits INTEGER NOT NULL,
            color TEXT NOT NULL,
            room TEXT,
            semesterProgress INTEGER DEFAULT 65
        );
    """)

    # 2. Tasks table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            subjectId TEXT NOT NULL,
            priority TEXT NOT NULL,
            dueTime TEXT NOT NULL,
            dueDate TEXT NOT NULL,
            isToday INTEGER NOT NULL DEFAULT 0,
            completed INTEGER NOT NULL DEFAULT 0,
            type TEXT NOT NULL,
            estimatedMinutes INTEGER DEFAULT 30,
            FOREIGN KEY (subjectId) REFERENCES subjects(id) ON DELETE CASCADE
        );
    """)

    # 3. Deadlines table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS deadlines (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            subjectId TEXT NOT NULL,
            dueDate TEXT NOT NULL,
            dueTime TEXT,
            daysRemaining INTEGER NOT NULL,
            weight TEXT NOT NULL,
            type TEXT NOT NULL,
            FOREIGN KEY (subjectId) REFERENCES subjects(id) ON DELETE CASCADE
        );
    """)

    # 4. Daily Reviews table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS daily_reviews (
            date TEXT PRIMARY KEY,
            reflectionText TEXT NOT NULL,
            focusScore INTEGER DEFAULT 100,
            deepFocusHours REAL DEFAULT 4.5,
            streakDays INTEGER DEFAULT 4,
            onTimeRate INTEGER DEFAULT 94,
            updatedAt TEXT NOT NULL
        );
    """)

    conn.commit()

    # Seed initial data if subjects table is empty
    cursor.execute("SELECT COUNT(*) FROM subjects;")
    if cursor.fetchone()[0] == 0:
        seed_data(conn)

    conn.close()


def seed_data(conn: sqlite3.Connection):
    """Populates the database with initial semester mock data."""
    cursor = conn.cursor()

    # Initial subjects (minimalistic monochrome palette)
    initial_subjects = [
        ('cs301', 'CS 301', 'Operating Systems & Kernels', 'Dr. Aris Thorne', 4, '#ffffff', 'Hall B-104', 68),
        ('math240', 'MATH 240', 'Linear Algebra & SVD', 'Prof. Elena Rostova', 3, '#e4e4e7', 'Math Building 302', 72),
        ('cs340', 'CS 340', 'Algorithms & Complexity', 'Dr. Marcus Vance', 4, '#d4d4d8', 'Turing Lab 2', 60),
        ('eng210', 'ENG 210', 'Technical Writing & Ethics', 'Dr. Clara Higgins', 2, '#a1a1aa', 'Humanities Wing 110', 80),
        ('phys150', 'PHYS 150', 'Modern Electromagnetism', 'Prof. David Chen', 3, '#71717a', 'Physics Lecture Hall A', 55),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO subjects (id, code, name, instructor, credits, color, room, semesterProgress) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        initial_subjects
    )

    # Initial tasks
    initial_tasks = [
        ('task-1', 'Implement virtual memory pager for Lab 4', 'cs301', 'high', '5:00 PM', '2026-10-26', 1, 0, 'lab', 90),
        ('task-2', 'Read Chapter 6: Eigenvalues and SVD decomposition', 'math240', 'medium', '7:30 PM', '2026-10-26', 1, 1, 'reading', 45),
        ('task-3', 'Draft research proposal abstract for term paper', 'eng210', 'high', '9:00 PM', '2026-10-26', 1, 0, 'assignment', 60),
        ('task-4', 'Solve dynamic programming problem set (ex. 4.1 - 4.8)', 'cs340', 'medium', '11:59 PM', '2026-10-26', 1, 0, 'revision', 75),
        ('task-5', 'Review Fourier transform lecture slides & quiz notes', 'phys150', 'low', '3:00 PM', '2026-10-26', 1, 1, 'revision', 30),
        ('task-6', 'Configure POSIX thread synchronization locks', 'cs301', 'medium', '4:00 PM', '2026-10-27', 0, 0, 'lab', 60),
        ('task-7', 'Submit weekly lab quiz on Canvas portal', 'phys150', 'high', '11:59 PM', '2026-10-25', 0, 1, 'exam', 20),
        ('task-8', 'Annotate IEEE spectrum article for ethics seminar', 'eng210', 'low', '12:00 PM', '2026-10-24', 0, 1, 'reading', 40),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO tasks (id, title, subjectId, priority, dueTime, dueDate, isToday, completed, type, estimatedMinutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        initial_tasks
    )

    # Initial deadlines
    initial_deadlines = [
        ('dead-1', 'Kernel Memory Allocator Milestone', 'cs301', 'Oct 28', '11:59 PM', 2, '25% of Grade', 'project'),
        ('dead-2', 'Linear Algebra Midterm Exam #2', 'math240', 'Oct 30', '10:00 AM', 4, '20% of Grade', 'exam'),
        ('dead-3', 'Graph Theory Problem Set 4', 'cs340', 'Nov 02', '5:00 PM', 7, '10% of Grade', 'assignment'),
        ('dead-4', 'Technical Whitepaper Final Draft', 'eng210', 'Nov 06', '11:59 PM', 11, '30% of Grade', 'paper'),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO deadlines (id, title, subjectId, dueDate, dueTime, daysRemaining, weight, type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        initial_deadlines
    )

    # Initial daily review
    cursor.execute("""
        INSERT OR IGNORE INTO daily_reviews (date, reflectionText, focusScore, deepFocusHours, streakDays, onTimeRate, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (
        '2026-10-26',
        'Made solid progress on the CS 301 memory pager. Need to finish dynamic programming problems tomorrow before noon.',
        100,
        4.5,
        4,
        94,
        '2026-10-26T21:00:00'
    ))

    conn.commit()


# ------------------------------------------------------------------------------
# CRUD Operations
# ------------------------------------------------------------------------------

def _row_to_task(row: sqlite3.Row) -> Dict[str, Any]:
    """Converts a SQLite task row into a frontend-compatible Task dict."""
    return {
        "id": row["id"],
        "title": row["title"],
        "subjectId": row["subjectId"],
        "priority": row["priority"],
        "dueTime": row["dueTime"],
        "dueDate": row["dueDate"],
        "isToday": bool(row["isToday"]),
        "completed": bool(row["completed"]),
        "type": row["type"],
        "estimatedMinutes": row["estimatedMinutes"],
    }


def get_all_tasks(
    subject_id: Optional[str] = None,
    priority: Optional[str] = None,
    completed: Optional[bool] = None,
    is_today: Optional[bool] = None,
) -> List[Dict[str, Any]]:
    conn = get_connection()
    query = "SELECT * FROM tasks WHERE 1=1"
    params = []

    if subject_id:
        query += " AND subjectId = ?"
        params.append(subject_id)
    if priority:
        query += " AND priority = ?"
        params.append(priority)
    if completed is not None:
        query += " AND completed = ?"
        params.append(1 if completed else 0)
    if is_today is not None:
        query += " AND isToday = ?"
        params.append(1 if is_today else 0)

    query += " ORDER BY isToday DESC, completed ASC, dueDate ASC;"
    cursor = conn.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_task(row) for row in rows]


def get_task_by_id(task_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
    row = cursor.fetchone()
    conn.close()
    return _row_to_task(row) if row else None


def insert_task(task_data: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_connection()
    conn.execute("""
        INSERT INTO tasks (id, title, subjectId, priority, dueTime, dueDate, isToday, completed, type, estimatedMinutes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        task_data["id"],
        task_data["title"],
        task_data["subjectId"],
        task_data["priority"],
        task_data.get("dueTime") or "",
        task_data.get("dueDate") or "",
        1 if task_data.get("isToday", False) else 0,
        1 if task_data.get("completed", False) else 0,
        task_data.get("type", "assignment"),
        task_data.get("estimatedMinutes", None),
    ))
    conn.commit()
    conn.close()
    return get_task_by_id(task_data["id"])


def update_task_fields(task_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
    if not cursor.fetchone():
        conn.close()
        return None

    set_clauses = []
    params = []
    for key, value in updates.items():
        if key in ("isToday", "completed"):
            set_clauses.append(f"{key} = ?")
            params.append(1 if value else 0)
        elif key in ("title", "subjectId", "priority", "dueTime", "dueDate", "type", "estimatedMinutes"):
            set_clauses.append(f"{key} = ?")
            params.append(value)

    if set_clauses:
        params.append(task_id)
        conn.execute(f"UPDATE tasks SET {', '.join(set_clauses)} WHERE id = ?", params)
        conn.commit()

    conn.close()
    return get_task_by_id(task_id)


def delete_task_by_id(task_id: str) -> Optional[Dict[str, Any]]:
    task = get_task_by_id(task_id)
    if not task:
        return None

    conn = get_connection()
    conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()
    return task


# ------------------------------------------------------------------------------
# Subjects CRUD
# ------------------------------------------------------------------------------

def get_all_subjects() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM subjects ORDER BY code ASC;")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def insert_subject(subject_data: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_connection()
    conn.execute("""
        INSERT INTO subjects (id, code, name, instructor, credits, color, room, semesterProgress)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        subject_data["id"],
        subject_data["code"],
        subject_data["name"],
        subject_data["instructor"],
        subject_data["credits"],
        subject_data["color"],
        subject_data.get("room"),
        subject_data.get("semesterProgress", 65),
    ))
    conn.commit()
    conn.close()
    return subject_data


def get_subject_by_id(subject_id: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM subjects WHERE id = ?;", (subject_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def update_subject_fields(subject_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM subjects WHERE id = ?", (subject_id,))
    if not cursor.fetchone():
        conn.close()
        return None

    set_clauses = []
    params = []
    for key, value in updates.items():
        if key in ("code", "name", "instructor", "credits", "color", "room", "semesterProgress"):
            set_clauses.append(f"{key} = ?")
            params.append(value)

    if set_clauses:
        params.append(subject_id)
        conn.execute(f"UPDATE subjects SET {', '.join(set_clauses)} WHERE id = ?", params)
        conn.commit()

    conn.close()
    return get_subject_by_id(subject_id)


def delete_subject_by_id(subject_id: str) -> Optional[Dict[str, Any]]:
    subject = get_subject_by_id(subject_id)
    if not subject:
        return None

    conn = get_connection()
    conn.execute("DELETE FROM subjects WHERE id = ?", (subject_id,))
    conn.commit()
    conn.close()
    return subject


# ------------------------------------------------------------------------------
# Deadlines CRUD
# ------------------------------------------------------------------------------

def get_all_deadlines() -> List[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM deadlines ORDER BY daysRemaining ASC;")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


def insert_deadline(deadline_data: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_connection()
    conn.execute("""
        INSERT INTO deadlines (id, title, subjectId, dueDate, dueTime, daysRemaining, weight, type)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        deadline_data["id"],
        deadline_data["title"],
        deadline_data["subjectId"],
        deadline_data["dueDate"],
        deadline_data.get("dueTime", "11:59 PM"),
        deadline_data["daysRemaining"],
        deadline_data["weight"],
        deadline_data["type"],
    ))
    conn.commit()
    conn.close()
    return deadline_data


def delete_deadline_by_id(deadline_id: str) -> bool:
    conn = get_connection()
    cursor = conn.execute("DELETE FROM deadlines WHERE id = ?", (deadline_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


# ------------------------------------------------------------------------------
# Daily Reviews CRUD
# ------------------------------------------------------------------------------

def get_review_for_date(date_str: str) -> Optional[Dict[str, Any]]:
    conn = get_connection()
    cursor = conn.execute("SELECT * FROM daily_reviews WHERE date = ?", (date_str,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None


def upsert_review(review_data: Dict[str, Any]) -> Dict[str, Any]:
    conn = get_connection()
    conn.execute("""
        INSERT INTO daily_reviews (date, reflectionText, focusScore, deepFocusHours, streakDays, onTimeRate, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(date) DO UPDATE SET
            reflectionText = excluded.reflectionText,
            focusScore = excluded.focusScore,
            deepFocusHours = excluded.deepFocusHours,
            streakDays = excluded.streakDays,
            onTimeRate = excluded.onTimeRate,
            updatedAt = excluded.updatedAt;
    """, (
        review_data["date"],
        review_data["reflectionText"],
        review_data.get("focusScore", 100),
        review_data.get("deepFocusHours", 4.5),
        review_data.get("streakDays", 4),
        review_data.get("onTimeRate", 94),
        review_data.get("updatedAt", "2026-10-26T21:00:00"),
    ))
    conn.commit()
    conn.close()
    return review_data


# ------------------------------------------------------------------------------
# Aggregated Metrics / Summary Stats
# ------------------------------------------------------------------------------

def get_summary_stats() -> Dict[str, Any]:
    conn = get_connection()
    cursor = conn.cursor()

    # Tasks stats
    cursor.execute("SELECT COUNT(*) FROM tasks WHERE isToday = 1;")
    tasks_today_total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM tasks WHERE isToday = 1 AND completed = 1;")
    tasks_today_completed = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM tasks WHERE completed = 1;")
    completed_this_week = cursor.fetchone()[0]

    # Overdue tasks (due before today and not completed)
    today_str = "2026-10-26"
    cursor.execute("SELECT COUNT(*) FROM tasks WHERE completed = 0 AND dueDate != '' AND dueDate IS NOT NULL AND dueDate < ?;", (today_str,))
    overdue_count = cursor.fetchone()[0]

    # Upcoming deadlines
    cursor.execute("SELECT COUNT(*), MIN(daysRemaining) FROM deadlines;")
    dl_row = cursor.fetchone()
    deadlines_count = dl_row[0] or 0
    nearest_days = dl_row[1] if dl_row[1] is not None else 0

    conn.close()

    return {
        "tasksToday": {
            "total": tasks_today_total,
            "completed": tasks_today_completed,
            "remaining": tasks_today_total - tasks_today_completed,
        },
        "completedThisWeek": completed_this_week,
        "overdueCount": overdue_count,
        "upcomingDeadlines": {
            "count": deadlines_count,
            "nearestDays": nearest_days,
        },
    }
