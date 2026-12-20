/* global CACHE, ASSETS */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await cache.addAll(ASSETS.map((path) => new Request(path, { cache: 'reload', credentials: 'omit' })));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((key) => key.startsWith('trustify-demo-') && key !== CACHE).map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const demo = request.mode === 'navigate' && url.pathname === '/' && url.searchParams.has('offline');
  const path = url.pathname + url.search;
  if (!demo && (!ASSETS.includes(path) || path === '/?offline')) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (demo) {
        try {
          const response = await fetch(request);
          if (response.ok) return response;
        } catch {
          // The last complete build remains available without a network connection.
        }
        return (await cache.match('/?offline')) || Response.error();
      }
      return (await cache.match(request)) || fetch(request);
    })(),
  );
});
