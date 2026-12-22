// Network first, so updates show up right away; on a weak signal a cached copy answers after 2.5 s
// while the network keeps going and refreshes the cache. Offline, the cache answers.
const CACHE = 'easysport-v4';
const FILES = ['./', 'index.html', 'lib.js', 'store.js', 'health.js', 'manifest.json', 'icon.png']; // relative: the app lives under /easysport/
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return; // only the app's own files are ever cached
  const net = fetch(e.request), cached = caches.match(e.request);
  // only good answers are stored, so an error page never replaces a working copy; this then-handler is
  // registered first, so it clones before the page reads the body
  e.waitUntil(net.then(r => { if (r.ok) { const copy = r.clone(); return caches.open(CACHE).then(c => c.put(e.request, copy)); } })
    .catch(() => {}));
  const slow = new Promise(res => setTimeout(res, 2500)).then(() => cached.then(c => c || net)); // no copy: keep waiting
  e.respondWith(Promise.race([net, slow]).catch(() => cached.then(c => c || Response.error())));
});
