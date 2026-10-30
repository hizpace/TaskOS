import React, { useState } from 'react';
import type { Task } from '../types';
import { TaskItem } from './TaskItem';

interface TodaysFocusProps {
  tasks: Task[];
  onToggleTask: (taskId: string) => void;
}

type FilterOption = 'all' | 'today';

const PRIORITY_ORDER: Record<string, number> = {
  high: 1,
  medium: 2,
  low: 3,
};

export const TodaysFocus: React.FC<TodaysFocusProps> = ({
  tasks,
  onToggleTask,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');

  const todaysTasks = tasks.filter((t) => t.isToday);

  // Sort: active tasks first (completed last), then by priority (high -> medium -> low)
  const filteredTasks = (filter === 'today' ? todaysTasks : tasks)
    .slice()
    .sort((a, b) => {
      if (a.completed !== b.completed) {
        return Number(a.completed) - Number(b.completed);
      }
      return (PRIORITY_ORDER[a.priority] || 2) - (PRIORITY_ORDER[b.priority] || 2);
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

      {/* Filter Tabs: All, Today */}
      <div className="filter-tab-bar" role="tablist" aria-label="Filter tasks">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`filter-tab ${filter === 'all' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({tasks.length})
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
                : 'No tasks yet.'}
            </p>
            {filter === 'today' && tasks.length > 0 && (
              <button
                type="button"
                className="btn btn--outline"
                style={{ marginTop: '12px', fontSize: '13px', padding: '6px 14px' }}
                onClick={() => setFilter('all')}
              >
                View All Tasks ({tasks.length})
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
