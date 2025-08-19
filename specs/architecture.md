# To Do List Mac Menu Bar Application - Architecture Specification

## Table of Contents

1. [Overview](#overview)
2. [Application Architecture](#application-architecture)
3. [Process Architecture](#process-architecture)
4. [IPC Communication Patterns](#ipc-communication-patterns)
5. [Data Flow and State Management](#data-flow-and-state-management)
6. [Menu Bar and Popover Architecture](#menu-bar-and-popover-architecture)
7. [Security Architecture](#security-architecture)
8. [Build and Packaging Architecture](#build-and-packaging-architecture)
9. [Performance Architecture](#performance-architecture)
10. [Testing Architecture](#testing-architecture)
11. [Directory Structure](#directory-structure)
12. [Code Patterns and Conventions](#code-patterns-and-conventions)

## Overview

This document provides comprehensive architectural guidance for building the To Do List Mac Menu Bar application using Electron, TypeScript, and React. The application is designed as a lightweight, native-feeling macOS utility that integrates seamlessly with the system Menu Bar.

### Key Architectural Principles

1. **Security First**: All architectural decisions prioritize security through context isolation, IPC validation, and CSP enforcement
2. **Native Experience**: Architecture optimized for macOS-native behavior and performance
3. **Process Separation**: Clear boundaries between main, renderer, and preload processes
4. **Type Safety**: Full TypeScript coverage across all processes
5. **Performance**: Sub-200ms interaction response times with minimal memory footprint (<50MB)

## Application Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────┐
│                 macOS System                 │
├─────────────────────────────────────────────┤
│              Menu Bar (NSStatusBar)          │
├─────────────────────────────────────────────┤
│                Electron App                  │
│  ┌─────────────────────────────────────────┐│
│  │            Main Process                  ││
│  │  ├─ App Lifecycle Management            ││
│  │  ├─ Menu Bar Controller                 ││
│  │  ├─ IPC Handler                         ││
│  │  └─ Data Persistence (Store)            ││
│  └─────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────┐│
│  │         Preload Scripts                  ││
│  │  ├─ Context Bridge API                  ││
│  │  └─ IPC Security Layer                  ││
│  └─────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────┐│
│  │         Renderer Process                 ││
│  │  ├─ React Application                   ││
│  │  ├─ Popover Window UI                   ││
│  │  └─ Main Window UI                      ││
│  └─────────────────────────────────────────┘│
└─────────────────────────────────────────────┘
```

### Technology Stack

- **Runtime**: Electron 37.x
- **Build Tool**: electron-vite 4.x
- **Language**: TypeScript 5.x
- **UI Framework**: React 19.x
- **Data Persistence**: electron-store 10.x
- **Unique ID Generation**: nanoid 5.x
- **Bundler**: Vite (via electron-vite)
- **Packaging**: electron-builder 26.x

## Process Architecture

### Main Process

The main process is the entry point and controller of the application, running in a Node.js environment with full system access.

```typescript
// src/main/index.ts
import { app, BrowserWindow, Tray, ipcMain, nativeImage } from 'electron';
import { initialize, enable } from '@electron/remote/main';
import Store from 'electron-store';
import path from 'node:path';
import { MenuBarManager } from './managers/MenuBarManager';
import { IPCHandler } from './handlers/IPCHandler';
import { StoreManager } from './managers/StoreManager';

class MainApplication {
  private menuBarManager: MenuBarManager;
  private ipcHandler: IPCHandler;
  private storeManager: StoreManager;
  
  constructor() {
    this.storeManager = new StoreManager();
    this.ipcHandler = new IPCHandler(this.storeManager);
    this.menuBarManager = new MenuBarManager();
    
    this.initialize();
  }
  
  private initialize(): void {
    // Single instance lock
    const gotTheLock = app.requestSingleInstanceLock();
    
    if (!gotTheLock) {
      app.quit();
      return;
    }
    
    // Initialize remote module for controlled access
    initialize();
    
    // App event handlers
    app.whenReady().then(() => this.onReady());
    app.on('window-all-closed', this.onWindowAllClosed);
    app.on('activate', this.onActivate);
    app.on('second-instance', this.onSecondInstance);
  }
  
  private async onReady(): Promise<void> {
    // Setup IPC handlers before creating windows
    this.ipcHandler.setupHandlers();
    
    // Initialize Menu Bar
    await this.menuBarManager.initialize();
    
    // Set dock visibility (hidden for menu bar apps)
    if (process.platform === 'darwin') {
      app.dock.hide();
    }
  }
  
  private onWindowAllClosed(): void {
    // On macOS, keep app running even when all windows are closed
    if (process.platform !== 'darwin') {
      app.quit();
    }
  }
  
  private onActivate(): void {
    // Re-create window if needed when dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      this.menuBarManager.showPopover();
    }
  }
  
  private onSecondInstance(): void {
    // Focus existing instance
    this.menuBarManager.showPopover();
  }
}

// Initialize application
new MainApplication();
```

### Renderer Process

The renderer process runs the React application in a sandboxed Chromium environment.

```typescript
// src/renderer/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import './styles/global.css';

// Ensure DOM is ready
function initializeApp(): void {
  const container = document.getElementById('root');
  
  if (!container) {
    throw new Error('Root element not found');
  }
  
  const root = ReactDOM.createRoot(container);
  
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}
```

### Preload Scripts

Preload scripts run in an isolated context before the renderer process loads, providing a secure bridge between main and renderer.

```typescript
// src/preload/index.ts
import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import type { ToDoItem, AppSettings } from '@shared/types';

// Define the API exposed to renderer
interface ElectronAPI {
  tasks: {
    getAll: () => Promise<ToDoItem[]>;
    add: (task: Partial<ToDoItem>) => Promise<ToDoItem>;
    update: (id: string, updates: Partial<ToDoItem>) => Promise<ToDoItem>;
    delete: (id: string) => Promise<void>;
    onTasksChanged: (callback: (tasks: ToDoItem[]) => void) => () => void;
  };
  settings: {
    get: () => Promise<AppSettings>;
    update: (settings: Partial<AppSettings>) => Promise<AppSettings>;
    onSettingsChanged: (callback: (settings: AppSettings) => void) => () => void;
  };
  window: {
    close: () => Promise<void>;
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
  };
}

// Expose secure API via contextBridge
contextBridge.exposeInMainWorld('electronAPI', {
  tasks: {
    getAll: () => ipcRenderer.invoke('tasks:getAll'),
    add: (task: Partial<ToDoItem>) => ipcRenderer.invoke('tasks:add', task),
    update: (id: string, updates: Partial<ToDoItem>) => 
      ipcRenderer.invoke('tasks:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('tasks:delete', id),
    onTasksChanged: (callback: (tasks: ToDoItem[]) => void) => {
      const subscription = (_event: IpcRendererEvent, tasks: ToDoItem[]) => callback(tasks);
      ipcRenderer.on('tasks:changed', subscription);
      // Return unsubscribe function
      return () => {
        ipcRenderer.removeListener('tasks:changed', subscription);
      };
    }
  },
  settings: {
    get: () => ipcRenderer.invoke('settings:get'),
    update: (settings: Partial<AppSettings>) => 
      ipcRenderer.invoke('settings:update', settings),
    onSettingsChanged: (callback: (settings: AppSettings) => void) => {
      const subscription = (_event: IpcRendererEvent, settings: AppSettings) => callback(settings);
      ipcRenderer.on('settings:changed', subscription);
      return () => {
        ipcRenderer.removeListener('settings:changed', subscription);
      };
    }
  },
  window: {
    close: () => ipcRenderer.invoke('window:close'),
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize')
  }
});

// Type augmentation for TypeScript
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
```

## IPC Communication Patterns

### Secure IPC Implementation

All IPC communication follows these security patterns:

1. **Input Validation**: All inputs are validated in the main process
2. **Sender Verification**: Verify the sender for sensitive operations
3. **Type Safety**: Full TypeScript typing across IPC boundaries
4. **Error Handling**: Proper error propagation and handling

```typescript
// src/main/handlers/IPCHandler.ts
import { ipcMain, IpcMainInvokeEvent, BrowserWindow } from 'electron';
import { ToDoItem, AppSettings } from '@shared/types';
import { StoreManager } from '../managers/StoreManager';
import { nanoid } from 'nanoid';

export class IPCHandler {
  constructor(private store: StoreManager) {}
  
  setupHandlers(): void {
    // Task handlers
    ipcMain.handle('tasks:getAll', this.handleGetAllTasks.bind(this));
    ipcMain.handle('tasks:add', this.handleAddTask.bind(this));
    ipcMain.handle('tasks:update', this.handleUpdateTask.bind(this));
    ipcMain.handle('tasks:delete', this.handleDeleteTask.bind(this));
    
    // Settings handlers
    ipcMain.handle('settings:get', this.handleGetSettings.bind(this));
    ipcMain.handle('settings:update', this.handleUpdateSettings.bind(this));
    
    // Window handlers
    ipcMain.handle('window:close', this.handleWindowClose.bind(this));
    ipcMain.handle('window:minimize', this.handleWindowMinimize.bind(this));
    ipcMain.handle('window:maximize', this.handleWindowMaximize.bind(this));
  }
  
  private async handleGetAllTasks(event: IpcMainInvokeEvent): Promise<ToDoItem[]> {
    this.validateSender(event);
    return this.store.getTasks();
  }
  
  private async handleAddTask(
    event: IpcMainInvokeEvent, 
    task: Partial<ToDoItem>
  ): Promise<ToDoItem> {
    this.validateSender(event);
    
    // Validate input
    if (!task.title || typeof task.title !== 'string' || task.title.trim().length === 0) {
      throw new Error('Invalid task title');
    }
    
    if (task.title.length > 500) {
      throw new Error('Task title too long');
    }
    
    // Create new task with defaults
    const newTask: ToDoItem = {
      id: nanoid(),
      title: task.title.trim(),
      dueDate: task.dueDate ? new Date(task.dueDate) : new Date(),
      isCompleted: false,
      recurrence: task.recurrence || null,
      createdAt: new Date(),
      completedAt: undefined
    };
    
    // Save and broadcast
    const tasks = await this.store.addTask(newTask);
    this.broadcastTasksChanged(tasks);
    
    return newTask;
  }
  
  private async handleUpdateTask(
    event: IpcMainInvokeEvent,
    id: string,
    updates: Partial<ToDoItem>
  ): Promise<ToDoItem> {
    this.validateSender(event);
    
    // Validate ID
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid task ID');
    }
    
    // Sanitize updates - only allow specific fields
    const allowedFields = ['title', 'isCompleted', 'dueDate', 'recurrence'];
    const sanitizedUpdates: Partial<ToDoItem> = {};
    
    for (const field of allowedFields) {
      if (field in updates) {
        sanitizedUpdates[field as keyof ToDoItem] = updates[field as keyof ToDoItem];
      }
    }
    
    // Handle completion timestamp
    if ('isCompleted' in sanitizedUpdates) {
      sanitizedUpdates.completedAt = sanitizedUpdates.isCompleted 
        ? new Date() 
        : undefined;
    }
    
    const updatedTask = await this.store.updateTask(id, sanitizedUpdates);
    const tasks = await this.store.getTasks();
    this.broadcastTasksChanged(tasks);
    
    return updatedTask;
  }
  
  private async handleDeleteTask(event: IpcMainInvokeEvent, id: string): Promise<void> {
    this.validateSender(event);
    
    if (!id || typeof id !== 'string') {
      throw new Error('Invalid task ID');
    }
    
    const tasks = await this.store.deleteTask(id);
    this.broadcastTasksChanged(tasks);
  }
  
  private async handleGetSettings(event: IpcMainInvokeEvent): Promise<AppSettings> {
    this.validateSender(event);
    return this.store.getSettings();
  }
  
  private async handleUpdateSettings(
    event: IpcMainInvokeEvent,
    settings: Partial<AppSettings>
  ): Promise<AppSettings> {
    this.validateSender(event);
    
    // Validate settings
    const allowedFields = ['lastViewMode', 'theme'];
    const sanitizedSettings: Partial<AppSettings> = {};
    
    for (const field of allowedFields) {
      if (field in settings) {
        sanitizedSettings[field as keyof AppSettings] = settings[field as keyof AppSettings];
      }
    }
    
    const updatedSettings = await this.store.updateSettings(sanitizedSettings);
    this.broadcastSettingsChanged(updatedSettings);
    
    return updatedSettings;
  }
  
  private handleWindowClose(event: IpcMainInvokeEvent): void {
    this.validateSender(event);
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.close();
  }
  
  private handleWindowMinimize(event: IpcMainInvokeEvent): void {
    this.validateSender(event);
    const window = BrowserWindow.fromWebContents(event.sender);
    window?.minimize();
  }
  
  private handleWindowMaximize(event: IpcMainInvokeEvent): void {
    this.validateSender(event);
    const window = BrowserWindow.fromWebContents(event.sender);
    
    if (window?.isMaximized()) {
      window.unmaximize();
    } else {
      window?.maximize();
    }
  }
  
  private validateSender(event: IpcMainInvokeEvent): void {
    // Verify sender is from our application
    const url = new URL(event.senderFrame.url);
    
    // In production, ensure it's a file:// URL from our app
    if (app.isPackaged && url.protocol !== 'file:') {
      throw new Error('Invalid sender origin');
    }
    
    // In development, allow localhost
    if (!app.isPackaged && 
        url.protocol !== 'http:' && 
        !url.hostname.includes('localhost')) {
      throw new Error('Invalid sender origin');
    }
  }
  
  private broadcastTasksChanged(tasks: ToDoItem[]): void {
    BrowserWindow.getAllWindows().forEach(window => {
      window.webContents.send('tasks:changed', tasks);
    });
  }
  
  private broadcastSettingsChanged(settings: AppSettings): void {
    BrowserWindow.getAllWindows().forEach(window => {
      window.webContents.send('settings:changed', settings);
    });
  }
}
```

## Data Flow and State Management

### Data Persistence Layer

```typescript
// src/main/managers/StoreManager.ts
import Store from 'electron-store';
import { ToDoItem, AppSettings, StoreSchema } from '@shared/types';

export class StoreManager {
  private store: Store<StoreSchema>;
  
  constructor() {
    this.store = new Store<StoreSchema>({
      name: 'todo-list-data',
      defaults: {
        tasks: [],
        settings: {
          lastViewMode: 'daily',
          theme: 'auto'
        }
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
              completedAt: { type: ['string', 'null'] }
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
        }
      },
      migrations: {
        '1.0.0': (store) => {
          // Migration logic for future versions
          console.log('Running migration to 1.0.0');
        }
      },
      encryptionKey: process.env.STORE_ENCRYPTION_KEY,
      clearInvalidConfig: true
    });
  }
  
  async getTasks(): Promise<ToDoItem[]> {
    const tasks = this.store.get('tasks', []);
    // Convert date strings back to Date objects
    return tasks.map(task => ({
      ...task,
      dueDate: new Date(task.dueDate),
      createdAt: new Date(task.createdAt),
      completedAt: task.completedAt ? new Date(task.completedAt) : undefined
    }));
  }
  
  async addTask(task: ToDoItem): Promise<ToDoItem[]> {
    const tasks = await this.getTasks();
    tasks.push(task);
    this.store.set('tasks', this.serializeTasks(tasks));
    return tasks;
  }
  
  async updateTask(id: string, updates: Partial<ToDoItem>): Promise<ToDoItem> {
    const tasks = await this.getTasks();
    const taskIndex = tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
      throw new Error('Task not found');
    }
    
    tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
    this.store.set('tasks', this.serializeTasks(tasks));
    
    return tasks[taskIndex];
  }
  
  async deleteTask(id: string): Promise<ToDoItem[]> {
    const tasks = await this.getTasks();
    const filteredTasks = tasks.filter(t => t.id !== id);
    this.store.set('tasks', this.serializeTasks(filteredTasks));
    return filteredTasks;
  }
  
  async getSettings(): Promise<AppSettings> {
    return this.store.get('settings');
  }
  
  async updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
    const currentSettings = await this.getSettings();
    const newSettings = { ...currentSettings, ...updates };
    this.store.set('settings', newSettings);
    return newSettings;
  }
  
  private serializeTasks(tasks: ToDoItem[]): any[] {
    // Convert Date objects to ISO strings for storage
    return tasks.map(task => ({
      ...task,
      dueDate: task.dueDate.toISOString(),
      createdAt: task.createdAt.toISOString(),
      completedAt: task.completedAt?.toISOString() || null
    }));
  }
}
```

### React State Management

```typescript
// src/renderer/contexts/AppContext.tsx
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { ToDoItem, AppSettings } from '@shared/types';

interface AppContextType {
  tasks: ToDoItem[];
  settings: AppSettings;
  loading: boolean;
  error: string | null;
  addTask: (task: Partial<ToDoItem>) => Promise<void>;
  updateTask: (id: string, updates: Partial<ToDoItem>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  refreshTasks: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<ToDoItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    lastViewMode: 'daily',
    theme: 'auto'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [loadedTasks, loadedSettings] = await Promise.all([
          window.electronAPI.tasks.getAll(),
          window.electronAPI.settings.get()
        ]);
        setTasks(loadedTasks);
        setSettings(loadedSettings);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  // Subscribe to changes
  useEffect(() => {
    const unsubscribeTasks = window.electronAPI.tasks.onTasksChanged(setTasks);
    const unsubscribeSettings = window.electronAPI.settings.onSettingsChanged(setSettings);
    
    return () => {
      unsubscribeTasks();
      unsubscribeSettings();
    };
  }, []);
  
  const addTask = useCallback(async (task: Partial<ToDoItem>) => {
    try {
      setError(null);
      await window.electronAPI.tasks.add(task);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add task');
      throw err;
    }
  }, []);
  
  const updateTask = useCallback(async (id: string, updates: Partial<ToDoItem>) => {
    try {
      setError(null);
      await window.electronAPI.tasks.update(id, updates);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task');
      throw err;
    }
  }, []);
  
  const deleteTask = useCallback(async (id: string) => {
    try {
      setError(null);
      await window.electronAPI.tasks.delete(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
      throw err;
    }
  }, []);
  
  const updateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    try {
      setError(null);
      await window.electronAPI.settings.update(newSettings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update settings');
      throw err;
    }
  }, []);
  
  const refreshTasks = useCallback(async () => {
    try {
      setError(null);
      const loadedTasks = await window.electronAPI.tasks.getAll();
      setTasks(loadedTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh tasks');
    }
  }, []);
  
  const value: AppContextType = {
    tasks,
    settings,
    loading,
    error,
    addTask,
    updateTask,
    deleteTask,
    updateSettings,
    refreshTasks
  };
  
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
```

## Menu Bar and Popover Architecture

### Menu Bar Manager

```typescript
// src/main/managers/MenuBarManager.ts
import { Tray, BrowserWindow, screen, nativeImage, Menu, app } from 'electron';
import path from 'node:path';

export class MenuBarManager {
  private tray: Tray | null = null;
  private popoverWindow: BrowserWindow | null = null;
  private mainWindow: BrowserWindow | null = null;
  private isQuitting = false;
  
  async initialize(): Promise<void> {
    this.createTray();
    this.createPopoverWindow();
    this.setupEventHandlers();
  }
  
  private createTray(): void {
    // Load icon based on system theme
    const iconName = this.getIconName();
    const iconPath = path.join(__dirname, '../../assets/icons', iconName);
    const icon = nativeImage.createFromPath(iconPath);
    
    // Set icon as template for proper dark mode support
    icon.setTemplateImage(true);
    
    this.tray = new Tray(icon);
    this.tray.setToolTip('To Do List');
    
    // Create context menu
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open To Do List',
        click: () => this.showPopover()
      },
      {
        label: 'Add New Task',
        click: () => this.openMainWindow()
      },
      { type: 'separator' },
      {
        label: 'Preferences',
        accelerator: 'Cmd+,',
        click: () => this.openPreferences()
      },
      { type: 'separator' },
      {
        label: 'Quit',
        accelerator: 'Cmd+Q',
        click: () => {
          this.isQuitting = true;
          app.quit();
        }
      }
    ]);
    
    // Set up click handlers
    this.tray.on('click', () => this.togglePopover());
    this.tray.on('right-click', () => {
      this.tray?.popUpContextMenu(contextMenu);
    });
  }
  
  private createPopoverWindow(): void {
    const preloadPath = path.join(__dirname, '../preload/index.js');
    
    this.popoverWindow = new BrowserWindow({
      width: 320,
      height: 480,
      show: false,
      frame: false,
      fullscreenable: false,
      resizable: false,
      transparent: true,
      hasShadow: true,
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        preload: preloadPath
      },
      // macOS specific options
      titleBarStyle: 'customButtonsOnHover',
      vibrancy: 'popover',
      visualEffectState: 'active'
    });
    
    // Load popover content
    if (process.env.ELECTRON_RENDERER_URL) {
      this.popoverWindow.loadURL(`${process.env.ELECTRON_RENDERER_URL}/popover.html`);
    } else {
      this.popoverWindow.loadFile(path.join(__dirname, '../renderer/popover.html'));
    }
    
    // Prevent window from being destroyed
    this.popoverWindow.on('close', (event) => {
      if (!this.isQuitting) {
        event.preventDefault();
        this.hidePopover();
      }
    });
    
    // Hide when focus is lost
    this.popoverWindow.on('blur', () => {
      if (!this.popoverWindow?.webContents.isDevToolsOpened()) {
        this.hidePopover();
      }
    });
  }
  
  private setupEventHandlers(): void {
    // Listen for display changes
    screen.on('display-metrics-changed', () => {
      if (this.popoverWindow?.isVisible()) {
        this.positionPopover();
      }
    });
    
    // Listen for theme changes
    if (process.platform === 'darwin') {
      const { systemPreferences } = require('electron');
      systemPreferences.subscribeNotification(
        'AppleInterfaceThemeChangedNotification',
        () => {
          this.updateTrayIcon();
        }
      );
    }
  }
  
  private togglePopover(): void {
    if (this.popoverWindow?.isVisible()) {
      this.hidePopover();
    } else {
      this.showPopover();
    }
  }
  
  showPopover(): void {
    if (!this.popoverWindow || !this.tray) return;
    
    this.positionPopover();
    this.popoverWindow.show();
    this.popoverWindow.focus();
  }
  
  private hidePopover(): void {
    this.popoverWindow?.hide();
  }
  
  private positionPopover(): void {
    if (!this.popoverWindow || !this.tray) return;
    
    const trayBounds = this.tray.getBounds();
    const windowBounds = this.popoverWindow.getBounds();
    
    // Calculate position (centered below tray icon)
    const x = Math.round(trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2);
    const y = Math.round(trayBounds.y + trayBounds.height + 4);
    
    this.popoverWindow.setPosition(x, y);
  }
  
  private openMainWindow(): void {
    if (this.mainWindow && !this.mainWindow.isDestroyed()) {
      this.mainWindow.focus();
      return;
    }
    
    const preloadPath = path.join(__dirname, '../preload/index.js');
    
    this.mainWindow = new BrowserWindow({
      width: 800,
      height: 600,
      show: false,
      title: 'To Do List',
      webPreferences: {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        preload: preloadPath
      },
      titleBarStyle: 'hiddenInset',
      vibrancy: 'sidebar'
    });
    
    if (process.env.ELECTRON_RENDERER_URL) {
      this.mainWindow.loadURL(`${process.env.ELECTRON_RENDERER_URL}/index.html`);
    } else {
      this.mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
    }
    
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
    });
    
    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });
  }
  
  private openPreferences(): void {
    // Implement preferences window
    // Similar pattern to main window
  }
  
  private getIconName(): string {
    if (process.platform === 'darwin') {
      // Use template images for macOS
      return 'tray-icon-Template.png';
    }
    // Other platforms
    return 'tray-icon.png';
  }
  
  private updateTrayIcon(): void {
    if (!this.tray) return;
    
    const iconName = this.getIconName();
    const iconPath = path.join(__dirname, '../../assets/icons', iconName);
    const icon = nativeImage.createFromPath(iconPath);
    icon.setTemplateImage(true);
    
    this.tray.setImage(icon);
  }
}
```

## Security Architecture

### Security Configuration

```typescript
// src/main/security/SecurityManager.ts
import { app, session, shell, protocol } from 'electron';
import path from 'node:path';

export class SecurityManager {
  static initialize(): void {
    // Prevent new window creation
    app.on('web-contents-created', (event, contents) => {
      contents.on('new-window', (event, navigationUrl) => {
        event.preventDefault();
        
        // Open URLs in default browser
        const parsedUrl = new URL(navigationUrl);
        if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
          shell.openExternal(navigationUrl);
        }
      });
      
      // Prevent webview creation
      contents.on('will-attach-webview', (event, webPreferences, params) => {
        event.preventDefault();
      });
      
      // Disable navigation to external protocols
      contents.on('will-navigate', (event, navigationUrl) => {
        const parsedUrl = new URL(navigationUrl);
        
        if (parsedUrl.protocol !== 'file:' && parsedUrl.protocol !== 'http:') {
          event.preventDefault();
        }
      });
    });
    
    // Set Content Security Policy
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'",
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "font-src 'self' data:",
            "connect-src 'self'",
            "media-src 'none'",
            "object-src 'none'",
            "frame-src 'none'",
            "worker-src 'self'",
            "form-action 'none'",
            "base-uri 'self'",
            "frame-ancestors 'none'"
          ].join('; ')
        }
      });
    });
    
    // Set permission request handler
    session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
      // Deny all permission requests by default
      callback(false);
    });
    
    // Disable remote module
    app.on('web-contents-created', (event, contents) => {
      contents.on('remote-require', (event) => {
        event.preventDefault();
      });
      
      contents.on('remote-get-global', (event) => {
        event.preventDefault();
      });
    });
    
    // Register secure protocol
    protocol.registerSchemesAsPrivileged([
      {
        scheme: 'app',
        privileges: {
          secure: true,
          standard: true,
          supportFetchAPI: true,
          corsEnabled: false
        }
      }
    ]);
  }
}
```

### Window Security Settings

```typescript
// src/main/utils/windowSecurity.ts
import { BrowserWindowConstructorOptions } from 'electron';

