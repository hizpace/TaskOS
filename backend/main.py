"""
SemOS Backend API
=================
Complete FastAPI service for SemOS (Semester Operating System).
Features persistent SQLite storage, strict Pydantic validation, CORS,
and endpoints for Tasks, Subjects, Deadlines, Daily Reviews, and Analytics.
"""

from contextlib import asynccontextmanager
from enum import Enum
import json
import os
from typing import Any, Dict, List, Optional
import uuid
from datetime import datetime
import httpx
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import database

# ------------------------------------------------------------------------------
# 1. FastAPI App Initialization & CORS Configuration
# ------------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initializes the SQLite database and seed data on startup."""
    database.init_db()
    yield

app = FastAPI(
    title="SemOS Backend API",
    description="Full-stack student productivity platform API.",
    version="2.0.0",
    lifespan=lifespan,
)

# Allowed frontend dev origins
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ------------------------------------------------------------------------------
# 2. Pydantic Models (Schemas & Validation)
# ------------------------------------------------------------------------------

class PriorityEnum(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"


class TaskTypeEnum(str, Enum):
    assignment = "assignment"
    reading = "reading"
    revision = "revision"
    exam = "exam"
    project = "project"
    lab = "lab"


class DeadlineTypeEnum(str, Enum):
    project = "project"
    exam = "exam"
    assignment = "assignment"
    paper = "paper"


# --- Task Schemas ---
class TaskBase(BaseModel):
    title: str = Field(
        ...,
        min_length=1,
        max_length=200,
        description="Task title",
        examples=["Implement virtual memory pager for Lab 4"],
    )
    subjectId: Optional[str] = Field(
        default="general",
        description="Associated project ID or category",
        examples=["general"],
    )
    priority: PriorityEnum = Field(
        default=PriorityEnum.medium,
        description="Task urgency",
    )
    dueDate: Optional[str] = Field(
        default="",
        description="Due date (YYYY-MM-DD)",
        examples=["2026-10-26"],
    )
    dueTime: Optional[str] = Field(
        default="",
        description="Due time string",
        examples=["5:00 PM"],
    )
    isToday: bool = Field(
        default=False,
        description="Scheduled for today",
    )
    type: Optional[str] = Field(
        default="task",
        description="Type or category of task",
    )
    estimatedMinutes: Optional[int] = Field(
        default=None,
        ge=1,
        le=1440,
        description="Estimated duration in minutes (optional)",
    )
    completedAt: Optional[str] = Field(
        default="",
        description="Date when task was completed (YYYY-MM-DD)",
    )


class TaskCreate(TaskBase):
    completed: bool = Field(
        default=False,
        description="Initial completion status",
    )


class TaskUpdate(BaseModel):
    completed: Optional[bool] = Field(default=None, description="Updated completion state")
    completedAt: Optional[str] = Field(default=None, description="Updated completion date (YYYY-MM-DD)")
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    subjectId: Optional[str] = Field(default=None, min_length=1)
    priority: Optional[PriorityEnum] = Field(default=None)
    dueDate: Optional[str] = Field(default=None)
    dueTime: Optional[str] = Field(default=None)
    isToday: Optional[bool] = Field(default=None)
    type: Optional[str] = Field(default=None)
    estimatedMinutes: Optional[int] = Field(default=None, ge=1, le=1440)


class Task(TaskBase):
    id: str = Field(..., description="Unique task identifier")
    completed: bool = Field(default=False)


# --- Subject Schemas ---
class SubjectBase(BaseModel):
    id: str = Field(..., min_length=1, examples=["cs301"])
    code: str = Field(..., min_length=1, examples=["CS 301"])
    name: str = Field(..., min_length=1, examples=["Operating Systems & Kernels"])
    instructor: Optional[str] = Field(default="", examples=["Dr. Aris Thorne"])
    credits: Optional[int] = Field(default=0, ge=0, le=10, examples=[4])
    color: str = Field(..., examples=["#8b5cf6"])
    room: Optional[str] = Field(default=None, examples=["Hall B-104"])
    semesterProgress: Optional[int] = Field(default=65, ge=0, le=100)


class Subject(SubjectBase):
    pass


class SubjectUpdate(BaseModel):
    code: Optional[str] = Field(default=None, min_length=1)
    name: Optional[str] = Field(default=None, min_length=1)
    instructor: Optional[str] = Field(default=None, min_length=1)
    credits: Optional[int] = Field(default=None, ge=1, le=10)
    color: Optional[str] = Field(default=None)
    room: Optional[str] = Field(default=None)
    semesterProgress: Optional[int] = Field(default=None, ge=0, le=100)


# --- Deadline Schemas ---
class DeadlineBase(BaseModel):
    title: str = Field(..., min_length=1, examples=["Kernel Memory Allocator Milestone"])
    subjectId: str = Field(..., min_length=1, examples=["cs301"])
    dueDate: str = Field(..., examples=["Oct 28"])
    dueTime: Optional[str] = Field(default="11:59 PM", examples=["11:59 PM"])
    daysRemaining: int = Field(..., ge=0, examples=[2])
    weight: str = Field(..., examples=["25% of Grade"])
    type: DeadlineTypeEnum = Field(default=DeadlineTypeEnum.assignment)


class DeadlineCreate(DeadlineBase):
    pass


class Deadline(DeadlineBase):
    id: str = Field(..., description="Unique deadline identifier")


# --- Daily Review Schemas ---
class DailyReviewInput(BaseModel):
    date: str = Field(default_factory=lambda: datetime.now().strftime("%Y-%m-%d"))
    reflectionText: str = Field(..., min_length=1, description="Evening reflection & study notes")
    focusScore: Optional[int] = Field(default=100, ge=0, le=100)
    deepFocusHours: Optional[float] = Field(default=4.5, ge=0.0)
    streakDays: Optional[int] = Field(default=4, ge=0)
    onTimeRate: Optional[int] = Field(default=94, ge=0, le=100)


class DailyReview(DailyReviewInput):
    updatedAt: str


# --- Wispr Flow AI Schemas ---
class FlowTaskContext(BaseModel):
    id: str
    title: str
    completed: bool = False
    priority: Optional[str] = "medium"
    dueDate: Optional[str] = ""


class FlowInterpretRequest(BaseModel):
    prompt: str
    today: Optional[str] = None
    tasks: Optional[List[FlowTaskContext]] = []
    apiKey: Optional[str] = None


class FlowVoiceRequest(BaseModel):
    audioBase64: str = Field(..., min_length=1, description="Base64-encoded audio data")
    mimeType: str = Field(default="audio/webm", description="MIME type of recorded audio")
    today: Optional[str] = None
    tasks: Optional[List[FlowTaskContext]] = []
    apiKey: Optional[str] = None


class FlowActionTask(BaseModel):
    title: str
    priority: str = "medium"
    dueDate: Optional[str] = ""
    dueTime: Optional[str] = ""
    estimatedMinutes: Optional[int] = None
    type: Optional[str] = "task"


class FlowAction(BaseModel):
    type: str  # 'create_task' | 'complete_task' | 'delete_task' | 'navigate'
    task: Optional[FlowActionTask] = None
    taskId: Optional[str] = None
    taskTitle: Optional[str] = None
    targetView: Optional[str] = None
    summary: str


class FlowInterpretResponse(BaseModel):
    actions: List[FlowAction] = []
    message: str
    engine: str = "gemini-3.5-flash-lite"
    transcript: Optional[str] = None


# ------------------------------------------------------------------------------
# 3. API Endpoints
# ------------------------------------------------------------------------------

# --- Health Check ---
@app.get("/", tags=["Health"], summary="API Health Check")
def health_check():
    """Health check endpoint to verify backend status."""
    return {
        "status": "healthy",
        "service": "TaskOS API",
        "message": "TaskOS Backend is operational.",
        "version": "2.0.0",
        "database": "SQLite (persistent)",
    }


# --- Tasks Endpoints ---
@app.get("/api/tasks", response_model=List[Task], tags=["Tasks"], summary="List tasks")
def get_tasks(
    subjectId: Optional[str] = Query(None, description="Filter by course/subject ID"),
    priority: Optional[PriorityEnum] = Query(None, description="Filter by priority"),
    completed: Optional[bool] = Query(None, description="Filter by completion status"),
    isToday: Optional[bool] = Query(None, description="Filter by today's tasks"),
):
    """Retrieve all study tasks with optional filtering."""
    return database.get_all_tasks(
        subject_id=subjectId,
        priority=priority.value if priority else None,
        completed=completed,
        is_today=isToday,
    )


@app.get("/api/tasks/{task_id}", response_model=Task, tags=["Tasks"], summary="Get task by ID")
def get_task(task_id: str):
    """Retrieve a single task by its unique ID."""
    task = database.get_task_by_id(task_id)
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID '{task_id}' was not found.",
        )
    return task


