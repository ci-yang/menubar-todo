/**
 * Sidebar Component
 * Navigation and filtering for tasks
 */

import React from 'react';
import type { ToDoItem } from '../../shared/types';
import { isToday, isPast, getWeekDateRange } from '../utils/dateHelpers';

interface SidebarProps {
  tasks: ToDoItem[];
  currentView: 'all' | 'today' | 'week' | 'overdue' | 'completed';
  onViewChange: (view: 'all' | 'today' | 'week' | 'overdue' | 'completed') => void;
  currentCategory?: string;
  onCategoryChange: (category?: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  tasks,
  currentView,
  onViewChange,
  currentCategory,
  onCategoryChange
}) => {
  // Calculate task counts
  const getCounts = () => {
    const weekRange = getWeekDateRange();
    
    const counts = {
      all: tasks.length, // Show total count including completed
      today: tasks.filter(t => isToday(new Date(t.dueDate)) && !t.isCompleted).length,
      week: tasks.filter(t => {
        const dueDate = new Date(t.dueDate);
        return dueDate >= weekRange.start && dueDate <= weekRange.end && !t.isCompleted;
      }).length,
      overdue: tasks.filter(t => isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate)) && !t.isCompleted).length,
      completed: tasks.filter(t => t.isCompleted).length
    };
    
    return counts;
  };
  
  // Get unique categories
  const getCategories = () => {
    const categories = new Map<string, number>();
    
    tasks.forEach(task => {
      if (task.category && !task.isCompleted) {
        categories.set(task.category, (categories.get(task.category) || 0) + 1);
      }
    });
    
    return Array.from(categories.entries()).map(([name, count]) => ({ name, count }));
  };
  
  // Calculate stats
  const getStats = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const completedToday = tasks.filter(t => 
      t.isCompleted && 
      t.completedAt && 
      isToday(new Date(t.completedAt))
    ).length;
    
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const completedThisWeek = tasks.filter(t => 
      t.isCompleted && 
      t.completedAt && 
      new Date(t.completedAt) >= weekStart
    ).length;
    
    // Calculate streak (simplified - counts consecutive days with completed tasks)
    let streak = 0;
    const checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);
    
    while (true) {
      const hasCompletedTask = tasks.some(t => 
        t.isCompleted && 
        t.completedAt && 
        new Date(t.completedAt).toDateString() === checkDate.toDateString()
      );
      
      if (hasCompletedTask) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    
    return { completedToday, completedThisWeek, streak };
  };
  
  const counts = getCounts();
  const categories = getCategories();
  const stats = getStats();
  
  return (
    <div className="sidebar">
      {/* Views Section */}
      <div className="sidebar-section">
        <div className="sidebar-title">Views</div>
        
        <div 
          className={`sidebar-item ${currentView === 'all' ? 'active' : ''}`}
          onClick={() => onViewChange('all')}
        >
          <span>All Tasks</span>
          <span className="sidebar-count">{counts.all}</span>
        </div>
        
        <div 
          className={`sidebar-item ${currentView === 'today' ? 'active' : ''}`}
          onClick={() => onViewChange('today')}
        >
          <span>Today</span>
          <span className="sidebar-count">{counts.today}</span>
        </div>
        
        <div 
          className={`sidebar-item ${currentView === 'week' ? 'active' : ''}`}
          onClick={() => onViewChange('week')}
        >
          <span>This Week</span>
          <span className="sidebar-count">{counts.week}</span>
        </div>
        
        <div 
          className={`sidebar-item ${currentView === 'overdue' ? 'active' : ''}`}
          onClick={() => onViewChange('overdue')}
        >
          <span>Overdue</span>
          <span className="sidebar-count overdue">{counts.overdue}</span>
        </div>
        
        <div 
          className={`sidebar-item ${currentView === 'completed' ? 'active' : ''}`}
          onClick={() => onViewChange('completed')}
        >
          <span>Completed</span>
          <span className="sidebar-count">{counts.completed}</span>
        </div>
      </div>
      
      {/* Categories Section */}
      {categories.length > 0 && (
        <div className="sidebar-section">
          <div className="sidebar-title">Categories</div>
          
          {categories.map(category => (
            <div 
              key={category.name}
              className={`sidebar-item ${currentCategory === category.name ? 'active' : ''}`}
              onClick={() => onCategoryChange(currentCategory === category.name ? undefined : category.name)}
            >
              <span>{category.name}</span>
              <span className="sidebar-count">{category.count}</span>
            </div>
          ))}
        </div>
      )}
      
      {/* Stats Section */}
      <div className="sidebar-section">
        <div className="sidebar-title">Stats</div>
        <div className="sidebar-stats">
          <div className="stat-line">Completed today: {stats.completedToday}</div>
          <div className="stat-line">This week: {stats.completedThisWeek}</div>
          {stats.streak > 0 && (
            <div className="stat-line">Streak: {stats.streak} day{stats.streak !== 1 ? 's' : ''}</div>
          )}
        </div>
      </div>
    </div>
  );
};