export function getSecureWindowOptions(
  options: BrowserWindowConstructorOptions = {}
): BrowserWindowConstructorOptions {
  return {
    ...options,
    webPreferences: {
      contextIsolation: true,              // Required
      nodeIntegration: false,              // Must be false
      nodeIntegrationInWorker: false,      // Must be false
      nodeIntegrationInSubFrames: false,   // Must be false
      sandbox: true,                       // Enable sandbox
      webSecurity: true,                   // Never disable
      allowRunningInsecureContent: false,  // Block insecure content
      experimentalFeatures: false,         // Disable experimental features
      enableBlinkFeatures: '',             // Disable all Blink features
      navigateOnDragDrop: false,          // Prevent drag-drop navigation
      autoplayPolicy: 'user-gesture-required',
      disableDialogs: false,
      safeDialogs: true,
      ...options.webPreferences
    }
  };
}
```

## Build and Packaging Architecture

### Build Configuration

```typescript
// electron.vite.config.ts
import { defineConfig, externalizeDepsPlugin, bytecodePlugin } from 'electron-vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  main: {
    plugins: [
      externalizeDepsPlugin(),
      bytecodePlugin({
        protectedStrings: ['STORE_ENCRYPTION_KEY'],
        transformArrowFunctions: true
      })
    ],
    resolve: {
      alias: {
        '@main': resolve('src/main'),
        '@shared': resolve('src/shared')
      }
    },
    build: {
      outDir: 'out/main',
      lib: {
        entry: 'src/main/index.ts'
      },
      rollupOptions: {
        external: ['electron', 'electron-store'],
        output: {
          format: 'cjs'
        }
      },
      minify: process.env.NODE_ENV === 'production',
      sourcemap: process.env.NODE_ENV === 'development'
    }
  },
  preload: {
    plugins: [
      externalizeDepsPlugin(),
      bytecodePlugin()
    ],
    resolve: {
      alias: {
        '@shared': resolve('src/shared')
      }
    },
    build: {
      outDir: 'out/preload',
      lib: {
        entry: 'src/preload/index.ts'
      },
      rollupOptions: {
        external: ['electron'],
        output: {
          format: 'cjs'
        }
      },
      minify: false, // Don't minify when using bytecode
      sourcemap: false
    }
  },
  renderer: {
    plugins: [react()],
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer'),
        '@shared': resolve('src/shared'),
        '@assets': resolve('assets')
      }
    },
    build: {
      outDir: 'out/renderer',
      rollupOptions: {
        input: {
          index: resolve(__dirname, 'src/renderer/index.html'),
          popover: resolve(__dirname, 'src/renderer/popover.html')
        }
      },
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: process.env.NODE_ENV === 'production',
          drop_debugger: true
        }
      },
      sourcemap: process.env.NODE_ENV === 'development'
    }
  }
});
```

### Packaging Configuration

```yaml
# electron-builder.yml
appId: com.todolist.mac
productName: To Do List
copyright: Copyright © 2024
directories:
  buildResources: build
  output: release

