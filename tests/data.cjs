// Failed saves, storage fallback, a tab that slept, migration, restore and recovery.
const fs = require('fs'), os = require('os'), path = require('path');
const { serve, profile, idb, day, ok, run } = require('./helper.cjs');
const T = day(), Y = day(-1), ex = (id, name, done = 0) => ({ id, name, lo: 8, hi: 12, s: [0, 1, 2].map(i => ({ w: 60, r: 8, d: i < done })), sets: 3, reps: 8, kg: 60, done });
const seed = () => ({ v: 2, goal: 2000, goalTop: 2500, weekGoal: 3, days: { [Y]: { water: 1200, ex: [ex('o1', 'Squat', 3)] }, [T]: { water: 0, ex: [ex('a', 'Squat', 1), ex('b', 'Bench press')], t0: Date.now() - 6e5, t1: Date.now() - 6e4 } }, templates: [{ id: 't', name: 'Legs', ex: [{ name: 'Squat', sets: 3, reps: 8, kg: 0 }] }] });
const wait = (p, n = 250) => p.waitForTimeout(n), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'es-')), file = (n, x) => { const f = path.join(tmp, n); fs.writeFileSync(f, typeof x === 'string' ? x : JSON.stringify(x)); return f; };
run(async b => {
  const s = await serve();
  await Promise.all([
    (async () => { // a save that fails
      const c = await profile(b, s.url), A = await c.go();
      await A.evaluate(() => { window.put0 = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
      await A.click('#tilePlus'); await A.click('#tileP20'); await wait(A);
      ok('a failed save says so', await A.isVisible('#saveErr'));
      ok('the entry stays on the screen', (await A.textContent('#hwNum')).includes('0.2'));
      await A.evaluate(() => { IDBObjectStore.prototype.put = window.put0; });
      await A.click('[data-err=retry]'); await wait(A);
      const x = (await idb(A)).days[T];
      ok('retry stores it once', x.water === 200 && x.protein === 20 && !await A.isVisible('#saveErr'), x);
      // the write lands but its answer is lost: the retry must not add it again
      await A.evaluate(() => { const tx = store.tx; let n = 0; store.tx = async f => { const r = await tx.call(store, f); if (!n++) throw new Error('lost'); return r; }; });
      await A.click('#tilePlus'); await wait(A); await A.click('[data-err=retry]'); await wait(A);
      ok('a save that landed without an answer is not counted twice', (await idb(A)).days[T].water === 400, (await idb(A)).days[T].water);
      ok('no page errors', !c.errors.length, c.errors); await c.close();
    })(),
    (async () => { // no IndexedDB at all
      const c = await profile(b, s.url); await c.addInitScript(() => { indexedDB.open = () => { throw new Error('no'); }; });
      const A = await c.go(), B = await c.go();
      await Promise.all([A.click('#tilePlus'), B.click('#tilePlus')]); await B.click('#tileP20'); await wait(A, 400);
      const x = await A.evaluate(() => JSON.parse(localStorage.getItem('easysport-v2')).days);
      ok('fallback storage: two tabs, nothing lost', x[T].water === 400 && x[T].protein === 20, x[T]);
      await A.reload(); await A.waitForSelector('body.ready'); ok('fallback storage survives a reload', (await A.textContent('#hwNum')).includes('0.4')); await c.close();
    })(),
    (async () => { // data exists but can't be opened: never show an empty app
      const c = await profile(b, s.url, { seed: seed() }); await (await c.go()).waitForTimeout(100);
      await c.addInitScript(() => { indexedDB.open = () => { throw new Error('locked'); }; });
      const A = await c.newPage(); await A.goto(s.url); await A.waitForSelector('text=can\'t be opened', { timeout: 9000 });
      ok('locked storage stops with a message', await A.evaluate(() => !localStorage.getItem('easysport-v2-meta'))); await c.close();
    })(),
    (async () => { // a tab that slept through changes, in the middle of a workout
      const c = await profile(b, s.url, { seed: seed() }), A = await c.go(), B = await c.go();
      const log = p => p.evaluate(() => document.getElementById('woBtn').click());
      await log(A); await log(B);
      await A.evaluate(() => { store.channel.onmessage = null; }); // asleep: hears nothing
      const typed = A.locator('input[data-i="0"][data-d="2"][data-f="w"]'); await typed.focus(); await A.keyboard.type('6');
      await B.click('button[data-i="0"][data-d="2"].dot'); await B.click('button[data-open="1"]'); await B.evaluate(() => { document.querySelector('[data-i="1"][data-act=del]').click(); }); await wait(B);
      await A.evaluate(() => window.dispatchEvent(new Event('focus'))); await wait(A);
      ok('waking up does not take the field away while typing', await typed.evaluate(e => e === document.activeElement && e.value === '6'));
      await A.keyboard.type('5'); await A.evaluate(() => document.activeElement.blur()); await wait(A, 600);
      const x = (await idb(A)).days[T];
      ok('the set ticked elsewhere and the weight typed here are both there', x.ex.length === 1 && x.ex[0].done === 2 && x.ex[0].s[1].w === 65, x.ex);
      ok('the sleeping tab shows it', await A.locator('.dot.on').count() === 2);
      ok('no page errors in the workout', !c.errors.length, c.errors); await c.close();
    })(),
    (async () => { // rename, a change elsewhere, then undo
      const c = await profile(b, s.url, { seed: seed() }), A = await c.go(), B = await c.go();
      await A.evaluate(() => { document.querySelector('#exList [data-ex]').click(); }); await A.click('#renameBtn'); await A.fill('#renameName', 'Low squat'); await A.click('#renameForm button'); await wait(A, 150);
      await B.click('#tilePlus'); await wait(B, 150); await A.click('#undo button'); await wait(A);
      const x = await idb(A); ok('undoing a rename keeps what another tab added', x.days[T].water === 200 && x.days[Y].ex[0].name === 'Squat', [x.days[T].water, x.days[Y].ex[0].name]); await c.close();
    })(),
    (async () => { // v1 data, opened twice, exported, damaged, restored, taken back
      const v1 = { goal: 8, days: { '2025-01-05': { water: 8, ex: [{ name: 'My own lift', sets: 3, reps: 10, kg: 20 }], note: 'good' } }, templates: [{ name: 'Old', ex: [] }], exInfo: { 'my own lift': { m: 'back' } } };
      const c = await profile(b, s.url, { ls: { 'easysport-v1': JSON.stringify(v1) }, context: { acceptDownloads: true } }), A = await c.go();
      const one = await idb(A); await A.reload(); await A.waitForSelector('body.ready'); await A.reload(); await A.waitForSelector('body.ready'); const two = await idb(A);
      ok('v1 is converted once', one.days['2025-01-05'].water === 1600 && JSON.stringify(one) === JSON.stringify(two));
      ok('the v1 copy is untouched', await A.evaluate(() => localStorage.getItem('easysport-v1')) === JSON.stringify(v1));
      await A.click('#gear'); const dl = A.waitForEvent('download'); await A.click('#exportBtn'); const f = await (await dl).path(), back = JSON.parse(fs.readFileSync(f));
      ok('an export holds exactly the stored data', JSON.stringify(back.days['2025-01-05']) === JSON.stringify((await idb(A)).days['2025-01-05']) && JSON.stringify(back.templates) === JSON.stringify((await idb(A)).templates));
      ok('exporting is not called verified', /export started: today.*checked: never/i.test(await A.textContent('#lastBackup')), await A.textContent('#lastBackup'));
      const good = file('good.json', back), kept = JSON.stringify(await idb(A)); await A.setInputFiles('#checkFile', good); await A.waitForSelector('text=This backup works'); await A.click('[data-s=close]'); await wait(A);
      ok('checking a file marks it checked and changes nothing', /checked: today/i.test(await A.textContent('#lastBackup')) && JSON.stringify(await idb(A)) === kept);
      const before = JSON.stringify((await idb(A)).days); let said = ''; A.on('dialog', d => { said = d.message(); d.accept(); });
      for (const bad of ['{"goal":8', { ...back, days: { nope: {} } }, { ...back, days: { '2025-01-05': { water: 1, ex: [{ name: 5 }] } } }]) await A.setInputFiles('#importFile', file('bad.json', bad)), await wait(A, 120);
      ok('damaged files are refused and change nothing', /Nothing was changed/.test(said) && JSON.stringify((await idb(A)).days) === before);
      const other = { v: 2, goal: 3000, weekGoal: 2, days: { '2026-02-02': { water: 700, ex: [] } }, templates: [] };
      await A.setInputFiles('#importFile', file('other.json', other)); await A.waitForSelector('.cmp');
      ok('a restore shows what is in the file first', JSON.stringify((await idb(A)).days) === before);
      await A.click('[data-s=ok]'); await wait(A, 400); const x = await idb(A);
      ok('the restore replaces the data', x.days['2026-02-02']?.water === 700 && !x.days['2025-01-05'] && x.goal === 3000);
      await A.click('#recoverBtn'); await A.click('[data-s=ok]'); await wait(A, 400);
      const y = await idb(A); ok('going back brings everything back', y.days['2025-01-05'].note === 'good' && y.exInfo['my own lift'].m === 'back' && y.templates[0].name === 'Old' && !y.days['2026-02-02']);
      ok('no page errors in backup', !c.errors.length, c.errors); await c.close();
    })(),
  ]);
  s.close(); fs.rmSync(tmp, { recursive: true });
});
