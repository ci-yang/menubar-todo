/**
 * IPCHandler - Manages all IPC communication between main and renderer processes
 * Implements secure, validated communication patterns
 */

import { ipcMain, IpcMainInvokeEvent, nativeTheme } from 'electron';
import { IPC_CHANNELS } from '../../shared/types';
import type { ToDoItem } from '../../shared/types';
import type { StoreManager } from '../managers/StoreManager';
import type { WindowManager } from '../managers/WindowManager';

export class IPCHandler {
  private handlers: Map<string, Function> = new Map();
  
  constructor(
    private storeManager: StoreManager,
    private windowManager: WindowManager
  ) {}
  
  /**
   * Set up all IPC handlers
   */
  setupHandlers(): void {
    // Task handlers
    this.registerHandler(IPC_CHANNELS.TASKS_GET_ALL, this.handleGetAllTasks.bind(this));
    this.registerHandler(IPC_CHANNELS.TASKS_GET_BY_DATE, this.handleGetTasksByDate.bind(this));
    this.registerHandler(IPC_CHANNELS.TASKS_ADD, this.handleAddTask.bind(this));
    this.registerHandler(IPC_CHANNELS.TASKS_UPDATE, this.handleUpdateTask.bind(this));
    this.registerHandler(IPC_CHANNELS.TASKS_DELETE, this.handleDeleteTask.bind(this));
    this.registerHandler(IPC_CHANNELS.TASKS_COMPLETE, this.handleCompleteTask.bind(this));
    this.registerHandler(IPC_CHANNELS.TASKS_UNCOMPLETE, this.handleUncompleteTask.bind(this));
    
    // Settings handlers
    this.registerHandler(IPC_CHANNELS.SETTINGS_GET, this.handleGetSettings.bind(this));
    this.registerHandler(IPC_CHANNELS.SETTINGS_UPDATE, this.handleUpdateSettings.bind(this));
    
    // Window handlers
    this.registerHandler(IPC_CHANNELS.WINDOW_MINIMIZE, this.handleMinimizeWindow.bind(this));
    this.registerHandler(IPC_CHANNELS.WINDOW_CLOSE, this.handleCloseWindow.bind(this));
    this.registerHandler(IPC_CHANNELS.WINDOW_HIDE, this.handleHideWindow.bind(this));
    this.registerHandler(IPC_CHANNELS.WINDOW_SHOW_MAIN, this.handleShowMainWindow.bind(this));
    
    // System handlers
    this.registerHandler(IPC_CHANNELS.SYSTEM_GET_THEME, this.handleGetTheme.bind(this));
    this.registerHandler(IPC_CHANNELS.SYSTEM_QUIT_APP, this.handleQuitApp.bind(this));
    this.registerHandler('system:get-environment-info', this.handleGetEnvironmentInfo.bind(this));
    
    // Set up store change listeners
    this.setupStoreListeners();
  }
  
  /**
   * Register an IPC handler with validation
   */
  private registerHandler(channel: string, handler: Function): void {
    const wrappedHandler = async (event: IpcMainInvokeEvent, ...args: any[]) => {
      try {
        // Validate sender (ensure it's from our app)
        if (!this.validateSender(event)) {
          throw new Error('Invalid sender');
        }
        
        // Execute handler
        return await handler(event, ...args);
      } catch (error) {
        console.error(`Error in IPC handler ${channel}:`, error);
        throw error;
      }
    };
    
    ipcMain.handle(channel, wrappedHandler);
    this.handlers.set(channel, wrappedHandler);
  }
  
  /**
   * Validate IPC sender
   */
  private validateSender(event: IpcMainInvokeEvent): boolean {
    // Check if sender is from one of our windows
    const allWindows = this.windowManager.getAllWindows();
    return allWindows.some(window => 
      window && !window.isDestroyed() && window.webContents.id === event.sender.id
    );
  }
  
  // ============= Task Handlers =============
  
  private async handleGetAllTasks(): Promise<ToDoItem[]> {
    return this.storeManager.getAllTasks();
  }
  
  private async handleGetTasksByDate(
    _event: IpcMainInvokeEvent,
    start: string,
    end: string
  ): Promise<ToDoItem[]> {
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      throw new Error('Invalid date range');
    }
    