files:
  - out/**/*
  - '!**/*.map'
  - '!**/node_modules/*/{CHANGELOG.md,README.md,README,readme.md,readme}'
  - '!**/node_modules/*/{test,__tests__,tests,powered-test,example,examples}'
  - '!**/node_modules/*.d.ts'
  - '!**/node_modules/.bin'

asarUnpack:
  - out/main/**/*.node
  - node_modules/electron-store/**/*

mac:
  category: public.app-category.productivity
  icon: build/icon.icns
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: build/entitlements.mac.plist
  entitlementsInherit: build/entitlements.mac.inherit.plist
  darkModeSupport: true
  target:
    - target: dmg
      arch:
        - x64
        - arm64
    - target: zip
      arch:
        - x64
        - arm64

dmg:
  artifactName: ${productName}-${version}-${arch}.${ext}
  title: ${productName} ${version}
  icon: build/volume.icns
  iconSize: 80
  contents:
    - x: 448
      y: 344
      type: link
      path: /Applications
    - x: 192
      y: 344
      type: file

afterSign: build/notarize.js

publish:
  - provider: github
    owner: yourusername
    repo: todo-list-mac
```

## Performance Architecture

### Performance Optimization Strategies

1. **Lazy Loading**
```typescript
// src/renderer/components/LazyComponents.ts
import { lazy } from 'react';

