/**
 * Main process entry point
 * Manages application lifecycle, windows, and IPC communication
 */

import { app, BrowserWindow, nativeTheme } from 'electron';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import { MenuBarManager } from './managers/MenuBarManager';
import { StoreManager } from './managers/StoreManager';
import { IPCHandler } from './handlers/IPCHandler';
import { WindowManager } from './managers/WindowManager';
import { SecurityManager } from './managers/SecurityManager';
import { seedDataIfEmpty } from './utils/seedData';

// Handle creating/removing shortcuts on Windows when installing/uninstalling
// This will be handled by electron-builder

// Security: Prevent new window creation
app.on('web-contents-created', (_, contents) => {
  SecurityManager.configureWebContents(contents);
});

// Initialize managers
let menuBarManager: MenuBarManager | null = null;
let windowManager: WindowManager | null = null;
let storeManager: StoreManager | null = null;
let ipcHandler: IPCHandler | null = null;

/**
 * Initialize the application
 */
async function initializeApp(): Promise<void> {
  try {
    console.log('Starting application initialization...');
    
    // Set application name
    app.setName('To Do List');
    
    // macOS specific: Hide dock icon for menu bar app
    if (process.platform === 'darwin' && app.dock) {
      app.dock.hide();
    }
    
    // Initialize store manager
    console.log('Initializing store manager...');
    storeManager = new StoreManager();
    await storeManager.initialize();
    console.log('Store manager initialized');
    
    // Seed sample data if empty (for development)
    if (is.dev) {
      seedDataIfEmpty(storeManager);
    }
    
    // Initialize window manager
    console.log('Initializing window manager...');
    windowManager = new WindowManager(storeManager);
    console.log('Window manager initialized');
    
    // Initialize menu bar manager
    console.log('Initializing menu bar manager...');
    menuBarManager = new MenuBarManager(windowManager, storeManager);
    await menuBarManager.initialize();
    console.log('Menu bar manager initialized');
    
    // Initialize IPC handler
    console.log('Setting up IPC handlers...');
    ipcHandler = new IPCHandler(storeManager, windowManager);
    ipcHandler.setupHandlers();
    console.log('IPC handlers set up');
    
    // Apply security configurations
    console.log('Configuring security...');
    SecurityManager.configureSecurity();
    console.log('Security configured');
    
    // Set up theme handling
    setupThemeHandling();
    
    console.log('Application initialization complete');
  } catch (error) {
    console.error('Failed to initialize application:', error);
    app.quit();
  }
}

/**
 * Set up theme change detection
 */
function setupThemeHandling(): void {
  // Watch for theme changes
  nativeTheme.on('updated', () => {
    const theme = nativeTheme.shouldUseDarkColors ? 'dark' : 'light';
    windowManager?.broadcastThemeChange(theme);
  });
}

/**
 * Application event handlers
 */
app.whenReady().then(async () => {
  // Set app user model id for Windows
  electronApp.setAppUserModelId('com.todolist.app');
  
  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });
  
  // Initialize application
  await initializeApp();
  
  // macOS specific: Re-create window when dock icon is clicked
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      windowManager?.createMainWindow();
    }
  });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Clean up before quit
app.on('before-quit', () => {
  // Save current state
  storeManager?.saveState();
  
  // Clean up managers
  menuBarManager?.destroy();
  windowManager?.destroy();
  ipcHandler?.destroy();
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    // When another instance is launched, focus our window
    windowManager?.focusMainWindow();
  });
}

// Handle certificate errors
app.on('certificate-error', (event) => {
  if (is.dev) {
    // Ignore certificate errors in development
    event.preventDefault();
  }
});

// Export for testing purposes
export { app, windowManager, storeManager };