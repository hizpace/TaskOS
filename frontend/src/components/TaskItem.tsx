import type React from 'react';
import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onToggle: (taskId: string) => void;
  onDelete?: (taskId: string) => void;
  onEdit?: (task: Task) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const getPriorityLabel = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'High';
      case 'medium':
        return 'Medium';
      case 'low':
        return 'Low';
    }
  };

  const getDueLabel = (): string | null => {
    const hasDate = Boolean(task.dueDate && task.dueDate.trim());
    const hasTime = Boolean(task.dueTime && task.dueTime.trim());

    if (!hasDate && !hasTime) {
      return null;
    }

    if (hasDate) {
      const now = new Date();
      const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      const isoToday = now.toISOString().split('T')[0];
      const isDateToday = task.dueDate === localToday || task.dueDate === isoToday;

      if (isDateToday) {
        return hasTime ? `Today, ${task.dueTime}` : 'Today';
      }
      return hasTime ? `${task.dueDate} • ${task.dueTime}` : task.dueDate || null;
    }

    if (hasTime) {
      return task.dueTime || null;
    }

    return null;
  };

  const dueLabel = getDueLabel();

  return (
    <div className={`task-item ${task.completed ? 'task-item--completed' : ''}`}>
      {/* Checkbox */}
      <label className="task-checkbox-wrapper" htmlFor={`task-checkbox-${task.id}`}>
        <input
          id={`task-checkbox-${task.id}`}
          type="checkbox"
          className="task-checkbox-input"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'incomplete' : 'complete'}`}
        />
        <span className="task-custom-checkbox" aria-hidden="true">
          <svg className="task-checkmark-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      </label>

      {/* Task Content */}
      <div className="task-content">
        <div className="task-title-row">
          <span className="task-title">{task.title}</span>
        </div>

        {/* Task Metadata Row */}
        <div className="task-meta-row">
          {/* Priority Indicator */}
          <span className={`priority-badge priority-badge--${task.priority}`}>
            <span className="priority-dot" aria-hidden="true" />
            {getPriorityLabel(task.priority)}
          </span>

          {/* Due Time (rendered only when specified) */}
          {dueLabel && (
            <span className="task-due-time">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              {dueLabel}
            </span>
          )}
        </div>
      </div>

      {/* Action buttons (Edit & Delete - only rendered if handlers provided) */}
      {(onEdit || onDelete) && (
        <div className="task-actions-group">
          {onEdit && (
            <button
              type="button"
              className="task-action-btn task-edit-btn"
              onClick={() => onEdit(task)}
              aria-label={`Edit task: ${task.title}`}
              title="Edit task"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
              </svg>
            </button>
          )}

          {onDelete && (
            <button
              type="button"
              className="task-action-btn task-delete-btn"
              onClick={() => onDelete(task.id)}
              aria-label={`Delete task: ${task.title}`}
              title="Delete task"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
