/**
 * MenuBarManager - Handles the system tray/menu bar functionality
 * Manages tray icon, context menu, and popover window positioning
 */

import { Tray, Menu, nativeImage, screen, app } from 'electron';
import { join } from 'path';
import type { WindowManager } from './WindowManager';
import type { StoreManager } from './StoreManager';

export class MenuBarManager {
  private tray: Tray | null = null;
  private contextMenu: Menu | null = null;
  private clickBounds: Electron.Rectangle | null = null;
  
  constructor(
    private windowManager: WindowManager,
    private storeManager: StoreManager
  ) {}
  
  /**
   * Initialize the menu bar manager
   */
  async initialize(): Promise<void> {
    this.createTray();
    this.createContextMenu();
    this.setupEventHandlers();
  }
  
  /**
   * Create the system tray icon
   */
  private createTray(): void {
    try {
      // Get the icon path
      const iconPath = this.getIconPath();
      console.log('Creating tray with icon:', iconPath);
      
      // Check if icon file exists
      const fs = require('fs');
      if (!fs.existsSync(iconPath)) {
        console.error('Icon file not found:', iconPath);
        
        // Create a fallback icon for development
        // 16x16 red circle as fallback (from Electron docs)
        const fallbackIcon = nativeImage.createFromDataURL(
          'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAACTSURBVHgBpZKBCYAgEEV/TeAIjuIIbdQIuUGt0CS1gW1iZ2jIVaTnhw+Cvs8/OYDJA4Y8kR3ZR2/kmazxJbpUEfQ/Dm/UG7wVwHkjlQdMFfDdJMFaACebnjJGyDWgcnZu1/lrCrl6NCoEHJBrDwEr5NrT6ko/UV8xdLAC2N49mlc5CylpYh8wCwqrvbBGLoKGvz8Bfq0QPWEUo/EAAAAASUVORK5CYII='
        );
        
        if (process.platform === 'darwin') {
          fallbackIcon.setTemplateImage(true);
        }
        
        this.tray = new Tray(fallbackIcon);
        console.warn('Using fallback icon');
      } else {
        // Load the icon from file
        const icon = nativeImage.createFromPath(iconPath);
        
        // For macOS, ensure the icon is marked as a template
        // This makes it adapt to light/dark menu bar
        if (process.platform === 'darwin') {
          icon.setTemplateImage(true);
        }
        
        this.tray = new Tray(icon);
        console.log('Tray created with icon from:', iconPath);
      }
      
      // Set tooltip
      this.tray.setToolTip('To Do List');
      
      // Prevent garbage collection by storing reference globally
      // This is crucial - without this, the tray icon disappears after a few minutes
      (global as any).tray = this.tray;
      
      console.log('Tray created successfully');
    } catch (error) {
      console.error('Failed to create tray:', error);
      throw error;
    }
  }
  
  /**
   * Get the appropriate icon path based on platform
   */
  private getIconPath(): string {
    const isDev = !app.isPackaged;
    let basePath: string;
    
    if (isDev) {
      // In development with electron-vite, assets are in the root directory
      basePath = join(process.cwd(), 'assets/icons/menubar');
    } else {
      // In production, use the resources path
      basePath = join(process.resourcesPath, 'assets/icons/menubar');
    }
    
    if (process.platform === 'darwin') {
      // macOS uses Template images (16x16 and 32x32 @2x)
      // The system will automatically select @2x version on retina displays
      const iconPath = join(basePath, 'menubarTemplate.png');
      console.log('Tray icon path:', iconPath);
      return iconPath;
    } else if (process.platform === 'win32') {
      return join(basePath, 'tray.ico');
    } else {
      return join(basePath, 'tray.png');
    }
  }
  
