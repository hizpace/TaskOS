import type React from 'react';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  completedCount: number;
  backendOnline?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  completedCount,
  backendOnline = false,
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

        {/* Workspace Tag */}
        <div className="semester-status-tag">
          <span className="live-status-dot" aria-hidden="true" />
          <span className="semester-term-text">Work &amp; Life • Focus</span>
          <span className="semester-date-text">Monday, Oct 26</span>
        </div>
      </div>

      <div className="header-right">
        {/* Backend connectivity indicator badge */}
        <div
          className="header-backend-status"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 500,
            padding: '4px 10px',
            borderRadius: '9999px',
            background: backendOnline ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.03)',
            color: backendOnline ? '#ffffff' : '#a1a1aa',
            border: backendOnline ? '1px solid rgba(255, 255, 255, 0.25)' : '1px solid rgba(255, 255, 255, 0.1)',
          }}
          title={backendOnline ? 'Connected to FastAPI Backend (Port 8000)' : 'Offline Mode (Local Fallback)'}
        >
          <span
            style={{
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              backgroundColor: backendOnline ? '#ffffff' : '#71717a',
              boxShadow: backendOnline ? '0 0 6px rgba(255, 255, 255, 0.5)' : 'none',
            }}
          />
          <span>{backendOnline ? 'API Connected' : 'Offline Mode'}</span>
        </div>

        {/* Quick study status badge */}
        <div className="header-study-status" title="Active Study Session">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
          <span>{completedCount} tasks done</span>
        </div>
      </div>
    </header>
  );
};
