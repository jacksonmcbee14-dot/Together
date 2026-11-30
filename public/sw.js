// Network-first app shell; only public static files are cached. Never cache Supabase requests or user data.
const CACHE = 'together-public-v2';
const base = new URL(self.registration.scope);
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const asset = /\/(assets|themes)\//.test(url.pathname) || /\.(webmanifest|png|webp|woff2)$/.test(url.pathname);
  if (req.mode !== 'navigate' && !asset) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      if (/\/assets\//.test(url.pathname)) { const found = await cache.match(req); if (found) return found; }
      const response = await fetch(req);
      if (response.ok && response.type === 'basic') await cache.put(req, response.clone());
      return response;
    } catch (error) {
      const found = await cache.match(req);
      if (found) return found;
      throw error;
    }
  })());
});
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('together-public-') && key !== CACHE).map(key => caches.delete(key))))));
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Together', {
    body: d.body || '', tag: d.tag, data: { url: d.url || './#/study' }, icon: 'icon-192.png', badge: 'icon-192.png',
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './#/study';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      try { await w.navigate(url); } catch { /* cross-origin or unsupported */ }
      if ('focus' in w) return w.focus();
    }
    return self.clients.openWindow(url);
  })());
});
