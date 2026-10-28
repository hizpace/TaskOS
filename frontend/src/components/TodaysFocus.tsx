import React, { useState } from 'react';
import type { Task, Subject, Priority } from '../types';
import { TaskItem } from './TaskItem';

interface TodaysFocusProps {
  tasks: Task[];
  subjects: Subject[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask?: (task: Task) => void;
}

type FilterOption = 'all' | 'pending' | 'completed' | 'high';

export const TodaysFocus: React.FC<TodaysFocusProps> = ({
  tasks,
  subjects,
  onToggleTask,
  onDeleteTask,
  onEditTask,
}) => {
  const [filter, setFilter] = useState<FilterOption>('all');

  // Filter tasks that belong to today
  const todaysTasks = tasks.filter((t) => t.isToday);
  const completedCount = todaysTasks.filter((t) => t.completed).length;
  const totalCount = todaysTasks.length;

  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  // Apply sub-filters
  const filteredTasks = todaysTasks.filter((task) => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    if (filter === 'high') return task.priority === ('high' as Priority);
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
              <polyline points="12 6 12 12 16 14" />
            </svg>
          </div>
          <div>
            <h2 id="todays-focus-heading" className="section-heading">Today&apos;s Focus</h2>
            <p className="section-subtext">
              {completedCount} of {totalCount} completed • {totalCount - completedCount} remaining
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tab-bar" role="tablist" aria-label="Filter today's tasks">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          className={`filter-tab ${filter === 'all' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All ({todaysTasks.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'pending'}
          className={`filter-tab ${filter === 'pending' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          Pending ({todaysTasks.filter((t) => !t.completed).length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'completed'}
          className={`filter-tab ${filter === 'completed' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Completed ({completedCount})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'high'}
          className={`filter-tab ${filter === 'high' ? 'filter-tab--active' : ''}`}
          onClick={() => setFilter('high')}
        >
          High Priority ({todaysTasks.filter((t) => t.priority === 'high').length})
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
              {filter === 'completed'
                ? 'No tasks completed yet today.'
                : filter === 'pending'
                ? 'All today’s tasks are completed!'
                : 'No tasks match this filter.'}
            </p>
            <p className="empty-state-subtitle">
              {filter === 'pending' ? 'Great progress! Review your upcoming deadlines.' : 'Visit "My Tasks" to schedule a new task.'}
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              subject={subjectMap.get(task.subjectId)}
              onToggle={onToggleTask}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
            />
          ))
        )}
      </div>
    </section>
  );
};
