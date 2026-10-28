# SemOS — Student Productivity Platform

**SemOS** (Semester Operating System) is a complete, full-stack student productivity platform designed to manage semester tasks, assignments, deadlines, enrolled courses, and daily study reflections with a clean, high-focus minimalistic black-and-white aesthetic.

---

## 🏛️ System Architecture

```text
┌─────────────────────────────────────────────────────────────┐
│                      SemOS Frontend                         │
│   React 19 • TypeScript • Vite • CSS (Minimalistic B&W)     │
│   (Dashboard, My Tasks, Subjects, Calendar, Daily Review)   │
└──────────────────────────────┬──────────────────────────────┘
                               │
               HTTP / REST API │ (JSON, CORS http://localhost:5173)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      SemOS Backend                          │
│          Python FastAPI • Uvicorn • Pydantic v2             │
│   Endpoints: /api/tasks, /api/subjects, /api/deadlines...   │
└──────────────────────────────┬──────────────────────────────┘
                               │
                 SQLite Engine │ (Automatic Schema & Seeding)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                       sem_os.db                             │
│       Tables: tasks, subjects, deadlines, daily_reviews     │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

- **Minimalistic Black-and-White Aesthetics**: Deep dark canvas (`#09090b`), clean matte surfaces (`#101012`), crisp typography (*Plus Jakarta Sans*), high-contrast stark white accents (`#ffffff`), and subtle zinc borders for zero-distraction focus.
- **Full Task Lifecycle Management**:
  - Create, view, edit, and delete study tasks with instant UI updates and backend synchronization.
  - Multi-criteria filtering (*All*, *Pending*, *Completed*, *High Priority*), subject tags, and real-time search.
  - Dedicated edit modal to update task title, subject, priority, due date, estimated minutes, and focus status.
- **Course & Subject Management**:
  - Enrolled courses with instructors, lecture rooms, credits, and syllabus progress tracking.
  - Add, edit, and delete courses with customizable monochrome color badges and confirmation safeguards.
- **Interactive Dashboard**:
  - Live greeting & counters showing today's remaining tasks and upcoming deadlines.
  - 4 Dynamic Stat Cards (*Tasks Today*, *Upcoming Deadlines*, *Completed This Week*, *Overdue Tasks*).
  - **Today's Focus**: Instant task completion toggles, quick edits, and deletion.
  - **Weekly Progress Card**: Visual progress bar, ratio indicator, and daily mini chart.
  - **Upcoming Deadlines**: Assignments, projects, and exams with grade weights and days remaining.
- **Calendar View**: Weekly lecture timetable and deadline alerts across Monday through Friday.
- **Daily Review & Reflection**: Evening reflection journal with study notes saved directly to persistent storage, plus focus metrics and streaks.
- **Backend Connectivity**: Automatic live health check with header status badge (`🟢 API Connected` / `🟠 Offline Mode`).
- **Persistent Storage**: SQLite database (`backend/sem_os.db`) automatically seeds on first launch and retains all tasks, course records, and reflections across restarts.

---

## 🚀 How to Run the App

### Option A: One-Click Quick Launchers (Recommended)

#### Using Batch (No PowerShell restrictions):
Simply double-click `start.bat` or run:
```cmd
start.bat
```

#### Using PowerShell:
If running scripts is restricted by default on your system, run:
```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

---

### Option B: Manual Two-Terminal Setup

1. Open a terminal and navigate to `backend`:
   ```bash
   cd backend
   ```

2. (Optional) Install Python dependencies if not yet installed:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the development server:
   ```powershell
   python -m uvicorn main:app --reload --port 8000
   ```
   - API Base: [http://localhost:8000](http://localhost:8000)
   - Interactive Swagger Docs: [http://localhost:8000/docs](http://localhost:8000/docs)
   - ReDoc UI: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

### 2. Start the Frontend (React + Vite)

1. Open a second terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```

2. Start the Vite development server:
   ```powershell
   npm.cmd run dev
   ```

3. Open your browser at the local URL displayed:
   👉 **[http://localhost:5173/](http://localhost:5173/)**

4. To build for production:
   ```powershell
   npm.cmd run build
   ```

---

## 📡 REST API Reference

| Method | Endpoint | Description | Status Code |
|---|---|---|---|
| `GET` | `/` | API Health Check & Metadata | `200 OK` |
| `GET` | `/api/tasks` | List all study tasks (with optional filters) | `200 OK` |
| `POST` | `/api/tasks` | Create a new study task | `201 Created` |
| `GET` | `/api/tasks/{task_id}` | Retrieve single task | `200 OK` / `404` |
| `PATCH` | `/api/tasks/{task_id}` | Update task completion or fields | `200 OK` / `404` |
| `DELETE` | `/api/tasks/{task_id}` | Delete a task | `200 OK` / `404` |
| `GET` | `/api/subjects` | List all enrolled courses | `200 OK` |
| `POST` | `/api/subjects` | Add a course | `201 Created` |
| `PATCH` | `/api/subjects/{subject_id}` | Edit an enrolled course | `200 OK` / `404` |
| `DELETE` | `/api/subjects/{subject_id}` | Delete a course | `200 OK` / `404` |
| `GET` | `/api/deadlines` | List upcoming milestone deadlines | `200 OK` |
| `POST` | `/api/deadlines` | Create a milestone deadline | `201 Created` |
| `DELETE` | `/api/deadlines/{deadline_id}` | Delete a deadline | `200 OK` / `404` |
| `GET` | `/api/review` | Get today's daily reflection and stats | `200 OK` |
| `POST` | `/api/review` | Save daily reflection journal entry | `200 OK` |
| `GET` | `/api/summary` | Get aggregated dashboard metrics | `200 OK` |

---

## 🧪 Running Automated Backend Tests

Run the test suite from the `backend/` directory:
```powershell
cd backend
python test_api.py
```
