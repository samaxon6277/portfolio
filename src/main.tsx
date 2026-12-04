import './utils/patchFetch.ts';
import React, {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initializeDatabase } from './utils/mockAdminData.ts';
import { CustomUiProvider } from './context/CustomUiContext.tsx';

// Disable native browser scroll restoration so route changes always sync with our scroll engine
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

// Warm up local database triggers during browser idle time to keep main thread fast for FCP & LCP
if (typeof window !== 'undefined') {
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(() => initializeDatabase());
  } else {
    setTimeout(initializeDatabase, 100);
  }

  // Register production-safe PWA Service Worker at root scope
  if (
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  ) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .catch(() => {
          // Silently ignore SW registration restrictions in sandboxed preview iframes
        });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CustomUiProvider>
      <App />
    </CustomUiProvider>
  </StrictMode>,
);

