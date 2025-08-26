/**
 * DebugInfo Component - Shows environment and data store information
 * Only visible in development mode or when explicitly enabled
 */

import React, { useEffect, useState } from 'react';
import styles from './DebugInfo.module.css';

interface EnvironmentInfo {
  isDevelopment: boolean;
  isPackaged: boolean;
  storeName: string;
  storePath: string;
}

export const DebugInfo: React.FC = () => {
  const [envInfo, setEnvInfo] = useState<EnvironmentInfo | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Load environment info
    loadEnvironmentInfo();
    
    // Check if we should show debug info (Cmd+Shift+D to toggle)
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.metaKey && e.shiftKey && e.key === 'D') {
        setIsVisible(prev => !prev);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  const loadEnvironmentInfo = async () => {
    try {
      const info = await window.api.system.getEnvironmentInfo();
      setEnvInfo(info);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load environment info');
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className={styles.debugInfo}>
      <div className={styles.header}>
        <h3>Debug Information</h3>
        <button 
          className={styles.closeButton}
          onClick={() => setIsVisible(false)}
          aria-label="Close debug info"
        >
          ×
        </button>
      </div>
      
      {error && (
        <div className={styles.error}>
          Error: {error}
        </div>
      )}
      
      {envInfo && (
        <div className={styles.content}>
          <div className={styles.item}>
            <span className={styles.label}>Environment:</span>
            <span className={styles.value}>
              {envInfo.isDevelopment ? 'Development' : 'Production'}
            </span>
          </div>
          
          <div className={styles.item}>
            <span className={styles.label}>App Packaged:</span>
            <span className={styles.value}>
              {envInfo.isPackaged ? 'Yes' : 'No'}
            </span>
          </div>
          
          <div className={styles.item}>
            <span className={styles.label}>Store Name:</span>
            <span className={styles.value}>
              {envInfo.storeName}
            </span>
          </div>
          
          <div className={styles.item}>
            <span className={styles.label}>Store Path:</span>
            <span className={styles.valuePath}>
              {envInfo.storePath}
            </span>
          </div>
          
          <div className={styles.note}>
            Press Cmd+Shift+D to toggle this panel
          </div>
        </div>
      )}
    </div>
  );
};