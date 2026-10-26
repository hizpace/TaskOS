import type React from 'react';
import type { Task, Subject, Deadline } from '../../types';
import { SummaryRow } from '../SummaryRow';
import { TodaysFocus } from '../TodaysFocus';
import { UpcomingDeadlines } from '../UpcomingDeadlines';
import { WeeklyProgressCard } from '../WeeklyProgressCard';

interface DashboardViewProps {
  tasks: Task[];
  subjects: Subject[];
  deadlines: Deadline[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenAddTask: () => void;
  onNavigateToTasks: () => void;
  onNavigateToDeadlines: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  subjects,
  deadlines,
  onToggleTask,
  onDeleteTask,
  onOpenAddTask,
  onNavigateToTasks,
  onNavigateToDeadlines,
}) => {
  const todaysRemaining = tasks.filter((t) => t.isToday && !t.completed).length;

  return (
    <div className="dashboard-view">
      {/* 2. Main Dashboard Greeting */}
      <section className="dashboard-greeting-hero" aria-labelledby="dashboard-greeting-heading">
        <div className="greeting-content">
          <div className="greeting-subtag">
            <span className="greeting-subtag-pill">Academic Workspace</span>
            <span className="greeting-subtag-time">Semester 5 • 16 Credits</span>
          </div>
          <h1 id="dashboard-greeting-heading" className="dashboard-greeting-title">
            Your semester, under control.
          </h1>
          <p className="dashboard-greeting-desc">
            Welcome back, Alex. You have{' '}
            <strong className="text-highlight">
              {todaysRemaining} {todaysRemaining === 1 ? 'task' : 'tasks'} remaining today
            </strong>{' '}
            and {deadlines.length} major deliverables approaching in the next 14 days.
          </p>
        </div>

        {/* 7. Clear button for adding a new task */}
        <div className="greeting-actions">
          <button
            type="button"
            className="btn btn--primary btn--lg"
            onClick={onOpenAddTask}
            aria-label="Add a new task to your semester dashboard"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>+ Add Task</span>
          </button>
        </div>
      </section>

      {/* 3. Summary row with 4 cards */}
      <SummaryRow
        tasks={tasks}
        deadlines={deadlines}
        onNavigateToTasks={onNavigateToTasks}
        onNavigateToDeadlines={onNavigateToDeadlines}
      />

      {/* Main Grid: Today's Focus on Left, Weekly Progress & Deadlines on Right */}
      <div className="dashboard-grid">
        <div className="dashboard-col-main">
          {/* 4. Today's Focus */}
          <TodaysFocus
            tasks={tasks}
            subjects={subjects}
            onToggleTask={onToggleTask}
            onDeleteTask={onDeleteTask}
            onOpenAddTask={onOpenAddTask}
          />
        </div>

        <div className="dashboard-col-side">
          {/* 6. Weekly progress card */}
          <WeeklyProgressCard tasks={tasks} />

          {/* 5. Upcoming Deadlines */}
          <UpcomingDeadlines
            deadlines={deadlines}
            subjects={subjects}
            onViewAll={onNavigateToDeadlines}
          />
        </div>
      </div>
    </div>
  );
};
