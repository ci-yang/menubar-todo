/**
 * Popover application component (Menu Bar dropdown)
 */

import React, { useState, useEffect } from 'react';
import type { ToDoItem } from '../shared/types';

export const PopoverApp: React.FC = () => {
  const [tasks, setTasks] = useState<ToDoItem[]>([]);
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadTasks();
    loadSettings();
    
    // Listen for view mode changes
    window.api.on('viewMode:changed', (mode: 'daily' | 'weekly' | 'monthly') => {
      setViewMode(mode);
      loadTasks();
    });
  }, []);
  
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
      const now = new Date();
      let filteredTasks = allTasks;
      
      if (viewMode === 'daily') {
        // Today's tasks
        filteredTasks = allTasks.filter(task => {
          const dueDate = new Date(task.dueDate);
          return dueDate.toDateString() === now.toDateString();
        });
      } else if (viewMode === 'weekly') {
        // This week's tasks
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        
        filteredTasks = allTasks.filter(task => {
          const dueDate = new Date(task.dueDate);
          return dueDate >= weekStart && dueDate < weekEnd;
        });
      } else {
        // This month's tasks
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        
        filteredTasks = allTasks.filter(task => {
          const dueDate = new Date(task.dueDate);
          return dueDate >= monthStart && dueDate <= monthEnd;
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
  
  return (
    <div className="popover-container">
      <header className="popover-header">
        <h2>To Do List</h2>
        <span className="view-mode">{viewMode}</span>
      </header>
      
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