@app.post("/api/tasks", response_model=Task, tags=["Tasks"], summary="Create a new task", status_code=status.HTTP_201_CREATED)
def create_task(task_input: TaskCreate):
    """Create a new study task with persistent storage."""
    task_dict = task_input.model_dump()
    task_dict["id"] = f"task-{uuid.uuid4().hex[:8]}"
    created = database.insert_task(task_dict)
    return created


@app.patch("/api/tasks/{task_id}", response_model=Task, tags=["Tasks"], summary="Update task completion or details")
def update_task(task_id: str, update_input: TaskUpdate):
    """Update task completion or other attributes."""
    updates = update_input.model_dump(exclude_unset=True)
    if "priority" in updates and updates["priority"] is not None:
        updates["priority"] = updates["priority"].value if hasattr(updates["priority"], "value") else str(updates["priority"])
    if "type" in updates and updates["type"] is not None:
        updates["type"] = updates["type"].value if hasattr(updates["type"], "value") else str(updates["type"])

    updated = database.update_task_fields(task_id, updates)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID '{task_id}' was not found.",
        )
    return updated


@app.delete("/api/tasks/{task_id}", tags=["Tasks"], summary="Delete a task")
def delete_task(task_id: str):
    """Delete a task permanently from persistent storage."""
    deleted = database.delete_task_by_id(task_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID '{task_id}' was not found.",
        )
    return {
        "message": f"Task '{task_id}' was successfully deleted.",
        "deleted_task": deleted,
    }


