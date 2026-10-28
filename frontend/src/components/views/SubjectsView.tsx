import React, { useState } from 'react';
import type { Subject, Task } from '../../types';
import { AddSubjectModal } from '../AddSubjectModal';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: Task[];
  onSelectSubject?: (subjectId: string) => void;
  onAddSubject: (subject: Subject) => void;
  onEditSubject?: (subject: Subject) => void;
  onDeleteSubject?: (subjectId: string) => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  tasks,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
}) => {
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);
  const [subjectToEdit, setSubjectToEdit] = useState<Subject | null>(null);
  const [subjectToDelete, setSubjectToDelete] = useState<Subject | null>(null);
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);

  const handleOpenEdit = (subject: Subject) => {
    setSubjectToEdit(subject);
    setIsAddSubjectOpen(true);
  };

  const handleConfirmDelete = () => {
    if (subjectToDelete && onDeleteSubject) {
      onDeleteSubject(subjectToDelete.id);
    }
    setSubjectToDelete(null);
  };

  return (
    <div className="subjects-view">
      <div className="view-header">
        <div>
          <h1 className="view-title">Enrolled Subjects</h1>
          <p className="view-subtitle">
            {subjects.length} Enrolled {subjects.length === 1 ? 'Course' : 'Courses'} • {totalCredits} Total Credit Units
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary"
          onClick={() => setIsAddSubjectOpen(true)}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Subject
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="tasks-empty-state" style={{ marginTop: '40px' }}>
          <p className="empty-state-title">No subjects added yet</p>
          <p className="empty-state-subtitle">Add your university courses here to organize your semester tasks and milestones.</p>
          <button
            type="button"
            className="btn btn--primary"
            style={{ marginTop: '16px' }}
            onClick={() => setIsAddSubjectOpen(true)}
          >
            + Add Your First Subject
          </button>
        </div>
      ) : (
        <div className="subjects-grid">
          {subjects.map((subject) => {
            const subjectTasks = tasks.filter((t) => t.subjectId === subject.id);
            const pendingTasks = subjectTasks.filter((t) => !t.completed).length;
            const completedTasks = subjectTasks.filter((t) => t.completed).length;

            return (
              <div key={subject.id} className="subject-card">
                <div
                  className="subject-card-accent-bar"
                  style={{ backgroundColor: subject.color }}
                />

                <div className="subject-card-header">
                  <div className="subject-header-left">
                    <div className="subject-code-tag">
                      {subject.code}
                    </div>
                    <div className="subject-credits-badge">
                      {subject.credits} Credits
                    </div>
                  </div>

                  <div className="subject-actions-group">
                    <button
                      type="button"
                      className="subject-action-btn subject-edit-btn"
                      onClick={() => handleOpenEdit(subject)}
                      aria-label={`Edit subject: ${subject.name}`}
                      title="Edit Course"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      className="subject-action-btn subject-delete-btn"
                      onClick={() => setSubjectToDelete(subject)}
                      aria-label={`Delete subject: ${subject.name}`}
                      title="Delete Course"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                </div>

                <h2 className="subject-card-title">{subject.name}</h2>

                <div className="subject-card-meta">
                  <div className="subject-meta-row">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>{subject.instructor}</span>
                  </div>
                  {subject.room && (
                    <div className="subject-meta-row">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect width="18" height="18" x="3" y="3" rx="2" />
                        <path d="M3 9h18" />
                        <path d="M9 21V9" />
                      </svg>
                      <span>{subject.room}</span>
                    </div>
                  )}
                </div>

                {/* Syllabus Progress */}
                <div className="subject-syllabus-wrap">
                  <div className="syllabus-header-row">
                    <span className="syllabus-label">Syllabus Coverage</span>
                    <span className="syllabus-pct">{subject.semesterProgress || 0}%</span>
                  </div>
                  <div className="syllabus-bar-track">
                    <div
                      className="syllabus-bar-fill"
                      style={{
                        width: `${subject.semesterProgress || 0}%`,
                        backgroundColor: subject.color,
                      }}
                    />
                  </div>
                </div>

                {/* Tasks status */}
                <div className="subject-card-footer">
                  <span className="subject-task-count">
                    <strong>{pendingTasks}</strong> pending tasks
                  </span>
                  <span className="subject-completed-count">
                    {completedTasks} completed
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Subject Modal */}
      <AddSubjectModal
        key={subjectToEdit ? subjectToEdit.id : 'new-subject'}
        isOpen={isAddSubjectOpen}
        onClose={() => {
          setIsAddSubjectOpen(false);
          setSubjectToEdit(null);
        }}
        onAddSubject={onAddSubject}
        onEditSubject={onEditSubject}
        subjectToEdit={subjectToEdit}
      />

      {/* Delete Subject Confirmation Modal */}
      {subjectToDelete && (
        <div className="modal-overlay" onClick={() => setSubjectToDelete(null)} role="presentation">
          <div
            className="modal-container modal-container--sm"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-subject-title"
          >
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="modal-icon-badge modal-icon-badge--danger" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                  </svg>
                </div>
                <div>
                  <h2 id="delete-subject-title" className="modal-title">Delete {subjectToDelete.code}?</h2>
                  <p className="modal-subtitle">Course: {subjectToDelete.name}</p>
                </div>
              </div>
            </div>

            <div className="modal-body-text">
              Are you sure you want to delete <strong>{subjectToDelete.code} — {subjectToDelete.name}</strong>?
              This will also permanently remove all tasks and deadlines associated with this course.
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setSubjectToDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn--danger"
                onClick={handleConfirmDelete}
              >
                Delete Subject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
