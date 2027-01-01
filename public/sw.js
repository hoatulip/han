// Offline play. Only ever talks to our own origin.
// Pages: network first, so an update arrives on the next visit, with the saved copy when offline.
// Hashed assets and voice clips: saved copy first, because their contents never change under the same name.
const CACHE = 'hanling-1';
const PAGE = './';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('hanling-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

const fits = (r) => r && r.ok && r.status === 200 && r.type === 'basic';

self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range')) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      try {
        const r = await fetch(request);
        if (fits(r)) await cache.put(PAGE, r.clone());
        return r;
      } catch {
        return (await cache.match(PAGE)) ?? Response.error();
      }
    }
    const hit = await cache.match(request, { ignoreVary: true });
    if (hit) {
      // Names without a hash can change: serve now, refresh for next time.
      if (!url.pathname.includes('/assets/')) e.waitUntil(fetch(request).then((r) => (fits(r) ? cache.put(request, r) : undefined)).catch(() => undefined));
      return hit;
    }
    const r = await fetch(request);
    if (fits(r)) await cache.put(request, r.clone());
    return r;
  })());
});

// The page lists what it loaded before this worker was in charge. Assets from older builds are then dropped.
self.addEventListener('message', (e) => {
  if (e.data?.type !== 'keep' || !Array.isArray(e.data.urls)) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE), keep = new Set(e.data.urls.map((u) => new URL(u, location.href).href));
    for (const u of keep) {
      if (new URL(u).origin !== location.origin) continue;
      const key = u === new URL(PAGE, location.href).href ? PAGE : u;
      if (!(await cache.match(key))) await cache.add(key).catch(() => undefined);
    }
    for (const r of await cache.keys()) if (r.url.includes('/assets/') && !keep.has(r.url)) await cache.delete(r);
  })());
});
