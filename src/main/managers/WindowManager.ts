/**
 * WindowManager - Manages all application windows
 * Handles popover, main window, and preferences window lifecycle
 */

import { BrowserWindow, shell } from 'electron';
import { join } from 'path';
import { is } from '@electron-toolkit/utils';
import { WINDOW_CONFIG } from '../../shared/constants';
import type { StoreManager } from './StoreManager';

export class WindowManager {
  private popoverWindow: BrowserWindow | null = null;
  private mainWindow: BrowserWindow | null = null;
  private preferencesWindow: BrowserWindow | null = null;
  private addTaskWindow: BrowserWindow | null = null;
  
  constructor(private storeManager: StoreManager) {}
  
  /**
   * Create the popover window (menu bar dropdown)
   */
  createPopoverWindow(): BrowserWindow {
    if (this.popoverWindow) {
      return this.popoverWindow;
    }
    
    this.popoverWindow = new BrowserWindow({
      width: WINDOW_CONFIG.POPOVER.WIDTH,
      height: WINDOW_CONFIG.POPOVER.HEIGHT,
      minWidth: WINDOW_CONFIG.POPOVER.MIN_WIDTH,
      minHeight: WINDOW_CONFIG.POPOVER.MIN_HEIGHT,
      maxWidth: WINDOW_CONFIG.POPOVER.MAX_WIDTH,
      maxHeight: WINDOW_CONFIG.POPOVER.MAX_HEIGHT,
      show: false,
      frame: false,
      resizable: false,
      transparent: true,
      hasShadow: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    
    // Load the popover HTML
    if (is.dev && process.env.ELECTRON_RENDERER_URL) {
      this.popoverWindow.loadURL(`${process.env.ELECTRON_RENDERER_URL}/popover.html`);
    } else {
      this.popoverWindow.loadFile(join(__dirname, '../renderer/popover.html'));
    }
    
    // Hide window when it loses focus
    this.popoverWindow.on('blur', () => {
      if (!is.dev) {
        this.popoverWindow?.hide();
      }
    });
    
    // Prevent window from being destroyed, just hide it
    this.popoverWindow.on('close', (event) => {
      event.preventDefault();
      this.popoverWindow?.hide();
    });
    
    // Open external links in browser
    this.popoverWindow.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url);
      return { action: 'deny' };
    });
    
    return this.popoverWindow;
  }
  
  /**
   * Create the main application window
   */
  createMainWindow(): BrowserWindow {
    if (this.mainWindow) {
      this.mainWindow.focus();
      return this.mainWindow;
    }
    
    // Get saved window bounds or defaults
    const settings = this.storeManager.getSettings();
    const windowBounds = settings.windowBounds || {
      width: WINDOW_CONFIG.MAIN.WIDTH,
      height: WINDOW_CONFIG.MAIN.HEIGHT,
      x: undefined,
      y: undefined
    };
    
    this.mainWindow = new BrowserWindow({
      ...windowBounds,
      minWidth: WINDOW_CONFIG.MAIN.MIN_WIDTH,
      minHeight: WINDOW_CONFIG.MAIN.MIN_HEIGHT,
      show: false,
      titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
      trafficLightPosition: { x: 16, y: 16 },
      vibrancy: 'sidebar',
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    
    // Load the main window HTML
    if (is.dev && process.env.ELECTRON_RENDERER_URL) {
      this.mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
    } else {
      this.mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }
    
    // Show window when ready
    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
    });
    
    // Save window bounds on move/resize
    const saveBounds = () => {
      if (!this.mainWindow) return;
      const bounds = this.mainWindow.getBounds();
      this.storeManager.updateSettings({ windowBounds: bounds });
    };
    
    this.mainWindow.on('moved', saveBounds);
    this.mainWindow.on('resized', saveBounds);
    
    // Clean up reference on close
    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });
    
    // Open external links in browser
    this.mainWindow.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url);
      return { action: 'deny' };
    });
    
    return this.mainWindow;
  }
  
  /**
   * Create the add task window
   */
  showAddTaskWindow(): void {
    if (this.addTaskWindow) {
      this.addTaskWindow.focus();
      return;
    }
    
    const parent = this.mainWindow || this.popoverWindow;
    
    this.addTaskWindow = new BrowserWindow({
      width: 500,
      height: 400,
      parent: parent || undefined,
      modal: true,
      show: false,
      titleBarStyle: 'hidden',
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    
    // Load add task HTML
    if (is.dev && process.env.ELECTRON_RENDERER_URL) {
      this.addTaskWindow.loadURL(`${process.env.ELECTRON_RENDERER_URL}/add-task.html`);
    } else {
      this.addTaskWindow.loadFile(join(__dirname, '../renderer/add-task.html'));
    }
    
    this.addTaskWindow.once('ready-to-show', () => {
      this.addTaskWindow?.show();
    });
    
    this.addTaskWindow.on('closed', () => {
      this.addTaskWindow = null;
    });
  }
  
  /**
   * Create the preferences window
   */
  showPreferencesWindow(): void {
    if (this.preferencesWindow) {
      this.preferencesWindow.focus();
      return;
    }
    
    this.preferencesWindow = new BrowserWindow({
      width: 600,
      height: 500,
      show: false,
      titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      }
    });
    
    // Load preferences HTML
    if (is.dev && process.env.ELECTRON_RENDERER_URL) {
      this.preferencesWindow.loadURL(`${process.env.ELECTRON_RENDERER_URL}/preferences.html`);
    } else {
      this.preferencesWindow.loadFile(join(__dirname, '../renderer/preferences.html'));
    }
    
    this.preferencesWindow.once('ready-to-show', () => {
      this.preferencesWindow?.show();
    });
    
    this.preferencesWindow.on('closed', () => {
      this.preferencesWindow = null;
    });
  }
  
  /**
   * Get the popover window
   */
  getPopoverWindow(): BrowserWindow | null {
    return this.popoverWindow;
  }
  
  /**
   * Get the main window
   */
  getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }
  
  /**
   * Focus the main window
   */
  focusMainWindow(): void {
    if (this.mainWindow) {
      if (this.mainWindow.isMinimized()) {
        this.mainWindow.restore();
      }
      this.mainWindow.focus();
    } else {
      this.createMainWindow();
    }
  }
  
  /**
   * Broadcast theme change to all windows
   */
  broadcastThemeChange(theme: 'light' | 'dark'): void {
    const windows = [
      this.popoverWindow,
      this.mainWindow,
      this.preferencesWindow,
      this.addTaskWindow
    ];
    
    windows.forEach(window => {
      if (window && !window.isDestroyed()) {
        window.webContents.send('theme:changed', theme);
      }
    });
  }
  
  /**
   * Broadcast view mode change to relevant windows
   */
  broadcastViewModeChange(mode: 'daily' | 'weekly' | 'monthly'): void {
    const windows = [this.popoverWindow, this.mainWindow];
    
    windows.forEach(window => {
      if (window && !window.isDestroyed()) {
        window.webContents.send('viewMode:changed', mode);
      }
    });
  }
  
  /**
   * Get all windows
   */
  getAllWindows(): BrowserWindow[] {
    return [
      this.popoverWindow,
      this.mainWindow,
      this.preferencesWindow,
      this.addTaskWindow
    ].filter(w => w !== null) as BrowserWindow[];
  }
  
  /**
   * Clean up all windows
   */
  destroy(): void {
    this.getAllWindows().forEach(window => {
      if (!window.isDestroyed()) {
        window.destroy();
      }
    });
    
    this.popoverWindow = null;
    this.mainWindow = null;
    this.preferencesWindow = null;
    this.addTaskWindow = null;
  }
}