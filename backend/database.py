"""
SemOS / TaskOS SQLite Database Management & Data Access Layer
=============================================================
Provides persistent local storage using Python's built-in sqlite3.
Features WAL mode, resilient timeouts, safe connection cleanup,
and flexible schemas for flat task management.
"""

from contextlib import contextmanager
from datetime import datetime
import os
from pathlib import Path
import sqlite3
from typing import Any, Dict, List, Optional

# Database file location: SemOS/backend/sem_os.db
DB_FILE = Path(__file__).parent / "sem_os.db"


def get_connection() -> sqlite3.Connection:
    """Creates a database connection with WAL mode and resilient busy timeout."""
    conn = sqlite3.connect(str(DB_FILE), timeout=30.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode = WAL;")
    conn.execute("PRAGMA busy_timeout = 30000;")
    conn.execute("PRAGMA foreign_keys = OFF;")
    return conn


@contextmanager
def get_db():
    """Context manager for guaranteed connection closure and error safety."""
    conn = get_connection()
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    """Initializes tables and seeds initial mock data if tables are empty."""
    with get_db() as conn:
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

        # 2. Tasks table (flexible flat task structure)
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                subjectId TEXT DEFAULT 'general',
                priority TEXT NOT NULL DEFAULT 'medium',
                dueTime TEXT DEFAULT '',
                dueDate TEXT DEFAULT '',
                isToday INTEGER NOT NULL DEFAULT 1,
                completed INTEGER NOT NULL DEFAULT 0,
                completedAt TEXT DEFAULT '',
                type TEXT DEFAULT 'task',
                estimatedMinutes INTEGER DEFAULT 30
            );
        """)

        # Ensure completedAt column exists for existing DBs
        cursor.execute("PRAGMA table_info(tasks);")
        columns = [row[1] for row in cursor.fetchall()]
        if "completedAt" not in columns:
            cursor.execute("ALTER TABLE tasks ADD COLUMN completedAt TEXT DEFAULT '';")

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
                type TEXT NOT NULL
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

        # Ensure fallback 'general' project entry exists
        cursor.execute("""
            INSERT OR IGNORE INTO subjects (id, code, name, instructor, credits, color, room, semesterProgress)
            VALUES ('general', 'GEN', 'General Tasks', '', 0, '#000000', '', 100);
        """)

        conn.commit()

        # Seed initial data if subjects table is empty
        cursor.execute("SELECT COUNT(*) FROM subjects;")
        if cursor.fetchone()[0] <= 1:
            seed_data(conn)


def seed_data(conn: sqlite3.Connection):
    """Populates the database with initial semester mock data."""
    cursor = conn.cursor()

    # Initial projects (minimalistic monochrome palette)
    initial_subjects = [
        ('proj-work', 'WORK', 'Product Engineering & Specs', 'Engineering Lead', 4, '#ffffff', 'Main Office / Remote', 72),
        ('proj-personal', 'PERS', 'Personal Life & Self Care', 'Personal Focus', 3, '#e4e4e7', 'Home Workspace', 80),
        ('proj-side', 'DEV', 'Open Source SaaS Platform', 'Side Project', 4, '#d4d4d8', 'GitHub / Cloud Lab', 60),
        ('proj-health', 'HLTH', 'Fitness & Health Tracking', 'Wellness Coach', 2, '#a1a1aa', 'Gym & Outdoors', 65),
        ('proj-finance', 'FIN', 'Finance & Monthly Budgeting', 'Personal Admin', 3, '#71717a', 'Financial Portal', 90),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO subjects (id, code, name, instructor, credits, color, room, semesterProgress) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        initial_subjects
    )

    # Initial tasks
    initial_tasks = [
        ('task-1', 'Review Q4 product roadmap & architecture spec', 'proj-work', 'high', '5:00 PM', '2026-10-26', 1, 0, 'task', 90),
        ('task-2', 'Read Chapter 4: Designing Data-Intensive Applications', 'proj-personal', 'medium', '7:30 PM', '2026-10-26', 1, 1, 'task', 45),
        ('task-3', 'Schedule annual health checkup & dentist appointment', 'proj-health', 'high', '9:00 PM', '2026-10-26', 1, 0, 'task', 30),
        ('task-4', 'Optimize PostgreSQL index queries for API v2', 'proj-side', 'medium', '11:59 PM', '2026-10-26', 1, 0, 'task', 75),
        ('task-5', 'Review monthly budget and investment portfolio', 'proj-finance', 'low', '3:00 PM', '2026-10-26', 1, 1, 'task', 30),
        ('task-6', 'Prepare slide deck for Monday engineering all-hands', 'proj-work', 'medium', '4:00 PM', '2026-10-27', 0, 0, 'task', 60),
        ('task-7', 'Weekly grocery restocking & meal prep', 'proj-personal', 'high', '11:59 PM', '2026-10-25', 0, 1, 'task', 45),
        ('task-8', 'Submit corporate expense reimbursements', 'proj-finance', 'low', '12:00 PM', '2026-10-24', 0, 1, 'task', 20),
    ]
    cursor.executemany(
        "INSERT OR IGNORE INTO tasks (id, title, subjectId, priority, dueTime, dueDate, isToday, completed, type, estimatedMinutes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        initial_tasks
    )

    # Initial deadlines / deliverables
    initial_deadlines = [
        ('dead-1', 'Q4 Product Launch Milestone', 'proj-work', 'Oct 28', '11:59 PM', 2, 'High Priority', 'project'),
        ('dead-2', 'Quarterly Cloud Security & Compliance Audit', 'proj-side', 'Oct 30', '10:00 AM', 4, 'Critical', 'exam'),
        ('dead-3', 'Half-Marathon Registration & Physical', 'proj-health', 'Nov 02', '5:00 PM', 7, 'Milestone', 'assignment'),
        ('dead-4', 'Annual Corporate & Personal Tax Filing', 'proj-finance', 'Nov 06', '11:59 PM', 11, 'Financial', 'paper'),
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
        'Solid progress on the API architecture and roadmap. Need to finalize the security audit prep tomorrow morning.',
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
    keys = row.keys()
    return {
        "id": row["id"],
        "title": row["title"],
        "subjectId": row["subjectId"] if "subjectId" in keys else "general",
        "priority": row["priority"] if "priority" in keys else "medium",
        "dueTime": row["dueTime"] if "dueTime" in keys else "",
        "dueDate": row["dueDate"] if "dueDate" in keys else "",
        "isToday": bool(row["isToday"]) if "isToday" in keys else False,
        "completed": bool(row["completed"]) if "completed" in keys else False,
        "completedAt": row["completedAt"] if "completedAt" in keys and row["completedAt"] else "",
        "type": row["type"] if "type" in keys else "task",
        "estimatedMinutes": row["estimatedMinutes"] if "estimatedMinutes" in keys else None,
    }


def get_all_tasks(
    subject_id: Optional[str] = None,
    priority: Optional[str] = None,
    completed: Optional[bool] = None,
    is_today: Optional[bool] = None,
) -> List[Dict[str, Any]]:
    with get_db() as conn:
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
        return [_row_to_task(row) for row in rows]


def get_task_by_id(task_id: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        row = cursor.fetchone()
        return _row_to_task(row) if row else None


def insert_task(task_data: Dict[str, Any]) -> Dict[str, Any]:
    completed = bool(task_data.get("completed", False))
    completed_at = task_data.get("completedAt") or (datetime.now().strftime("%Y-%m-%d") if completed else "")

    with get_db() as conn:
        conn.execute("""
            INSERT INTO tasks (id, title, subjectId, priority, dueTime, dueDate, isToday, completed, completedAt, type, estimatedMinutes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            task_data["id"],
            task_data["title"],
            task_data.get("subjectId") or "general",
            task_data.get("priority") or "medium",
            task_data.get("dueTime") or "",
            task_data.get("dueDate") or "",
            1 if task_data.get("isToday", False) else 0,
            1 if completed else 0,
            completed_at,
            task_data.get("type") or "task",
            task_data.get("estimatedMinutes", None),
        ))
        conn.commit()
    return get_task_by_id(task_data["id"])


