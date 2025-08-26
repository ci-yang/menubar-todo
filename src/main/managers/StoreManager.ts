/**
 * StoreManager - Handles all data persistence using electron-store
 * Manages tasks, settings, and provides data migration capabilities
 */

import { app } from 'electron';
import { is } from '@electron-toolkit/utils';
import { nanoid } from 'nanoid';
import { APP_VERSION, DEFAULT_SETTINGS } from '../../shared/constants';
import type { AppSettings, StoreSchema, ToDoItem } from '../../shared/types';

// Type for electron-store (will be loaded dynamically)
type ElectronStore = any;

export class StoreManager {
  private store: ElectronStore | null = null;
  private listeners: Map<string, Set<Function>> = new Map();
  private storeName: string;
  
  constructor() {
    // Determine store name based on environment
    // Use different store names for development and production
    this.storeName = this.getStoreName();
  }
  
  /**
   * Get the appropriate store name based on environment
   */
  private getStoreName(): string {
    // Check if running in development mode using multiple indicators
    const isDevelopment = this.isDevelopmentEnvironment();
    
    // Use different store names for dev and prod
    // Adding a suffix to ensure complete separation
    const storeName = isDevelopment ? 'todolist-data-dev' : 'todolist-data-prod';
    
    console.log(`StoreManager: Environment Detection:`);
    console.log(`  - is.dev: ${is.dev}`);
    console.log(`  - app.isPackaged: ${app.isPackaged}`);
    console.log(`  - process.env.NODE_ENV: ${process.env.NODE_ENV}`);
    console.log(`  - Result: ${isDevelopment ? 'DEVELOPMENT' : 'PRODUCTION'}`);
    console.log(`  - Store Name: "${storeName}"`);
    
    return storeName;
  }
  
  /**
   * Determine if running in development environment
   */
  private isDevelopmentEnvironment(): boolean {
    // Priority order for environment detection:
    
    // 1. First check if app is packaged (most reliable)
    // Packaged apps are ALWAYS production
    if (app.isPackaged) {
      return false;
    }
    
    // 2. Check NODE_ENV explicitly set to production
    // This handles the preview/build case
    if (process.env.NODE_ENV === 'production') {
      return false;
    }
    
    // 3. Check NODE_ENV explicitly set to development
    if (process.env.NODE_ENV === 'development') {
      return true;
    }
    
    // 4. Check electron-toolkit utils (may be unreliable in preview)
    if (is.dev) {
      return true;
    }
    
    // 5. Check for other dev indicators
    if (process.env.ELECTRON_IS_DEV === '1') {
      return true;
    }
    
    // 6. Default to development if not packaged and no clear indicators
    // This is safer as it prevents accidental production data access
    return !app.isPackaged;
  }
  
