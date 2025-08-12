/**
 * Popover window renderer entry point
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { PopoverApp } from './PopoverApp';
import './styles/popover.css';

// Initialize React application for popover
const container = document.getElementById('popover-root');
if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <PopoverApp />
    </React.StrictMode>
  );
} else {
  console.error('Failed to find popover root element');
}