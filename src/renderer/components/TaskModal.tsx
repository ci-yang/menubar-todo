/**
 * TaskModal Component
 * Modal for adding and editing tasks
 */

import React, { useState, useEffect } from 'react';
import type { ToDoItem } from '../../shared/types';

interface TaskModalProps {
  isOpen: boolean;
  task?: ToDoItem | null;
  onClose: () => void;
  onSave: (task: Partial<ToDoItem>) => void;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  task,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState({
    title: '',
    dueDate: '',
    dueTime: '',
    recurrence: 'none' as 'none' | 'daily' | 'weekly' | 'monthly',
    category: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    notes: ''
  });
  
  // Initialize form when task changes or modal opens
  useEffect(() => {
    if (task) {
      const dueDate = new Date(task.dueDate);
      const dateStr = dueDate.toISOString().split('T')[0];
      const timeStr = dueDate.toTimeString().slice(0, 5);
      
      setFormData({
        title: task.title,
        dueDate: dateStr,
        dueTime: timeStr === '00:00' ? '' : timeStr,
        recurrence: task.recurrence === null ? 'none' : task.recurrence || 'none',
        category: task.category || '',
        priority: task.priority || 'medium',
        notes: task.notes || ''
      });
    } else {
      // Reset to defaults for new task
      const today = new Date().toISOString().split('T')[0];
      setFormData({
        title: '',
        dueDate: today,
        dueTime: '',
        recurrence: 'none',
        category: '',
        priority: 'medium',
        notes: ''
      });
    }
  }, [task, isOpen]);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.dueDate) {
      alert('Please fill in all required fields');
      return;
    }
    
    // Combine date and time
    const dueDateTime = new Date(formData.dueDate);
    if (formData.dueTime) {
      const [hours, minutes] = formData.dueTime.split(':');
      dueDateTime.setHours(parseInt(hours), parseInt(minutes));
    }
    
    const taskData: Partial<ToDoItem> = {
      title: formData.title.trim(),
      dueDate: dueDateTime,
      recurrence: formData.recurrence === 'none' ? null : formData.recurrence,
      category: formData.category.trim() || undefined,
      priority: formData.priority,
      notes: formData.notes.trim() || undefined
    };
    
    if (task) {
      taskData.id = task.id;
    }
    
    onSave(taskData);
    onClose();
  };
  
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal">
        <div className="modal-header">
          <h3 className="modal-title">{task ? 'Edit Task' : 'Add New Task'}</h3>
          <button className="modal-close" onClick={onClose}>
            <svg viewBox="0 0 24 24">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Task Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskTitle">
                Task Title <span className="required">*</span>
              </label>
              <input
                type="text"
                id="taskTitle"
                className="form-input"
                placeholder="Enter task title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                autoFocus
                required
              />
            </div>
            
            {/* Due Date */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskDate">
                Due Date <span className="required">*</span>
              </label>
              <input
                type="date"
                id="taskDate"
                className="form-input"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                required
              />
            </div>
            
            {/* Due Time */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskTime">Due Time</label>
              <input
                type="time"
                id="taskTime"
                className="form-input"
                value={formData.dueTime}
                onChange={(e) => setFormData({ ...formData, dueTime: e.target.value })}
              />
            </div>
            
            {/* Recurrence */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskRepeat">Repeat</label>
              <select
                id="taskRepeat"
                className="form-select"
                value={formData.recurrence}
                onChange={(e) => setFormData({ ...formData, recurrence: e.target.value as any })}
              >
                <option value="none">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
            
            {/* Category */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskCategory">Category</label>
              <input
                type="text"
                id="taskCategory"
                className="form-input"
                placeholder="e.g., Work, Personal, Shopping"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              />
            </div>
            
            {/* Priority */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskPriority">Priority</label>
              <select
                id="taskPriority"
                className="form-select"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            
            {/* Notes */}
            <div className="form-group">
              <label className="form-label" htmlFor="taskNotes">Notes</label>
              <textarea
                id="taskNotes"
                className="form-textarea"
                placeholder="Additional notes..."
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {task ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};