export const TaskList = lazy(() => import('./TaskList'));
export const SettingsPanel = lazy(() => import('./SettingsPanel'));
export const AddTaskModal = lazy(() => import('./AddTaskModal'));
```

2. **Debounced Operations**
```typescript
// src/renderer/hooks/useDebounce.ts
import { useCallback, useRef } from 'react';

export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T {
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  return useCallback((...args: Parameters<T>) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]) as T;
}
```

3. **Virtual Scrolling for Large Lists**
```typescript
// src/renderer/components/VirtualTaskList.tsx
import { FixedSizeList } from 'react-window';
import { ToDoItem } from '@shared/types';

interface VirtualTaskListProps {
  tasks: ToDoItem[];
  onTaskClick: (task: ToDoItem) => void;
}

export const VirtualTaskList: React.FC<VirtualTaskListProps> = ({ 
  tasks, 
  onTaskClick 
}) => {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style} onClick={() => onTaskClick(tasks[index])}>
      {tasks[index].title}
    </div>
  );
  
  return (
    <FixedSizeList
      height={400}
      itemCount={tasks.length}
      itemSize={50}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
};
```

4. **Memory Management**
```typescript
// src/main/utils/memoryManager.ts
export class MemoryManager {
  private static instance: MemoryManager;
  private gcInterval: NodeJS.Timeout | null = null;
  
