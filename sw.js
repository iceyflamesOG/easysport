// The app shell (page, styles, scripts, small pictures) is stored as one release and always served as one release.
// tools/release.cjs writes the block below; a file whose content doesn't match its hash stops the install, so
// two releases can never be mixed. A new release waits until the app asks for it (between workouts) or is closed.
// BEGIN RELEASE
const VERSION = '7ad0f3c13daa34b2';
const FILES = {
  "anatomy.js": "0b6698676bb89ea7",
  "app.css": "1c3b122d86547d20",
  "app.js": "e6c68470f2f6c6f0",
  "exercises.js": "bdd9d918137f3984",
  "floor-motion.js": "e02840840b747bc6",
  "habits.js": "07d772b066c7ba7f",
  "health.js": "0fcef778eb4f1f47",
  "icon.png": "f6d21895153ab0d5",
  "index.html": "b2bf87138ac9e523",
  "isaac.js": "63d9dd4679640b05",
  "lib.js": "9c097643b9bd0e52",
  "library.js": "bbd20d86f45a340a",
  "manifest.json": "13447e6315d9ed29",
  "media.js": "2104ae83a665e42a",
  "media/body-back.webp": "88219ca9945fddb3",
  "media/body-front.webp": "4938bf9ee86c1c47",
  "media/bodyweight-calf-raise-back.webp": "22e7547d1f83711b",
  "media/bodyweight-calf-raise-side.webp": "97f8d04b7a866f2a",
  "media/bodyweight-squat-back.webp": "b27e71627ab5698b",
  "media/bodyweight-squat-front.webp": "385a95b23e7e4243",
  "media/hero-arms.webp": "07a98b97ce0732c7",
  "media/hero-core.webp": "5c24f50c33338b07",
  "media/hero-full.webp": "d5e189a3d601fb88",
  "media/hero-legs.webp": "20db88cf6cc1b23a",
  "media/hero-posterior.webp": "45a129ce56825cb2",
  "media/hero-pull.webp": "34481f2c226e2745",
  "media/hero-push.webp": "2e89ef24bbb26ae3",
  "media/hero-shoulders.webp": "6b1547a850eeefe0",
  "media/isaac-back.webp": "3ff4c9c570ab6b07",
  "media/isaac-front.webp": "6f22117ad387d9b5",
  "media/isaac-run.webp": "004f64a74df1cd71",
  "media/manifest.json": "278357cfddbcf007",
  "media/maskable.png": "29e5d3af6aa912bd",
  "media/ranks-1.webp": "c048a4fd842be90b",
  "media/ranks-2.webp": "9baaf83574acaf4b",
  "media/ranks-3.webp": "551764ff6590f60d",
  "media/ranks-4.webp": "ef4eb102889963c1",
  "media/ranks-5.webp": "d40f3447bae764bd",
  "media/ranks-6.webp": "1fb9a6332eaf2953",
  "media/seated-knee-extension-front.webp": "9f20febdcc4269f3",
  "media/seated-knee-extension-side.webp": "67f1dd076d204fae",
  "media/touch.png": "a8f185ae8fb9a693",
  "motion.js": "c5b9571d68dd5a84",
  "onboarding.js": "b0b0a26e44e2d2a0",
  "plan.js": "c2eb3cd06117bb79",
  "silhouettes.js": "57bd1e6ec88cb4d2",
  "store.js": "f1d26b586888c228"
};
// END RELEASE
const SHELL = `easysport-shell-${VERSION}`, MEDIA = 'easysport-media-v1'; // MEDIA: demonstrations the user chose to keep; the page fills it
const at = p => new URL(p, self.registration.scope).href; // relative: the app lives under /easysport/

const hash = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(SHELL);
  await Promise.all(Object.entries(FILES).map(async ([p, want]) => {
    const r = await fetch(at(p), { cache: 'no-cache' });
    if (!r.ok) throw new Error(`${p}: ${r.status}`);
    const b = await r.arrayBuffer();
    if (await hash(b) !== want) throw new Error(`${p} belongs to another release`);
    await c.put(at(p), new Response(b, { headers: { 'content-type': r.headers.get('content-type') ?? '' } }));
  }));
})()));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
// only this app's old caches: other sites on the same address keep theirs
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (/^easysport-(v\d+$|shell-)/.test(k) && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));

// a part of a stored file: Safari only plays video that is answered in ranges
async function ranged(r, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
  if (!m) return r;
  const b = await r.arrayBuffer(), n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${n}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'content-type': r.headers.get('content-type') ?? '', 'content-range': `bytes ${a}-${z}/${n}`, 'content-length': String(z - a + 1), 'accept-ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return; // nothing from other services is ever touched or stored
  const path = u.pathname.slice(new URL(self.registration.scope).pathname.length), page = q.mode === 'navigate' && (path === '' || path === 'index.html');
  e.respondWith((async () => {
    const shell = await caches.open(SHELL), hit = page ? await shell.match(at('index.html')) : FILES[path] ? await shell.match(at(path)) : null;
    if (hit) return hit;
    const kept = path.startsWith('media/') ? await (await caches.open(MEDIA)).match(at(path)) : null;
    if (kept) return ranged(kept, q.headers.get('range'));
    try {
      const r = await fetch(q);
      if (r.status < 500 || q.mode !== 'navigate') return r;
    } catch (err) { if (q.mode !== 'navigate') return Response.error(); }
    return await shell.match(at('index.html')) ?? Response.error(); // offline, or the server is down
  })());
});
