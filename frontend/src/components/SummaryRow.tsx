import type React from 'react';
import { StatCard } from './StatCard';
import type { Task, Deadline } from '../types';

interface SummaryRowProps {
  tasks: Task[];
  deadlines: Deadline[];
  onNavigateToTasks?: () => void;
  onNavigateToDeadlines?: () => void;
}

export const SummaryRow: React.FC<SummaryRowProps> = ({
  tasks,
  deadlines,
  onNavigateToTasks,
  onNavigateToDeadlines,
}) => {
  // Tasks Today metrics
  const todaysTasks = tasks.filter((t) => t.isToday);
  const todaysRemaining = todaysTasks.filter((t) => !t.completed).length;
  const todaysCompleted = todaysTasks.filter((t) => t.completed).length;

  // Upcoming Deadlines metrics
  const upcomingCount = deadlines.length;
  const nearestDays = deadlines.length > 0 ? Math.min(...deadlines.map((d) => d.daysRemaining)) : 0;

  // Completed this week
  const completedThisWeek = tasks.filter((t) => t.completed).length;

  // Overdue tasks
  // For demo realism: check if due date < today and not completed
  const todayStr = '2026-10-26';
  const overdueTasks = tasks.filter((t) => !t.completed && t.dueDate && t.dueDate.trim() !== '' && t.dueDate < todayStr).length;

  return (
    <section className="summary-row" aria-label="Semester overview metrics">
      {/* 1. Tasks Today */}
      <StatCard
        title="Tasks Today"
        value={todaysRemaining}
        subtitle={`${todaysCompleted} of ${todaysTasks.length} finished`}
        onClick={onNavigateToTasks}
        badge={{
          text: todaysRemaining === 0 ? 'All Done' : `${todaysRemaining} left`,
          type: todaysRemaining === 0 ? 'success' : 'accent',
        }}
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        }
      />

      {/* 2. Upcoming Deadlines */}
      <StatCard
        title="Upcoming Deadlines"
        value={upcomingCount}
        subtitle={nearestDays > 0 ? `Nearest in ${nearestDays} days` : 'None upcoming'}
        onClick={onNavigateToDeadlines}
        badge={{
          text: `In ${nearestDays}d`,
          type: nearestDays <= 2 ? 'warning' : 'accent',
        }}
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        }
      />

      {/* 3. Completed This Week */}
      <StatCard
        title="Completed This Week"
        value={completedThisWeek}
        subtitle="Across all courses"
        badge={{
          text: '+2 today',
          type: 'success',
        }}
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 11 3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
        }
      />

      {/* 4. Overdue Tasks */}
      <StatCard
        title="Overdue Tasks"
        value={overdueTasks}
        subtitle={overdueTasks === 0 ? 'No pending backlog' : 'Needs attention'}
        badge={{
          text: overdueTasks === 0 ? 'Clean Slate' : `${overdueTasks} delayed`,
          type: overdueTasks === 0 ? 'success' : 'warning',
        }}
        icon={
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        }
      />
    </section>
  );
};
