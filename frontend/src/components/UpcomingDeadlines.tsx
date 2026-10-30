import type React from 'react';
import type { Task, Subject } from '../types';

interface UpcomingDeadlinesProps {
  tasks: Task[];
  subjects?: Subject[];
  onToggleTask?: (taskId: string) => void;
  onViewAll?: () => void;
}

function getDaysRemaining(dueDateStr: string): number {
  if (!dueDateStr) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = dueDateStr.split('-');
  let targetDate: Date;
  if (parts.length === 3) {
    targetDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  } else {
    targetDate = new Date(dueDateStr);
    if (isNaN(targetDate.getTime())) {
      targetDate = new Date(`${dueDateStr}, ${today.getFullYear()}`);
    }
  }

  if (isNaN(targetDate.getTime())) return 0;
  targetDate.setHours(0, 0, 0, 0);
  const diffMs = targetDate.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export const UpcomingDeadlines: React.FC<UpcomingDeadlinesProps> = ({
  tasks,
  subjects = [],
  onToggleTask,
  onViewAll,
}) => {
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const upcomingTasks = tasks
    .filter((t) => !t.completed && Boolean(t.dueDate && t.dueDate.trim() !== ''))
    .map((t) => ({
      ...t,
      daysRemaining: getDaysRemaining(t.dueDate!),
    }))
    .sort((a, b) => a.daysRemaining - b.daysRemaining);

  const getCountdownText = (days: number) => {
    if (days < 0) return `${Math.abs(days)}d overdue`;
    if (days === 0) return 'Due Today';
    if (days === 1) return 'Due Tomorrow';
    return `In ${days} days`;
  };

  const getPriorityLabel = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'HIGH';
      case 'medium':
        return 'MED';
      case 'low':
        return 'LOW';
      default:
        return priority;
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
        {upcomingTasks.length === 0 ? (
          <div className="deadlines-empty-state">
            <p className="deadlines-empty-label">[ NO UPCOMING DEADLINES ]</p>
            <p className="deadlines-empty-desc">Pending tasks with due dates will appear here</p>
          </div>
        ) : (
          upcomingTasks.map((task) => {
            const subject = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
            const isUrgent = task.daysRemaining <= 1;
            const isUpcoming = task.daysRemaining <= 4;

            return (
              <div key={task.id} className="deadline-item">
                <div
                  className="deadline-left-indicator"
                  style={{ backgroundColor: subject?.color || 'var(--border-accent)' }}
                />

                <div className="deadline-main">
                  <div className="deadline-header-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      {onToggleTask && (
                        <label className="task-checkbox-wrapper" htmlFor={`dl-check-${task.id}`} style={{ margin: 0 }}>
                          <input
                            id={`dl-check-${task.id}`}
                            type="checkbox"
                            className="task-checkbox-input"
                            checked={task.completed}
                            onChange={() => onToggleTask(task.id)}
                            aria-label={`Mark "${task.title}" as complete`}
                          />
                          <span className="task-custom-checkbox" aria-hidden="true">
                            <svg className="task-checkmark-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        </label>
                      )}
                      <span className="deadline-title">{task.title}</span>
                    </div>

                    <span
                      className={`deadline-countdown-badge ${
                        isUrgent
                          ? 'deadline-countdown-badge--urgent'
                          : isUpcoming
                          ? 'deadline-countdown-badge--upcoming'
                          : ''
                      }`}
                    >
                      {getCountdownText(task.daysRemaining)}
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

                    <span className={`priority-badge priority-badge--${task.priority}`}>
                      <span className="priority-dot" aria-hidden="true" />
                      {getPriorityLabel(task.priority)}
                    </span>

                    <span className="deadline-due-date">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="18" height="18" x="3" y="4" rx="2" />
                        <line x1="3" x2="21" y1="10" y2="10" />
                      </svg>
                      {task.dueDate} {task.dueTime ? `at ${task.dueTime}` : ''}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
