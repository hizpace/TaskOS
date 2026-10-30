import { useState, useEffect } from 'react';
import type { NavView, Task, Subject, Deadline, DailyReview } from './types';
import { INITIAL_SUBJECTS, INITIAL_TASKS, INITIAL_DEADLINES } from './data/mockData';
import { api } from './services/api';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { AddTaskModal } from './components/AddTaskModal';
import { DashboardView } from './components/views/DashboardView';
import { MyTasksView } from './components/views/MyTasksView';
import { CalendarView } from './components/views/CalendarView';
import { DailyReviewView } from './components/views/DailyReviewView';
import { LoadingScreen } from './components/LoadingScreen';
import './App.css';

export function App() {
  const [isAppLoading, setIsAppLoading] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>(INITIAL_DEADLINES);
  const [dailyReview, setDailyReview] = useState<DailyReview | null>(null);
  const [isBackendOnline, setIsBackendOnline] = useState<boolean>(false);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Load data from backend API on mount, with graceful fallback
  useEffect(() => {
    let ignore = false;

    api.checkHealth()
      .then(async (isOnline) => {
        if (ignore) return;
        setIsBackendOnline(isOnline);

        if (isOnline) {
          try {
            const [fetchedTasks, fetchedSubjects, fetchedDeadlines, fetchedReview] = await Promise.all([
              api.getTasks().catch(() => [] as Task[]),
              api.getSubjects().catch(() => [] as Subject[]),
              api.getDeadlines().catch(() => [] as Deadline[]),
              api.getDailyReview().catch(() => null),
            ]);

            if (ignore) return;
            if (Array.isArray(fetchedTasks)) setTasks(fetchedTasks);
            if (Array.isArray(fetchedSubjects)) setSubjects(fetchedSubjects);
            if (Array.isArray(fetchedDeadlines)) setDeadlines(fetchedDeadlines);
            if (fetchedReview) setDailyReview(fetchedReview);
          } catch (err) {
            console.error('Failed to load initial data from backend:', err);
          }
        } else {
          setTasks(INITIAL_TASKS);
          setSubjects(INITIAL_SUBJECTS);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.warn('Backend currently unreachable, using local mock data:', err);
          setIsBackendOnline(false);
          setTasks(INITIAL_TASKS);
          setSubjects(INITIAL_SUBJECTS);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Toggle task completed state with backend persistence
  const handleToggleTask = async (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;

    const newCompleted = !target.completed;
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const completedAt = newCompleted ? (target.completedAt || todayStr) : '';

    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: newCompleted, completedAt } : t))
    );

    // Sync to backend if online
    if (isBackendOnline) {
      try {
        await api.updateTaskCompletion(taskId, newCompleted, completedAt);
      } catch (err) {
        console.error('Failed to update task completion on backend:', err);
      }
    }
  };

  // Delete task with backend persistence
  const handleDeleteTask = async (taskId: string) => {
    // Optimistic UI update
    setTasks((prev) => prev.filter((t) => t.id !== taskId));

    if (isBackendOnline) {
      try {
        await api.deleteTask(taskId);
      } catch (err) {
        console.error('Failed to delete task from backend:', err);
      }
    }
  };

  // Add new task with backend persistence
  const handleAddTask = async (newTaskData: Omit<Task, 'id' | 'completed'>) => {
    if (isBackendOnline) {
      try {
        const created = await api.createTask(newTaskData);
        setTasks((prev) => [created, ...prev]);
        return;
      } catch (err) {
        console.error('Failed to create task on backend, adding locally:', err);
      }
    }

    // Local fallback
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      completed: false,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  // Edit existing task with backend persistence
  const handleEditTask = async (updatedTask: Task) => {
    // Optimistic UI update
    setTasks((prev) =>
      prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
    );

    if (isBackendOnline) {
      try {
        await api.updateTask(updatedTask.id, updatedTask);
      } catch (err) {
        console.error('Failed to update task on backend:', err);
      }
    }
  };

  // Save daily reflection journal to backend
  const handleSaveDailyReview = async (reflectionText: string) => {
    if (isBackendOnline) {
      try {
        const saved = await api.saveDailyReview({
          date: '2026-10-26',
          reflectionText,
        });
        setDailyReview(saved);
      } catch (err) {
        console.error('Failed to save daily review to backend:', err);
      }
    }
  };

  const pendingTasksCount = tasks.filter((t) => !t.completed).length;
  const completedTasksCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="app-layout">
      {isAppLoading && (
        <LoadingScreen onComplete={() => setIsAppLoading(false)} />
      )}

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
        {/* Top Header bar with connection badge & mobile hamburger */}
        <Header
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          completedCount={completedTasksCount}
          backendOnline={isBackendOnline}
        />

        {/* Dynamic View Container */}
        <main className="app-content-container">
          {currentView === 'dashboard' && (
            <DashboardView
              tasks={tasks}
              subjects={subjects}
              deadlines={deadlines}
              onToggleTask={handleToggleTask}
              onNavigateToTasks={() => setCurrentView('tasks')}
              onNavigateToDeadlines={() => setCurrentView('calendar')}
            />
          )}

          {currentView === 'tasks' && (
            <MyTasksView
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onEditTask={(task) => {
                setTaskToEdit(task);
                setIsAddTaskModalOpen(true);
              }}
              onOpenAddTask={() => {
                setTaskToEdit(null);
                setIsAddTaskModalOpen(true);
              }}
            />
          )}

          {currentView === 'calendar' && (
            <CalendarView
              tasks={tasks}
            />
          )}

          {currentView === 'review' && (
            <DailyReviewView
              key={dailyReview?.date || 'default-review'}
              tasks={tasks}
              subjects={subjects}
              onToggleTask={handleToggleTask}
              reviewData={dailyReview}
              onSaveReview={handleSaveDailyReview}
            />
          )}
        </main>
      </div>

      {/* Modal for adding or editing a task */}
      <AddTaskModal
        key={taskToEdit ? taskToEdit.id : 'new-task'}
        isOpen={isAddTaskModalOpen}
        onClose={() => {
          setIsAddTaskModalOpen(false);
          setTaskToEdit(null);
        }}
        onAddTask={handleAddTask}
        onEditTask={handleEditTask}
        taskToEdit={taskToEdit}
      />
    </div>
  );
}

export default App;
