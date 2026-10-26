import type React from 'react';
import type { Subject, Task } from '../../types';

interface SubjectsViewProps {
  subjects: Subject[];
  tasks: Task[];
  onSelectSubject?: (subjectId: string) => void;
  onOpenAddTask: () => void;
}

export const SubjectsView: React.FC<SubjectsViewProps> = ({
  subjects,
  tasks,
  onOpenAddTask,
}) => {
  const totalCredits = subjects.reduce((sum, s) => sum + s.credits, 0);

  return (
    <div className="subjects-view">
      <div className="view-header">
        <div>
          <h1 className="view-title">Enrolled Subjects</h1>
          <p className="view-subtitle">
            Fall 2026 Semester • 5 Courses • {totalCredits} Total Credit Units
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
          Add Course Task
        </button>
      </div>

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
                <div className="subject-code-tag" style={{ color: subject.color, backgroundColor: `${subject.color}18` }}>
                  {subject.code}
                </div>
                <div className="subject-credits-badge">
                  {subject.credits} Credits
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
                  <span className="syllabus-pct">{subject.semesterProgress || 65}%</span>
                </div>
                <div className="syllabus-bar-track">
                  <div
                    className="syllabus-bar-fill"
                    style={{
                      width: `${subject.semesterProgress || 65}%`,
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
    </div>
  );
};
