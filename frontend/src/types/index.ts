export type Priority = 'high' | 'medium' | 'low';

export type TaskType = string;

export interface Subject {
  id: string;
  code: string;
  name: string;
  instructor: string;
  credits: number;
  color: string; // Hex or HSL color for badge and indicator
  room?: string;
  semesterProgress?: number; // e.g. 65%
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  priority: Priority;
  dueTime: string; // e.g., '5:00 PM'
  dueDate: string; // e.g., '2026-10-26'
  isToday: boolean;
  completed: boolean;
  type: string;
  estimatedMinutes?: number;
}

export interface Deadline {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string; // e.g. 'Oct 28'
  dueTime?: string;
  daysRemaining: number;
  weight: string; // e.g., '20% of Grade'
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

export type NavView = 'dashboard' | 'tasks' | 'subjects' | 'calendar' | 'review';