  /**
   * Initialize the store and perform any necessary setup
   */
  async initialize(): Promise<void> {
    try {
      console.log('=====================================');
      console.log('StoreManager: Starting initialization...');
      console.log('=====================================');
      
      // Dynamically import electron-store (ESM module)
      console.log('StoreManager: Importing electron-store module...');
      const StoreModule = await import('electron-store');
      const Store = StoreModule.default;
      console.log('StoreManager: electron-store imported successfully');
      
      // Initialize electron-store with schema validation
      console.log(`StoreManager: Creating store instance...`);
      this.store = new Store<StoreSchema>({
      name: this.storeName,
      // Ensure different file extensions for dev/prod to avoid any conflicts
      fileExtension: this.isDevelopmentEnvironment() ? 'dev.json' : 'json',
      defaults: {
        tasks: [],
        settings: DEFAULT_SETTINGS,
        version: APP_VERSION
      },
      schema: {
        tasks: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              dueDate: { type: 'string' },
              isCompleted: { type: 'boolean' },
              recurrence: { 
                type: ['string', 'null'],
                enum: ['daily', 'weekly', 'monthly', null]
              },
              createdAt: { type: 'string' },
              completedAt: { type: 'string' },
              category: { type: 'string' },
              priority: { 
                type: 'string',
                enum: ['low', 'medium', 'high']
              },
              notes: { type: 'string' }
            },
            required: ['id', 'title', 'dueDate', 'isCompleted', 'createdAt']
          }
        },
        settings: {
          type: 'object',
          properties: {
            lastViewMode: {
              type: 'string',
              enum: ['daily', 'weekly', 'monthly']
            },
            theme: {
              type: 'string',
              enum: ['light', 'dark', 'auto']
            }
          }
        },
        version: { type: 'string' }
      },
      migrations: {
        '1.0.0': (_store: ElectronStore) => {
          // Initial version - no migration needed
          console.log('Initializing store v1.0.0');
        },
        '1.1.0': (store: ElectronStore) => {
          // Example migration for future version
          const tasks = store.get('tasks', []);
          const migrated = tasks.map((task: any) => ({
            ...task,
            priority: task.priority || 'medium'
          }));
          store.set('tasks', migrated);
        }
      },
      beforeEachMigration: (_store: ElectronStore, context: any) => {
        console.log(`Migrating from ${context.fromVersion} to ${context.toVersion}`);
      }
    });
      
      console.log('StoreManager: Store instance created successfully');
      console.log(`StoreManager: Store file path: ${this.store.path}`);
      
      // Watch for changes and emit events
      this.setupWatchers();
      
      // Ensure store is accessible and log current data count
      const version = this.store.get('version');
      if (version !== APP_VERSION) {
        this.store.set('version', APP_VERSION);
      }
      
      const tasks = this.store.get('tasks', []);
      console.log(`StoreManager: Found ${tasks.length} existing tasks in store`);
      
      // Clean up old completed tasks (older than 30 days)
      this.cleanupOldTasks();
      
      console.log('=====================================');
      console.log('StoreManager: Initialization complete');
      console.log(`StoreManager: Environment: ${this.isDevelopmentEnvironment() ? 'DEVELOPMENT' : 'PRODUCTION'}`);
      console.log(`StoreManager: Store Name: ${this.storeName}`);
      console.log(`StoreManager: Store Path: ${this.store.path}`);
      console.log('=====================================')
    } catch (error) {
      console.error('StoreManager: Failed to initialize:', error);
      throw error;
    }
  }
  
  /**
   * Set up watchers for store changes
   */
  private setupWatchers(): void {
    if (!this.store) return;
    
    // Watch for task changes
    this.store.onDidChange('tasks', (newValue: ToDoItem[] | undefined, oldValue: ToDoItem[] | undefined) => {
      this.emit('tasks:changed', newValue, oldValue);
    });
    
    // Watch for settings changes
    this.store.onDidChange('settings', (newValue: AppSettings | undefined, oldValue: AppSettings | undefined) => {
      this.emit('settings:changed', newValue, oldValue);
    });
  }
  
  // ============= Task Operations =============
  
  /**
   * Get all tasks
   */
  getAllTasks(): ToDoItem[] {
    if (!this.store) return [];
    const tasks = this.store.get('tasks', []);
    // Convert date strings back to Date objects
    return tasks.map(this.deserializeTask);
  }
  
  /**
   * Get tasks by date range
   */
  getTasksByDateRange(start: Date, end: Date): ToDoItem[] {
    const tasks = this.getAllTasks();
    return tasks.filter(task => {
      const dueDate = new Date(task.dueDate);
      return dueDate >= start && dueDate <= end;
    });
  }
  
  /**
   * Get tasks for today
   */
  getTodayTasks(): ToDoItem[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return this.getTasksByDateRange(today, tomorrow);
  }
  
  /**
   * Add a new task
   */
  addTask(taskData: Partial<ToDoItem>): ToDoItem {
    // Validate required fields
    if (!taskData.title || taskData.title.trim().length === 0) {
      throw new Error('Task title is required');
    }
    
    // Create new task with defaults
    const newTask: ToDoItem = {
      id: nanoid(),
      title: taskData.title.trim(),
      dueDate: taskData.dueDate || new Date(),
      isCompleted: false,
      createdAt: new Date(),
      ...taskData
    };
    
    // Add to store
    if (!this.store) throw new Error('Store not initialized');
    const tasks = this.store.get('tasks', []);
    tasks.push(this.serializeTask(newTask));
    this.store.set('tasks', tasks);
    
    // Handle recurring tasks
    if (newTask.recurrence) {
      this.scheduleRecurringTask(newTask);
    }
    
    return newTask;
  }
  
  /**
   * Update an existing task
   */
  updateTask(id: string, updates: Partial<ToDoItem>): ToDoItem {
    if (!this.store) throw new Error('Store not initialized');
    const tasks = this.store.get('tasks', []);
    const index = tasks.findIndex((t: any) => t.id === id);
    
    if (index === -1) {
      throw new Error(`Task with id ${id} not found`);
    }
    
    // Merge updates
    const updatedTask = {
      ...this.deserializeTask(tasks[index]),
      ...updates
    };
    
    // Update in store
    tasks[index] = this.serializeTask(updatedTask);
    this.store.set('tasks', tasks);
    
    return updatedTask;
  }
  
  /**
   * Delete a task
   */
  deleteTask(id: string): void {
    if (!this.store) throw new Error('Store not initialized');
    const tasks = this.store.get('tasks', []);
    const filtered = tasks.filter((t: any) => t.id !== id);
    
    if (filtered.length === tasks.length) {
      throw new Error(`Task with id ${id} not found`);
    }
    
    this.store.set('tasks', filtered);
  }
  
  /**
   * Mark task as complete
   */
  completeTask(id: string): void {
    this.updateTask(id, {
      isCompleted: true,
      completedAt: new Date()
    });
  }
  
  /**
   * Mark task as incomplete
   */
  uncompleteTask(id: string): void {
    this.updateTask(id, {
      isCompleted: false,
      completedAt: undefined
    });
  }
  
  // ============= Settings Operations =============
  
  /**
   * Get application settings
   */
  getSettings(): AppSettings {
    if (!this.store) return DEFAULT_SETTINGS;
    return this.store.get('settings', DEFAULT_SETTINGS);
  }
  
  /**
   * Update application settings
   */
  updateSettings(updates: Partial<AppSettings>): AppSettings {
    if (!this.store) throw new Error('Store not initialized');
    const current = this.getSettings();
    const updated = { ...current, ...updates };
    this.store.set('settings', updated);
    return updated;
  }
  
  // ============= Utility Methods =============
  
  /**
   * Serialize task for storage (convert Dates to strings)
   */
  private serializeTask(task: ToDoItem): any {
    return {
      ...task,
      dueDate: task.dueDate.toISOString(),
      createdAt: task.createdAt.toISOString(),
      completedAt: task.completedAt?.toISOString()
    };
  }
  
  /**
   * Deserialize task from storage (convert strings to Dates)
   */
  private deserializeTask(task: any): ToDoItem {
    return {
      ...task,
      dueDate: new Date(task.dueDate),
      createdAt: new Date(task.createdAt),
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined
    };
  }
  
  /**
   * Schedule recurring task creation
   */
  private scheduleRecurringTask(task: ToDoItem): void {
    // This would be implemented with node-cron or similar
    // For now, we'll handle it during app startup
    console.log('Scheduling recurring task:', task.id);
  }
  
  /**
   * Clean up old completed tasks
   */
  private cleanupOldTasks(): void {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const tasks = this.getAllTasks();
    const filtered = tasks.filter(task => {
      if (!task.isCompleted || !task.completedAt) return true;
      return new Date(task.completedAt) > thirtyDaysAgo;
    });
    
    if (filtered.length < tasks.length) {
      if (this.store) {
        this.store.set('tasks', filtered.map(this.serializeTask));
      }
      console.log(`Cleaned up ${tasks.length - filtered.length} old tasks`);
    }
  }
  
  /**
   * Export data for backup
   */
  exportData(): StoreSchema {
    if (!this.store) throw new Error('Store not initialized');
    return {
      tasks: this.store.get('tasks'),
      settings: this.store.get('settings'),
      version: this.store.get('version')
    };
  }
  
  /**
   * Import data from backup
   */
  importData(data: StoreSchema): void {
    if (!this.store) throw new Error('Store not initialized');
    
    // Validate data structure
    if (!data.tasks || !Array.isArray(data.tasks)) {
      throw new Error('Invalid import data: tasks array is required');
    }
    
    this.store.set('tasks', data.tasks);
    this.store.set('settings', data.settings || DEFAULT_SETTINGS);
    this.store.set('version', data.version || APP_VERSION);
  }
  
  /**
   * Get store file path
   */
  getStorePath(): string {
    if (!this.store) throw new Error('Store not initialized');
    const path = this.store.path;
    console.log(`StoreManager: Store file location: ${path}`);
    return path;
  }
  
  /**
   * Get current environment info
   */
  getEnvironmentInfo(): { 
    isDevelopment: boolean; 
    isPackaged: boolean; 
    storeName: string; 
    storePath: string;
    nodeEnv: string | undefined;
    electronIsDev: string | undefined;
  } {
    const isDevelopment = this.isDevelopmentEnvironment();
    return {
      isDevelopment,
      isPackaged: app.isPackaged,
      storeName: this.storeName,
      storePath: this.store ? this.store.path : 'Not initialized',
      nodeEnv: process.env.NODE_ENV,
      electronIsDev: process.env.ELECTRON_IS_DEV
    };
  }
  
  /**
   * Clear all data from the store (useful for development/testing)
   */
  clearAllData(): void {
    if (!this.store) throw new Error('Store not initialized');
    
    // Only allow in development mode by default
    if (!this.isDevelopmentEnvironment()) {
      console.warn('StoreManager: Attempted to clear data in production mode - operation blocked');
      throw new Error('Cannot clear data in production mode');
    }
    
    console.log('StoreManager: Clearing all data from store...');
    this.store.clear();
    
    // Re-initialize with defaults
    this.store.set('tasks', []);
    this.store.set('settings', DEFAULT_SETTINGS);
    this.store.set('version', APP_VERSION);
    
    console.log('StoreManager: All data cleared and defaults restored');
  }
  
  /**
   * Reset to default settings (keeps tasks)
   */
  resetSettings(): void {
    if (!this.store) throw new Error('Store not initialized');
    
    console.log('StoreManager: Resetting settings to defaults...');
    this.store.set('settings', DEFAULT_SETTINGS);
    console.log('StoreManager: Settings reset complete');
  }
  
  /**
   * Save current state (called before quit)
   */
  saveState(): void {
    if (!this.store) return;
    // Force save to disk
    this.store.store = this.store.store;
  }
  
  // ============= Event Emitter Pattern =============
  
  /**
   * Subscribe to store events
   */
  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback);
  }
  
  /**
   * Unsubscribe from store events
   */
  off(event: string, callback: Function): void {
    this.listeners.get(event)?.delete(callback);
  }
  
  /**
   * Emit store events
   */
  private emit(event: string, ...args: any[]): void {
    this.listeners.get(event)?.forEach(callback => {
      callback(...args);
    });
  }
}