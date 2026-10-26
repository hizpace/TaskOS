import React, { useState, useEffect } from 'react';
import type { Subject, Priority, TaskType, Task } from '../types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  subjects: Subject[];
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
  subjects,
}) => {
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('2026-10-26');
  const [dueTime, setDueTime] = useState('5:00 PM');
  const [type, setType] = useState<TaskType>('assignment');
  const [isToday, setIsToday] = useState(true);
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(45);
  const [error, setError] = useState('');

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

  // Keep isToday in sync when dueDate changes
  const handleDateChange = (newDate: string) => {
    setDueDate(newDate);
    setIsToday(newDate === '2026-10-26');
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title.');
      return;
    }

    onAddTask({
      title: title.trim(),
      subjectId: subjectId || subjects[0]?.id || 'cs301',
      priority,
      dueDate,
      dueTime,
      isToday,
      type,
      estimatedMinutes,
    });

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
              <h2 id="add-task-title" className="modal-title">Create New Task</h2>
              <p className="modal-subtitle">Add a coursework item or study deliverable</p>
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
              placeholder="e.g., Complete Chapter 5 exercises & submit PR"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              autoFocus
              required
            />
          </div>

          {/* Subject & Type Grid */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="task-subject-select" className="form-label">Subject</label>
              <select
                id="task-subject-select"
                className="form-select"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
              >
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.code} — {sub.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task-type-select" className="form-label">Type</label>
              <select
                id="task-type-select"
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value as TaskType)}
              >
                <option value="assignment">Assignment</option>
                <option value="lab">Lab Work</option>
                <option value="reading">Reading</option>
                <option value="revision">Revision / Review</option>
                <option value="project">Course Project</option>
                <option value="exam">Exam Prep</option>
              </select>
            </div>
          </div>

          {/* Priority selector */}
          <div className="form-group">
            <label className="form-label">Priority Level</label>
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
              <label htmlFor="task-date-input" className="form-label">Due Date</label>
              <input
                id="task-date-input"
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-time-input" className="form-label">Due Time</label>
              <input
                id="task-time-input"
                type="text"
                className="form-input"
                placeholder="e.g., 5:00 PM or 11:59 PM"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>
          </div>

          {/* Estimated duration & Add to today */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="task-duration-select" className="form-label">Estimated Time</label>
              <select
                id="task-duration-select"
                className="form-select"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>1 hour</option>
                <option value={90}>1.5 hours</option>
                <option value={120}>2 hours</option>
              </select>
            </div>

            <div className="form-group form-group--checkbox">
              <label className="checkbox-field-label">
                <input
                  type="checkbox"
                  checked={isToday}
                  onChange={(e) => setIsToday(e.target.checked)}
                  className="form-checkbox"
                />
                <span>Include in Today&apos;s Focus</span>
              </label>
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
              Add Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
