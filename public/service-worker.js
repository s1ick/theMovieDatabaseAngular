const prefix = 'movie-angular:' + self.registration.scope + ':';
const cacheName = prefix + 'v1';
const index = new URL('./', self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.add(index)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key === 'movie-db-v1.0.0' || (key.startsWith(prefix) && key !== cacheName))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

// Never cache API calls, requests with query strings or other applications' resources.
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (
    request.method !== 'GET' ||
    !request.url.startsWith(self.registration.scope) ||
    new URL(request.url).search ||
    request.headers.has('authorization')
  )
    return;
  const page = request.mode === 'navigate';
  if (!page && !['script', 'style', 'font', 'image'].includes(request.destination)) return;
  const key = page ? index : request;
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      try {
        const response = await fetch(request);
        if (
          response.ok &&
          response.type === 'basic' &&
          !response.redirected &&
          !/no-store|private/i.test(response.headers.get('cache-control') || '')
        ) {
          await cache.put(key, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
