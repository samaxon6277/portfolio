import './utils/patchFetch.ts';
import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { CustomUiProvider } from './context/CustomUiContext.tsx';

// Disable native browser scroll restoration so route changes always sync with our scroll engine
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

// Immediately crossfade and remove #samaxon-boot-skeleton on React mount with ZERO artificial delay
export function dismissBootSkeleton() {
  if (typeof document === 'undefined') return;
  const bootEl = document.getElementById('samaxon-boot-skeleton');
  if (!bootEl || bootEl.dataset.dismissed === 'true') return;
  bootEl.dataset.dismissed = 'true';
  bootEl.style.opacity = '0';
  bootEl.style.pointerEvents = 'none';
  const removeNode = () => {
    if (bootEl.parentNode) {
      bootEl.parentNode.removeChild(bootEl);
    }
  };
  bootEl.addEventListener('transitionend', removeNode, { once: true });
  window.requestAnimationFrame(() => {
    setTimeout(removeNode, 200);
  });
}

// Warm up local database triggers during browser idle time to keep main thread fast for FCP & LCP
if (typeof window !== 'undefined') {
  const warmAdminDb = () => {
    import('./utils/mockAdminData.ts')
      .then((mod) => mod.initializeDatabase?.())
      .catch(() => {});
  };
  if ('requestIdleCallback' in window) {
    (window as any).requestIdleCallback(warmAdminDb);
  } else {
    setTimeout(warmAdminDb, 400);
  }

  // Purge legacy SW caches so fresh CSS/JS is always used and register v4 PWA Service Worker
  if (typeof caches !== 'undefined') {
    caches
      .keys()
      .then((keys) => {
        keys.forEach((k) => {
          if (k !== 'samaxon-pwa-v4') {
            caches.delete(k).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }

  if (
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1')
  ) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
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
  </StrictMode>
);

// Trigger crossfade right after initial render commit
if (typeof window !== 'undefined') {
  window.requestAnimationFrame(() => {
    dismissBootSkeleton();
  });
}
