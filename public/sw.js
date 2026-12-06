const STATIC = 'mv-static-v2';
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(STATIC)
      .then(c => c.addAll(['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/fonts/fonts.css']))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('mv-static-') && k !== STATIC).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin !== self.location.origin) return;
  if (r.destination === 'audio' || r.destination === 'image') {
    e.respondWith(caches.open(STATIC).then(async c => {
      const saved = await c.match(r);
      if (saved) return saved;
      try {
        const res = await fetch(r);
        if (res.ok || res.type === 'opaque') c.put(r, res.clone());
        return res;
      } catch {
        return saved || Response.error();
      }
    }));
    return;
  }
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(async res => {
      if (res.ok) { const c = await caches.open(STATIC); c.put('/', res.clone()); }
      return res;
    }).catch(() => caches.match('/')));
    return;
  }
  if (u.pathname.startsWith('/_next/static/') || u.pathname.startsWith('/fonts/') || u.pathname.startsWith('/icons/')) {
    e.respondWith(caches.open(STATIC).then(async c => {
      const saved = await c.match(r);
      if (saved) return saved;
      const res = await fetch(r);
      if (res.ok) c.put(r, res.clone());
      return res;
    }));
  }
});
