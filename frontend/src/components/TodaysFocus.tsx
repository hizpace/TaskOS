import React, { useState } from 'react';
import type { Task, Priority } from '../types';
import { TaskItem } from './TaskItem';

interface TodaysFocusProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
}

type FilterOption = 'today' | 'all-active' | 'completed' | 'high';

export const TodaysFocus: React.FC<TodaysFocusProps> = ({
  tasks,
  onToggleTask,
}) => {
  const [filter, setFilter] = useState<FilterOption>('today');

  // Filter tasks that belong to today
  const todaysTasks = tasks.filter((t) => t.isToday);
  const allActiveTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);
  const highPriorityTasks = tasks.filter((t) => t.priority === 'high' && !t.completed);

  // Apply sub-filters
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'today') return task.isToday;
    if (filter === 'all-active') return !task.completed;
    if (filter === 'completed') return task.completed;
    if (filter === 'high') return task.priority === ('high' as Priority) && !task.completed;
    return true;
  });

  const completedTodayCount = todaysTasks.filter((t) => t.completed).length;

  return (
    <section className="todays-focus-card" aria-labelledby="todays-focus-heading">
      {/* Header bar */}
      <div className="section-header">
        <div className="section-title-wrapper">
          <div className="section-icon-badge" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <h2 id="todays-focus-heading" className="section-heading">Today&apos;s Focus</h2>
            <p className="section-subtext">
              {completedTodayCount} of {todaysTasks.length} today finished • {allActiveTasks.length} total pending
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tab-bar" role="tablist" aria-label="Filter tasks">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'today'}
          className={`filter-tab ${filter === 'today' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('today')}
        >
          Today ({todaysTasks.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all-active'}
          className={`filter-tab ${filter === 'all-active' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('all-active')}
        >
          All Active ({allActiveTasks.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'high'}
          className={`filter-tab ${filter === 'high' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('high')}
        >
          High Priority ({highPriorityTasks.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'completed'}
          className={`filter-tab ${filter === 'completed' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed ({completedTasks.length})
        </button>
      </div>

      {/* Tasks List */}
      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="tasks-empty-state">
            <div className="empty-state-icon" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <p className="empty-state-title">
              {filter === 'today'
                ? 'No tasks scheduled for today.'
                : filter === 'all-active'
                ? 'No active tasks. You’re all caught up!'
                : filter === 'completed'
                ? 'No completed tasks yet.'
                : 'No high-priority tasks pending.'}
            </p>
            <p className="empty-state-subtitle">
              {filter === 'today' && allActiveTasks.length > 0
                ? `You have ${allActiveTasks.length} active task(s) in your list.`
                : 'Add a new task or review your list.'}
            </p>
            {filter === 'today' && allActiveTasks.length > 0 && (
              <button
                type="button"
                className="btn btn--outline"
                style={{ marginTop: '12px', fontSize: '13px', padding: '6px 14px' }}
                onClick={() => setFilter('all-active')}
              >
                View All Active Tasks ({allActiveTasks.length})
              </button>
            )}
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={onToggleTask}
            />
          ))
        )}
      </div>
    </section>
  );
};
