/**
 * Popover application component (Menu Bar dropdown)
 */

import React, { useState, useEffect } from 'react';
import type { ToDoItem } from '../shared/types';
import { isToday, getWeekDateRange, getMonthDateRange } from './utils/dateHelpers';

export const PopoverApp: React.FC = () => {
  const [tasks, setTasks] = useState<ToDoItem[]>([]);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(true);
  const [quickAddText, setQuickAddText] = useState('');
  
  useEffect(() => {
    loadTasks();
    loadSettings();
    setupEventListeners();
    
    return () => {
      window.api.off('viewMode:changed', () => {});
      window.api.off('tasks:added', () => {});
      window.api.off('tasks:updated', () => {});
      window.api.off('tasks:deleted', () => {});
      window.api.off('tasks:completed', () => {});
      window.api.off('tasks:uncompleted', () => {});
    };
  }, [viewMode]); // Re-run when viewMode changes
  
  const setupEventListeners = () => {
    // Listen for view mode changes
    window.api.on('viewMode:changed', (mode: 'daily' | 'weekly' | 'monthly') => {
      setViewMode(mode);
    });
    
    // Listen for task changes from other windows
    window.api.on('tasks:added', () => {
      loadTasks(); // Reload to apply filters
    });
    
    window.api.on('tasks:updated', () => {
      loadTasks(); // Reload to apply filters
    });
    
    window.api.on('tasks:deleted', () => {
      loadTasks(); // Reload to apply filters
    });
    
    window.api.on('tasks:completed', () => {
      loadTasks(); // Reload to apply filters
    });
    
    window.api.on('tasks:uncompleted', () => {
      loadTasks(); // Reload to apply filters
    });
  };
  
  const loadSettings = async () => {
    try {
      const settings = await window.api.settings.get();
      setViewMode(settings.lastViewMode);
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  };
  
  const loadTasks = async () => {
    try {
      setLoading(true);
      const allTasks = await window.api.tasks.getAll();
      
      // Filter tasks based on view mode
      let filteredTasks = allTasks;
      
      if (viewMode === 'daily') {
        // Today's tasks only - using the isToday helper for consistency
        filteredTasks = allTasks.filter(task => {
          const dueDate = new Date(task.dueDate);
          return isToday(dueDate);
        });
      } else if (viewMode === 'weekly') {
        // This week's tasks
        const { start, end } = getWeekDateRange();
        
        filteredTasks = allTasks.filter(task => {
          const dueDate = new Date(task.dueDate);
          return dueDate >= start && dueDate <= end;
        });
      } else {
        // This month's tasks
        const { start, end } = getMonthDateRange();
        
        filteredTasks = allTasks.filter(task => {
          const dueDate = new Date(task.dueDate);
          return dueDate >= start && dueDate <= end;
        });
      }
      
      setTasks(filteredTasks);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleToggleComplete = async (taskId: string, isCompleted: boolean) => {
    try {
      if (isCompleted) {
        await window.api.tasks.markIncomplete(taskId);
      } else {
        await window.api.tasks.markComplete(taskId);
      }
      
      // Reload tasks
      await loadTasks();
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };
  
  const handleOpenMainWindow = () => {
    window.api.window.showMain();
    window.api.window.hide();
  };
  
  const handleQuickAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickAddText.trim()) return;
    
    try {
      await window.api.tasks.add({
        title: quickAddText.trim(),
        dueDate: new Date(),
        priority: 'medium'
      });
      
      setQuickAddText('');
      // Tasks will be reloaded via the event listener
    } catch (err) {
      console.error('Failed to add task:', err);
    }
  };
  
  return (
    <div className="popover-container">
      <header className="popover-header">
        <h2>To Do List</h2>
        <span className="view-mode">{viewMode}</span>
      </header>
      
      {/* Quick Add Task */}
      <form className="quick-add-form" onSubmit={handleQuickAddTask}>
        <input
          type="text"
          placeholder="Add a task..."
          value={quickAddText}
          onChange={(e) => setQuickAddText(e.target.value)}
          className="quick-add-input"
        />
        <button type="submit" className="quick-add-btn" disabled={!quickAddText.trim()}>
          +
        </button>
      </form>
      
      <div className="popover-content">
        {loading ? (
          <div className="loading">Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <p>No tasks for {viewMode} view</p>
            <button onClick={handleOpenMainWindow} className="link-button">
              Add tasks →
            </button>
          </div>
        ) : (
          <div className="task-list-compact">
            {tasks.map(task => (
              <div 
                key={task.id} 
                className={`task-item-compact ${task.isCompleted ? 'completed' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => handleToggleComplete(task.id, task.isCompleted)}
                  className="task-checkbox"
                />
                <span className="task-title">{task.title}</span>
                {task.priority === 'high' && <span className="priority-badge high">!</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <footer className="popover-footer">
        <button onClick={handleOpenMainWindow} className="open-main-btn">
          Open To Do List
        </button>
      </footer>
    </div>
  );
};