  static getInstance(): MemoryManager {
    if (!this.instance) {
      this.instance = new MemoryManager();
    }
    return this.instance;
  }
  
  startMonitoring(): void {
    this.gcInterval = setInterval(() => {
      if (global.gc) {
        const memBefore = process.memoryUsage().heapUsed;
        global.gc();
        const memAfter = process.memoryUsage().heapUsed;
        
        console.log(`GC freed ${(memBefore - memAfter) / 1024 / 1024}MB`);
      }
      
      // Log memory usage
      const usage = process.memoryUsage();
      console.log('Memory Usage:', {
        rss: `${Math.round(usage.rss / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(usage.heapTotal / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(usage.heapUsed / 1024 / 1024)}MB`
      });
      
      // Warn if memory usage is high
      if (usage.heapUsed > 100 * 1024 * 1024) { // 100MB
        console.warn('High memory usage detected');
      }
    }, 30000); // Every 30 seconds
  }
  
  stopMonitoring(): void {
    if (this.gcInterval) {
      clearInterval(this.gcInterval);
      this.gcInterval = null;
    }
  }
}
```

## Testing Architecture

### Unit Testing

```typescript
// src/renderer/components/__tests__/TaskItem.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskItem } from '../TaskItem';
import { ToDoItem } from '@shared/types';

