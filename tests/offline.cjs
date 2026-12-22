// The service worker: offline start, server errors, updates, other people's caches, incomplete releases.
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const { serve, profile, day, ok, run, ROOT } = require('./helper.cjs');
const copy = name => { const d = fs.mkdtempSync(path.join(os.tmpdir(), `es-${name}-`)); for (const f of fs.readdirSync(ROOT)) if (!/^(\.git|tests|node_modules|\.claude)$/.test(f)) fs.cpSync(path.join(ROOT, f), path.join(d, f), { recursive: true, filter: p => !p.includes('mannequin') }); return d; };
const release = d => execFileSync('node', [path.join(d, 'tools/release.cjs')]);
const active = p => p.evaluate(() => navigator.serviceWorker.ready.then(() => new Promise(r => { const t = setInterval(() => { if (navigator.serviceWorker.controller) { clearInterval(t); r(); } }, 50); })));
run(async b => {
  const one = copy('one'), two = copy('two'), three = copy('three');
  fs.appendFileSync(path.join(two, 'app.js'), '\nwindow.RELEASE = 2;\n'); release(two);
  fs.appendFileSync(path.join(three, 'app.js'), '\nwindow.RELEASE = 3;\n'); release(three); fs.appendFileSync(path.join(three, 'app.css'), '/* half uploaded */'); // sw.js is new, one file isn't
  const s = await serve({ root: one }), T = day();
  const c = await profile(b, s.url), A = await c.go();
  await A.evaluate(async () => { await (await caches.open('someone-else')).put('x', new Response('1')); await (await caches.open('easysport-v4')).put('x', new Response('1')); });
  await active(A); await A.click('#tilePlus'); await A.waitForTimeout(200);
  await c.setOffline(true); s.opts.fail = () => 503;
  await A.reload(); await A.waitForSelector('body.ready'); ok('starts offline with the data', (await A.textContent('#hwNum')).includes('0.2'));
  await A.goto(s.url + 'index.html?x=1#food'); await A.waitForSelector('body.ready'); ok('a direct link opens offline', true);
  await c.setOffline(false); await A.reload(); await A.waitForSelector('body.ready'); ok('starts while the server answers 503', await A.isVisible('#tilePlus'));
  s.opts.fail = null;
  const own = await A.evaluate(async () => (await Promise.all((await caches.keys()).map(async k => (await (await caches.open(k)).keys()).map(r => r.url)))).flat());
  ok('only the app\'s own files are stored', own.every(u => u.startsWith(s.url)), own.filter(u => !u.startsWith(s.url)));

  // an incomplete release must not install
  s.opts.root = three; const failed = await A.evaluate(() => navigator.serviceWorker.getRegistration().then(async r => { try { await r.update(); } catch {} await new Promise(q => setTimeout(q, 900)); return !r.waiting && !r.installing; }));
  await A.reload(); await A.waitForSelector('body.ready'); ok('a half-uploaded release is not used', failed && await A.evaluate(() => window.RELEASE) === undefined);

  // a complete one waits while a workout is running
  s.opts.root = two; await A.evaluate(() => { const t = data0(); function data0() { return store.live.days[new Date().toLocaleDateString('en-CA')]; } t.ex.push({ name: 'Squat', lo: 8, hi: 8, s: [{ w: 60, r: 8, d: true }, { w: 60, r: 8, d: false }], sets: 2, reps: 8, kg: 60, done: 1 }); t.t0 = t.t1 = Date.now(); return store.save(); });
  await A.reload(); await A.waitForSelector('body.ready');
  await A.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update())); await A.waitForFunction(() => navigator.serviceWorker.getRegistration().then(r => !!r.waiting)); await A.waitForTimeout(150);
  ok('no update offer during a workout', !await A.isVisible('#updBar') && await A.evaluate(() => window.RELEASE) === undefined);
  await A.evaluate(() => document.getElementById('woBtn').click()); await A.click('button[data-i="0"][data-d="2"].dot'); await A.waitForTimeout(200);
  ok('offered once the workout is done', await A.isVisible('#updBar'));
  await Promise.all([A.waitForNavigation(), A.click('#updBtn')]); await A.waitForSelector('body.ready');
  ok('the update is in use and the data is still there', await A.evaluate(() => window.RELEASE) === 2 && await A.evaluate(T => store.live.days[T].water, T) === 200);
  const keys = await A.evaluate(() => caches.keys());
  ok('old app caches are gone, other caches stay', keys.includes('someone-else') && !keys.includes('easysport-v4') && keys.filter(k => k.startsWith('easysport-shell-')).length === 1, keys);
  ok('no page errors', !c.errors.length, c.errors);
  s.close(); for (const d of [one, two, three]) fs.rmSync(d, { recursive: true });
});
