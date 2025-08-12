/**
 * SecurityManager - Implements Electron security best practices
 * Configures CSP, permissions, and secure defaults
 */

import { session, WebContents } from 'electron';
import { is } from '@electron-toolkit/utils';

export class SecurityManager {
  /**
   * Configure application-wide security settings
   */
  static configureSecurity(): void {
    // Set Content Security Policy
    this.setContentSecurityPolicy();
    
    // Configure permission handlers
    this.configurePermissions();
    
    // Set secure headers
    this.setSecureHeaders();
    
    // Remote module is disabled by default in newer Electron versions
  }
  
  /**
   * Set Content Security Policy for all sessions
   */
  private static setContentSecurityPolicy(): void {
    session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
      const cspHeader = is.dev
        ? [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline'", // Allow inline scripts in dev for HMR
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: https:",
            "connect-src 'self' ws: wss:", // Allow WebSocket for dev server
            "font-src 'self' data:"
          ].join('; ')
        : [
            "default-src 'self'",
            "script-src 'self'",
            "style-src 'self' 'unsafe-inline'", // Allow inline styles for React
            "img-src 'self' data:",
            "connect-src 'self'",
            "font-src 'self' data:"
          ].join('; ');
      
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          'Content-Security-Policy': [cspHeader]
        }
      });
    });
  }
  
  /**
   * Configure permission request handlers
   */
  private static configurePermissions(): void {
    // Handle permission requests
    session.defaultSession.setPermissionRequestHandler(
      (_webContents, permission, callback) => {
        // Deny all permission requests by default
        const allowedPermissions: string[] = [];
        
        if (allowedPermissions.includes(permission)) {
          callback(true);
        } else {
          console.warn(`Permission denied: ${permission}`);
          callback(false);
        }
      }
    );
    
    // Check permission status
    session.defaultSession.setPermissionCheckHandler(() => {
      // Return false for all permissions by default
      return false;
    });
  }
  
  /**
   * Set secure HTTP headers
   */
  private static setSecureHeaders(): void {
    session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
      // Add secure headers
      details.requestHeaders['X-Content-Type-Options'] = 'nosniff';
      details.requestHeaders['X-Frame-Options'] = 'DENY';
      details.requestHeaders['X-XSS-Protection'] = '1; mode=block';
      
      callback({ requestHeaders: details.requestHeaders });
    });
  }
  
  /**
   * Configure WebContents security settings
   */
  static configureWebContents(contents: WebContents): void {
    // Prevent new window creation
    contents.setWindowOpenHandler((details) => {
      // Deny all new windows by default
      console.warn(`Prevented opening new window: ${details.url}`);
      return { action: 'deny' };
    });
    
    // Prevent navigation to external protocols
    contents.on('will-navigate', (event, url) => {
      const parsedUrl = new URL(url);
      
      // Only allow navigation to app URLs
      if (!is.dev && parsedUrl.protocol !== 'file:') {
        event.preventDefault();
        console.warn(`Prevented navigation to: ${url}`);
      }
    });
    
    // Prevent webview creation
    contents.on('will-attach-webview', (event) => {
      // Deny all webview attachments
      event.preventDefault();
      console.warn('Prevented webview attachment');
    });
    
    // Log console messages in production for debugging
    if (!is.dev) {
      contents.on('console-message', (_, level, message, line, sourceId) => {
        if (level >= 2) { // Warning or error
          console.log(`Console [${sourceId}:${line}]: ${message}`);
        }
      });
    }
  }
  
  /**
   * Validate URL before loading
   */
  static isValidUrl(url: string): boolean {
    try {
      const parsedUrl = new URL(url);
      
      // In production, only allow file: protocol
      if (!is.dev && parsedUrl.protocol !== 'file:') {
        return false;
      }
      
      // In development, allow localhost
      if (is.dev) {
        const allowedHosts = ['localhost', '127.0.0.1'];
        if (parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:') {
          return allowedHosts.includes(parsedUrl.hostname);
        }
      }
      
      return true;
    } catch {
      return false;
    }
  }
  
  /**
   * Sanitize user input
   */
  static sanitizeInput(input: string, maxLength: number = 1000): string {
    if (typeof input !== 'string') {
      return '';
    }
    
    // Remove control characters and limit length
    return input
      .replace(/[\x00-\x1F\x7F]/g, '') // Remove control characters
      .substring(0, maxLength)
      .trim();
  }
  
  /**
   * Validate IPC channel name
   */
  static isValidChannel(channel: string): boolean {
    // Only allow predefined channel patterns
    const validPatterns = [
      /^tasks:/,
      /^settings:/,
      /^window:/,
      /^system:/,
      /^store:/
    ];
    
    return validPatterns.some(pattern => pattern.test(channel));
  }
}