describe('TaskItem', () => {
  const mockTask: ToDoItem = {
    id: '1',
    title: 'Test Task',
    dueDate: new Date(),
    isCompleted: false,
    recurrence: null,
    createdAt: new Date()
  };
  
  const mockOnToggle = jest.fn();
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  it('renders task title', () => {
    render(
      <TaskItem 
        task={mockTask}
        onToggle={mockOnToggle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );
    
    expect(screen.getByText('Test Task')).toBeInTheDocument();
  });
  
  it('calls onToggle when checkbox is clicked', () => {
    render(
      <TaskItem 
        task={mockTask}
        onToggle={mockOnToggle}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );
    
    const checkbox = screen.getByRole('checkbox');
    fireEvent.click(checkbox);
    
    expect(mockOnToggle).toHaveBeenCalledWith('1');
  });
});
```

### Integration Testing

```typescript
// tests/integration/ipc.test.ts
import { ipcMain, IpcMainInvokeEvent } from 'electron';
import { IPCHandler } from '@main/handlers/IPCHandler';
import { StoreManager } from '@main/managers/StoreManager';

jest.mock('electron', () => ({
  ipcMain: {
    handle: jest.fn()
  },
  app: {
    isPackaged: false
  }
}));

describe('IPC Handler Integration', () => {
  let ipcHandler: IPCHandler;
  let storeManager: StoreManager;
  
  beforeEach(() => {
    storeManager = new StoreManager();
    ipcHandler = new IPCHandler(storeManager);
    ipcHandler.setupHandlers();
  });
  
  it('registers all IPC handlers', () => {
    expect(ipcMain.handle).toHaveBeenCalledWith('tasks:getAll', expect.any(Function));
    expect(ipcMain.handle).toHaveBeenCalledWith('tasks:add', expect.any(Function));
    expect(ipcMain.handle).toHaveBeenCalledWith('tasks:update', expect.any(Function));
    expect(ipcMain.handle).toHaveBeenCalledWith('tasks:delete', expect.any(Function));
  });
});
```

### E2E Testing

```typescript
// tests/e2e/app.spec.ts
import { test, expect, ElectronApplication, Page } from '@playwright/test';
import { _electron as electron } from 'playwright';
import path from 'node:path';

let app: ElectronApplication;
let page: Page;

test.beforeEach(async () => {
  app = await electron.launch({
    args: [path.join(__dirname, '../../out/main/index.js')]
  });
  
  page = await app.firstWindow();
  await page.waitForLoadState('domcontentloaded');
});

test.afterEach(async () => {
  await app.close();
});

test('shows menu bar icon', async () => {
  const isVisible = await app.evaluate(async ({ Tray }) => {
    const tray = Tray.getAllTrayIcons()[0];
    return tray !== undefined;
  });
  
  expect(isVisible).toBeTruthy();
});

test('opens popover window on tray click', async () => {
  // Simulate tray click
  await app.evaluate(async ({ Tray }) => {
    const tray = Tray.getAllTrayIcons()[0];
    tray.emit('click');
  });
  
  // Wait for popover window
  const windows = await app.windows();
  expect(windows.length).toBeGreaterThan(0);
  
  const popoverWindow = windows.find(w => w.url().includes('popover.html'));
  expect(popoverWindow).toBeDefined();
});

test('adds a new task', async () => {
  // Open main window
  await page.click('[data-testid="add-task-button"]');
  
  // Fill in task details
  await page.fill('[data-testid="task-title-input"]', 'New Test Task');
  await page.click('[data-testid="save-task-button"]');
  
  // Verify task appears in list
  await expect(page.locator('text=New Test Task')).toBeVisible();
});
```

## Directory Structure

```
to-do-list-desktop/
├── .vscode/                    # VS Code configuration
│   └── launch.json            # Debug configurations
├── assets/                     # Static assets
│   ├── icons/                 # Application icons
│   │   ├── icon.icns         # macOS app icon
│   │   ├── icon.ico          # Windows app icon
│   │   ├── icon.png          # Linux app icon
│   │   └── tray-icon-Template.png  # Menu bar icon
│   └── images/                # UI images
├── build/                      # Build resources
│   ├── entitlements.mac.plist       # macOS entitlements
│   ├── entitlements.mac.inherit.plist
│   └── notarize.js           # macOS notarization script
├── out/                        # Build output (git-ignored)
│   ├── main/                  # Compiled main process
│   ├── preload/              # Compiled preload scripts
│   └── renderer/             # Compiled renderer
├── release/                    # Packaged apps (git-ignored)
├── src/                        # Source code
│   ├── main/                  # Main process
│   │   ├── handlers/         # IPC handlers
│   │   │   └── IPCHandler.ts
│   │   ├── managers/         # Business logic managers
│   │   │   ├── MenuBarManager.ts
│   │   │   └── StoreManager.ts
│   │   ├── security/         # Security configurations
│   │   │   └── SecurityManager.ts
│   │   ├── utils/            # Utility functions
│   │   │   ├── windowSecurity.ts
│   │   │   └── memoryManager.ts
│   │   └── index.ts          # Main entry point
│   ├── preload/              # Preload scripts
│   │   └── index.ts          # Preload entry point
│   ├── renderer/             # Renderer process
│   │   ├── components/       # React components
│   │   │   ├── TaskList/
│   │   │   ├── TaskItem/
│   │   │   ├── AddTaskModal/
│   │   │   └── ErrorBoundary/
│   │   ├── contexts/         # React contexts
│   │   │   └── AppContext.tsx
│   │   ├── hooks/            # Custom React hooks
│   │   │   ├── useDebounce.ts
│   │   │   └── useLocalStorage.ts
│   │   ├── pages/            # Page components
│   │   │   ├── PopoverPage.tsx
│   │   │   └── MainPage.tsx
│   │   ├── styles/           # CSS/SCSS files
│   │   │   ├── global.css
│   │   │   └── variables.css
│   │   ├── utils/            # Renderer utilities
│   │   ├── App.tsx           # Root React component
│   │   ├── index.tsx         # Renderer entry point
│   │   ├── index.html        # Main window HTML
│   │   └── popover.html      # Popover window HTML
│   └── shared/               # Shared code
│       ├── types/            # TypeScript types
│       │   └── index.ts
│       └── constants/        # Shared constants
│           └── index.ts
├── tests/                      # Test files
│   ├── unit/                  # Unit tests
│   ├── integration/          # Integration tests
│   └── e2e/                  # End-to-end tests
├── .eslintrc.json             # ESLint configuration
├── .gitignore                 # Git ignore patterns
├── .prettierrc                # Prettier configuration
├── electron-builder.yml       # Electron Builder config
├── electron.vite.config.ts    # Electron Vite config
├── package.json               # Package configuration
├── tsconfig.json             # TypeScript configuration
├── README.md                  # Project documentation
├── CLAUDE.md                 # AI assistant instructions
└── specs/                     # Specifications
    └── architecture.md        # This document
```

## Code Patterns and Conventions

### Naming Conventions

1. **Files and Folders**
   - Components: `PascalCase` (e.g., `TaskItem.tsx`)
   - Utilities: `camelCase` (e.g., `windowSecurity.ts`)
   - Types: `PascalCase` (e.g., `ToDoItem`)
   - Constants: `UPPER_SNAKE_CASE` (e.g., `MAX_TITLE_LENGTH`)

2. **Code**
   - Classes: `PascalCase`
   - Functions/Methods: `camelCase`
   - Variables: `camelCase`
   - Constants: `UPPER_SNAKE_CASE`
   - Interfaces/Types: `PascalCase`
   - Enums: `PascalCase` with `UPPER_SNAKE_CASE` values

### TypeScript Patterns

```typescript
// Always use explicit types
const tasks: ToDoItem[] = [];

// Use type guards
function isToDoItem(item: any): item is ToDoItem {
  return (
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    item.dueDate instanceof Date
  );
}

// Use enums for constants
enum ViewMode {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly'
}

// Use readonly for immutable data
interface AppConfig {
  readonly appId: string;
  readonly version: string;
}

// Use generics for reusable components
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}
```

### React Patterns

```typescript
// Use functional components with hooks
export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Component content */}
    </div>
  );
};

