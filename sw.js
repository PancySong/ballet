// 離線功能：有網路就抓最新版，沒網路就用上次存的
const NAME = 'ballet-book-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(['./', 'manifest.json', 'icon.png'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !font)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const net = () => fetch(e.request).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(NAME).then(c => c.put(key, copy))); }
    return r;
  });
  const saved = () => caches.open(NAME).then(c => c.match(key));
  e.respondWith(font ? saved().then(r => r || net()) : net().catch(() => saved().then(r => r || Response.error())));
});