# --- Subjects Endpoints ---
@app.get("/api/subjects", response_model=List[Subject], tags=["Subjects"], summary="List enrolled subjects")
def get_subjects():
    """Retrieve all enrolled courses/subjects."""
    return database.get_all_subjects()


@app.post("/api/subjects", response_model=Subject, tags=["Subjects"], summary="Add an enrolled subject", status_code=status.HTTP_201_CREATED)
def create_subject(subject_input: SubjectBase):
    """Add a new enrolled subject."""
    if database.get_subject_by_id(subject_input.id):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Subject with ID '{subject_input.id}' already exists.",
        )
    return database.insert_subject(subject_input.model_dump())


@app.get("/api/subjects/{subject_id}", response_model=Subject, tags=["Subjects"], summary="Get subject by ID")
def get_subject(subject_id: str):
    """Retrieve details for a single enrolled subject."""
    subject = database.get_subject_by_id(subject_id)
    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Subject with ID '{subject_id}' was not found.",
        )
    return subject


@app.patch("/api/subjects/{subject_id}", response_model=Subject, tags=["Subjects"], summary="Update subject details")
def update_subject(subject_id: str, update_input: SubjectUpdate):
    """Update subject properties (code, name, instructor, credits, color, room, progress)."""
    updates = update_input.model_dump(exclude_unset=True)
    updated = database.update_subject_fields(subject_id, updates)
    if not updated:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Subject with ID '{subject_id}' was not found.",
        )
    return updated


@app.delete("/api/subjects/{subject_id}", tags=["Subjects"], summary="Delete a subject")
def delete_subject(subject_id: str):
    """Delete a subject permanently along with linked tasks/deadlines."""
    deleted = database.delete_subject_by_id(subject_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Subject with ID '{subject_id}' was not found.",
        )
    return {
        "message": f"Subject '{subject_id}' was successfully deleted.",
        "deleted_subject": deleted,
    }


# --- Deadlines Endpoints ---
@app.get("/api/deadlines", response_model=List[Deadline], tags=["Deadlines"], summary="List upcoming deadlines")
def get_deadlines():
    """Retrieve all semester milestones and deadlines."""
    return database.get_all_deadlines()


@app.post("/api/deadlines", response_model=Deadline, tags=["Deadlines"], summary="Create a deadline", status_code=status.HTTP_201_CREATED)
def create_deadline(deadline_input: DeadlineCreate):
    """Create a new milestone deadline."""
    deadline_dict = deadline_input.model_dump()
    deadline_dict["id"] = f"dead-{uuid.uuid4().hex[:8]}"
    return database.insert_deadline(deadline_dict)


