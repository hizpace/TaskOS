# SemOS — Student Productivity Platform

A full-stack student productivity platform designed to manage semester tasks, assignments, deadlines, enrolled courses, and daily progress with a modern, high-focus dark charcoal & violet aesthetic.

---

## Features

- **Modern SaaS Aesthetics**: Dark charcoal background (`#0c0e14`) with subtle slate surfaces (`#151922`), crisp typography (*Plus Jakarta Sans*), and restrained violet accents (`#8b5cf6`).
- **Collapsible Responsive Navigation**: Left sidebar with SemOS brand mark, navigation links (*Dashboard*, *My Tasks*, *Subjects*, *Calendar*, *Daily Review*), semester progress card, and user profile.
- **Greeting & Overview**: "Your semester, under control." greeting with active study counters.
- **Metric Summary Row**: 4 dynamic stat cards for *Tasks Today*, *Upcoming Deadlines*, *Completed This Week*, and *Overdue Tasks*.
- **Interactive "Today's Focus"**:
  - Custom interactive checkboxes with smooth completion state transitions.
  - Dynamically recalculates completed count, today's pending count, and weekly progress percentage.
  - Filter tabs (*All*, *Pending*, *Completed*, *High Priority*).
  - Subject badges with custom course colors, priority badges, and due times.
  - Task deletion and quick actions.
- **Upcoming Deadlines**: Assignments, projects, and exams with countdown urgency badges (*Due Tomorrow*, *In 2 days*) and grade weights.
- **Weekly Progress Card**: Visual progress bar, completed vs total ratio, day-by-day mini chart highlighting today, and focus streak.
- **Add Task Modal**: Accessible modal form with title validation, course dropdown, priority selection (*Low*, *Medium*, *High*), due date & time, duration, and today toggle.
- **Additional Views**:
  - **My Tasks**: Full task manager with search and multi-criteria filters (subject, status, priority).
  - **Subjects**: Course cards with instructors, classroom locations, credits, and syllabus progress bars.
  - **Calendar**: Weekly lecture timetable and critical deadline alerts.
  - **Daily Review**: Evening reflection journal, accomplishments checklist, and study focus snapshot.

---

## How to Run the App

1. Open a terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```

2. Start the Vite development server:
   ```powershell
   npm run dev
   # Or on Windows PowerShell:
   npm.cmd run dev
   ```

3. Open your browser at the local URL displayed (typically [http://localhost:5173/](http://localhost:5173/) or [http://localhost:5174/](http://localhost:5174/)).

4. To build for production:
   ```powershell
   npm.cmd run build
   ```
