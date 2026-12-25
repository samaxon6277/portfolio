// SamaXon Digital Solutions — Production-Safe Service Worker (PWA Installability & Network-First Code/CSS)
const CACHE_VERSION = 'samaxon-pwa-v5';
const SHELL_ASSETS = [
  '/',
  '/site.webmanifest',
  '/favicon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => {
      return cache.addAll(SHELL_ASSETS).catch(() => {
        // Non-fatal if an individual pre-cache asset fails during install
      });
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // 1. Only intercept standard GET requests
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // 2. Strictly bypass caching for API routes, Admin Panel, Vite dev modules (/src/, /@vite, /node_modules), Supabase, and external APIs
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/node_modules/') ||
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('telegram.org') ||
    (url.protocol !== 'http:' && url.protocol !== 'https:')
  ) {
    return;
  }

  // 3. Network-First for HTML Document Navigations AND CSS/JS bundles (always fresh styles & code, offline fallback)
  if (
    request.mode === 'navigate' ||
    (request.headers.get('accept') || '').includes('text/html') ||
    /\.(css|js|mjs)$/i.test(url.pathname)
  ) {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok && url.origin === self.location.origin) {
            const copy = networkResponse.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return networkResponse;
        })
        .catch(async () => {
          const cachedAsset = await caches.match(request);
          if (cachedAsset) return cachedAsset;
          if (request.mode === 'navigate') {
            const cachedRoot = await caches.match('/');
            if (cachedRoot) return cachedRoot;
          }
          return Response.error();
        })
    );
    return;
  }

  // 4. Stale-While-Revalidate for Static Media & Fonts (icons, images, fonts)
  if (
    url.origin === self.location.origin &&
    /\.(png|jpg|jpeg|svg|webp|ico|woff2?)$/i.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((networkRes) => {
            const ct = (networkRes.headers.get('content-type') || '').toLowerCase();
            if (networkRes && networkRes.ok && !ct.includes('text/html')) {
              cache.put(request, networkRes.clone()).catch(() => {});
            }
            return networkRes;
          })
          .catch(() => cached);
        return cached || networkPromise;
      })
    );
  }
});
