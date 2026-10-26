import type React from 'react';
import type { NavView } from '../types';

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  pendingTasksCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  pendingTasksCount,
  isOpenMobile,
  onCloseMobile,
}) => {
  const navItems: { id: NavView; label: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      ),
    },
    {
      id: 'tasks',
      label: 'My Tasks',
      badge: pendingTasksCount > 0 ? pendingTasksCount : undefined,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="m9 15 2 2 4-4" />
        </svg>
      ),
    },
    {
      id: 'subjects',
      label: 'Subjects',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-0.5-0.5" />
          <path d="M6 6h10" />
          <path d="M6 10h10" />
        </svg>
      ),
    },
    {
      id: 'calendar',
      label: 'Calendar',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
          <path d="m9 16 2 2 4-4" />
        </svg>
      ),
    },
    {
      id: 'review',
      label: 'Daily Review',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2v4" />
          <path d="m4.93 4.93 2.83 2.83" />
          <path d="M2 12h4" />
          <path d="m4.93 19.07 2.83-2.83" />
          <path d="M12 18v4" />
          <path d="m16.24 16.24 2.83 2.83" />
          <path d="M18 12h4" />
          <path d="m16.24 7.76 2.83-2.83" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpenMobile && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${isOpenMobile ? 'sidebar--open' : ''}`}>
        {/* Brand Logo & Name */}
        <div className="sidebar-brand">
          <div className="brand-logo-container">
            <svg
              className="brand-icon"
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="#1e1838" />
              <path
                d="M16 6L26 12L16 18L6 12L16 6Z"
                fill="#8b5cf6"
                stroke="#a78bfa"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                d="M9 13.8V20C9 22.2 12.1 24 16 24C19.9 24 23 22.2 23 20V13.8"
                stroke="#c4b5fd"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M26 13V19"
                stroke="#8b5cf6"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="26" cy="20.5" r="1.5" fill="#a78bfa" />
            </svg>
            <div className="brand-text">
              <span className="brand-title">SemOS</span>
              <span className="brand-badge">Fall &apos;26</span>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            className="mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation sidebar"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Navigation Section */}
        <div className="sidebar-section-title">Navigation</div>
        <nav className="sidebar-nav" aria-label="Main menu">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item--active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-item-icon">{item.icon}</span>
                <span className="nav-item-label">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="nav-item-badge">{item.badge}</span>
                )}
                {isActive && <span className="nav-active-indicator" />}
              </button>
            );
          })}
        </nav>

        {/* Quick Semester Info Card */}
        <div className="sidebar-quick-card">
          <div className="quick-card-header">
            <span className="quick-card-tag">Semester 5</span>
            <span className="quick-card-week">Week 8 of 16</span>
          </div>
          <div className="quick-card-progress-bar">
            <div
              className="quick-card-progress-fill"
              style={{ width: '50%' }}
              role="progressbar"
              aria-valuenow={50}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
          <p className="quick-card-note">Midterms in 4 days. Keep focus.</p>
        </div>

        {/* User Profile in Sidebar Footer */}
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar" aria-hidden="true">AR</div>
            <div className="user-info">
              <span className="user-name">Alex Rivera</span>
              <span className="user-role">Computer Science • B.S.</span>
            </div>
            <div className="user-status-dot" title="Active study mode" />
          </div>
        </div>
      </aside>
    </>
  );
};