    return this.storeManager.getTasksByDateRange(startDate, endDate);
  }
  
  private async handleAddTask(
    _event: IpcMainInvokeEvent,
    taskData: Partial<ToDoItem>
  ): Promise<ToDoItem> {
    // Validate task data
    if (!taskData || typeof taskData !== 'object') {
      throw new Error('Invalid task data');
    }
    
    if (!taskData.title || typeof taskData.title !== 'string') {
      throw new Error('Task title is required');
    }
    
    // Sanitize input
    const sanitized: Partial<ToDoItem> = {
      title: taskData.title.substring(0, 500), // Limit title length
      dueDate: taskData.dueDate ? new Date(taskData.dueDate) : new Date(),
      priority: taskData.priority || 'medium',
      category: taskData.category?.substring(0, 50),
      notes: taskData.notes?.substring(0, 5000),
      recurrence: taskData.recurrence
    };
    
    const newTask = this.storeManager.addTask(sanitized);
    
    // Broadcast task added event to all windows
    this.broadcastToWindows('tasks:added', newTask);
    
    return newTask;
  }
  
  private async handleUpdateTask(
    _event: IpcMainInvokeEvent,
    id: string,
    updates: Partial<ToDoItem>
  ): Promise<ToDoItem> {
    // Validate inputs
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid task ID');
    }
    
    if (!updates || typeof updates !== 'object') {
      throw new Error('Invalid update data');
    }
    
    // Sanitize updates - only allow certain fields to be updated
    const allowedFields = ['title', 'dueDate', 'priority', 'category', 'notes', 'isCompleted'];
    const sanitized: Partial<ToDoItem> = {};
    
    for (const field of allowedFields) {
      if (field in updates) {
        (sanitized as any)[field] = (updates as any)[field];
      }
    }
    
    const updatedTask = this.storeManager.updateTask(id, sanitized);
    
    // Broadcast task updated event
    this.broadcastToWindows('tasks:updated', updatedTask);
    
    return updatedTask;
  }
  
  private async handleDeleteTask(
    _event: IpcMainInvokeEvent,
    id: string
  ): Promise<void> {
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid task ID');
    }
    
    this.storeManager.deleteTask(id);
    
    // Broadcast task deleted event
    this.broadcastToWindows('tasks:deleted', id);
  }
  
  private async handleCompleteTask(
    _event: IpcMainInvokeEvent,
    id: string
  ): Promise<void> {
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid task ID');
    }
    
    this.storeManager.completeTask(id);
    
    // Broadcast task completed event
    this.broadcastToWindows('tasks:completed', id);
  }
  
  private async handleUncompleteTask(
    _event: IpcMainInvokeEvent,
    id: string
  ): Promise<void> {
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid task ID');
    }
    
    this.storeManager.uncompleteTask(id);
    
    // Broadcast task uncompleted event
    this.broadcastToWindows('tasks:uncompleted', id);
  }
  
  // ============= Settings Handlers =============
  
  private async handleGetSettings(): Promise<any> {
    return this.storeManager.getSettings();
  }
  
  private async handleUpdateSettings(
    _event: IpcMainInvokeEvent,
    updates: any
  ): Promise<any> {
    if (!updates || typeof updates !== 'object') {
      throw new Error('Invalid settings data');
    }
    
    // Validate and sanitize settings
    const allowedFields = ['lastViewMode', 'theme', 'windowBounds', 'shortcuts', 'notifications'];
    const sanitized: any = {};
    
    for (const field of allowedFields) {
      if (field in updates) {
        sanitized[field] = updates[field];
      }
    }
    
    const updatedSettings = this.storeManager.updateSettings(sanitized);
    
    // Broadcast settings updated event
    this.broadcastToWindows('settings:updated', updatedSettings);
    
    return updatedSettings;
  }
  
  // ============= Window Handlers =============
  
  private async handleMinimizeWindow(event: IpcMainInvokeEvent): Promise<void> {
    const window = this.windowManager.getAllWindows().find(
      w => w && !w.isDestroyed() && w.webContents.id === event.sender.id
    );
    
    if (window) {
      window.minimize();
    }
  }
  
  private async handleCloseWindow(event: IpcMainInvokeEvent): Promise<void> {
    const window = this.windowManager.getAllWindows().find(
      w => w && !w.isDestroyed() && w.webContents.id === event.sender.id
    );
    
    if (window) {
      window.close();
    }
  }
  
  private async handleHideWindow(event: IpcMainInvokeEvent): Promise<void> {
    const window = this.windowManager.getAllWindows().find(
      w => w && !w.isDestroyed() && w.webContents.id === event.sender.id
    );
    
    if (window) {
      window.hide();
    }
  }
  
  private async handleShowMainWindow(): Promise<void> {
    this.windowManager.createMainWindow();
  }
  
  // ============= System Handlers =============
  
  private async handleGetTheme(): Promise<'light' | 'dark'> {
    return nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
  }
  
  private async handleQuitApp(): Promise<void> {
    const { app } = require('electron');
    app.quit();
  }
  
  private async handleGetEnvironmentInfo(): Promise<any> {
    return this.storeManager.getEnvironmentInfo();
  }
  
  // ============= Store Listeners =============
  
  /**
   * Set up listeners for store changes
   */
  private setupStoreListeners(): void {
    // Listen for task changes
    this.storeManager.on('tasks:changed', (newTasks: ToDoItem[], oldTasks: ToDoItem[]) => {
      this.broadcastToWindows(IPC_CHANNELS.STORE_CHANGED, {
        type: 'tasks',
        newValue: newTasks,
        oldValue: oldTasks
      });
    });
    
    // Listen for settings changes
    this.storeManager.on('settings:changed', (newSettings: any, oldSettings: any) => {
      this.broadcastToWindows(IPC_CHANNELS.STORE_CHANGED, {
        type: 'settings',
        newValue: newSettings,
        oldValue: oldSettings
      });
    });
  }
  
  /**
   * Broadcast event to all windows
   */
  private broadcastToWindows(channel: string, ...args: any[]): void {
    this.windowManager.getAllWindows().forEach(window => {
      if (window && !window.isDestroyed()) {
        window.webContents.send(channel, ...args);
      }
    });
  }
  
  /**
   * Clean up handlers
   */
  destroy(): void {
    // Remove all IPC handlers
    this.handlers.forEach((_handler, channel) => {
      ipcMain.removeHandler(channel);
    });
    
    this.handlers.clear();
  }
}