import React, { useState } from 'react';
import type { Task } from '../types';
import { TaskItem } from './TaskItem';

interface TodaysFocusProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
}

type FilterOption = 'all' | 'today' | 'completed';

export const TodaysFocus: React.FC<TodaysFocusProps> = ({
  tasks,
  onToggleTask,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');

  const allActiveTasks = tasks.filter((t) => !t.completed);
  const todaysTasks = tasks.filter((t) => t.isToday);
  const completedTasks = tasks.filter((t) => t.completed);

  // Apply sub-filters
  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return !task.completed;
    if (filter === 'today') return task.isToday;
    if (filter === 'completed') return task.completed;
    return true;
  });

  return (
    <section className="todays-focus-card" aria-labelledby="todays-focus-heading">
      {/* Header bar */}
      <div className="section-header">
        <div className="section-title-wrapper">
          <div className="section-icon-badge" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 16 14" />
            </svg>
          </div>
          <div>
            <h2 id="todays-focus-heading" className="section-heading">Tasks</h2>
          </div>
        </div>
      </div>

      {/* Filter Tabs: all, today, completed */}
      <div className="filter-tab-bar" role="tablist" aria-label="Filter tasks">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`filter-tab ${filter === 'all' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({allActiveTasks.length})
        </button>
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
                : filter === 'all'
                ? 'No active tasks. You’re all caught up!'
                : 'No completed tasks yet.'}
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
                onClick={() => setFilter('all')}
              >
                View All Tasks ({allActiveTasks.length})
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
