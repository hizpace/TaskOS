import React, { useState, useEffect } from 'react';
import type { Priority, Task } from '../types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onEditTask?: (task: Task) => void;
  taskToEdit?: Task | null;
}

function to12HourFormat(time24: string): string {
  if (!time24) return '';
  const parts = time24.split(':');
  if (parts.length < 2) return time24;
  let hour = parseInt(parts[0], 10);
  const minute = parts[1];
  if (isNaN(hour)) return time24;
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12;
  if (hour === 0) hour = 12;
  return `${hour}:${minute} ${ampm}`;
}

function to24HourFormat(time12: string): string {
  if (!time12) return '';
  const trimmed = time12.trim();
  if (/^\d{2}:\d{2}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return trimmed;
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  const ampm = match[3]?.toUpperCase();
  if (ampm === 'PM' && hour < 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${minute}`;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
  onEditTask,
  taskToEdit,
}) => {
  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [priority, setPriority] = useState<Priority>(taskToEdit?.priority || 'medium');
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate || '');
  const [dueTime, setDueTime] = useState(taskToEdit?.dueTime || '');
  const [error, setError] = useState('');

  // Sync state when modal opens or taskToEdit changes
  useEffect(() => {
    if (isOpen) {
      setTitle(taskToEdit?.title || '');
      setPriority(taskToEdit?.priority || 'medium');
      setDueDate(taskToEdit?.dueDate || '');
      setDueTime(taskToEdit?.dueTime || '');
      setError('');
    }
  }, [isOpen, taskToEdit]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title.');
      return;
    }

    const now = new Date();
    const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const isoToday = now.toISOString().split('T')[0];
    const hasDue = Boolean(dueDate && dueDate.trim());
    const isDueToday = hasDue && (dueDate.trim() === localToday || dueDate.trim() === isoToday);

    const payload = {
      title: title.trim(),
      priority,
      dueDate: dueDate.trim(),
      dueTime: dueTime.trim(),
      isToday: isDueToday,
      type: taskToEdit?.type || 'task',
    };

    if (taskToEdit && onEditTask) {
      onEditTask({
        ...taskToEdit,
        ...payload,
      });
    } else {
      onAddTask(payload);
    }

    // Reset form
    setTitle('');
    setError('');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-task-title"
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="modal-icon-badge" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
            </div>
            <div>
              <h2 id="add-task-title" className="modal-title">
                {taskToEdit ? 'Edit Task' : 'Create New Task'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="form-error-alert" role="alert">{error}</div>}

          {/* Title Field */}
          <div className="form-group">
            <label htmlFor="task-title-input" className="form-label">
              Task Title <span className="required-star">*</span>
            </label>
            <input
              id="task-title-input"
              type="text"
              className="form-input"
              placeholder="Task title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              autoFocus
              required
            />
          </div>


          {/* Priority selector */}
          <div className="form-group">
            <label className="form-label">
              Priority Level <span className="required-star">*</span>
            </label>
            <div className="priority-button-group" role="radiogroup" aria-label="Priority level">
              {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                const isSelected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`priority-select-btn priority-select-btn--${p} ${
                      isSelected ? 'priority-select-btn--active' : ''
                    }`}
                    onClick={() => setPriority(p)}
                  >
                    <span className="priority-select-dot" aria-hidden="true" />
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & Time Grid */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="task-date-input" className="form-label">Due Date (optional)</label>
              <input
                id="task-date-input"
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker();
                  } catch {}
                }}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-time-input" className="form-label">Due Time (optional)</label>
              <input
                id="task-time-input"
                type="time"
                className="form-input"
                value={to24HourFormat(dueTime)}
                onChange={(e) => setDueTime(to12HourFormat(e.target.value))}
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker();
                  } catch {}
                }}
              />
            </div>
          </div>

          {/* Modal Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn--outline"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
            >
              {taskToEdit ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
