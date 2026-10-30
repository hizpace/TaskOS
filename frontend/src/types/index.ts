export type Priority = 'high' | 'medium' | 'low';

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskType = string;

export interface Project {
  id: string;
  code: string;
  name: string;
  instructor?: string; // Lead / Owner
  credits?: number; // Weight / Priority points
  color: string; // Hex or HSL color for badge and indicator
  room?: string; // Workspace / Area
  semesterProgress?: number; // e.g. 65% completion
  description?: string;
}

// Alias Subject to Project for seamless interoperability
export type Subject = Project;

export interface Task {
  id: string;
  title: string;
  subjectId?: string;
  priority: Priority;
  status?: TaskStatus;
  dueTime?: string;
  dueDate?: string;
  isToday: boolean;
  completed: boolean;
  completedAt?: string;
  type?: string;
  estimatedMinutes?: number;
}

export interface Deadline {
  id: string;
  title: string;
  subjectId?: string;
  dueDate: string; // e.g. 'Oct 28'
  dueTime?: string;
  daysRemaining: number;
  weight: string;
  type: 'project' | 'exam' | 'assignment' | 'paper';
}

export interface DailyReview {
  date: string;
  reflectionText: string;
  focusScore?: number;
  deepFocusHours?: number;
  streakDays?: number;
  onTimeRate?: number;
  updatedAt?: string;
}

export type NavView = 'dashboard' | 'tasks' | 'calendar' | 'review';
