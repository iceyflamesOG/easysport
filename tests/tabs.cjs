// Two tabs, one user: nothing either of them logs may be lost.
const { serve, profile, idb, day, ok, run } = require('./helper.cjs');
run(async b => {
  const s = await serve(), T = day();
  const water = async p => (await idb(p)).days[T]?.water ?? 0, prot = async p => (await idb(p)).days[T]?.protein ?? 0;
  const settle = p => p.waitForTimeout(250);
  {
    const c = await profile(b, s.url), A = await c.go(), B = await c.go();
    await A.click('#tilePlus'); await settle(A);
    await B.click('#tileP20'); await settle(B);
    await A.reload(); await B.reload(); await A.waitForSelector('body.ready');
    ok('A +200 ml, B +20 g, both kept after reload', await water(A) === 200 && await prot(A) === 20, [await water(A), await prot(A)]);
    await c.close();
  }
  {
    const c = await profile(b, s.url), A = await c.go(), B = await c.go();
    const add = (p, n) => p.evaluate(n => document.querySelector(`[data-w="${n}"]`).click(), n);
    await Promise.all([add(A, 200), add(B, 330)]); await settle(A);
    ok('+200 and +330 at the same moment make 530', await water(A) === 530, await water(A));
    await Promise.all([1, 2, 3, 4, 5].flatMap(() => [add(A, 200), add(B, 330)])); await settle(A);
    ok('ten more at once all count', await water(A) === 530 + 5 * 530, await water(A));
    await c.close();
  }
  {
    const c = await profile(b, s.url), A = await c.go(), B = await c.go();
    await A.click('#tilePlus'); await settle(A);
    await B.click('#tilePlus'); await B.click('#tileP20'); await settle(B);
    await A.click('#undo button'); await settle(A);
    ok('undo in A takes back only its own 200 ml', await water(A) === 200 && await prot(A) === 20, [await water(A), await prot(A)]);
    await c.close();
  }
  s.close();
});
