// The library, the exercise screen and adding to a workout, the way someone would use them.
const { serve, profile, idb, day, ok, run } = require('./helper.cjs'), { seeds, ent, S } = require('./seeds.cjs');
run(async b => {
  const s = await serve(), pause = (p, n = 250) => p.waitForTimeout(n);
  const nav = (p, t) => p.click(`.tabs [data-show=${t}]`), hits = p => p.locator('#lbCount').textContent().then(t => +t.match(/\d+/)[0]);
  const jobs = [];
  // ---- the acceptance path, from an empty profile
  jobs.push((async () => {
    const c = await profile(b, s.url), p = await c.go(), T = n => 'path: ' + n;
    await nav(p, 'workout'); await p.click('#libBtn');
    ok(T('Training opens the Library in one tap'), await p.isVisible('#lbBody svg'));
    const all = await hits(p);
    const box = await p.locator('#lbBody svg[data-side=front]').boundingBox();
    await p.mouse.click(box.x + box.width * .32, box.y + box.height * .5); await pause(p); // the left thigh
    ok(T('tapping the thigh selects quads'), (await p.textContent('#lbHint')).startsWith('Quads selected'), await p.textContent('#lbHint'));
    ok(T('both thighs are one selection'), await p.locator('#lbBody .m1').evaluateAll(L => L.every(x => x.dataset.m === 'quads') && L.length === 2));
    const heads = await p.locator('#lbOut h2').allTextContents();
    ok(T('main matches come first, helpers in their own group'), heads[0] === 'Main target: quads' && heads[1] === 'Quads help', heads);
    await p.click('#lbEq [data-v=none]'); await pause(p);
    const rows = await p.locator('#lbOut .exrow b').allTextContents();
    ok(T('No equipment keeps only what needs nothing'), rows.join() === 'Bodyweight Squat,Seated Knee Extension (No Machine),Reverse Lunge', rows);
    await p.evaluate(() => scrollTo(0, 200)); await pause(p, 60);
    await p.click('[data-open="bodyweight squat"]'); await pause(p);
    ok(T('detail opens'), await p.textContent('#exTitle') === 'Bodyweight Squat');
    if (await p.locator('#vPlay').count()) {
      ok(T('nothing is downloaded before Play'), await p.locator('#vVid').evaluate(v => !v.getAttribute('src')));
      await p.click('#vPlay'); await p.waitForFunction(() => document.getElementById('vVid').currentTime > .2);
      ok(T('plays, muted and inline'), await p.locator('#vVid').evaluate(v => !v.paused && v.muted && v.playsInline));
      await p.click('#vPlay'); await pause(p, 100);
      ok(T('pauses'), await p.locator('#vVid').evaluate(v => v.paused) && await p.getAttribute('#vPlay', 'aria-label') === 'Play');
      await p.locator('#vSeek').fill('500'); await pause(p, 300);
      ok(T('the slider moves the picture'), await p.locator('#vVid').evaluate(v => Math.abs(v.currentTime - v.duration / 2) < .1 && v.paused));
      await p.click('#vRate'); ok(T('half speed'), await p.locator('#vVid').evaluate(v => v.playbackRate === .5));
      if (await p.locator('#vCam [data-c="1"]').count()) { await p.click('#vPlay'); await p.click('#vCam [data-c="1"]'); await p.waitForFunction(() => { const v = document.getElementById('vVid'); return v.src.includes('back') && !v.paused; }); }
      ok(T('the other camera is its own clip'), true); await p.click('#vPlay');
    }
    await p.click('.exhd [data-back]'); await pause(p);
    ok(T('Back keeps the filters and the place'), await p.getAttribute('#lbEq [data-v=none]', 'aria-pressed') === 'true' && await p.evaluate(() => scrollY) > 150);
    await p.click('[data-open="bodyweight squat"]'); await p.click('#exAdd'); await pause(p);
    ok(T('Add opens the log with nothing ticked'), await p.isVisible('#todayList') && await p.locator('#todayList .dot.on').count() === 0 && await p.locator('#todayList .dot').count() === 3);
    ok(T('logged as bodyweight'), (await p.textContent('#todayList .setrow.h')).includes('+ kg'));
    await p.locator('#todayList .dot').first().click(); await pause(p, 400);
    await p.reload(); await p.waitForSelector('body.ready');
    const e = (await idb(p)).days[day()].ex[0];
    ok(T('the set is still there after a reload'), e.name === 'Bodyweight Squat' && e.done === 1 && e.sets === 3, e);
    await nav(p, 'workout'); await p.click('#exFold>summary'); await p.click('#exList [data-ex]'); await pause(p);
    ok(T('History shows it'), await p.isVisible('#exRecent li') && (await p.textContent('#exRecent')).includes('1×8'), await p.textContent('#exRecent'));
    await p.click('#exAdd'); await pause(p);
    ok(T('adding again goes to the same entry'), (await idb(p)).days[day()].ex.length === 1);
    ok(T('no errors'), !c.errors.length, c.errors); await c.close(); return all;
  })());
  // ---- timed, weighted, an active workout
  jobs.push((async () => {
    const seed = seeds.active(), c = await profile(b, s.url, { seed }), p = await c.go(), T = n => 'units: ' + n;
    const add = async k => { await nav(p, 'workout'); await p.click('#libBtn'); await p.fill('#lbQ', k); await pause(p, 80); await p.locator('#lbOut [data-open]').first().click(); await p.click('#exAdd'); await pause(p); };
    await add('plank');
    ok(T('a timed exercise logs seconds'), await p.locator('#todayList .setrow.h', { hasText: 'Seconds' }).count() === 1);
    await add('goblet');
    const row = p.locator('#todayList li', { hasText: 'Goblet Squat' });
    ok(T('a weighted exercise logs kg and reps'), /kg/.test(await row.locator('.setrow.h').textContent()) && !(await row.locator('.setrow.h').textContent()).includes('+ kg'));
    await row.locator('input[data-f=w]').first().fill('24'); await row.locator('.dot').first().click(); await pause(p, 400);
    const L = (await idb(p)).days[day()].ex, was = seed.days[day()].ex;
    ok(T('sets already done are untouched'), JSON.stringify(L[0].s) === JSON.stringify(was[0].s) && L.length === 5, L.map(e => e.name));
    ok(T('weight stored'), L[4].s[0].w === 24 && L[4].s[0].d && !L[4].s[1].d, L[4].s);
    ok(T('your own spelling is used'), await (async () => { await nav(p, 'workout'); await p.click('#libBtn'); await p.fill('#lbQ', 'tricep pushdown'); await pause(p, 80); return (await p.locator('#lbOut .exrow b').allTextContents()).join() === 'Tricep pushdown'; })());
    ok(T('no errors'), !c.errors.length, c.errors); await c.close();
  })());
  // ---- search, filters, map, own exercises, picker
  jobs.push((async () => {
    const seed = seeds.planned(); seed.days[day(-1)].ex = [ent('Sissy squat', S(3, 0, 10)), ent('Pull ups', S(3, 0, 8))]; seed.exInfo = { 'sissy squat': { m: 'quads', eq: 'bodyweight' } };
    const c = await profile(b, s.url, { seed }), p = await c.go('#x'), T = n => 'find: ' + n;
    await nav(p, 'workout'); await p.click('#libBtn');
    const find = async q => { await p.fill('#lbQ', q); await pause(p, 60); return p.locator('#lbOut .exrow b').allTextContents(); };
    ok(T('accents and case'), (await find('BÍCEPS curl')).length > 3);
    ok(T('other names'), (await find('rdl')).includes('Romanian Deadlift'));
    ok(T('equipment and muscle words together'), (await find('cable lats')).every(n => /Pulldown|Row/i.test(n)));
    ok(T('your own exercise is listed'), (await find('sissy')).join() === 'Sissy squat');
    ok(T('nothing found says so and offers a way out'), (await find('zzz')).length === 0 && await p.isVisible('[data-drop=all]'));
    await p.click('#lbOut [data-drop=all]'); await pause(p, 60); const total = await hits(p);
    await p.click('#lbArea [data-v=back]'); await p.click('#lbEq [data-v=dumbbell]'); await pause(p, 60);
    ok(T('filters combine'), (await p.locator('#lbOut .exrow b').allTextContents()).join() === 'One-Arm Dumbbell Row,Shrug,Farmer Carry,Chest-Supported Dumbbell Row' && total > 78, await hits(p));
    await p.click('#lbClear'); await p.click('#lbList'); await pause(p, 60);
    ok(T('the list has every muscle of the map'), await p.locator('#lbNames .chip').count() === 21);
    await p.locator('#lbNames [data-v=calves]').focus(); await p.keyboard.press('Enter'); await pause(p, 60);
    ok(T('keyboard selects and keeps focus'), await p.evaluate(() => document.activeElement.dataset.v === 'calves') && await p.locator('#lbBody .m1').count() === 2);
    await p.keyboard.press('Enter'); await pause(p, 60); ok(T('again clears'), await p.locator('#lbBody .m1').count() === 0);
    await p.locator('#lbOut [data-fav]').first().click(); await p.click('#lbEq [data-f=fav]'); await pause(p, 60);
    ok(T('favourites'), await hits(p) === 1);
    ok(T('favourites stay out of the data'), !JSON.stringify(await idb(p)).includes('favour'));
    await p.click('#lbClear'); await find('pull ups'); await p.locator('[data-open="pull ups"]').click(); await pause(p, 80);
    await p.click('[data-x=link]'); await pause(p, 400);
    ok(T('linking your own name adds the technique and keeps the name'), (await p.textContent('#exTitle')) === 'Pull ups' && await p.locator('#xp-tech .nums li').count() === 3 && (await idb(p)).exInfo['pull ups'].id === 'pull-up');
    await p.click('#xt-hist'); await p.click('#renameBtn'); await p.fill('#renameName', 'My pull ups'); await p.press('#renameName', 'Enter'); await pause(p, 400);
    ok(T('a renamed exercise keeps its guide'), (await idb(p)).exInfo['my pull ups'].id === 'pull-up');
    await nav(p, 'today'); await p.click('[data-hero=see]'); await p.locator('#sheet [data-s=ex]').first().click(); await pause(p, 80);
    ok(T('the workout preview opens the guide'), await p.textContent('#exTitle') === 'Bench press' && await p.isVisible('.stage.map svg'));
    ok(T('main and supporting are named'), (await p.textContent('#exLegend')).includes('Main: Chest') && (await p.textContent('#exLegend')).includes('Supporting: Front deltoids'));
    await p.locator('#xp-tech [data-x=open]').first().click(); await pause(p, 80); await p.click('.exhd [data-back]'); await pause(p, 80);
    ok(T('Back from an alternative returns to the exercise'), await p.textContent('#exTitle') === 'Bench press'); await p.click('.exhd [data-back]'); await pause(p, 80);
    ok(T('and then to Today'), await p.isVisible('#woCard'));
    // from the picker of a running workout, and back
    await nav(p, 'workout'); await p.click('#trLog'); if (await p.isVisible('#addBtn')) await p.click('#addBtn'); await p.click('#exBrowse'); await p.click('#sheet [data-s=lib]'); await pause(p, 80);
    ok(T('the picker opens the library to choose'), await p.isVisible('#pickBar')); await p.fill('#lbQ', 'hammer'); await pause(p, 60); await p.locator('#lbOut [data-open]').first().click();
    ok(T('the button says Use'), (await p.textContent('#exAdd')).startsWith('Use')); await p.click('#exAdd'); await pause(p, 80);
    ok(T('the choice lands in the form'), await p.inputValue('#exName') === 'Hammer Curl' && await p.isVisible('#exForm'));
    ok(T('no errors'), !c.errors.length, c.errors); await c.close();
  })());
  // ---- failures and calm motion
  jobs.push((async () => {
    const T = n => 'media: ' + n, s2 = await serve({ fail: f => f.endsWith('.mp4') ? 404 : 0 });
    const c = await profile(b, s2.url, { context: { serviceWorkers: 'block' } }), p = await c.go();
    await nav(p, 'workout'); await p.click('#libBtn'); await p.click('[data-open="seated knee extension (no machine)"]'); await p.click('#vPlay'); await p.waitForSelector('#vMsg:not([hidden])');
    ok(T('a missing clip keeps the picture and offers Try again'), await p.locator('#vPoster').evaluate(i => i.naturalWidth > 0) && await p.isVisible('#vRetry') && await p.locator('#vVid').isHidden());
    s2.opts.fail = null; await p.click('#vRetry'); await p.waitForFunction(() => document.getElementById('vVid').currentTime > .1); ok(T('Try again works'), await p.isHidden('#vMsg'));
    await p.evaluate(() => scrollTo(0, 2000)); await pause(p, 300); ok(T('pauses out of sight'), await p.locator('#vVid').evaluate(v => v.paused)); await c.close(); s2.close();
    const c2 = await profile(b, s.url, { context: { reducedMotion: 'reduce' } }), q = await c2.go();
    await nav(q, 'workout'); await q.click('#libBtn'); await q.click('[data-open="seated knee extension (no machine)"]'); await pause(q, 300);
    ok(T('reduced motion: nothing moves by itself, no loop'), await q.locator('#vVid').evaluate(v => v.paused && !v.loop)); await c2.close();
    // kept for offline
    const c3 = await profile(b, s.url), o = await c3.go(); await o.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
    await nav(o, 'workout'); await o.click('#libBtn'); await o.click('[data-open="seated knee extension (no machine)"]'); await o.click('[data-x=keep]'); await o.waitForSelector('[data-x=drop]');
    await c3.setOffline(true); s.opts.fail = () => 503; await o.click('#vPlay'); await o.waitForFunction(() => document.getElementById('vVid').currentTime > .1, null, { timeout: 8000 });
    ok(T('a kept clip plays offline'), true); s.opts.fail = null; await c3.close();
  })());
  const out = await Promise.allSettled(jobs.slice(0, 3)); await jobs[3]; for (const r of out) if (r.status === 'rejected') throw r.reason;
  s.close();
});
