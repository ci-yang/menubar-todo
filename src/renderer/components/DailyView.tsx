/**
 * DailyView Component
 * Displays tasks for today with grouping for overdue items
 */

import React, { useMemo } from 'react';
import { TaskItem } from './TaskItem';
import type { ToDoItem } from '../../shared/types';
import { isToday, isPast, format } from '../utils/dateHelpers';

interface DailyViewProps {
  tasks: ToDoItem[];
  onTaskToggle: (id: string) => void;
  onTaskEdit: (task: ToDoItem) => void;
  onTaskDelete: (id: string) => void;
}

export const DailyView: React.FC<DailyViewProps> = ({
  tasks,
  onTaskToggle,
  onTaskEdit,
  onTaskDelete
}) => {
  // Filter and group tasks
  const { todayTasks, overdueTasks, completedTodayTasks } = useMemo(() => {
    
    const todayTasks = tasks.filter(task => 
      isToday(new Date(task.dueDate)) && !task.isCompleted
    );
    
    const overdueTasks = tasks.filter(task => 
      isPast(new Date(task.dueDate)) && 
      !isToday(new Date(task.dueDate)) && 
      !task.isCompleted
    );
    
    const completedTodayTasks = tasks.filter(task => 
      task.isCompleted && 
      task.completedAt && 
      isToday(new Date(task.completedAt))
    );
    
    // Sort tasks
    const sortTasks = (taskList: ToDoItem[]) => {
      return taskList.sort((a, b) => {
        // Sort by priority first
        const priorityOrder = { high: 0, medium: 1, low: 2, undefined: 3 };
        const priorityDiff = (priorityOrder[a.priority || 'undefined'] || 3) - 
                            (priorityOrder[b.priority || 'undefined'] || 3);
        if (priorityDiff !== 0) return priorityDiff;
        
        // Then by due date
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    };
    
    return {
      todayTasks: sortTasks(todayTasks),
      overdueTasks: sortTasks(overdueTasks),
      completedTodayTasks: completedTodayTasks
    };
  }, [tasks]);
  
  // Format today's date
  const todayDateString = format(new Date(), 'EEEE, MMMM d');
  
  const hasNoTasks = todayTasks.length === 0 && overdueTasks.length === 0;
  
  return (
    <div className="daily-view">
      <div className="view-header">
        <h2 className="view-title">Today - {todayDateString}</h2>
        <div className="task-stats">
          <span className="stat-item">
            {todayTasks.length} task{todayTasks.length !== 1 ? 's' : ''} today
          </span>
          {overdueTasks.length > 0 && (
            <span className="stat-item overdue">
              {overdueTasks.length} overdue
            </span>
          )}
          {completedTodayTasks.length > 0 && (
            <span className="stat-item completed">
              {completedTodayTasks.length} completed
            </span>
          )}
        </div>
      </div>
      
      {hasNoTasks ? (
        <div className="empty-state">
          <svg className="empty-icon" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="30" fill="none" stroke="currentColor" strokeWidth="2"/>
            <path d="M22 32 L30 40 L42 24" stroke="currentColor" strokeWidth="2" fill="none"/>
          </svg>
          <h3 className="empty-title">No tasks for today</h3>
          <p className="empty-description">
            Enjoy your free time or add a new task to get started
          </p>
        </div>
      ) : (
        <div className="task-groups">
          {/* Overdue Tasks Section */}
          {overdueTasks.length > 0 && (
            <div className="task-group">
              <div className="group-header overdue">
                <h3 className="group-title">Overdue</h3>
                <span className="group-count">{overdueTasks.length}</span>
              </div>
              <div className="group-tasks">
                {overdueTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={onTaskToggle}
                    onEdit={onTaskEdit}
                    onDelete={onTaskDelete}
                    isOverdue={true}
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Today's Tasks Section */}
          {todayTasks.length > 0 && (
            <div className="task-group">
              <div className="group-header">
                <h3 className="group-title">Today's Tasks</h3>
                <span className="group-count">{todayTasks.length}</span>
              </div>
              <div className="group-tasks">
                {todayTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={onTaskToggle}
                    onEdit={onTaskEdit}
                    onDelete={onTaskDelete}
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Completed Today Section */}
          {completedTodayTasks.length > 0 && (
            <div className="task-group">
              <div className="group-header completed">
                <h3 className="group-title">Completed Today</h3>
                <span className="group-count">{completedTodayTasks.length}</span>
              </div>
              <div className="group-tasks">
                {completedTodayTasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={onTaskToggle}
                    onEdit={onTaskEdit}
                    onDelete={onTaskDelete}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};