// Shows offline.html when there is no internet, and keeps files that never change so repeat visits are quick.
const V = 'nk-c6699eba', KEEP = /\/(_next\/static|playground|parts)\//;   // folders whose file names change when their content changes
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.add(new Request('offline.html', { cache: 'reload' }))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).catch(() => caches.match('offline.html'))); return; }
  if (KEEP.test(u.pathname) && !r.headers.has('range')) e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => { if (x.ok) { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); } return x; })));
});
