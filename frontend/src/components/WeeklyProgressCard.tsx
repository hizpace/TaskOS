import type React from 'react';
import type { Task } from '../types';

interface WeeklyProgressCardProps {
  tasks: Task[];
}

export const WeeklyProgressCard: React.FC<WeeklyProgressCardProps> = ({ tasks }) => {
  // Compute completed tasks vs total tasks
  const completedCount = tasks.filter((t) => t.completed).length;
  // Let total include a realistic base for the week
  const totalCount = Math.max(tasks.length, 8);
  const percentage = Math.min(100, Math.round((completedCount / totalCount) * 100));

  // Daily mini breakdown for Week 8
  const days = [
    { day: 'Mon', completed: completedCount >= 3 ? 3 : completedCount, total: 4, isToday: true },
    { day: 'Tue', completed: 2, total: 3, isToday: false },
    { day: 'Wed', completed: 3, total: 3, isToday: false },
    { day: 'Thu', completed: 2, total: 4, isToday: false },
    { day: 'Fri', completed: 1, total: 2, isToday: false },
    { day: 'Sat', completed: 0, total: 1, isToday: false },
    { day: 'Sun', completed: 0, total: 0, isToday: false },
  ];

  return (
    <section className="weekly-progress-card" aria-labelledby="weekly-progress-heading">
      <div className="section-header">
        <div className="section-title-wrapper">
          <div className="section-icon-badge" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20V10" />
              <path d="M18 20V4" />
              <path d="M6 20v-4" />
            </svg>
          </div>
          <div>
            <h2 id="weekly-progress-heading" className="section-heading">Weekly Progress</h2>
            <p className="section-subtext">Week 8 Target • Oct 26 – Nov 01</p>
          </div>
        </div>

        <span className="progress-badge-chip">
          {percentage >= 70 ? 'On Track' : 'In Progress'}
        </span>
      </div>

      {/* Main Ratio and Percentage Row */}
      <div className="weekly-stats-hero">
        <div className="weekly-stat-count">
          <span className="weekly-stat-number">{completedCount}</span>
          <span className="weekly-stat-divider">/</span>
          <span className="weekly-stat-total">{totalCount}</span>
          <span className="weekly-stat-unit">tasks completed</span>
        </div>
        <div className="weekly-stat-percentage">
          <span className="percentage-number">{percentage}%</span>
          <span className="percentage-label">completion rate</span>
        </div>
      </div>

      {/* Progress Bar with Violet Gradient */}
      <div className="progress-bar-container">
        <div
          className="progress-bar-fill"
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      {/* Daily Breakdown Mini Chart */}
      <div className="daily-breakdown">
        <div className="breakdown-title-row">
          <span className="breakdown-title">Day-by-Day Activity</span>
          <span className="breakdown-subtitle">Today is Monday</span>
        </div>

        <div className="breakdown-bars-grid">
          {days.map((item) => {
            const heightPercent = item.total > 0 ? Math.round((item.completed / item.total) * 100) : 0;
            return (
              <div
                key={item.day}
                className={`breakdown-col ${item.isToday ? 'breakdown-col--today' : ''}`}
                title={`${item.day}: ${item.completed}/${item.total} completed`}
              >
                <div className="breakdown-bar-track">
                  <div
                    className="breakdown-bar-value"
                    style={{ height: `${Math.max(heightPercent, 12)}%` }}
                  />
                </div>
                <span className="breakdown-day-label">{item.day}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Streak and Motivation Footer */}
      <div className="weekly-streak-footer">
        <div className="streak-icon-wrap" aria-hidden="true">🔥</div>
        <div className="streak-text-wrap">
          <span className="streak-title">4-Day Study Streak</span>
          <span className="streak-subtitle">
            You completed all high-priority tasks for 4 consecutive days!
          </span>
        </div>
      </div>
    </section>
  );
};
