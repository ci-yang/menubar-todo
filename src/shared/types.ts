/**
 * Shared TypeScript types and interfaces for the To Do List application
 */

/**
 * Represents a single to-do item
 */
export interface ToDoItem {
  id: string;
  title: string;
  dueDate: Date;
  isCompleted: boolean;
  recurrence?: 'daily' | 'weekly' | 'monthly' | null;
  createdAt: Date;
  completedAt?: Date;
  category?: string;
  priority?: 'low' | 'medium' | 'high';
  notes?: string;
}

/**
 * Application settings stored persistently
 */
export interface AppSettings {
  lastViewMode: 'daily' | 'weekly' | 'monthly';
  theme: 'light' | 'dark' | 'auto';
  windowBounds?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  shortcuts?: {
    toggleWindow?: string;
    addTask?: string;
    searchTasks?: string;
  };
  notifications?: {
    enabled: boolean;
    beforeDue?: number; // minutes before due date
    dailyReminder?: string; // time in HH:MM format
  };
}

/**
 * Store schema for electron-store
 */
export interface StoreSchema {
  tasks: ToDoItem[];
  settings: AppSettings;
  version: string;
}

/**
 * IPC channel names for type-safe communication
 */
export const IPC_CHANNELS = {
  // Task operations
  TASKS_GET_ALL: 'tasks:getAll',
  TASKS_GET_BY_DATE: 'tasks:getByDate',
  TASKS_ADD: 'tasks:add',
  TASKS_UPDATE: 'tasks:update',
  TASKS_DELETE: 'tasks:delete',
  TASKS_COMPLETE: 'tasks:complete',
  TASKS_UNCOMPLETE: 'tasks:uncomplete',
  
  // Settings operations
  SETTINGS_GET: 'settings:get',
  SETTINGS_UPDATE: 'settings:update',
  
  // Window operations
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_CLOSE: 'window:close',
  WINDOW_HIDE: 'window:hide',
  WINDOW_SHOW_MAIN: 'window:showMain',
  
  // System operations
  SYSTEM_GET_THEME: 'system:getTheme',
  SYSTEM_QUIT_APP: 'system:quitApp',
  
  // Store events
  STORE_CHANGED: 'store:changed'
} as const;

/**
 * Electron API exposed to renderer process
 */
export interface ElectronAPI {
  tasks: {
    getAll: () => Promise<ToDoItem[]>;
    getByDateRange: (start: Date, end: Date) => Promise<ToDoItem[]>;
    add: (task: Partial<ToDoItem>) => Promise<ToDoItem>;
    update: (id: string, updates: Partial<ToDoItem>) => Promise<ToDoItem>;
    delete: (id: string) => Promise<void>;
    markComplete: (id: string) => Promise<void>;
    markIncomplete: (id: string) => Promise<void>;
  };
  settings: {
    get: () => Promise<AppSettings>;
    update: (settings: Partial<AppSettings>) => Promise<AppSettings>;
  };
  window: {
    minimize: () => Promise<void>;
    close: () => Promise<void>;
    hide: () => Promise<void>;
    showMain: () => Promise<void>;
  };
  system: {
    getTheme: () => Promise<'light' | 'dark'>;
    quitApp: () => Promise<void>;
    getEnvironmentInfo: () => Promise<{
      isDevelopment: boolean;
      isPackaged: boolean;
      storeName: string;
      storePath: string;
    }>;
  };
  on: (channel: string, callback: (...args: any[]) => void) => void;
  off: (channel: string, callback: (...args: any[]) => void) => void;
}

declare global {
  interface Window {
    api: ElectronAPI;
  }
}