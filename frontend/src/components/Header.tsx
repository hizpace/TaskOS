import type React from 'react';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenAddTask: () => void;
  completedCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  onOpenAddTask,
  completedCount,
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

        {/* Semester Term Tag */}
        <div className="semester-status-tag">
          <span className="live-status-dot" aria-hidden="true" />
          <span className="semester-term-text">Fall 2026 • Week 8</span>
          <span className="semester-date-text">Monday, Oct 26</span>
        </div>
      </div>

      <div className="header-right">
        {/* Quick study status badge */}
        <div className="header-study-status" title="Active Study Session">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
          <span>{completedCount} tasks done</span>
        </div>

        {/* Primary Clear Add Task Button */}
        <button
          type="button"
          className="btn btn--primary"
          onClick={onOpenAddTask}
          aria-label="Add a new task"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
};
