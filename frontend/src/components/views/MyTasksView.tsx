import React, { useState, useMemo } from 'react';
import type { Task, Subject } from '../../types';
import { TaskItem } from '../TaskItem';

type StatusFilter = 'all' | 'pending' | 'completed' | 'today';

interface MyTasksViewProps {
  tasks: Task[];
  subjects: Subject[];
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask?: (task: Task) => void;
  onOpenAddTask: () => void;
}

export const MyTasksView: React.FC<MyTasksViewProps> = ({
  tasks,
  subjects,
  onToggleTask,
  onDeleteTask,
  onEditTask,
  onOpenAddTask,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');

  const subjectMap = useMemo(() => new Map(subjects.map((s) => [s.id, s])), [subjects]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Search filter
      if (searchQuery.trim() && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Subject filter
      if (selectedSubject !== 'all' && task.subjectId !== selectedSubject) {
        return false;
      }
      // Status filter
      if (selectedStatus === 'pending' && task.completed) return false;
      if (selectedStatus === 'completed' && !task.completed) return false;
      if (selectedStatus === 'today' && !task.isToday) return false;
      // Priority filter
      if (selectedPriority !== 'all' && task.priority !== selectedPriority) {
        return false;
      }
      return true;
    });
  }, [tasks, searchQuery, selectedSubject, selectedStatus, selectedPriority]);

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="tasks-view">
      {/* Header */}
      <div className="view-header">
        <div>
          <h1 className="view-title">My Semester Tasks</h1>
          <p className="view-subtitle">
            {pendingCount} tasks remaining • {completedCount} completed across all enrolled courses
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={onOpenAddTask}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Task
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="tasks-controls-card">
        <div className="search-input-wrap">
          <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>

        <div className="filter-selects-row">
          {/* Subject Filter */}
          <select
            className="filter-select"
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            aria-label="Filter by subject"
          >
            <option value="all">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as StatusFilter)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending Only</option>
            <option value="completed">Completed Only</option>
            <option value="today">Today&apos;s Due Only</option>
          </select>

          {/* Priority Filter */}
          <select
            className="filter-select"
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      <div className="tasks-full-list">
        {filteredTasks.length === 0 ? (
          <div className="tasks-empty-state">
            <p className="empty-state-title">No tasks found</p>
            <p className="empty-state-subtitle">
              Try modifying your search or filter settings, or add a new task.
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
    </div>
  );
};
