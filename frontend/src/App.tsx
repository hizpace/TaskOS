import { useState } from 'react';
import type { NavView, Task, Subject, Deadline } from './types';
import { INITIAL_SUBJECTS, INITIAL_TASKS, INITIAL_DEADLINES } from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AddTaskModal } from './components/AddTaskModal';
import { DashboardView } from './components/views/DashboardView';
import { MyTasksView } from './components/views/MyTasksView';
import { SubjectsView } from './components/views/SubjectsView';
import { CalendarView } from './components/views/CalendarView';
import { DailyReviewView } from './components/views/DailyReviewView';
import './App.css';

export function App() {
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [subjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [deadlines] = useState<Deadline[]>(INITIAL_DEADLINES);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Toggle task completed state
  const handleToggleTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t))
    );
  };

  // Delete task
  const handleDeleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  // Add new task
  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'completed'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const pendingTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="app-layout">
      {/* 1. Left Sidebar with SemOS logo and navigation */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        pendingTasksCount={pendingTasksCount}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="app-main">
        {/* Top Header bar with New Task button & mobile hamburger */}
        <Header
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onOpenAddTask={() => setIsAddTaskModalOpen(true)}
          completedCount={completedTasksCount}
        />

        {/* Dynamic View Container */}
        <main className="app-content-container">
          {currentView === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              subjects={subjects}
              deadlines={deadlines}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onOpenAddTask={() => setIsAddTaskModalOpen(true)}
              onNavigateToTasks={() => setCurrentView('tasks')}
              onNavigateToDeadlines={() => setCurrentView('calendar')}
            />
          )}

          {currentView === 'tasks' && (
            <MyTasksView
              tasks={tasks}
              subjects={subjects}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onOpenAddTask={() => setIsAddTaskModalOpen(true)}
            />
          )}

          {currentView === 'subjects' && (
            <SubjectsView
              subjects={subjects}
              tasks={tasks}
              onOpenAddTask={() => setIsAddTaskModalOpen(true)}
            />
          )}

          {currentView === 'calendar' && (
            <CalendarView
              subjects={subjects}
              deadlines={deadlines}
              tasks={tasks}
              onOpenAddTask={() => setIsAddTaskModalOpen(true)}
            />
          )}

          {currentView === 'review' && (
            <DailyReviewView
              tasks={tasks}
              subjects={subjects}
              onToggleTask={handleToggleTask}
            />
          )}
        </main>
      </div>

      {/* 7. Modal for adding a new task */}
      <AddTaskModal
        isOpen={isAddTaskModalOpen}
        onClose={() => setIsAddTaskModalOpen(false)}
        onAddTask={handleAddTask}
        subjects={subjects}
      />
    </div>
  );
}

export default App;
