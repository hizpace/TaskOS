# TaskOS (SemOS)

A personal task manager with a dark terminal-style UI, SQLite persistence, and a natural-language command bar.

The repo is named `SemOS` because it started out as a semester tracker (`Semester OS`). Over time I simplified the frontend into a general-purpose task manager (**TaskOS v2.0**), though the database (`backend/sem_os.db`) and a few backend routes still carry the original semester/course schemas.

---

## What's inside

- **Dashboard**: Shows today's date strip and counters, an active task list (`All` / `Today` tabs), and an upcoming deadlines panel sorted by days remaining.
- **Tasks**: Full task list with live search, status filters (`All`, `Pending`, `Completed`), priority filtering (`high`, `medium`, `low`), and a modal for adding or editing tasks.
- **Activity**: A 52-week contribution heatmap built from your actual completed task dates, along with current and longest streak counts.
- **Command Bar (`Ctrl+K` / `Cmd+K`)**: Type or dictate plain-English commands (built to pair with Wispr Flow or the browser's Web Speech API) to add, complete, delete, or jump between views—for example, *"finish gym and add math lab due tomorrow at 5pm high priority"*.
  - If a Gemini API key is configured, requests go through `/api/flow/interpret` (`gemini-1.5-flash`).
  - If no key is set or the backend is unreachable, it falls back to a built-in client-side parser for dates, times, priorities, and commands.
- **Graceful offline fallback**: If the FastAPI server isn't running, the frontend loads local mock data instead of crashing so you can still poke around the UI.

---

## Stack

- **Frontend**: React 19, TypeScript, Vite, custom CSS (`JetBrains Mono` & `Silkscreen` fonts)
- **Backend**: Python, FastAPI, Uvicorn, Pydantic v2, `httpx`
- **Database**: Local SQLite (`backend/sem_os.db`) with WAL mode and auto-seeding on first run

---

## Running the project

### Quick start (Windows)

Run either launcher from the project root to start both the FastAPI backend (`:8000`) and Vite dev server (`:5173`):

```cmd
start.bat
```

Or with PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File .\start.ps1
```

### Manual setup

**1. Backend**

```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

- API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

**2. Frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

To build for production:

```bash
cd frontend
npm run build
```

---

## Environment variables (optional)

- **Gemini AI for the Command Bar**: Set `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) in `backend/.env`, or paste your key directly into the command bar settings in the UI (stored in `localStorage`). Without it, the command bar still works using the local parser.
- **Custom API URL**: Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` if your backend isn't on `http://localhost:8000`.

---

## Project layout

```text
SemOS/
├── backend/
│   ├── main.py            # FastAPI app & route handlers
│   ├── database.py        # SQLite connection, schema init & queries
│   ├── test_api.py        # API verification tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/    # UI components, views & FlowCommandBar
│   │   ├── services/api.ts
│   │   ├── data/mockData.ts
│   │   └── types/index.ts
│   └── package.json
├── start.bat
└── start.ps1
```

---

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Health check |
| `GET` | `/api/tasks` | List tasks (optional `subjectId`, `priority`, `completed`, `isToday` filters) |
| `POST` | `/api/tasks` | Create a task |
| `GET` | `/api/tasks/{task_id}` | Get a single task |
| `PATCH` | `/api/tasks/{task_id}` | Update task fields or completion status |
| `DELETE` | `/api/tasks/{task_id}` | Delete a task |
| `POST` | `/api/flow/interpret` | Parse natural-language commands with Gemini |
| `GET` | `/api/summary` | Aggregated dashboard metrics |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/subjects` | Course/subject CRUD (from the original SemOS schema) |
| `GET` / `POST` / `DELETE` | `/api/deadlines` | Milestone deadlines CRUD |
| `GET` / `POST` | `/api/review` | Daily reflection journal endpoints |

---

## Tests

Run the backend test suite from `backend/`:

```bash
cd backend
python test_api.py
```
