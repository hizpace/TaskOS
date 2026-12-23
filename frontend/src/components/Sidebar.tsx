import type React from 'react';
import type { NavView } from '../types';

interface SidebarProps {
  currentView: NavView;
  onNavigate: (view: NavView) => void;
  pendingTasksCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const TASKOS_ASCII = [
  '████████╗ █████╗ ███████╗██╗  ██╗ ██████╗ ███████╗',
  '╚══██╔══╝██╔══██╗██╔════╝██║ ██╔╝██╔═══██╗██╔════╝',
  '   ██║   ███████║███████╗█████╔╝ ██║   ██║███████╗',
  '   ██║   ██╔══██║╚════██║██╔═██╗ ██║   ██║╚════██║',
  '   ██║   ██║  ██║███████║██║  ██╗╚██████╔╝███████║',
  '   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝ ╚═════╝ ╚══════╝',
].join('\n');

const TASKOS_FG = TASKOS_ASCII.replace(/[^█\n]/g, ' ');
const TASKOS_SHADOW = TASKOS_ASCII.replace(/█/g, ' ');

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
      label: 'Tasks',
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
      id: 'calendar',
      label: 'Activity',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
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
        {/* Brand Logo & Name (skills.sh ANSI Shadow style) */}
        <div className="sidebar-brand">
          <div className="brand-ascii-container" aria-label="TaskOS v2.0">
            <div className="brand-ascii-stack" aria-hidden="true">
              <pre className="brand-ascii-layer brand-ascii-shadow">{TASKOS_SHADOW}</pre>
              <pre className="brand-ascii-layer brand-ascii-fg">{TASKOS_FG}</pre>
            </div>
            <span className="brand-badge">v2.0</span>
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
      </aside>
    </>
  );
};
