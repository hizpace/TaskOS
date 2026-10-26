import type React from 'react';
import type { Subject, Deadline, Task } from '../../types';

interface CalendarViewProps {
  subjects: Subject[];
  deadlines: Deadline[];
  tasks: Task[];
  onOpenAddTask: () => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  deadlines,
  tasks,
  onOpenAddTask,
}) => {
  const scheduleSlots = [
    { day: 'Monday', time: '10:00 AM - 11:30 AM', course: 'CS 301', title: 'Operating Systems Lecture', room: 'Hall B-104', color: '#8b5cf6' },
    { day: 'Monday', time: '1:00 PM - 2:30 PM', course: 'MATH 240', title: 'Linear Algebra & SVD', room: 'Math 302', color: '#38bdf8' },
    { day: 'Tuesday', time: '11:00 AM - 12:30 PM', course: 'CS 340', title: 'Algorithms Analysis', room: 'Turing Lab 2', color: '#fbbf24' },
    { day: 'Tuesday', time: '3:00 PM - 5:00 PM', course: 'PHYS 150', title: 'Electromagnetism Lab', room: 'Physics Lab A', color: '#f43f5e' },
    { day: 'Wednesday', time: '10:00 AM - 11:30 AM', course: 'CS 301', title: 'Kernel Lab Workshop', room: 'Hall B-104', color: '#8b5cf6' },
    { day: 'Wednesday', time: '2:00 PM - 3:30 PM', course: 'ENG 210', title: 'Technical Writing Seminar', room: 'Humanities 110', color: '#34d399' },
    { day: 'Thursday', time: '1:00 PM - 2:30 PM', course: 'MATH 240', title: 'Problem Solving Recitation', room: 'Math 302', color: '#38bdf8' },
    { day: 'Friday', time: '11:00 AM - 12:30 PM', course: 'CS 340', title: 'Dynamic Programming Seminar', room: 'Turing Lab 2', color: '#fbbf24' },
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="calendar-view">
      <div className="view-header">
        <div>
          <h1 className="view-title">Weekly Schedule &amp; Deadlines</h1>
          <p className="view-subtitle">Week 8 • Oct 26 – Oct 30, 2026</p>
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
          Schedule Task
        </button>
      </div>

      {/* Week Grid */}
      <div className="calendar-days-grid">
        {daysOfWeek.map((day) => {
          const isToday = day === 'Monday';
          const daySlots = scheduleSlots.filter((s) => s.day === day);
          const dayDeadlines = deadlines.filter((d) => {
            if (day === 'Wednesday' && d.id === 'dead-1') return true; // Oct 28
            if (day === 'Friday' && d.id === 'dead-2') return true; // Oct 30
            return false;
          });

          return (
            <div key={day} className={`calendar-day-column ${isToday ? 'calendar-day-column--today' : ''}`}>
              <div className="calendar-day-header">
                <span className="calendar-day-name">{day}</span>
                {isToday && <span className="today-chip">Today</span>}
              </div>

              {/* Deadline reminders on that day */}
              {dayDeadlines.map((dl) => (
                <div key={dl.id} className="calendar-deadline-banner">
                  <div className="banner-urgent-indicator" />
                  <span className="banner-title">⚠️ Due: {dl.title}</span>
                </div>
              ))}

              {/* Class Slots */}
              <div className="calendar-slots-list">
                {daySlots.map((slot, idx) => (
                  <div
                    key={idx}
                    className="calendar-slot-card"
                    style={{ borderLeftColor: slot.color }}
                  >
                    <span className="slot-course-badge" style={{ color: slot.color }}>
                      {slot.course}
                    </span>
                    <span className="slot-title">{slot.title}</span>
                    <span className="slot-time">{slot.time}</span>
                    <span className="slot-room">{slot.room}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Schedule bottom notes */}
      <div className="calendar-footer-note">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="16" x2="12" y2="12" />
          <line x1="12" y1="8" x2="12.01" y2="8" />
        </svg>
        <span>
          Synchronized with Fall 2026 Registrar schedule. You have {tasks.filter(t => !t.completed).length} coursework items pending this week.
        </span>
      </div>
    </div>
  );
};
