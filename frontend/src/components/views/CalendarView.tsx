import React, { useState, useMemo } from 'react';
import type { Task } from '../../types';

interface ActivityViewProps {
  tasks: Task[];
}

interface HeatmapDay {
  date: string;
  formattedDate: string;
  dayOfWeek: number;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

export const CalendarView: React.FC<ActivityViewProps> = ({ tasks }) => {
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);

  // Group real user tasks completed by date
  const completedTaskCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    tasks.forEach((t) => {
      if (t.completed) {
        // Real completion date: completedAt > dueDate > today
        let date = todayStr;
        if (t.completedAt) {
          date = t.completedAt.split('T')[0];
        } else if (t.dueDate) {
          date = t.dueDate;
        }
        counts[date] = (counts[date] || 0) + 1;
      }
    });
    return counts;
  }, [tasks]);

  // Generate 52 weeks (approx 1 year) of days ending on current week based strictly on real activity
  const { weeks, monthLabels, totalContributions, currentStreak, longestStreak } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const dayOfWeek = today.getDay(); // 0 is Sunday, 6 is Saturday
    const totalDays = 52 * 7 + (dayOfWeek + 1);

    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDays + 1);

    const allDays: HeatmapDay[] = [];
    let totalContrib = 0;

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);

      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;

      // Strictly real user completions count - no mock or seeded numbers
      const count = completedTaskCounts[dateStr] || 0;
      totalContrib += count;

      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (count >= 4) level = 4;
      else if (count === 3) level = 3;
      else if (count === 2) level = 2;
      else if (count === 1) level = 1;

      allDays.push({
        date: dateStr,
        formattedDate: `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`,
        dayOfWeek: d.getDay(),
        count,
        level,
      });
    }

    // Calculate real longest streak
    let maxStreak = 0;
    let runningStreak = 0;
    for (const day of allDays) {
      if (day.date > todayStr) break;
      if (day.count > 0) {
        runningStreak++;
        if (runningStreak > maxStreak) {
          maxStreak = runningStreak;
        }
      } else {
        runningStreak = 0;
      }
    }

    // Calculate real current streak
    let currStreak = 0;
    const checkDate = new Date(today);
    const checkTodayStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;

    if ((completedTaskCounts[checkTodayStr] || 0) > 0) {
      // Completed at least one task today
      while (true) {
        const dStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
        if ((completedTaskCounts[dStr] || 0) > 0) {
          currStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    } else {
      // Check if streak was active as of yesterday
      checkDate.setDate(checkDate.getDate() - 1);
      while (true) {
        const dStr = `${checkDate.getFullYear()}-${String(checkDate.getMonth() + 1).padStart(2, '0')}-${String(checkDate.getDate()).padStart(2, '0')}`;
        if ((completedTaskCounts[dStr] || 0) > 0) {
          currStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Split into columns (weeks) of 7 days each
    const weekCols: HeatmapDay[][] = [];
    for (let i = 0; i < allDays.length; i += 7) {
      weekCols.push(allDays.slice(i, i + 7));
    }

    // Determine month labels across columns
    const months: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;
    weekCols.forEach((week, colIdx) => {
      const firstDay = week[0];
      if (firstDay) {
        const month = parseInt(firstDay.date.split('-')[1], 10) - 1;
        if (month !== lastMonth) {
          months.push({ label: MONTH_NAMES[month], weekIndex: colIdx });
          lastMonth = month;
        }
      }
    });

    return {
      weeks: weekCols,
      monthLabels: months,
      totalContributions: totalContrib,
      currentStreak: currStreak,
      longestStreak: maxStreak,
    };
  }, [completedTaskCounts]);

  const recentCompletedTasks = useMemo(() => {
    return tasks.filter((t) => t.completed).slice(0, 5);
  }, [tasks]);

  return (
    <div className="activity-view">
      {/* Header */}
      <div className="view-header">
        <div>
          <h1 className="view-title">Activity</h1>
          <p className="view-subtitle">Task completions &amp; productivity heatmap</p>
        </div>
      </div>

      {/* Activity Stats Strip */}
      <div className="activity-stats-grid">
        <div className="activity-stat-card">
          <span className="activity-stat-label">TOTAL CONTRIBUTIONS</span>
          <span className="activity-stat-value">{totalContributions}</span>
        </div>
        <div className="activity-stat-card">
          <span className="activity-stat-label">CURRENT STREAK</span>
          <span className="activity-stat-value">{currentStreak} {currentStreak === 1 ? 'DAY' : 'DAYS'}</span>
        </div>
        <div className="activity-stat-card">
          <span className="activity-stat-label">LONGEST STREAK</span>
          <span className="activity-stat-value">{longestStreak} {longestStreak === 1 ? 'DAY' : 'DAYS'}</span>
        </div>
        <div className="activity-stat-card">
          <span className="activity-stat-label">TASKS COMPLETED</span>
          <span className="activity-stat-value">{tasks.filter((t) => t.completed).length}</span>
        </div>
      </div>

      {/* Main Heatmap Container */}
      <div className="activity-heatmap-card">
        <div className="heatmap-header">
          <span className="heatmap-card-title">PRODUCTIVITY HEATMAP (AMBER MATRIX)</span>
          <span className="heatmap-year-tag">PAST 52 WEEKS</span>
        </div>

        <div className="heatmap-scroll-container">
          {/* Month labels row */}
          <div className="heatmap-months-row">
            <div className="heatmap-month-spacer" />
            <div className="heatmap-months-labels">
              {monthLabels.map((m, idx) => (
                <span
                  key={idx}
                  className="heatmap-month-label"
                  style={{ left: `${m.weekIndex * 15}px` }}
                >
                  {m.label}
                </span>
              ))}
            </div>
          </div>

          {/* Grid with Day Labels + Week Columns */}
          <div className="heatmap-body">
            {/* Days of week labels */}
            <div className="heatmap-days-col" aria-hidden="true">
              {DAY_LABELS.map((dayLabel, idx) => (
                <span key={idx} className="heatmap-day-label">
                  {dayLabel}
                </span>
              ))}
            </div>

            {/* Weeks columns */}
            <div className="heatmap-weeks-grid" role="grid" aria-label="Contribution Calendar">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="heatmap-week-col" role="row">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      role="gridcell"
                      aria-label={`${day.count} contributions on ${day.formattedDate}`}
                      className={`heatmap-cell heatmap-cell--lvl-${day.level}`}
                      onMouseEnter={() => setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Heatmap Footer: Tooltip details & Amber Legend */}
        <div className="heatmap-footer">
          <div className="heatmap-hover-info">
            {hoveredDay ? (
              <span>
                <strong style={{ color: '#f59e0b' }}>{hoveredDay.count}</strong>{' '}
                {hoveredDay.count === 1 ? 'task completed' : 'tasks completed'} on{' '}
                <span style={{ color: '#ffffff' }}>{hoveredDay.formattedDate}</span>
              </span>
            ) : (
              <span style={{ color: '#71717a' }}>Hover over any day to see completion details</span>
            )}
          </div>

          <div className="heatmap-legend">
            <span className="legend-text">Less</span>
            <span className="heatmap-cell heatmap-cell--lvl-0" title="0 tasks" />
            <span className="heatmap-cell heatmap-cell--lvl-1" title="1 task" />
            <span className="heatmap-cell heatmap-cell--lvl-2" title="2 tasks" />
            <span className="heatmap-cell heatmap-cell--lvl-3" title="3 tasks" />
            <span className="heatmap-cell heatmap-cell--lvl-4" title="4+ tasks" />
            <span className="legend-text">More</span>
          </div>
        </div>
      </div>

      {/* Recent Completed Activities */}
      <div className="activity-recent-card">
        <h2 className="activity-recent-title">RECENT COMPLETIONS</h2>
        {recentCompletedTasks.length === 0 ? (
          <div className="activity-recent-empty">
            <span>No tasks completed yet. Complete a task from Tasks to light up your cyan heatmap!</span>
          </div>
        ) : (
          <div className="activity-recent-list">
            {recentCompletedTasks.map((task) => (
              <div key={task.id} className="activity-recent-item">
                <span className="activity-recent-dot" />
                <span className="activity-recent-task-title">{task.title}</span>
                <span className={`priority-tag priority-tag--${task.priority}`}>
                  [{task.priority.toUpperCase()}]
                </span>
                {task.dueDate && (
                  <span className="activity-recent-date">{task.dueDate}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
