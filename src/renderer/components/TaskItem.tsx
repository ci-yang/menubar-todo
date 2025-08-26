/**
 * TaskItem Component
 * Individual task display with checkbox, title, and metadata
 */

import React, { useState } from 'react';
import type { ToDoItem } from '../../shared/types';
import { format, isToday, isTomorrow } from '../utils/dateHelpers';

interface TaskItemProps {
  task: ToDoItem;
  onToggle: (id: string) => void;
  onEdit: (task: ToDoItem) => void;
  onDelete: (id: string) => void;
  isOverdue?: boolean;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  isOverdue = false
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // Format the due date
  const formatDueDate = (date: Date) => {
    const d = new Date(date);
    if (isToday(d)) return 'Today';
    if (isTomorrow(d)) return 'Tomorrow';
    return format(d, 'MMM d');
  };
  
  // Format the time if present
  const formatTime = (date: Date) => {
    const d = new Date(date);
    const hours = d.getHours();
    const minutes = d.getMinutes();
    
    if (hours === 0 && minutes === 0) return null;
    
    return format(d, 'h:mm a');
  };
  
  // Get recurrence label
  const getRecurrenceLabel = (recurrence?: string | null) => {
    switch (recurrence) {
      case 'daily': return 'Daily';
      case 'weekly': return 'Weekly';
      case 'monthly': return 'Monthly';
      default: return null;
    }
  };
  
  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggle(task.id);
  };
  
  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id);
    }
  };
  
  const taskClasses = [
    'task-item',
    task.isCompleted ? 'completed' : '',
    isOverdue ? 'overdue' : '',
    task.priority === 'high' ? 'high-priority' : '',
    isHovered ? 'hovered' : ''
  ].filter(Boolean).join(' ');
  
  return (
    <div 
      className={taskClasses}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onEdit(task)}
    >
      <div 
        className={`task-checkbox ${task.isCompleted ? 'checked' : ''}`}
        onClick={handleCheckboxClick}
      >
        {task.isCompleted && (
          <svg className="checkmark" viewBox="0 0 24 24">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
          </svg>
        )}
      </div>
      
      <div className="task-content">
        <div className="task-title">{task.title}</div>
        <div className="task-meta">
          {/* Due Date */}
          <span className={`task-date ${isOverdue ? 'overdue' : ''}`}>
            <svg className="icon-small" viewBox="0 0 16 16">
              <path d="M12.5 2h-1V1h-1v1h-5V1h-1v1h-1A1.5 1.5 0 002 3.5v9A1.5 1.5 0 003.5 14h9a1.5 1.5 0 001.5-1.5v-9A1.5 1.5 0 0012.5 2zm.5 10.5a.5.5 0 01-.5.5h-9a.5.5 0 01-.5-.5V6h10v6.5z"/>
            </svg>
            {formatDueDate(task.dueDate)}
          </span>
          
          {/* Time */}
          {formatTime(task.dueDate) && (
            <span className="task-time">
              <svg className="icon-small" viewBox="0 0 16 16">
                <path d="M8 2a6 6 0 100 12A6 6 0 008 2zm0 11a5 5 0 110-10 5 5 0 010 10zm.5-8h-1v4l3.5 2.1.5-.8L8.5 8.5V5z"/>
              </svg>
              {formatTime(task.dueDate)}
            </span>
          )}
          
          {/* Recurrence */}
          {task.recurrence && (
            <span className="task-recurrence">
              <svg className="icon-small" viewBox="0 0 16 16">
                <path d="M4 4h6v2l3-3-3-3v2H2v5h2V4zm8 8H6v-2l-3 3 3 3v-2h8V9h-2v3z"/>
              </svg>
              {getRecurrenceLabel(task.recurrence)}
            </span>
          )}
          
          {/* Category */}
          {task.category && (
            <span className="task-category">{task.category}</span>
          )}
          
          {/* Priority */}
          {task.priority && task.priority !== 'medium' && (
            <span className={`task-priority ${task.priority}`}>
              {task.priority}
            </span>
          )}
        </div>
        
        {/* Notes */}
        {task.notes && !task.isCompleted && (
          <div className="task-notes">{task.notes}</div>
        )}
      </div>
      
      {/* Action buttons */}
      <div className="task-actions">
        <button 
          className="task-action edit"
          onClick={handleEditClick}
          title="Edit task"
        >
          <svg viewBox="0 0 16 16">
            <path d="M11.854 2.146a.5.5 0 010 .708L5.207 9.5H3.5V7.793l6.646-6.647a.5.5 0 01.708 0zm1.415-.707a1.5 1.5 0 010 2.122l-7 7A.5.5 0 016 11H3.5A.5.5 0 013 10.5V8a.5.5 0 01.146-.354l7-7a1.5 1.5 0 012.122 0z"/>
          </svg>
        </button>
        <button 
          className="task-action delete"
          onClick={handleDeleteClick}
          title="Delete task"
        >
          <svg viewBox="0 0 16 16">
            <path d="M5.5 3.5v-1a1 1 0 011-1h3a1 1 0 011 1v1h3a.5.5 0 010 1H13v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8h-.5a.5.5 0 010-1h3zm1 0v-1h3v1h-3zm-2 1v8a1 1 0 001 1h6a1 1 0 001-1v-8h-8z"/>
          </svg>
        </button>
      </div>
    </div>
  );
};