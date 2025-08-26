/**
 * Main application component
 * Displays tasks in a daily view with sidebar navigation
 */

import React, { useState, useEffect, useMemo } from 'react';
import { DailyView } from './components/DailyView';
import { Sidebar } from './components/Sidebar';
import { TaskModal } from './components/TaskModal';
import { TaskItem } from './components/TaskItem';
import { DebugInfo } from './components/DebugInfo';
import type { ToDoItem, AppSettings } from '../shared/types';
import { isToday, isPast, getWeekDateRange } from './utils/dateHelpers';

type ViewMode = 'all' | 'today' | 'week' | 'overdue' | 'completed';
type SortMode = 'date' | 'title' | 'priority';

export const App: React.FC = () => {
  const [tasks, setTasks] = useState<ToDoItem[]>([]);
  const [_settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [currentView, setCurrentView] = useState<ViewMode>('today');
  const [currentCategory, setCurrentCategory] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('date');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ToDoItem | null>(null);
  
  // Detect platform for styling
  const isMacOS = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  
  // Load initial data
  useEffect(() => {
    loadInitialData();
    setupTheme();
    setupEventListeners();
    
    return () => {
      window.api.off('theme:changed', () => {});
      window.api.off('viewMode:changed', () => {});
      window.api.off('tasks:added', () => {});
      window.api.off('tasks:updated', () => {});
      window.api.off('tasks:deleted', () => {});
      window.api.off('tasks:completed', () => {});
      window.api.off('tasks:uncompleted', () => {});
    };
  }, []);
  
  const setupTheme = async () => {
    const systemTheme = await window.api.system.getTheme();
    setTheme(systemTheme);
    document.body.setAttribute('data-theme', systemTheme);
  };
  
  const setupEventListeners = () => {
    window.api.on('theme:changed', (newTheme: 'light' | 'dark') => {
      setTheme(newTheme);
      document.body.setAttribute('data-theme', newTheme);
    });
    
    window.api.on('viewMode:changed', (mode: ViewMode) => {
      setCurrentView(mode);
    });
    
    // Listen for task changes from other windows
    window.api.on('tasks:added', (newTask: ToDoItem) => {
      setTasks(prevTasks => [...prevTasks, newTask]);
    });
    
    window.api.on('tasks:updated', (updatedTask: ToDoItem) => {
      setTasks(prevTasks => prevTasks.map(t => t.id === updatedTask.id ? updatedTask : t));
    });
    
    window.api.on('tasks:deleted', (taskId: string) => {
      setTasks(prevTasks => prevTasks.filter(t => t.id !== taskId));
    });
    
    window.api.on('tasks:completed', (taskId: string) => {
      setTasks(prevTasks => prevTasks.map(t => 
        t.id === taskId 
          ? { ...t, isCompleted: true, completedAt: new Date() }
          : t
      ));
    });
    
    window.api.on('tasks:uncompleted', (taskId: string) => {
      setTasks(prevTasks => prevTasks.map(t => 
        t.id === taskId 
          ? { ...t, isCompleted: false, completedAt: undefined }
          : t
      ));
    });
  };
  
  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Load tasks and settings
      const [loadedTasks, loadedSettings] = await Promise.all([
        window.api.tasks.getAll(),
        window.api.settings.get()
      ]);
      
      setTasks(loadedTasks);
      setSettings(loadedSettings);
      setError(null);
    } catch (err) {
      console.error('Failed to load initial data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };
  
  const handleToggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.body.setAttribute('data-theme', newTheme);
  };
  
  const handleAddTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };
  
  const handleEditTask = (task: ToDoItem) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };
  
  const handleSaveTask = async (taskData: Partial<ToDoItem>) => {
    try {
      if (taskData.id) {
        // Update existing task
        const updatedTask = await window.api.tasks.update(taskData.id, taskData);
        setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
      } else {
        // Add new task
        const newTask = await window.api.tasks.add(taskData);
        setTasks([...tasks, newTask]);
      }
    } catch (err) {
      console.error('Failed to save task:', err);
      setError('Failed to save task');
    }
  };
  
  const handleDeleteTask = async (taskId: string) => {
    try {
      await window.api.tasks.delete(taskId);
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (err) {
      console.error('Failed to delete task:', err);
      setError('Failed to delete task');
    }
  };
  
  const handleToggleComplete = async (taskId: string) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;
      
      if (task.isCompleted) {
        await window.api.tasks.markIncomplete(taskId);
      } else {
        await window.api.tasks.markComplete(taskId);
      }
      
      // Update local state
      setTasks(tasks.map(t => 
        t.id === taskId 
          ? { 
              ...t, 
              isCompleted: !t.isCompleted,
              completedAt: !t.isCompleted ? new Date() : undefined
            }
          : t
      ));
    } catch (err) {
      console.error('Failed to toggle task:', err);
      setError('Failed to update task');
    }
  };
  
  // Filter and sort tasks
  const filteredTasks = useMemo(() => {
    let filtered = [...tasks];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(task => 
        task.title.toLowerCase().includes(query) ||
        task.notes?.toLowerCase().includes(query) ||
        task.category?.toLowerCase().includes(query)
      );
    }
    
    // Apply category filter
    if (currentCategory) {
      filtered = filtered.filter(task => task.category === currentCategory);
    }
    
    // Apply view filter
    const weekRange = getWeekDateRange();
    switch (currentView) {
      case 'today':
        // For daily view, show all tasks (overdue, today, and completed today)
        return filtered;
      case 'week':
        filtered = filtered.filter(task => {
          const dueDate = new Date(task.dueDate);
          return dueDate >= weekRange.start && dueDate <= weekRange.end;
        });
        break;
      case 'overdue':
        filtered = filtered.filter(task => 
          isPast(new Date(task.dueDate)) && 
          !isToday(new Date(task.dueDate)) && 
          !task.isCompleted
        );
        break;
      case 'completed':
        // Show ALL completed tasks, regardless of date
        filtered = filtered.filter(task => task.isCompleted);
        break;
      case 'all':
      default:
        // Show ALL tasks (both completed and non-completed)
        // Don't filter by completion status for 'all' view
        break;
    }
    
    // Apply sorting
    filtered.sort((a, b) => {
      // Completed tasks go to the bottom (except in completed view)
      if (currentView !== 'completed') {
        if (a.isCompleted && !b.isCompleted) return 1;
        if (!a.isCompleted && b.isCompleted) return -1;
      }
      
      switch (sortMode) {
        case 'title':
          return a.title.localeCompare(b.title);
        case 'priority':
          const priorityOrder = { high: 0, medium: 1, low: 2, undefined: 3 };
          return (priorityOrder[a.priority || 'undefined'] || 3) - 
                 (priorityOrder[b.priority || 'undefined'] || 3);
        case 'date':
        default:
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
    });
    
    return filtered;
  }, [tasks, searchQuery, currentCategory, currentView, sortMode]);
  
  if (loading) {
    return (
      <div className="window">
        <div className="loading">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="window">
        <div className="error">
          <p>{error}</p>
          <button onClick={loadInitialData} className="btn btn-primary">Retry</button>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`window ${isMacOS ? 'macos' : ''}`} data-theme={theme}>
      {/* Toolbar */}
      <div className="toolbar">
        <button className="btn btn-primary" onClick={handleAddTask}>
          <svg className="icon" viewBox="0 0 24 24">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
          Add Task
        </button>
        
        <div className="search-field">
          <svg className="search-icon icon" viewBox="0 0 24 24">
            <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <select 
          className="filter-dropdown"
          value={currentView}
          onChange={(e) => setCurrentView(e.target.value as ViewMode)}
        >
          <option value="all">All Tasks</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="overdue">Overdue</option>
          <option value="completed">Completed</option>
        </select>
        
        <button className="theme-toggle" onClick={handleToggleTheme}>
          <svg className="icon" viewBox="0 0 24 24">
            {theme === 'light' ? (
              <path d="M12 18c-.89 0-1.74-.19-2.5-.54C11.56 16.5 13 14.42 13 12s-1.44-4.5-3.5-5.46C10.26 6.19 11.11 6 12 6a6 6 0 0 1 6 6 6 6 0 0 1-6 6z"/>
            ) : (
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z"/>
            )}
          </svg>
        </button>
      </div>
      
      {/* Main Content */}
      <div className="main-content">
        {/* Sidebar */}
        <Sidebar
          tasks={tasks}
          currentView={currentView}
          onViewChange={setCurrentView}
          currentCategory={currentCategory}
          onCategoryChange={setCurrentCategory}
        />
        
        {/* Task Area */}
        <div className="task-area">
          <div className="task-header">
            <h2>{currentView === 'today' ? 'Daily View' : currentView.charAt(0).toUpperCase() + currentView.slice(1)}</h2>
            <div className="sort-options">
              <select 
                value={sortMode} 
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="sort-select"
              >
                <option value="date">Sort by Date</option>
                <option value="title">Sort by Title</option>
                <option value="priority">Sort by Priority</option>
              </select>
            </div>
          </div>
          
          <div className="task-list">
            {currentView === 'today' ? (
              <DailyView
                tasks={filteredTasks}
                onTaskToggle={handleToggleComplete}
                onTaskEdit={handleEditTask}
                onTaskDelete={handleDeleteTask}
              />
            ) : (
              // For other views, render the filtered tasks
              filteredTasks.length === 0 ? (
                <div className="empty-state">
                  <svg className="empty-icon" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2"/>
                    <path d="M22 32 L30 40 L42 24" stroke="currentColor" strokeWidth="2" fill="none"/>
                  </svg>
                  <h3 className="empty-title">
                    {currentView === 'completed' ? 'No completed tasks' : 'No tasks found'}
                  </h3>
                  <p className="empty-description">
                    {searchQuery ? 'Try adjusting your search' : 
                     currentView === 'completed' ? 'Complete some tasks to see them here' : 
                     'Add a new task to get started'}
                  </p>
                  {currentView !== 'completed' && (
                    <button className="btn btn-primary" onClick={handleAddTask}>
                      Add Task
                    </button>
                  )}
                </div>
              ) : (
                <div className="task-groups">
                  <div className="task-group">
                    <div className="group-tasks">
                      {filteredTasks.map(task => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          onToggle={handleToggleComplete}
                          onEdit={handleEditTask}
                          onDelete={handleDeleteTask}
                          isOverdue={currentView === 'overdue' || 
                                    (isPast(new Date(task.dueDate)) && 
                                     !isToday(new Date(task.dueDate)) && 
                                     !task.isCompleted)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
      
      {/* Task Modal */}
      <TaskModal
        isOpen={isModalOpen}
        task={editingTask}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
      />
      
      {/* Debug Info Panel (Press Cmd+Shift+D to toggle) */}
      <DebugInfo />
    </div>
  );
};