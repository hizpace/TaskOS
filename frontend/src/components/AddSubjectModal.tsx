import React, { useState, useEffect } from 'react';
import type { Subject } from '../types';

interface AddSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSubject: (subject: Subject) => void;
  onEditSubject?: (subject: Subject) => void;
  subjectToEdit?: Subject | null;
}

const COLOR_PALETTE = [
  { name: 'Pure White', value: '#ffffff' },
  { name: 'Silver Zinc', value: '#e4e4e7' },
  { name: 'Platinum', value: '#d4d4d8' },
  { name: 'Slate Gray', value: '#a1a1aa' },
  { name: 'Neutral Gray', value: '#71717a' },
  { name: 'Dark Charcoal', value: '#3f3f46' },
  { name: 'Matte Zinc', value: '#27272a' },
  { name: 'Deep Black', value: '#18181b' },
];

export const AddSubjectModal: React.FC<AddSubjectModalProps> = ({
  isOpen,
  onClose,
  onAddSubject,
  onEditSubject,
  subjectToEdit,
}) => {
  const [code, setCode] = useState(subjectToEdit?.code || '');
  const [name, setName] = useState(subjectToEdit?.name || '');
  const [instructor, setInstructor] = useState(subjectToEdit?.instructor || '');
  const [credits, setCredits] = useState<number>(subjectToEdit?.credits || 3);
  const [room, setRoom] = useState(subjectToEdit?.room || '');
  const [color, setColor] = useState(subjectToEdit?.color || COLOR_PALETTE[0].value);
  const [semesterProgress, setSemesterProgress] = useState<number>(subjectToEdit?.semesterProgress ?? 65);
  const [error, setError] = useState('');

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
    if (!code.trim()) {
      setError('Please provide a course code (e.g. CS 101, BIO 200).');
      return;
    }
    if (!name.trim()) {
      setError('Please provide a course name.');
      return;
    }

    const cleanCode = code.trim().toUpperCase();
    const cleanId = cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '') || `subj-${Date.now()}`;

    if (subjectToEdit && onEditSubject) {
      onEditSubject({
        ...subjectToEdit,
        code: cleanCode,
        name: name.trim(),
        instructor: instructor.trim() || 'Instructor TBA',
        credits: Number(credits) || 3,
        color,
        room: room.trim() || undefined,
        semesterProgress,
      });
    } else {
      const newSubject: Subject = {
        id: cleanId,
        code: cleanCode,
        name: name.trim(),
        instructor: instructor.trim() || 'Instructor TBA',
        credits: Number(credits) || 3,
        color,
        room: room.trim() || undefined,
        semesterProgress: 0,
      };
      onAddSubject(newSubject);
    }

    // Reset
    setCode('');
    setName('');
    setInstructor('');
    setCredits(3);
    setRoom('');
    setColor(COLOR_PALETTE[0].value);
    setSemesterProgress(65);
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
        aria-labelledby="add-subject-title"
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            <div className="modal-icon-badge" aria-hidden="true" style={{ backgroundColor: '#27272a', color: '#ffffff' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z" />
                <path d="M6 6h10" />
                <path d="M6 10h10" />
              </svg>
            </div>
            <div>
              <h2 id="add-subject-title" className="modal-title">
                {subjectToEdit ? 'Edit Enrolled Subject' : 'Add Enrolled Subject'}
              </h2>
              <p className="modal-subtitle">
                {subjectToEdit
                  ? 'Update course details, instructor, credits, or location'
                  : 'Enroll in a new university course or module'}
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

          {/* Code & Credits Grid */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="subject-code-input" className="form-label">
                Course Code <span className="required-star">*</span>
              </label>
              <input
                id="subject-code-input"
                type="text"
                className="form-input"
                placeholder="e.g. CS 101, BIO 240, LAW 310"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                autoFocus
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="subject-credits-input" className="form-label">Credits</label>
              <input
                id="subject-credits-input"
                type="number"
                min="1"
                max="12"
                className="form-input"
                value={credits}
                onChange={(e) => setCredits(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Name Field */}
          <div className="form-group">
            <label htmlFor="subject-name-input" className="form-label">
              Course Name <span className="required-star">*</span>
            </label>
            <input
              id="subject-name-input"
              type="text"
              className="form-input"
              placeholder="e.g. Introduction to Algorithms, General Chemistry"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>

          {/* Instructor & Room */}
          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="subject-instructor-input" className="form-label">Instructor / Professor</label>
              <input
                id="subject-instructor-input"
                type="text"
                className="form-input"
                placeholder="e.g. Dr. Jane Smith"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="subject-room-input" className="form-label">Room / Building</label>
              <input
                id="subject-room-input"
                type="text"
                className="form-input"
                placeholder="e.g. Hall B-104 or Online"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              />
            </div>
          </div>

          {/* Color Theme */}
          <div className="form-group">
            <label className="form-label">Course Accent Color</label>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
              {COLOR_PALETTE.map((pal) => {
                const isSelected = color === pal.value;
                return (
                  <button
                    key={pal.value}
                    type="button"
                    onClick={() => setColor(pal.value)}
                    title={pal.name}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: pal.value,
                      border: isSelected ? '2px solid #ffffff' : '2px solid transparent',
                      boxShadow: isSelected ? `0 0 10px ${pal.value}` : 'none',
                      cursor: 'pointer',
                      transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                      transition: 'all 0.15s ease',
                    }}
                  />
                );
              })}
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
              {subjectToEdit ? 'Save Changes' : 'Add Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