  /**
   * Create the context menu for the tray
   */
  private createContextMenu(): void {
    this.contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open To Do List',
        click: () => this.handleTrayClick()
      },
      {
        label: 'Add New Task',
        accelerator: 'CmdOrCtrl+N',
        click: () => this.windowManager.showAddTaskWindow()
      },
      { type: 'separator' },
      {
        label: 'View Mode',
        submenu: [
          {
            label: 'Daily',
            type: 'radio',
            checked: this.storeManager.getSettings().lastViewMode === 'daily',
            click: () => this.setViewMode('daily')
          },
          {
            label: 'Weekly',
            type: 'radio',
            checked: this.storeManager.getSettings().lastViewMode === 'weekly',
            click: () => this.setViewMode('weekly')
          },
          {
            label: 'Monthly',
            type: 'radio',
            checked: this.storeManager.getSettings().lastViewMode === 'monthly',
            click: () => this.setViewMode('monthly')
          }
        ]
      },
      { type: 'separator' },
      {
        label: 'Preferences',
        accelerator: 'CmdOrCtrl+,',
        click: () => this.windowManager.showPreferencesWindow()
      },
      { type: 'separator' },
      {
        label: 'Quit',
        accelerator: 'CmdOrCtrl+Q',
        click: () => app.quit()
      }
    ]);
    
    if (process.platform !== 'darwin') {
      // On Windows/Linux, set context menu on tray
      this.tray?.setContextMenu(this.contextMenu);
    }
  }
  
  /**
   * Set up event handlers for the tray
   */
  private setupEventHandlers(): void {
    if (!this.tray) return;
    
    if (process.platform === 'darwin') {
      // macOS: Click toggles popover, right-click shows menu
      this.tray.on('click', (_event, bounds) => {
        this.clickBounds = bounds;
        this.handleTrayClick();
      });
      
      this.tray.on('right-click', (_event, bounds) => {
        this.clickBounds = bounds;
        this.showContextMenu();
      });
    } else {
      // Windows/Linux: Click toggles popover (context menu on right-click is automatic)
      this.tray.on('click', (_event, bounds) => {
        this.clickBounds = bounds;
        this.handleTrayClick();
      });
    }
  }
  
  /**
   * Handle tray icon click
   */
  private handleTrayClick(): void {
    const popoverWindow = this.windowManager.getPopoverWindow();
    
    if (!popoverWindow) {
      this.windowManager.createPopoverWindow();
      this.positionPopoverWindow();
    } else if (popoverWindow.isVisible()) {
      popoverWindow.hide();
    } else {
      this.positionPopoverWindow();
      popoverWindow.show();
    }
  }
  
  /**
   * Position the popover window near the tray icon
   */
  private positionPopoverWindow(): void {
    const window = this.windowManager.getPopoverWindow();
    if (!window || !this.tray) return;
    
    const trayBounds = this.clickBounds || this.tray.getBounds();
    const windowBounds = window.getBounds();
    
    // Get display where tray icon is located
    const display = screen.getDisplayNearestPoint({
      x: trayBounds.x,
      y: trayBounds.y
    });
    
    // Calculate position
    let x = Math.round(trayBounds.x + trayBounds.width / 2 - windowBounds.width / 2);
    let y: number;
    
    if (process.platform === 'darwin') {
      // macOS: Position below menu bar
      y = Math.round(trayBounds.y + trayBounds.height + 4);
    } else if (process.platform === 'win32') {
      // Windows: Position above taskbar
      const taskbarPosition = this.getTaskbarPosition();
      if (taskbarPosition === 'bottom') {
        y = Math.round(trayBounds.y - windowBounds.height - 4);
      } else {
        y = Math.round(trayBounds.y + trayBounds.height + 4);
      }
    } else {
      // Linux: Try to position intelligently
      y = trayBounds.y > display.bounds.height / 2
        ? Math.round(trayBounds.y - windowBounds.height - 4)
        : Math.round(trayBounds.y + trayBounds.height + 4);
    }
    
    // Ensure window is within display bounds
    const maxX = display.bounds.x + display.bounds.width - windowBounds.width;
    const maxY = display.bounds.y + display.bounds.height - windowBounds.height;
    
    x = Math.max(display.bounds.x, Math.min(x, maxX));
    y = Math.max(display.bounds.y, Math.min(y, maxY));
    
    window.setPosition(x, y);
  }
  
  /**
   * Get Windows taskbar position
   */
  private getTaskbarPosition(): 'top' | 'bottom' | 'left' | 'right' {
    if (process.platform !== 'win32') return 'bottom';
    
    const primaryDisplay = screen.getPrimaryDisplay();
    const { bounds, workArea } = primaryDisplay;
    
    if (workArea.y > bounds.y) return 'top';
    if (workArea.x > bounds.x) return 'left';
    if (workArea.width < bounds.width) return 'right';
    return 'bottom';
  }
  
  /**
   * Show context menu manually (macOS)
   */
  private showContextMenu(): void {
    if (this.contextMenu && process.platform === 'darwin') {
      this.tray?.popUpContextMenu(this.contextMenu);
    }
  }
  
  /**
   * Set view mode and notify renderer
   */
  private setViewMode(mode: 'daily' | 'weekly' | 'monthly'): void {
    this.storeManager.updateSettings({ lastViewMode: mode });
    this.windowManager.broadcastViewModeChange(mode);
    this.updateContextMenu();
  }
  
  /**
   * Update context menu to reflect current state
   */
  private updateContextMenu(): void {
    this.createContextMenu();
    if (process.platform !== 'darwin' && this.tray) {
      this.tray.setContextMenu(this.contextMenu);
    }
  }
  
  /**
   * Update tray icon (e.g., for notifications)
   */
  public updateIcon(hasNotifications: boolean = false): void {
    if (!this.tray) return;
    
    const iconPath = hasNotifications 
      ? this.getNotificationIconPath()
      : this.getIconPath();
    
    const icon = nativeImage.createFromPath(iconPath);
    if (process.platform === 'darwin') {
      icon.setTemplateImage(!hasNotifications);
    }
    
    this.tray.setImage(icon);
  }
  
  /**
   * Get notification icon path
   */
  private getNotificationIconPath(): string {
    const isDev = !app.isPackaged;
    let basePath: string;
    
    if (isDev) {
      // In development with electron-vite, assets are in the root directory
      basePath = join(process.cwd(), 'assets/icons');
    } else {
      // In production, use the resources path
      basePath = join(process.resourcesPath, 'assets/icons');
    }
    
    if (process.platform === 'darwin') {
      return join(basePath, 'trayNotificationTemplate.png');
    } else {
      return join(basePath, 'trayNotification.png');
    }
  }
  
  /**
   * Clean up resources
   */
  public destroy(): void {
    this.tray?.destroy();
    this.tray = null;
    this.contextMenu = null;
  }
}