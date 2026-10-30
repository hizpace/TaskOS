import type React from 'react';
import type { Task, Subject, Deadline } from '../../types';
import { TodaysFocus } from '../TodaysFocus';
import { UpcomingDeadlines } from '../UpcomingDeadlines';

interface DashboardViewProps {
  tasks: Task[];
  subjects?: Subject[];
  deadlines?: Deadline[];
  onToggleTask: (taskId: string) => void;
  onNavigateToTasks: () => void;
  onNavigateToDeadlines: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  subjects = [],
  onToggleTask,
  onNavigateToTasks,
  onNavigateToDeadlines,
}) => {
  const pending = tasks.filter((t) => !t.completed).length;
  const todayCount = tasks.filter((t) => t.isToday && !t.completed).length;
  const deadlineTasks = tasks.filter(
    (t) => !t.completed && Boolean(t.dueDate && t.dueDate.trim() !== '')
  );

  // Format today's date as YYYY.MM.DD
  const now = new Date();
  const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  const dayStr = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][now.getDay()];

  return (
    <div className="dashboard-view">
      {/* Retro Status Strip */}
      <div className="dashboard-status-strip">
        <span className="status-strip-label">TODAY</span>
        <span className="status-strip-divider">·</span>
        <span className="status-strip-date">{dateStr} · {dayStr}</span>
        <span className="status-strip-divider">·</span>
        <span className="status-strip-stat">
          <span className="status-strip-num">{todayCount}</span> today
        </span>
        <span className="status-strip-divider">·</span>
        <span className="status-strip-stat">
          <span className="status-strip-num">{pending}</span> pending
        </span>
        {deadlineTasks.length > 0 && (
          <>
            <span className="status-strip-divider">·</span>
            <span className="status-strip-stat status-strip-stat--urgent">
              <span className="status-strip-num">{deadlineTasks.length}</span>{' '}
              {deadlineTasks.length === 1 ? 'deadline' : 'deadlines'}
            </span>
          </>
        )}
        <button
          type="button"
          className="status-strip-link"
          onClick={onNavigateToTasks}
        >
          all tasks →
        </button>
      </div>

      {/* Main Two-Column Layout */}
      <div className="dashboard-grid">
        {/* Left: Today's Focus (full task list) */}
        <div className="dashboard-col-main">
          <TodaysFocus
            tasks={tasks}
            onToggleTask={onToggleTask}
          />
        </div>

        {/* Right: Upcoming Deadlines */}
        <div className="dashboard-col-side">
          <UpcomingDeadlines
            tasks={tasks}
            subjects={subjects}
            onToggleTask={onToggleTask}
            onViewAll={onNavigateToDeadlines}
          />
        </div>
      </div>
    </div>
  );
};
