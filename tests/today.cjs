// Today, the week plan, onboarding, nutrition, effort and drop sets.
const { serve, profile, idb, day, ok, run } = require('./helper.cjs'), { seeds, ent, S } = require('./seeds.cjs');
run(async b => {
  const s = await serve(), nav = (p, t) => p.click(`.tabs [data-show=${t}]`), pause = (p, n = 300) => p.waitForTimeout(n), txt = (p, q) => p.locator(q).textContent();
  const jobs = [];
  jobs.push((async () => {
    const T = n => 'today: ' + n, c = await profile(b, s.url, { seed: seeds.planned() }), p = await c.go();
    ok(T('planned workout'), await txt(p, '#woTitle') === 'Push day' && /^6 exercises · about \d+ min$/.test(await txt(p, '#woSub')) && await txt(p, '#woMus') === 'Chest, shoulders, triceps', await txt(p, '#woSub'));
    ok(T('its picture shows the same muscles'), await p.isVisible('#woArt [data-view=front] [data-target=chest]') && await p.isVisible('#woArt [data-target=triceps]'));
    ok(T('goal numbers'), await txt(p, '#hwPct') === '60%' && await txt(p, '#hpPct') === '64%');
    await p.click('#tilePlus'); await pause(p);
    ok(T('quick add stays on Today'), await txt(p, '#hwNum') === '1.4' && await p.isVisible('#woCard'));
    await p.click('#undo button'); await pause(p); ok(T('undo'), await txt(p, '#hwNum') === '1.2' && (await idb(p)).days[day()].water === 1200);
    for (let i = 0; i < 8; i++) await p.click('#tilePlus'); await pause(p);
    ok(T('past the goal the bar stops, the numbers don\'t'), await txt(p, '#hwPct') === '140%' && await p.locator('#hwFill').evaluate(e => e.style.width) === '100%');
    await p.click('#tWater'); ok(T('the card opens the details'), await p.isVisible('#ring')); await p.click('[data-tab=water] [data-back]');
    await p.click('#weekCard'); ok(T('This week opens Progress on this week'), await p.locator('#cal button').count() === 7 && await txt(p, '#calTitle') === 'This week' && await p.isVisible('#wkReport'));
    await p.click('#calPrev'); await pause(p); ok(T('an earlier week has its report'), /of 3 workouts/.test(await txt(p, '#wkGoal')) && +(await p.locator('#wkStats b').first().textContent()) > 0);
    await p.click('#calSeg [data-c=month]'); ok(T('and back to the month'), await p.locator('#cal button').count() > 27 && await p.isHidden('#wkReport'));
    await nav(p, 'today'); await p.locator('#woBtn').dblclick(); await pause(p, 700);
    ok(T('a double tap starts one session'), (await idb(p)).days[day()].ex.length === 6 && await p.isVisible('#todayList'));
    await p.locator('#todayList .dot').first().click(); await pause(p); await nav(p, 'today');
    ok(T('then it resumes, with the rest running'), /Resume workout/.test(await txt(p, '#woBtn')) && /^Rest [12]:\d\d$/.test(await txt(p, '#woRest')) && await txt(p, '#woMus') === '1 of 19 sets done', await txt(p, '#woMus'));
    await p.evaluate(() => scrollTo(0, 0)); await p.click('#gear'); await p.selectOption('#cProt', 'off'); await pause(p); await nav(p, 'today');
    ok(T('protein can be switched off'), await p.isHidden('#protCard') && await p.isVisible('#tWater')); await nav(p, 'food'); ok(T('also on Nutrition'), await p.isHidden('#protSec'));
    ok(T('no errors'), !c.errors.length, c.errors); await c.close();
  })());
  jobs.push((async () => {
    const T = n => 'plan: ' + n, c = await profile(b, s.url, { seed: seeds.rest() }), p = await c.go();
    ok(T('rest day'), await txt(p, '#woTitle') === 'Rest day' && /^Next: .+, tomorrow$/.test(await txt(p, '#woSub')) && !/miss/i.test(await txt(p, '#woCard')), await txt(p, '#woSub'));
    await p.click('#woBtn'); await pause(p); ok(T('View week'), await p.locator('#planList li').count() === 7);
    const dw = new Date().getDay() || 7;
    await p.click('#planBtn'); await p.locator('#sheet [data-s=day]').nth(dw - 1).click();
    await p.locator('#sheet label.check', { hasText: 'Leg day' }).click(); await p.selectOption('#pdT', 'run'); await p.fill('#pdM', '25'); await p.fill('#pdK', '4'); await p.click('#sheet [data-s=ok]'); await p.click('#sheet [data-s=close]'); await pause(p);
    ok(T('lifting and a run share a day'), (await txt(p, '#planList .now')).includes('Leg day + Run 25 min 4 km'), await txt(p, '#planList .now'));
    await nav(p, 'today'); ok(T('Today offers it'), await txt(p, '#woTitle') === 'Leg day' && (await txt(p, '#woMus')).includes('plus Run 25 min'));
    if (dw < 7) {
      await nav(p, 'workout'); await p.click('#planList .now button'); await p.locator('#sheet [data-s=move]').first().click(); await p.locator('#sheet [data-s=to]').first().click(); await pause(p);
      const L = await p.locator('#planList li').allTextContents(); ok(T('moving changes this week only'), L[dw].includes('Leg day') && !L[dw - 1].includes('Leg day') && (await idb(p)).plan[dw].length === 2, L);
      await nav(p, 'today'); ok(T('the run is left for today'), (await txt(p, '#woTitle')).startsWith('Run 25 min'));
      ok(T('Isaac runs on the planned card'),await p.locator('#woArt img').evaluate(async img=>{await img.decode();return img.clientWidth>0}));
      if(process.env.SHOTS)await p.screenshot({path:'/tmp/run.png'});
      await p.click('#woBtn'); await pause(p);
      ok(T('its numbers are filled in'), await p.inputValue('#cMin') === '25' && await p.inputValue('#cKm') === '4'); await p.click('#cardioForm [type=submit]'); await pause(p); await nav(p, 'today'); ok(T('done'), await txt(p, '#woTitle') === 'Workout done');
    } else console.log('skip plan: moving needs a day left in the week');
    await p.reload(); await p.waitForSelector('body.ready'); ok(T('stored'), !!(await idb(p)).plan[dw]);
    ok(T('no errors'), !c.errors.length, c.errors); await c.close();
  })());
  jobs.push((async () => {
    const T = n => 'first run: ' + n, c = await b.newContext({ viewport: { width: 390, height: 844 } }), er = []; c.on('weberror', e => er.push(String(e.error()))); const p = await c.newPage(); await p.goto(s.url); await p.waitForSelector('body.ready');
    const pick = t => p.locator('.pickc', { hasText: t }).first().click();
    ok(T('no body numbers asked'), await p.locator('#setupForm input:not([type=radio])').count() === 1);
    await pick('Over 2 years'); await p.locator('.pickc', { hasText: /^4$/ }).click(); await pick('Get stronger'); await pick('30 min'); await p.click('#suNext');
    ok(T('one explained recommendation'), await txt(p, '#suBody h2') === 'Upper Lower' && /4 days a week/.test(await txt(p, '#suBody')) && /Shortened to fit 30/.test(await txt(p, '#suBody')), await txt(p, '#suBody h2'));
    const n = await p.locator('[data-rm]').count(); await p.locator('[data-rm]').last().click(); ok(T('editable'), await p.locator('[data-rm]').count() === n - 1);
    ok(T('restore and skip stay in reach'), await p.isVisible('label[for=importFile].btn-sm') && await p.isVisible('#setupSkip'));
    await p.click('#setupForm [type=submit]'); await pause(p, 500); const d = await idb(p);
    ok(T('templates, goal and days are set'), d.templates.length === 2 && d.weekGoal === 4 && Object.keys(d.plan).join() === '1,2,4,5' && d.me.goal === 'build', d.plan);
    await p.click('.tabs [data-show=workout]'); await p.click('#progBtn'); ok(T('programmes open on Training'), await p.locator('#progList .prog').count() >= 8); 
    ok(T('no errors'), !er.length, er); await c.close();
  })());
  jobs.push((async () => {
    const T = n => 'log: ' + n, seed = seeds.active(); seed.effort = 'rir'; const c = await profile(b, s.url, { seed }), p = await c.go();
    await p.click('#woBtn'); await p.locator('#todayList [data-act=drop]').first().click(); await pause(p); let e = (await idb(p)).days[day()].ex[0];
    ok(T('a drop set is lighter and marked'), e.s.length === 5 && e.s[4].x && e.s[4].w < 72.5 && e.kg === 72.5, e.s);
    await p.locator('#todayList .dot[data-i="0"]').nth(2).click(); await pause(p); await p.locator('.effort [data-e="2-1"]').click(); await pause(p); e = (await idb(p)).days[day()].ex[0];
    ok(T('effort is stored with its set'), e.s[2].e === 1 && (await txt(p, '#todayList')).includes('1 left'));
    await p.locator('#todayList .dot[data-i="0"]').nth(3).click(); await pause(p); ok(T('no rest before a drop set'), await p.isHidden('#rest')); await p.locator('#todayList .dot[data-i="0"]').nth(4).click(); await pause(p);
    await p.click('#todayList [data-i="0"][data-act=more]'); await p.click('#sheet [data-s=targets]'); await pause(p); ok(T('the drop set doesn\'t lower the next weight'), (await txt(p, '#exNext')).includes('72.5 kg'), await txt(p, '#exNext'));
    await p.click('.exhd [data-back]'); await pause(p); await p.locator('#todayList [data-open]').first().click().catch(() => {});
    await nav(p, 'food'); await p.click('[data-addto=lunch]'); await p.fill('#foodQ', 'skyr'); await p.locator('#sheet [data-s=pick]').first().click();
    ok(T('a meal\'s + adds to that meal'), await p.getAttribute('#gM [data-v=lunch]', 'aria-pressed') === 'true'); await p.click('#sheet [data-s=ok]'); await pause(p);
    ok(T('protein from foods and quick add are told apart'), /^11 g from foods \+ 90 g quick add = 101 g/.test(await txt(p, '#pSplit')), await txt(p, '#pSplit'));
    await p.click('#foodAdd'); ok(T('recent foods come first'), (await p.locator('#foodL li').first().textContent()).includes('recent')); await p.click('#sheet [data-s=close]');
    ok(T('no errors'), !c.errors.length, c.errors); await c.close();
  })());
  jobs.push((async () => {
    const T = n => 'recovery: ' + n, seed = seeds.planned(); seed.days[day(-1)].ex = [ent('Bench press', S(6, 70, 8))]; const c = await profile(b, s.url, { seed }), p = await c.go();
    ok(T('the same muscle yesterday is explained'), (await txt(p, '#woTip')).includes('6 sets for chest yesterday'), await txt(p, '#woTip'));
    await p.click('#woTip [data-tip=other]'); ok(T('another workout is offered'), await p.locator('#sheet [data-s=go]').count() === 3); await p.click('#sheet [data-s=close]');
    await p.click('#woTip [data-tip=fine]'); ok(T('and can be overruled'), await p.isHidden('#woTip')); ok(T('no errors'), !c.errors.length, c.errors); await c.close();
    const low = seeds.planned(); low.days[day()].health = { sleep: 5 }; const c2 = await profile(b, s.url, { seed: low }), q = await c2.go(); ok(T('short sleep is explained with its number'), /5 ?h.* of sleep/i.test(await txt(q, '#woTip')), await txt(q, '#woTip')); await c2.close();
    const rest = seeds.rest(); rest.days[day()].health = { sleep: 5 }; const c3 = await profile(b, s.url, { seed: rest }), u = await c3.go(); ok(T('not on a rest day'), await u.isHidden('#woTip')); await c3.close();
    const c4 = await profile(b, s.url, { seed: seeds.planned() }), v = await c4.go(); ok(T('no reading, no tip'), await v.isHidden('#woTip')); await c4.close();
  })());
  const R = await Promise.allSettled(jobs); s.close(); for (const r of R) if (r.status === 'rejected') throw r.reason;
});
