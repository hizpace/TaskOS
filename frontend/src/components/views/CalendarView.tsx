import type React from 'react';
import type { Subject, Deadline, Task } from '../../types';

interface CalendarViewProps {
  subjects: Subject[];
  deadlines: Deadline[];
  tasks: Task[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  deadlines,
  tasks,
}) => {
  const scheduleSlots = [
    { day: 'Monday', time: '10:00 AM - 11:30 AM', course: 'WORK', title: 'Product Engineering Sync', room: 'Zoom / Boardroom', color: '#ffffff' },
    { day: 'Monday', time: '1:00 PM - 2:30 PM', course: 'DEV', title: 'Architecture & Index Review', room: 'Cloud Lab', color: '#e4e4e7' },
    { day: 'Tuesday', time: '11:00 AM - 12:30 PM', course: 'WORK', title: 'Sprint Backlog Grooming', room: 'Engineering Hub', color: '#d4d4d8' },
    { day: 'Tuesday', time: '3:00 PM - 4:30 PM', course: 'HLTH', title: 'Fitness & Cardio Session', room: 'Gym Center', color: '#71717a' },
    { day: 'Wednesday', time: '10:00 AM - 11:30 AM', course: 'DEV', title: 'Database Optimization Workshop', room: 'Cloud Lab', color: '#ffffff' },
    { day: 'Wednesday', time: '2:00 PM - 3:30 PM', course: 'PERS', title: 'Deep Work & Reading Block', room: 'Focus Pod', color: '#a1a1aa' },
    { day: 'Thursday', time: '1:00 PM - 2:30 PM', course: 'FIN', title: 'Quarterly Budget & Portfolio Review', room: 'Admin Portal', color: '#e4e4e7' },
    { day: 'Friday', time: '11:00 AM - 12:30 PM', course: 'WORK', title: 'Weekly Product Demo & Wrap-up', room: 'All-Hands Hall', color: '#d4d4d8' },
  ];

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  return (
    <div className="calendar-view">
      <div className="view-header">
        <div>
          <h1 className="view-title">Weekly Schedule &amp; Deadlines</h1>
          <p className="view-subtitle">Week 8 • Oct 26 – Oct 30, 2026</p>
        </div>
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