@app.delete("/api/deadlines/{deadline_id}", tags=["Deadlines"], summary="Delete a deadline")
def delete_deadline(deadline_id: str):
    """Remove a deadline."""
    deleted = database.delete_deadline_by_id(deadline_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deadline with ID '{deadline_id}' was not found.",
        )
    return {"message": f"Deadline '{deadline_id}' was successfully deleted."}


# --- Daily Review Endpoints ---
@app.get("/api/review", response_model=Optional[DailyReview], tags=["Daily Review"], summary="Get today's daily review")
def get_today_review():
    """Retrieve the daily review entry for today (or default to 2026-10-26)."""
    # Check today's date or Fall 2026 milestone date
    today_str = datetime.now().strftime("%Y-%m-%d")
    review = database.get_review_for_date(today_str)
    if not review:
        review = database.get_review_for_date("2026-10-26")
    return review


@app.get("/api/review/{date}", response_model=Optional[DailyReview], tags=["Daily Review"], summary="Get review for specific date")
def get_review_by_date(date: str):
    """Retrieve the daily reflection for a specific YYYY-MM-DD date."""
    review = database.get_review_for_date(date)
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No daily review found for date '{date}'.",
        )
    return review


@app.post("/api/review", response_model=DailyReview, tags=["Daily Review"], summary="Save daily reflection journal")
def save_daily_review(review_input: DailyReviewInput):
    """Save or update daily evening reflection and study notes."""
    review_dict = review_input.model_dump()
    review_dict["updatedAt"] = datetime.now().isoformat()
    return database.upsert_review(review_dict)


# --- Summary Analytics Endpoint ---
@app.get("/api/summary", tags=["Analytics"], summary="Get aggregated semester stats")
def get_summary():
    """Retrieve live aggregated summary statistics."""
    return database.get_summary_stats()


# --- Voice & Natural Language AI Engine (Gemini Flash with automatic fallback) ---
GEMINI_FLOW_MODEL = "gemini-3.5-flash-lite"
GEMINI_FLOW_FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash",
    "gemini-flash-latest",
]


def _build_flow_system_prompt(today_str: str, weekday_str: str, tasks: List[FlowTaskContext]) -> str:
    tasks_context = [
        {
            "id": t.id,
            "title": t.title,
            "completed": t.completed,
            "priority": t.priority,
            "dueDate": t.dueDate,
        }
        for t in tasks
    ]

    return f"""You are the voice-to-task engine for TaskOS.
The user is speaking or typing a natural explanation of tasks they want to create, complete, delete, or navigate to.
Handle casual speech, filler words ("um", "uh", "like"), and mid-sentence self-corrections (e.g. "Thursday... actually Friday at 4pm" -> Friday at 4:00 PM).

Current Date: {today_str} ({weekday_str}).
Existing Tasks in TaskOS:
{json.dumps(tasks_context, indent=2)}

ACTIONS:
1. "create_task": User wants to add a task.
   - title: Clean, concise task title without dates/times/priority filler.
   - priority: "high", "medium", or "low" (default "medium" if unmentioned).
   - dueDate: "YYYY-MM-DD" if any date/day is mentioned, otherwise "".
   - dueTime: e.g. "5:00 PM" if a time is mentioned, otherwise "".
   - estimatedMinutes: integer minutes if a duration is mentioned (e.g. "2 hours" -> 120, "30 mins" -> 30), otherwise null.
   - type: one of "task", "assignment", "lab", "reading", "revision", "exam", "project" (default "task").
2. "complete_task": User finished, completed, checked off, or did a task. Match closest taskId from existing tasks.
3. "delete_task": User wants to remove/delete a task. Match taskId from existing tasks.
4. "navigate": User wants to switch view: targetView must be one of "dashboard", "tasks", or "calendar" (Activity).

MULTI-COMMANDS: If the user mentions multiple tasks or actions in one recording, return ALL of them in the actions array.

CRITICAL: Output ONLY valid JSON matching this schema:
{{
  "transcript": "Accurate clean transcript of what the user said",
  "actions": [
    {{
      "type": "create_task" | "complete_task" | "delete_task" | "navigate",
      "task": {{
        "title": "Clean Task Title",
        "priority": "high" | "medium" | "low",
        "dueDate": "YYYY-MM-DD",
        "dueTime": "5:00 PM",
        "estimatedMinutes": 60,
        "type": "task"
      }},
      "taskId": "task-id-if-completing-or-deleting",
      "taskTitle": "task-title-if-completing-or-deleting",
      "targetView": "dashboard" | "tasks" | "calendar",
      "summary": "Brief 1-line confirmation"
    }}
  ],
  "message": "Brief confirmation message"
}}"""


