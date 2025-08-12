/**
 * Main application component
 */

import React, { useState, useEffect } from 'react';
import type { ToDoItem, AppSettings } from '../shared/types';

export const App: React.FC = () => {
  const [tasks, setTasks] = useState<ToDoItem[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);
  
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
  
  const handleAddTask = async () => {
    try {
      const newTask = await window.api.tasks.add({
        title: 'New Task',
        dueDate: new Date(),
        priority: 'medium'
      });
      
      setTasks([...tasks, newTask]);
    } catch (err) {
      console.error('Failed to add task:', err);
      setError('Failed to add task');
    }
  };
  
  const handleToggleComplete = async (taskId: string, isCompleted: boolean) => {
    try {
      if (isCompleted) {
        await window.api.tasks.markIncomplete(taskId);
      } else {
        await window.api.tasks.markComplete(taskId);
      }
      
      // Update local state
      setTasks(tasks.map(task => 
        task.id === taskId 
          ? { ...task, isCompleted: !isCompleted }
          : task
      ));
    } catch (err) {
      console.error('Failed to toggle task:', err);
      setError('Failed to update task');
    }
  };
  
  if (loading) {
    return (
      <div className="app-container">
        <div className="loading">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="app-container">
        <div className="error">{error}</div>
        <button onClick={loadInitialData}>Retry</button>
      </div>
    );
  }
  
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>To Do List</h1>
        <div className="header-actions">
          <button onClick={handleAddTask} className="btn-primary">
            Add Task
          </button>
          <button 
            onClick={() => window.api.window.minimize()} 
            className="btn-icon"
            title="Minimize"
          >
            −
          </button>
          <button 
            onClick={() => window.api.window.close()} 
            className="btn-icon"
            title="Close"
          >
            ×
          </button>
        </div>
      </header>
      
      <main className="app-main">
        <div className="view-tabs">
          <button className={settings?.lastViewMode === 'daily' ? 'active' : ''}>
            Daily
          </button>
          <button className={settings?.lastViewMode === 'weekly' ? 'active' : ''}>
            Weekly
          </button>
          <button className={settings?.lastViewMode === 'monthly' ? 'active' : ''}>
            Monthly
          </button>
        </div>
        
        <div className="task-list">
          {tasks.length === 0 ? (
            <div className="empty-state">
              <p>No tasks yet</p>
              <button onClick={handleAddTask}>Add your first task</button>
            </div>
          ) : (
            tasks.map(task => (
              <div key={task.id} className={`task-item ${task.isCompleted ? 'completed' : ''}`}>
                <input
                  type="checkbox"
                  checked={task.isCompleted}
                  onChange={() => handleToggleComplete(task.id, task.isCompleted)}
                />
                <div className="task-content">
                  <h3>{task.title}</h3>
                  <p className="task-due">
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
};