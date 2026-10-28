# SemOS Backend API (FastAPI)

FastAPI-powered backend service for the **SemOS** (Semester Operating System) student productivity platform.

---

## 🚀 Getting Started

### 1. Prerequisites
- Python 3.10+

### 2. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 3. Run the Development Server
```bash
python -m uvicorn main:app --reload --port 8000
```

The API will now be accessible at:
- **API Base**: [http://localhost:8000](http://localhost:8000)
- **Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc Documentation**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

---

## 💾 Database Persistence
The application uses SQLite (`backend/sem_os.db`).
On first launch, tables (`subjects`, `tasks`, `deadlines`, `daily_reviews`) are automatically initialized and pre-seeded with semester mock data. Any task updates, new tasks, or reflections saved will persist across server restarts.

---

## 📡 API Endpoints

### Health & Analytics
- `GET /` — API health check and version metadata.
- `GET /api/summary` — Aggregated dashboard statistics (today's tasks, completed this week, overdue count, upcoming deadlines).

### Tasks
- `GET /api/tasks` — List tasks with optional query filters (`subjectId`, `priority`, `completed`, `isToday`).
- `POST /api/tasks` — Create a new task (validated by Pydantic).
- `GET /api/tasks/{task_id}` — Get task by ID.
- `PATCH /api/tasks/{task_id}` — Update task completion status or other fields.
- `DELETE /api/tasks/{task_id}` — Delete a task.

### Subjects
- `GET /api/subjects` — List all enrolled courses.
- `POST /api/subjects` — Add a new course.
- `PATCH /api/subjects/{subject_id}` — Edit an enrolled course (name, code, instructor, room, color, credits, etc.).
- `DELETE /api/subjects/{subject_id}` — Delete a course.

### Deadlines
- `GET /api/deadlines` — List upcoming deadlines and milestones.
- `POST /api/deadlines` — Create a deadline.
- `DELETE /api/deadlines/{deadline_id}` — Delete a deadline.

### Daily Review & Reflection
- `GET /api/review` — Get daily review for today.
- `GET /api/review/{date}` — Get daily review for a specific `YYYY-MM-DD`.
- `POST /api/review` — Save evening reflection journal notes.

---

## 🧪 Running Tests
```bash
python test_api.py
```
