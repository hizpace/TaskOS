/**
 * SemOS API Client Service
 * ========================
 * Handles communication between the React frontend and FastAPI backend.
 * Automatically falls back gracefully if the backend is temporarily offline.
 */

import type { Task, Subject, Deadline, DailyReview } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown Error');
    throw new Error(`API Error [${res.status}] ${url}: ${errorText}`);
  }

  return res.json();
}

export const api = {
  /**
   * Health check to detect whether the FastAPI backend is running
   */
  async checkHealth(): Promise<boolean> {
    try {
      const data = await request<{ status: string }>('/');
      return data.status === 'healthy';
    } catch {
      return false;
    }
  },

  /**
   * Retrieve all study tasks
   */
  async getTasks(): Promise<Task[]> {
    return request<Task[]>('/api/tasks');
  },

  /**
   * Create a new study task
   */
  async createTask(task: Omit<Task, 'id' | 'completed'>): Promise<Task> {
    return request<Task>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ ...task, completed: false }),
    });
  },

  /**
   * Toggle or update a task's completion status
   */
  async updateTaskCompletion(taskId: string, completed: boolean, completedAt?: string): Promise<Task> {
    return request<Task>(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed, ...(completedAt !== undefined ? { completedAt } : {}) }),
    });
  },

  /**
   * Update full or partial details of an existing task
   */
  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
    return request<Task>(`/api/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  /**
   * Permanently delete a task
   */
  async deleteTask(taskId: string): Promise<boolean> {
    await request<{ message: string }>(`/api/tasks/${taskId}`, {
      method: 'DELETE',
    });
    return true;
  },

  /**
   * Retrieve all enrolled subjects/courses
   */
  async getSubjects(): Promise<Subject[]> {
    return request<Subject[]>('/api/subjects');
  },

  /**
   * Add a new enrolled subject/course
   */
  async createSubject(subject: Subject): Promise<Subject> {
    return request<Subject>('/api/subjects', {
      method: 'POST',
      body: JSON.stringify(subject),
    });
  },

  /**
   * Update details of an existing enrolled subject
   */
  async updateSubject(subjectId: string, updates: Partial<Subject>): Promise<Subject> {
    return request<Subject>(`/api/subjects/${subjectId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  /**
   * Permanently delete an enrolled subject
   */
  async deleteSubject(subjectId: string): Promise<boolean> {
    await request<{ message: string }>(`/api/subjects/${subjectId}`, {
      method: 'DELETE',
    });
    return true;
  },

  /**
   * Retrieve all upcoming deadlines
   */
  async getDeadlines(): Promise<Deadline[]> {
    return request<Deadline[]>('/api/deadlines');
  },

  /**
   * Retrieve the daily review journal
   */
  async getDailyReview(date?: string): Promise<DailyReview | null> {
    const endpoint = date ? `/api/review/${date}` : '/api/review';
    return request<DailyReview | null>(endpoint);
  },

  /**
   * Save or update the daily review reflection and metrics
   */
  async saveDailyReview(review: Partial<DailyReview> & { reflectionText: string }): Promise<DailyReview> {
    return request<DailyReview>('/api/review', {
      method: 'POST',
      body: JSON.stringify({
        date: review.date || '2026-10-26',
        reflectionText: review.reflectionText,
        focusScore: review.focusScore ?? 100,
        deepFocusHours: review.deepFocusHours ?? 4.5,
        streakDays: review.streakDays ?? 4,
        onTimeRate: review.onTimeRate ?? 94,
      }),
    });
  },

  /**
   * Interpret natural language text prompt with backend LLM (Gemini 2.5 Flash)
   */
  async interpretFlowPrompt(
    prompt: string,
    tasks: Task[]
  ): Promise<{
    actions: Array<{
      type: 'create_task' | 'complete_task' | 'delete_task' | 'navigate';
      task?: {
        title: string;
        priority: 'high' | 'medium' | 'low';
        dueDate?: string;
        dueTime?: string;
        estimatedMinutes?: number | null;
        type?: string;
      };
      taskId?: string;
      taskTitle?: string;
      targetView?: 'dashboard' | 'tasks' | 'calendar';
      summary: string;
    }>;
    message: string;
    engine: string;
    transcript?: string;
  }> {
    const today = new Date().toISOString().split('T')[0];
    const taskContext = tasks.map((t) => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      priority: t.priority,
      dueDate: t.dueDate || '',
    }));

    return request('/api/flow/interpret', {
      method: 'POST',
      body: JSON.stringify({
        prompt,
        today,
        tasks: taskContext,
      }),
    });
  },

  /**
   * Send recorded voice audio (base64) to Gemini 2.5 Flash for transcription + task extraction
   */
  async interpretFlowVoice(
    audioBase64: string,
    mimeType: string,
    tasks: Task[]
  ): Promise<{
    actions: Array<{
      type: 'create_task' | 'complete_task' | 'delete_task' | 'navigate';
      task?: {
        title: string;
        priority: 'high' | 'medium' | 'low';
        dueDate?: string;
        dueTime?: string;
        estimatedMinutes?: number | null;
        type?: string;
      };
      taskId?: string;
      taskTitle?: string;
      targetView?: 'dashboard' | 'tasks' | 'calendar';
      summary: string;
    }>;
    message: string;
    engine: string;
    transcript?: string;
  }> {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const taskContext = tasks.map((t) => ({
      id: t.id,
      title: t.title,
      completed: t.completed,
      priority: t.priority,
      dueDate: t.dueDate || '',
    }));

    return request('/api/flow/voice', {
      method: 'POST',
      body: JSON.stringify({
        audioBase64,
        mimeType,
        today,
        tasks: taskContext,
      }),
    });
  },
};