async def _call_gemini_flow(api_key: str, parts: List[Dict[str, Any]], timeout_sec: float = 25.0) -> FlowInterpretResponse:
    payload = {
        "contents": [{"parts": parts}],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
        },
    }

    last_error = "Gemini API unavailable."
    async with httpx.AsyncClient(timeout=timeout_sec) as client:
        for model_name in GEMINI_FLOW_FALLBACK_MODELS:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent?key={api_key}"
            try:
                resp = await client.post(url, json=payload)
                if resp.status_code in (404, 429, 500, 503):
                    last_error = f"{model_name} returned {resp.status_code}: {resp.text}"
                    continue
                if resp.status_code != 200:
                    raise HTTPException(
                        status_code=status.HTTP_502_BAD_GATEWAY,
                        detail=f"Gemini API returned status {resp.status_code}: {resp.text}",
                    )

                data = resp.json()
                candidates = data.get("candidates") or []
                if not candidates:
                    last_error = f"{model_name} returned no candidates."
                    continue

                raw_text = candidates[0]["content"]["parts"][0]["text"]
                parsed = json.loads(raw_text)

                actions = parsed.get("actions", [])
                message = parsed.get("message", "Processed successfully.")
                transcript = parsed.get("transcript")

                return FlowInterpretResponse(
                    actions=actions,
                    message=message,
                    engine=model_name,
                    transcript=transcript,
                )
            except HTTPException:
                raise
            except Exception as e:
                last_error = f"Failed to parse {model_name} response: {str(e)}"
                continue

    raise HTTPException(
        status_code=status.HTTP_502_BAD_GATEWAY,
        detail=last_error,
    )


@app.post("/api/flow/interpret", response_model=FlowInterpretResponse, tags=["Flow AI"], summary="Interpret text prompt with Gemini AI")
async def interpret_flow_prompt(req: FlowInterpretRequest):
    """Interprets natural language text commands using Gemini 2.5 Flash."""
    api_key = req.apiKey or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No Gemini API key configured. Fallback to local NLP parser.",
        )

    today_str = req.today or datetime.now().strftime("%Y-%m-%d")
    weekday_str = datetime.now().strftime("%A")
    system_prompt = _build_flow_system_prompt(today_str, weekday_str, req.tasks or [])

    parts = [
        {"text": f'{system_prompt}\n\nUser Command: "{req.prompt}"'}
    ]
    return await _call_gemini_flow(api_key, parts, timeout_sec=15.0)


@app.post("/api/flow/voice", response_model=FlowInterpretResponse, tags=["Flow AI"], summary="Transcribe voice audio & extract tasks with Gemini 2.5 Flash")
async def interpret_flow_voice(req: FlowVoiceRequest):
    """Accepts base64-encoded audio from browser MediaRecorder and extracts structured tasks in one Gemini 2.5 Flash call."""
    api_key = req.apiKey or os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No Gemini API key configured. Add your key in the command bar settings (or backend/.env) to enable voice-to-task.",
        )

    audio_b64 = req.audioBase64.strip()
    if "," in audio_b64 and audio_b64.startswith("data:"):
        audio_b64 = audio_b64.split(",", 1)[1]

    if len(audio_b64) < 100:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Audio recording was too short or empty. Please try speaking again.",
        )

    # Strip codec params (e.g. "audio/webm;codecs=opus" -> "audio/webm")
    clean_mime = (req.mimeType or "audio/webm").split(";", 1)[0].strip().lower()
    if not clean_mime.startswith("audio/"):
        clean_mime = "audio/webm"

    today_str = req.today or datetime.now().strftime("%Y-%m-%d")
    weekday_str = datetime.now().strftime("%A")
    system_prompt = _build_flow_system_prompt(today_str, weekday_str, req.tasks or [])

    parts = [
        {"text": f"{system_prompt}\n\nListen to the attached audio and extract the user's transcript and actions as JSON."},
        {
            "inline_data": {
                "mime_type": clean_mime,
                "data": audio_b64,
            }
        },
    ]
    return await _call_gemini_flow(api_key, parts, timeout_sec=30.0)


# ------------------------------------------------------------------------------
# 4. Local Execution
# ------------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    database.init_db()
    print("Starting SemOS Backend on http://127.0.0.1:8000 ...")
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
