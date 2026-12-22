// Shared by the browser tests: serves a folder under /easysport/ like GitHub Pages does, and opens clean profiles.
// Synthetic data only. Playwright is expected to be installed globally (NODE_PATH) or resolvable from here.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = process.env.APP_ROOT || path.join(__dirname, '..');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', mp4: 'video/mp4', svg: 'image/svg+xml' };

// opts.root can be swapped while running (release tests); opts.fail(path) returns a status to answer with instead
function serve(opts = {}) {
  opts.root ??= ROOT;
  const s = http.createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const bad = opts.fail?.(p);
    if (bad) { r.writeHead(bad); return r.end('error page'); }
    if (!p.startsWith('/easysport/')) { r.writeHead(404); return r.end(); }
    const f = path.join(opts.root, p.slice(11) || 'index.html');
    if (!f.startsWith(path.resolve(opts.root)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    const b = fs.readFileSync(f), h = { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream', 'cache-control': 'no-cache', 'accept-ranges': 'bytes' };
    const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (m) { const a = +m[1], z = m[2] ? +m[2] : b.length - 1; r.writeHead(206, { ...h, 'content-range': `bytes ${a}-${z}/${b.length}` }); return r.end(b.subarray(a, z + 1)); }
    r.writeHead(200, h); r.end(b);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok({ url: `http://127.0.0.1:${s.address().port}/easysport/`, opts, close: () => { s.closeAllConnections(); s.close(); } })));
}

const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-CA'); };
const idb = page => page.evaluate(() => new Promise((ok, no) => { const r = indexedDB.open('easysport'); r.onerror = () => no(r.error);
  r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('data'); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }));
// a user who is past the welcome screen; seed: v2 data to start from
async function profile(browser, url, { seed, ls = {}, context = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, ...context });
  await ctx.addInitScript(([seed, ls]) => {
    if (location.protocol !== 'http:' || localStorage.getItem('t-seeded')) return;
    localStorage.setItem('t-seeded', '1'); localStorage.setItem('easysport-setup-done', '2026-01-01');
    for (const k in ls) localStorage.setItem(k, ls[k]);
    if (seed) localStorage.setItem('easysport-v2', JSON.stringify(seed)); // read once when IndexedDB is still empty
  }, [seed, ls]);
  ctx.errors = [];
  ctx.on('weberror', e => ctx.errors.push(String(e.error())));
  ctx.go = async (hash = '') => { const p = await ctx.newPage(); await p.goto(url + hash); await p.waitForSelector('body.ready'); return p; };
  return ctx;
}
let n = 0, bad = 0;
const ok = (name, pass, info = '') => { n++; if (!pass) bad++; console.log(`${pass ? 'ok  ' : 'FAIL'} ${name}${pass ? '' : `  ${typeof info === 'string' ? info : JSON.stringify(info)}`}`); };
const run = async fn => {
  const b = await chromium.launch(); let code = 1;
  try { await fn(b); code = bad ? 1 : 0; } catch (e) { console.log('FAIL', e.stack); }
  console.log(`${n - bad}/${n} passed`); await b.close(); process.exit(code);
};
module.exports = { serve, profile, idb, day, ok, run, ROOT };
