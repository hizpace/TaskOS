import type React from 'react';

export interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  badge?: {
    text: string;
    type: 'accent' | 'success' | 'warning' | 'neutral';
  };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  badge,
  onClick,
}) => {
  return (
    <div
      className={`stat-card ${onClick ? 'stat-card--clickable' : ''}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div className="stat-card-top">
        <span className="stat-card-title">{title}</span>
        <div className="stat-card-icon" aria-hidden="true">
          {icon}
        </div>
      </div>

      <div className="stat-card-body">
        <div className="stat-card-value">{value}</div>
      </div>

      <div className="stat-card-footer">
        <span className="stat-card-subtitle">{subtitle}</span>
        {badge && (
          <span className={`stat-badge stat-badge--${badge.type}`}>
            {badge.text}
          </span>
        )}
      </div>
    </div>
  );
};