def update_task_fields(task_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
        if not cursor.fetchone():
            return None

        set_clauses = []
        params = []

        if "completed" in updates:
            new_comp = bool(updates["completed"])
            set_clauses.append("completed = ?")
            params.append(1 if new_comp else 0)
            if new_comp:
                comp_at = updates.get("completedAt") or datetime.now().strftime("%Y-%m-%d")
                set_clauses.append("completedAt = ?")
                params.append(comp_at)
            else:
                set_clauses.append("completedAt = ?")
                params.append("")

        for key, value in updates.items():
            if key == "isToday":
                set_clauses.append(f"{key} = ?")
                params.append(1 if value else 0)
            elif key in ("title", "subjectId", "priority", "dueTime", "dueDate", "type", "estimatedMinutes"):
                set_clauses.append(f"{key} = ?")
                params.append(value)
            elif key == "completedAt" and "completed" not in updates:
                set_clauses.append("completedAt = ?")
                params.append(value or "")

        if set_clauses:
            params.append(task_id)
            conn.execute(f"UPDATE tasks SET {', '.join(set_clauses)} WHERE id = ?", params)
            conn.commit()

    return get_task_by_id(task_id)


def delete_task_by_id(task_id: str) -> Optional[Dict[str, Any]]:
    task = get_task_by_id(task_id)
    if not task:
        return None

    with get_db() as conn:
        conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        conn.commit()
    return task


# ------------------------------------------------------------------------------
# Subjects CRUD
# ------------------------------------------------------------------------------

def get_all_subjects() -> List[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM subjects ORDER BY code ASC;")
        rows = cursor.fetchall()
        return [dict(row) for row in rows]


def insert_subject(subject_data: Dict[str, Any]) -> Dict[str, Any]:
    with get_db() as conn:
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
    return subject_data


def get_subject_by_id(subject_id: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM subjects WHERE id = ?;", (subject_id,))
        row = cursor.fetchone()
        return dict(row) if row else None


def update_subject_fields(subject_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM subjects WHERE id = ?", (subject_id,))
        if not cursor.fetchone():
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

    return get_subject_by_id(subject_id)


def delete_subject_by_id(subject_id: str) -> Optional[Dict[str, Any]]:
    subject = get_subject_by_id(subject_id)
    if not subject:
        return None

    with get_db() as conn:
        conn.execute("DELETE FROM subjects WHERE id = ?", (subject_id,))
        conn.commit()
    return subject


# ------------------------------------------------------------------------------
# Deadlines CRUD
# ------------------------------------------------------------------------------

def get_all_deadlines() -> List[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM deadlines ORDER BY daysRemaining ASC;")
        rows = cursor.fetchall()
        return [dict(row) for row in rows]


def insert_deadline(deadline_data: Dict[str, Any]) -> Dict[str, Any]:
    with get_db() as conn:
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
    return deadline_data


def delete_deadline_by_id(deadline_id: str) -> bool:
    with get_db() as conn:
        cursor = conn.execute("DELETE FROM deadlines WHERE id = ?", (deadline_id,))
        deleted = cursor.rowcount > 0
        conn.commit()
        return deleted


# ------------------------------------------------------------------------------
# Daily Reviews CRUD
# ------------------------------------------------------------------------------

def get_review_for_date(date_str: str) -> Optional[Dict[str, Any]]:
    with get_db() as conn:
        cursor = conn.execute("SELECT * FROM daily_reviews WHERE date = ?", (date_str,))
        row = cursor.fetchone()
        return dict(row) if row else None


def upsert_review(review_data: Dict[str, Any]) -> Dict[str, Any]:
    with get_db() as conn:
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
    return review_data


# ------------------------------------------------------------------------------
# Aggregated Metrics / Summary Stats
# ------------------------------------------------------------------------------

def get_summary_stats() -> Dict[str, Any]:
    with get_db() as conn:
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
