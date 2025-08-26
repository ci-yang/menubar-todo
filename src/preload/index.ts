/**
 * Preload script - Securely exposes APIs to renderer process
 * Uses contextBridge to maintain isolation
 */

import { contextBridge, ipcRenderer, IpcRendererEvent } from 'electron';
import type { ElectronAPI, ToDoItem } from '../shared/types';
import { IPC_CHANNELS } from '../shared/types';

// Validate channel names for security
const isValidChannel = (channel: string): boolean => {
  const validChannels = Object.values(IPC_CHANNELS);
  return validChannels.includes(channel as any) || 
         channel.startsWith('tasks:') || 
         channel.startsWith('settings:') ||
         channel.startsWith('theme:') ||
         channel.startsWith('viewMode:') ||
         channel.startsWith('system:');
};

// Create the API object to expose
const api: ElectronAPI = {
  // Task operations
  tasks: {
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.TASKS_GET_ALL),
    
    getByDateRange: (start: Date, end: Date) => 
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_GET_BY_DATE, start.toISOString(), end.toISOString()),
    
    add: (task: Partial<ToDoItem>) => 
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_ADD, task),
    
    update: (id: string, updates: Partial<ToDoItem>) => 
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_UPDATE, id, updates),
    
    delete: (id: string) => 
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_DELETE, id),
    
    markComplete: (id: string) => 
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_COMPLETE, id),
    
    markIncomplete: (id: string) => 
      ipcRenderer.invoke(IPC_CHANNELS.TASKS_UNCOMPLETE, id)
  },
  
  // Settings operations
  settings: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
    
    update: (settings) => 
      ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_UPDATE, settings)
  },
  
  // Window operations
  window: {
    minimize: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_MINIMIZE),
    close: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_CLOSE),
    hide: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_HIDE),
    showMain: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW_SHOW_MAIN)
  },
  
  // System operations
  system: {
    getTheme: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_GET_THEME),
    quitApp: () => ipcRenderer.invoke(IPC_CHANNELS.SYSTEM_QUIT_APP),
    getEnvironmentInfo: () => ipcRenderer.invoke('system:get-environment-info')
  },
  
  // Event listeners (filtered for security)
  on: (channel: string, callback: (...args: any[]) => void) => {
    if (!isValidChannel(channel)) {
      console.error(`Invalid channel: ${channel}`);
      return;
    }
    
    // Wrap callback to filter event parameter
    const subscription = (_event: IpcRendererEvent, ...args: any[]) => {
      callback(...args);
    };
    
    ipcRenderer.on(channel, subscription);
  },
  
  off: (channel: string, _callback: (...args: any[]) => void) => {
    if (!isValidChannel(channel)) {
      console.error(`Invalid channel: ${channel}`);
      return;
    }
    
    ipcRenderer.removeAllListeners(channel);
  }
};

// Expose the API to the renderer process
contextBridge.exposeInMainWorld('api', api);

// Log that preload script has loaded successfully
console.log('Preload script loaded successfully');

// Expose process information for debugging (only in development)
if (process.env.NODE_ENV === 'development') {
  contextBridge.exposeInMainWorld('debug', {
    platform: process.platform,
    versions: process.versions,
    env: process.env.NODE_ENV
  });
}