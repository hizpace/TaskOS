import React, { useState, useEffect } from 'react';
import type { Subject, Priority, Task } from '../types';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onEditTask?: (task: Task) => void;
  taskToEdit?: Task | null;
  onAddSubject?: (subject: Subject) => void;
  subjects: Subject[];
}

const TYPE_PRESETS = [
  'Assignment',
  'Lab Work',
  'Quiz',
  'Project',
  'Reading',
  'Exam Prep',
  'Problem Set',
  'Essay / Paper',
  'Presentation',
  'Revision',
];

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  isOpen,
  onClose,
  onAddTask,
  onEditTask,
  taskToEdit,
  onAddSubject,
  subjects,
}) => {
  const initialType = taskToEdit?.type || 'Assignment';
  const isInitialCustom = Boolean(taskToEdit?.type && !TYPE_PRESETS.includes(taskToEdit.type));

  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [subjectId, setSubjectId] = useState(taskToEdit?.subjectId || subjects[0]?.id || '');
  const [isCustomSubject, setIsCustomSubject] = useState(false);
  const [customSubjectName, setCustomSubjectName] = useState('');
  const [priority, setPriority] = useState<Priority>(taskToEdit?.priority || 'medium');
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate || '');
  const [dueTime, setDueTime] = useState(taskToEdit?.dueTime || '');
  const [type, setType] = useState(initialType);
  const [isCustomType, setIsCustomType] = useState(isInitialCustom);
  const [isToday, setIsToday] = useState(taskToEdit?.isToday ?? false);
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

  // Keep isToday in sync when dueDate changes to today
  const handleDateChange = (newDate: string) => {
    setDueDate(newDate);
    if (newDate === '2026-10-26') {
      setIsToday(true);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide a task title.');
      return;
    }

    if (!type.trim()) {
      setError('Please specify a task type.');
      return;
    }

    let finalSubjectId = subjectId;

    // Handle custom typed subject
    if (isCustomSubject) {
      const trimmed = customSubjectName.trim();
      if (!trimmed) {
        setError('Please enter a subject name or course code.');
        return;
      }

      // Check if matches existing subject code or name
      const existing = subjects.find(
        (s) => s.code.toLowerCase() === trimmed.toLowerCase() || s.name.toLowerCase() === trimmed.toLowerCase()
      );

      if (existing) {
        finalSubjectId = existing.id;
      } else {
        const newCode = trimmed.length <= 10 ? trimmed.toUpperCase() : trimmed.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 6) || 'UNI';
        const newId = trimmed.toLowerCase().replace(/[^a-z0-9]/g, '') || `subj-${Date.now()}`;
        const newSubject: Subject = {
          id: newId,
          code: newCode,
          name: trimmed,
          instructor: 'Instructor',
          credits: 3,
          color: '#ffffff',
          semesterProgress: 0,
        };

        if (onAddSubject) {
          onAddSubject(newSubject);
        }
        finalSubjectId = newId;
      }
    } else if (!finalSubjectId && subjects.length > 0) {
      finalSubjectId = subjects[0].id;
    }

    const payload = {
      title: title.trim(),
      subjectId: finalSubjectId || 'cs301',
      priority,
      dueDate: dueDate.trim(),
      dueTime: dueTime.trim(),
      isToday,
      type: type.trim(),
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
    setCustomSubjectName('');
    setIsCustomSubject(subjects.length === 0);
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
              <p className="modal-subtitle">
                {taskToEdit
                  ? 'Update coursework deliverables, deadlines, or urgency'
                  : 'Add a coursework item or deliverable for your courses'}
              </p>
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

          {/* Subject & Type Grid */}
          <div className="form-grid-2">
            {/* Subject Selector or Custom Input */}
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                <label htmlFor="task-subject-select" className="form-label">
                  Subject <span className="required-star">*</span>
                </label>
                <button
                  type="button"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: '0',
                  }}
                  onClick={() => setIsCustomSubject(!isCustomSubject)}
                >
                  {isCustomSubject ? '← Select Subject' : '+ Custom Subject'}
                </button>
              </div>

              {!isCustomSubject && subjects.length > 0 ? (
                <select
                  id="task-subject-select"
                  className="form-select"
                  value={subjectId}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setIsCustomSubject(true);
                    } else {
                      setSubjectId(e.target.value);
                    }
                  }}
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.code} — {sub.name}
                    </option>
                  ))}
                  <option value="__custom__">+ Type new subject...</option>
                </select>
              ) : (
                <input
                  type="text"
                  className="form-input"
                  placeholder="Subject or course code"
                  value={customSubjectName}
                  onChange={(e) => {
                    setCustomSubjectName(e.target.value);
                    if (error) setError('');
                  }}
                  required
                />
              )}
            </div>

            {/* Type Dropdown with Custom Typing */}
            <div className="form-group">
              <label htmlFor="task-type-select" className="form-label">
                Type <span className="required-star">*</span>
              </label>
              <select
                id="task-type-select"
                className="form-select"
                value={isCustomType ? '__custom__' : type}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setIsCustomType(true);
                    setType('');
                  } else {
                    setIsCustomType(false);
                    setType(e.target.value);
                  }
                  if (error) setError('');
                }}
              >
                {TYPE_PRESETS.map((preset) => (
                  <option key={preset} value={preset}>
                    {preset}
                  </option>
                ))}
                <option value="__custom__">Custom (type your own)...</option>
              </select>

              {isCustomType && (
                <input
                  type="text"
                  className="form-input"
                  style={{ marginTop: '8px' }}
                  placeholder="Enter task type"
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    if (error) setError('');
                  }}
                  autoFocus
                  required
                />
              )}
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
              <label htmlFor="task-date-input" className="form-label">Due Date (optional)</label>
              <input
                id="task-date-input"
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-time-input" className="form-label">Due Time (optional)</label>
              <input
                id="task-time-input"
                type="text"
                className="form-input"
                placeholder="Due time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
              />
            </div>
          </div>

          {/* Include in today's focus */}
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
