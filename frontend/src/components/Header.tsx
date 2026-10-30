import type React from 'react';
import type { Task, NavView } from '../types';
import { FlowCommandBar } from './FlowCommandBar';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  completedCount: number;
  backendOnline?: boolean;
  tasks: Task[];
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => Promise<void> | void;
  onToggleTask: (taskId: string) => Promise<void> | void;
  onDeleteTask: (taskId: string) => Promise<void> | void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  completedCount,
  tasks,
  currentView,
  onNavigate,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}) => {
  return (
    <header className="app-header">
      <div className="header-left">
        {/* Mobile menu hamburger button */}
        <button
          type="button"
          className="mobile-hamburger-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>

      {/* Center: Wispr Flow Command Bar */}
      <div className="header-center">
        <FlowCommandBar
          tasks={tasks}
          currentView={currentView}
          onNavigate={onNavigate}
          onAddTask={onAddTask}
          onToggleTask={onToggleTask}
          onDeleteTask={onDeleteTask}
        />
      </div>

      <div className="header-right">
        {/* Completed tasks count */}
        <div className="header-study-status" title="Tasks completed">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
          <span>{completedCount} done</span>
        </div>
      </div>
    </header>
  );
};
