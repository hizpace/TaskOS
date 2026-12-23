# TaskOS

A personal task manager with a minimalist Geist Dark UI, SQLite persistence, and built-in voice-to-task powered by Gemini.

---

## What's inside

- **Dashboard**: Today's date strip and counters, active task list (`All` / `Today` tabs), and an upcoming deadlines panel sorted by days remaining.
- **Tasks**: Full task list with live search, status filters (`All`, `Pending`, `Completed`), priority filtering (`high`, `medium`, `low`), and a modal for adding or editing tasks.
- **Activity**: A 52-week monochrome contribution heatmap built from your completed task dates, along with current and longest streak counts.
- **Voice Command (`Ctrl+K` / `Cmd+K`)**:
  - **Voice-to-task**: Click the mic, explain your task naturally (handles filler words, self-corrections, multiple tasks, durations, dates, and priorities), click **Done**, and review/edit the extracted **Confirm Card** (`HEARD` transcript + editable title, priority, due date, and time) before saving.
  - **Text commands**: Type plain-English commands to add, complete, delete, or jump between views (e.g., *"Finish API documentation tomorrow at 5pm high priority, takes about 2 hours"* or *"Go to Activity"*).
  - **Gemini + automatic fallback**: Audio and text go through `/api/flow/voice` and `/api/flow/interpret` using `gemini-3.5-flash-lite` (with automatic fallback across `gemini-3.1-flash-lite`, `gemini-3.5-flash`, and `gemini-flash-latest` on transient errors). For text commands, if no API key is configured or the backend is offline, it falls back to a built-in local NLP parser.
- **Graceful offline fallback**: If the FastAPI server isn't running, the frontend loads local mock data so the UI stays usable.

---

## Stack

- **Frontend**: React 19, TypeScript, Vite, custom CSS (**Geist**, **Geist Mono**, and **Fira Mono** fonts; Geist Dark `#000000` / `#1f1f1f` / `#ededed` palette with an ANSI Shadow `TASKOS` wordmark)
- **Backend**: Python, FastAPI, Uvicorn, Pydantic v2, `httpx`, `python-dotenv`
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

## Environment variables

- **Gemini API key (for Voice-to-Task & AI text parsing)**: Copy `backend/.env.example` to `backend/.env` and set your key (kept strictly server-side; never exposed in the UI):

  ```env
  GEMINI_API_KEY=your_gemini_api_key_here
  ```

  Restart the backend after editing `backend/.env` so it reloads the key. (`backend/.env` is already gitignored.)
- **Custom API URL (optional)**: Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` if your backend isn't running on `http://localhost:8000`.

---

## Project layout

```text
SemOS/
├── backend/
│   ├── main.py            # FastAPI app, REST endpoints & Gemini voice/text AI
│   ├── database.py        # SQLite connection, schema init & queries
│   ├── test_api.py        # API verification tests
│   ├── requirements.txt
│   └── .env.example       # Template for backend/.env (GEMINI_API_KEY)
├── frontend/
│   ├── src/
│   │   ├── components/    # UI components, views & Voice Command bar
│   │   ├── services/api.ts
│   │   ├── data/mockData.ts
│   │   └── types/index.ts
│   ├── .env.example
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
| `POST` | `/api/flow/voice` | Transcribe audio & extract structured tasks with Gemini |
| `POST` | `/api/flow/interpret` | Parse natural-language text commands with Gemini |
| `GET` | `/api/summary` | Aggregated dashboard metrics |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/subjects` | Course/subject CRUD (legacy schema) |
| `GET` / `POST` / `DELETE` | `/api/deadlines` | Milestone deadlines CRUD |
| `GET` / `POST` | `/api/review` | Daily reflection journal endpoints |

---

## Tests

Run the backend test suite from `backend/`:

```bash
cd backend
python test_api.py
```
