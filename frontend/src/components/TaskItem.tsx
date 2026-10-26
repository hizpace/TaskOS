import type React from 'react';
import type { Task, Subject } from '../types';

interface TaskItemProps {
  task: Task;
  subject?: Subject;
  onToggle: (taskId: string) => void;
  onDelete?: (taskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  subject,
  onToggle,
  onDelete,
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
          {task.estimatedMinutes && (
            <span className="task-duration-badge" title="Estimated study time">
              {task.estimatedMinutes}m
            </span>
          )}
        </div>

        {/* Task Metadata Row */}
        <div className="task-meta-row">
          {/* Subject Badge */}
          {subject && (
            <span
              className="subject-badge"
              style={{
                borderColor: `${subject.color}40`,
                backgroundColor: `${subject.color}18`,
                color: subject.color,
              }}
            >
              <span
                className="subject-dot"
                style={{ backgroundColor: subject.color }}
                aria-hidden="true"
              />
              {subject.code}
            </span>
          )}

          {/* Priority Indicator */}
          <span className={`priority-badge priority-badge--${task.priority}`}>
            <span className="priority-dot" aria-hidden="true" />
            {getPriorityLabel(task.priority)}
          </span>

          {/* Due Time */}
          <span className="task-due-time">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {task.isToday ? `Today, ${task.dueTime}` : `${task.dueDate} • ${task.dueTime}`}
          </span>

          {/* Type Badge */}
          <span className="task-type-badge">{task.type}</span>
        </div>
      </div>

      {/* Delete / Quick action button */}
      {onDelete && (
        <button
          type="button"
          className="task-delete-btn"
          onClick={() => onDelete(task.id)}
          aria-label={`Delete task: ${task.title}`}
          title="Delete task"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18" />
            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          </svg>
        </button>
      )}
    </div>
  );
};
