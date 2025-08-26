/**
 * Application-wide constants
 */

export const APP_NAME = 'To Do List';
export const APP_VERSION = '1.0.0';

/**
 * Window dimensions
 */
export const WINDOW_CONFIG = {
  POPOVER: {
    WIDTH: 320,
    HEIGHT: 480,
    MIN_WIDTH: 280,
    MIN_HEIGHT: 400,
    MAX_WIDTH: 400,
    MAX_HEIGHT: 600
  },
  MAIN: {
    WIDTH: 1000,
    HEIGHT: 700,
    MIN_WIDTH: 800,
    MIN_HEIGHT: 600
  }
} as const;

/**
 * Store defaults
 */
export const DEFAULT_SETTINGS: import('./types').AppSettings = {
  lastViewMode: 'daily',
  theme: 'auto',
  notifications: {
    enabled: true,
    beforeDue: 15,
    dailyReminder: '09:00'
  }
};

/**
 * Date/Time formats
 */
export const DATE_FORMATS = {
  DISPLAY: 'MMM d, yyyy',
  ISO: 'yyyy-MM-dd',
  TIME: 'HH:mm',
  FULL: 'MMM d, yyyy h:mm a'
} as const;

/**
 * Task priority colors
 */
export const PRIORITY_COLORS = {
  low: '#10b981',    // green
  medium: '#f59e0b', // amber
  high: '#ef4444'    // red
} as const;