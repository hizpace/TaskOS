import React, { useState } from 'react';
import type { Task, Subject, DailyReview } from '../../types';

interface DailyReviewViewProps {
  tasks: Task[];
  subjects: Subject[];
  onToggleTask: (taskId: string) => void;
  reviewData?: DailyReview | null;
  onSaveReview?: (text: string) => Promise<void> | void;
}

export const DailyReviewView: React.FC<DailyReviewViewProps> = ({
  tasks,
  subjects,
  onToggleTask,
  reviewData,
  onSaveReview,
}) => {
  const [reflectionText, setReflectionText] = useState(
    reviewData?.reflectionText ||
    'Made solid progress on the CS 301 memory pager. Need to finish dynamic programming problems tomorrow before noon.'
  );
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const todaysTasks = tasks.filter((t) => t.isToday);
  const completedToday = todaysTasks.filter((t) => t.completed);
  const pendingToday = todaysTasks.filter((t) => !t.completed);
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  const completionPct = todaysTasks.length > 0
    ? Math.round((completedToday.length / todaysTasks.length) * 100)
    : 100;

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (onSaveReview) {
        await onSaveReview(reflectionText);
      }
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="daily-review-view">
      <div className="view-header">
        <div>
          <h1 className="view-title">Daily Review &amp; Reflection</h1>
          <p className="view-subtitle">
            Monday, Oct 26 • Close your work and personal loops to set up tomorrow for success
          </p>
        </div>

        <div className="review-score-chip">
          <span className="review-score-pct">{completionPct}%</span>
          <span className="review-score-label">Daily Focus Score</span>
        </div>
      </div>

      <div className="review-grid">
        {/* Left Column: Completed vs Remaining Checklist */}
        <div className="review-checklist-card">
          <h2 className="review-section-heading">
            <span className="review-dot review-dot--green" />
            Accomplishments Today ({completedToday.length})
          </h2>

          <div className="review-tasks-list">
            {completedToday.length === 0 ? (
              <p className="review-empty-text">No tasks marked as complete today yet.</p>
            ) : (
              completedToday.map((task) => {
                const sub = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
                return (
                  <div key={task.id} className="review-task-row">
                    <button
                      type="button"
                      className="review-undo-btn"
                      onClick={() => onToggleTask(task.id)}
                      title="Mark as incomplete"
                    >
                      ✓
                    </button>
                    <span className="review-task-title">{task.title}</span>
                    {sub && (
                      <span className="review-sub-badge" style={{ color: sub.color }}>
                        {sub.code}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <h2 className="review-section-heading" style={{ marginTop: '24px' }}>
            <span className="review-dot review-dot--amber" />
            Carrying Over to Tomorrow ({pendingToday.length})
          </h2>

          <div className="review-tasks-list">
            {pendingToday.length === 0 ? (
              <p className="review-empty-text">🎉 Nothing left pending for today!</p>
            ) : (
              pendingToday.map((task) => {
                const sub = task.subjectId ? subjectMap.get(task.subjectId) : undefined;
                return (
                  <div key={task.id} className="review-task-row review-task-row--pending">
                    <button
                      type="button"
                      className="review-check-btn"
                      onClick={() => onToggleTask(task.id)}
                      title="Mark as completed"
                    >
                      ○
                    </button>
                    <span className="review-task-title">{task.title}</span>
                    {sub && (
                      <span className="review-sub-badge" style={{ color: sub.color }}>
                        {sub.code}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Reflection Journal & Productivity Metrics */}
        <div className="review-journal-col">
          <div className="review-journal-card">
            <h2 className="review-section-heading">Study Reflection &amp; Notes</h2>
            <p className="review-help-text">
              What went smoothly today? What is the single biggest blocker for tomorrow?
            </p>

            <form onSubmit={handleSaveReflection}>
              <textarea
                className="review-textarea"
                rows={5}
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Log key insights, lecture takeaways, or tomorrow's starting point..."
              />

              <div className="review-form-actions">
                {savedSuccess && (
                  <span className="review-save-toast">✓ Daily reflection saved to database!</span>
                )}
                <button type="submit" className="btn btn--primary" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Reflection'}
                </button>
              </div>
            </form>
          </div>

          <div className="review-stats-card">
            <h2 className="review-section-heading">Productivity Snapshot</h2>
            <div className="review-metrics-grid">
              <div className="review-metric-box">
                <span className="review-metric-val">{reviewData?.deepFocusHours ?? 4.5}h</span>
                <span className="review-metric-lbl">Deep Focus Logged</span>
              </div>
              <div className="review-metric-box">
                <span className="review-metric-val">🔥 {reviewData?.streakDays ?? 4}</span>
                <span className="review-metric-lbl">Day Streak</span>
              </div>
              <div className="review-metric-box">
                <span className="review-metric-val">{reviewData?.onTimeRate ?? 94}%</span>
                <span className="review-metric-lbl">On-Time Submissions</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