// Use custom hooks for logic reuse
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });
  
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error saving to localStorage:`, error);
    }
  };
  
  return [storedValue, setValue] as const;
}

// Use error boundaries
export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Error caught by boundary:', error, errorInfo);
  }
  
  render(): React.ReactNode {
    if (this.state.hasError) {
      return <div>Something went wrong.</div>;
    }
    
    return this.props.children;
  }
}
```

### Electron Patterns

```typescript
// Always validate IPC inputs
ipcMain.handle('tasks:add', async (event, task: any) => {
  // Type guard
  if (!isValidTask(task)) {
    throw new Error('Invalid task data');
  }
  
  // Sanitize
  const sanitizedTask = sanitizeTask(task);
  
  // Process
  return await addTask(sanitizedTask);
});

// Use constants for IPC channels
export const IPC_CHANNELS = {
  TASKS: {
    GET_ALL: 'tasks:getAll',
    ADD: 'tasks:add',
    UPDATE: 'tasks:update',
    DELETE: 'tasks:delete',
    CHANGED: 'tasks:changed'
  },
  SETTINGS: {
    GET: 'settings:get',
    UPDATE: 'settings:update',
    CHANGED: 'settings:changed'
  }
} as const;

// Clean up resources
app.on('before-quit', () => {
  // Clean up timers
  clearInterval(updateTimer);
  
  // Close database connections
  database.close();
  
  // Save state
  saveApplicationState();
});
```

## Conclusion

This architecture document provides a comprehensive foundation for building the To Do List Mac Menu Bar application. It emphasizes security, performance, and maintainability while ensuring a native macOS experience. Follow these patterns and guidelines to create a robust, user-friendly application that integrates seamlessly with the macOS ecosystem.

### Key Takeaways

1. **Security is paramount** - Always use context isolation, validate IPC inputs, and implement CSP
2. **Performance matters** - Optimize for sub-200ms interactions and maintain low memory usage
3. **Native experience** - Follow macOS Human Interface Guidelines and use native APIs appropriately
4. **Type safety** - Leverage TypeScript throughout the application for better maintainability
5. **Process separation** - Maintain clear boundaries between main, renderer, and preload processes
6. **Testing coverage** - Implement comprehensive testing at unit, integration, and E2E levels

For updates and additional guidance, refer to the official Electron documentation and the project's README and CLAUDE.md files.