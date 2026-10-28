import type React from 'react';
import type { Deadline, Subject } from '../types';

interface UpcomingDeadlinesProps {
  deadlines: Deadline[];
  subjects: Subject[];
  onViewAll?: () => void;
}

export const UpcomingDeadlines: React.FC<UpcomingDeadlinesProps> = ({
  deadlines,
  subjects,
  onViewAll,
}) => {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const getTypeIcon = (type: Deadline['type']) => {
    switch (type) {
      case 'project':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
          </svg>
        );
      case 'exam':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        );
      case 'paper':
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        );
      default:
        return (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 14 14" />
          </svg>
        );
    }
  };

  return (
    <section className="upcoming-deadlines-card" aria-labelledby="upcoming-deadlines-heading">
      <div className="section-header">
        <div className="section-title-wrapper">
          <div className="section-icon-badge" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="4" rx="2" />
              <line x1="16" x2="16" y1="2" y2="6" />
              <line x1="8" x2="8" y1="2" y2="6" />
              <line x1="3" x2="21" y1="10" y2="10" />
            </svg>
          </div>
          <div>
            <h2 id="upcoming-deadlines-heading" className="section-heading">Upcoming Deadlines</h2>
            <p className="section-subtext">Major milestones, exams &amp; deliverables</p>
          </div>
        </div>

        {onViewAll && (
          <button
            type="button"
            className="btn-text-link"
            onClick={onViewAll}
            aria-label="View all semester deadlines"
          >
            All Deadlines &rarr;
          </button>
        )}
      </div>

      <div className="deadlines-list">
        {deadlines.map((deadline) => {
          const subject = deadline.subjectId ? subjectMap.get(deadline.subjectId) : undefined;
          const isUrgent = deadline.daysRemaining <= 2;
          const isUpcoming = deadline.daysRemaining <= 5;

          return (
            <div key={deadline.id} className="deadline-item">
              <div className="deadline-left-indicator" style={{ backgroundColor: subject?.color || 'var(--violet-primary)' }} />
              
              <div className="deadline-main">
                <div className="deadline-header-row">
                  <span className="deadline-title">{deadline.title}</span>
                  <span
                    className={`deadline-countdown-badge ${
                      isUrgent
                        ? 'deadline-countdown-badge--urgent'
                        : isUpcoming
                        ? 'deadline-countdown-badge--upcoming'
                        : ''
                    }`}
                  >
                    {deadline.daysRemaining === 0
                      ? 'Due Today'
                      : deadline.daysRemaining === 1
                      ? 'Due Tomorrow'
                      : `In ${deadline.daysRemaining} days`}
                  </span>
                </div>

                <div className="deadline-meta-row">
                  {subject && (
                    <span
                      className="subject-badge"
                      style={{
                        borderColor: `${subject.color}40`,
                        backgroundColor: `${subject.color}15`,
                        color: subject.color,
                      }}
                    >
                      <span className="subject-dot" style={{ backgroundColor: subject.color }} aria-hidden="true" />
                      {subject.code}
                    </span>
                  )}

                  <span className="deadline-type-tag">
                    <span className="deadline-type-icon">{getTypeIcon(deadline.type)}</span>
                    {deadline.type.toUpperCase()}
                  </span>

                  <span className="deadline-due-date">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect width="18" height="18" x="3" y="4" rx="2" />
                      <line x1="3" x2="21" y1="10" y2="10" />
                    </svg>
                    {deadline.dueDate} {deadline.dueTime ? `at ${deadline.dueTime}` : ''}
                  </span>

                  <span className="deadline-weight-badge">{deadline.weight}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
