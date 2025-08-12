/**
 * Seed data utility for development
 * Creates sample tasks if the store is empty
 */

import type { StoreManager } from '../managers/StoreManager';
import type { ToDoItem } from '../../shared/types';

export function seedDataIfEmpty(storeManager: StoreManager): void {
  const tasks = storeManager.getAllTasks();
  
  if (tasks.length === 0) {
    console.log('No tasks found, creating sample tasks...');
    
    const sampleTasks: Partial<ToDoItem>[] = [
      {
        title: 'Review project documentation',
        dueDate: new Date(),
        priority: 'high',
        category: 'Work',
        notes: 'Check the latest updates in the README'
      },
      {
        title: 'Team standup meeting',
        dueDate: new Date(),
        priority: 'medium',
        category: 'Work',
        recurrence: 'daily'
      },
      {
        title: 'Grocery shopping',
        dueDate: new Date(),
        priority: 'low',
        category: 'Personal',
        notes: 'Buy milk, eggs, and bread'
      },
      {
        title: 'Code review for PR #123',
        dueDate: new Date(Date.now() + 86400000), // Tomorrow
        priority: 'high',
        category: 'Work'
      },
      {
        title: 'Weekly report',
        dueDate: new Date(Date.now() + 7 * 86400000), // Next week
        priority: 'medium',
        category: 'Work',
        recurrence: 'weekly'
      }
    ];
    
    sampleTasks.forEach(task => {
      try {
        storeManager.addTask(task);
        console.log(`  ✅ Added task: ${task.title}`);
      } catch (error) {
        console.error(`  ❌ Failed to add task: ${task.title}`, error);
      }
    });
    
    console.log('Sample tasks created successfully!');
  } else {
    console.log(`Found ${tasks.length} existing tasks`);
  }
}