// Merging, ids and migration, without a browser: node --test tests/
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
// the app's scripts are classic scripts sharing one scope, so they are run that way here
const ctx = vm.createContext({ console, structuredClone, localStorage: null, module: undefined });
for (const f of ['lib.js', 'store.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ctx);
const { merge3, blend, normalise, migrate, mergeCoach, eq } = vm.runInContext('({ merge3, blend, normalise, migrate, mergeCoach, eq })', ctx);
const same = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const c = x => JSON.parse(JSON.stringify(x)), D = '2026-05-01';
const base = () => normalise({ v: 2, goal: 2000, weekGoal: 3, proteinGoal: 140, days: { [D]: { water: 400, ex: [
  { id: 'a', name: 'Squat', lo: 8, hi: 12, s: [{ w: 60, r: 8, d: false }, { w: 60, r: 8, d: false }], sets: 2, reps: 8, kg: 60, done: 0 },
  { id: 'b', name: 'Bench press', lo: 8, hi: 12, s: [{ w: 50, r: 8, d: false }], sets: 1, reps: 8, kg: 50, done: 0 }], food: [{ id: 'f1', n: 'Egg', g: 60, k: 90, p: 7, c: 0, f: 6, m: 'breakfast' }] } },
  templates: [{ id: 't1', name: 'Legs', ex: [{ name: 'Squat', sets: 3, reps: 8, kg: 0 }] }] });
const both = (f, g, b = base()) => { const m = c(b), t = c(b); f(m, m.days[D]); g(t, t.days[D]); return merge3(b, m, t); };
const names = x => x.days[D].ex.map(e => e.name);

test('counters add up, never the larger total', () => {
  assert.equal(both((x, d) => { d.water += 200; }, (x, d) => { d.water += 330; }).days[D].water, 930);
  const plus = (x, d) => { d.water += 200; }; assert.equal(both(plus, plus).days[D].water, 800, 'the same amount twice counts twice');
  assert.equal(both((x, d) => { d.water -= 200; }, (x, d) => { d.water += 330; }).days[D].water, 530);
  assert.equal(both((x, d) => { d.protein = 20; }, (x, d) => { d.protein = 30; }).days[D].protein, 50);
  assert.equal(both((x, d) => { d.water = 0; }, (x, d) => { d.water = 0; }).days[D].water, 0, 'the same reset twice stays at zero');
});
test('sets ticked in two copies are both kept and the totals follow', () => {
  const r = both((x, d) => { d.ex[0].s[0].d = true; }, (x, d) => { d.ex[0].s[1].d = true; d.ex[0].s[1].r = 10; }).days[D].ex[0];
  assert.equal(r.done, 2); assert.equal(r.s[1].r, 10);
});
test('added sets on both sides stay', () => {
  const add = (x, d) => d.ex[0].s.push({ w: 60, r: 8, d: false }), r = both(add, (x, d) => { d.ex[0].s.push({ w: 65, r: 5, d: true }); }).days[D].ex[0];
  assert.equal(r.sets, 4); assert.equal(r.done, 1);
  assert.equal(both(add, add).days[D].ex[0].sets, 4, 'the same set added twice');
});
test('exercises: add, delete and reorder at the same time', () => {
  same(names(both((x, d) => { d.ex.push({ id: 'c', name: 'Plank' }); }, (x, d) => { d.ex.push({ id: 'd', name: 'Dips' }); })).sort(), ['Bench press', 'Dips', 'Plank', 'Squat']);
  same(names(both((x, d) => { d.ex.splice(0, 1); }, (x, d) => { d.ex[1].s[0].d = true; })), ['Bench press']);
  same(names(both((x, d) => { d.ex.splice(0, 1); }, (x, d) => { d.ex[0].s[0].d = true; })), ['Squat', 'Bench press'], 'an edit is never lost to a delete');
  same(names(both((x, d) => { d.ex.reverse(); }, (x, d) => { d.ex.push({ id: 'c', name: 'Plank' }); })), ['Bench press', 'Plank', 'Squat']);
});
test('the same exercise twice in one day stays two exercises', () => {
  const r = both((x, d) => { d.ex.push({ id: 'c', name: 'Squat' }); }, (x, d) => { d.ex.push({ id: 'd', name: 'Squat' }); });
  assert.equal(r.days[D].ex.length, 4);
});
test('food, templates and settings from both sides', () => {
  const r = both((x, d) => { d.food.push({ id: 'f2', n: 'Rice' }); x.goal = 2500; x.me = { name: 'Test' }; }, (x, d) => { d.food.splice(0, 1); x.templates.push({ id: 't2', name: 'Push', ex: [] }); x.me = { age: 30 }; });
  same(r.days[D].food.map(f => f.n), ['Rice']); assert.equal(r.goal, 2500); same(r.templates.map(t => t.name), ['Legs', 'Push']); same(r.me, { age: 30, name: 'Test' });
});
test('two copies that both open a new day', () => {
  const N = '2026-05-02', d = w => ({ water: w, ex: [], goal: 2000, wg: 3, pg: 140 });
  assert.equal(both(x => { x.days[N] = d(200); }, x => { x.days[N] = d(330); }).days[N].water, 530);
});
test('blend keeps object identity, so an open row still points at its exercise', () => {
  const live = base(), row = live.days[D].ex[1], set = live.days[D].ex[0].s[1];
  const next = both((x, d) => {}, (x, d) => { d.ex.unshift({ id: 'n', name: 'Plank' }); d.ex[2].note = 'ok'; });
  blend(live, c(next));
  assert.ok(eq(live, next)); assert.equal(live.days[D].ex[2], row); assert.equal(row.note, 'ok'); assert.equal(live.days[D].ex[1].s[1], set);
});
test('merging changes none of its inputs', () => { const b = base(), k = JSON.stringify(b); both((x, d) => { d.water = 1; }, (x, d) => { d.water = 2; }, b); assert.equal(JSON.stringify(b), k); });

const v1 = () => ({ goal: 8, weekGoal: 4, days: { '2025-01-05': { water: 8, ex: [{ name: 'My own lift', sets: 3, reps: 10, kg: 20 }], note: 'felt good', meas: { waist: 80 } }, '2025-01-06': { water: 3, goal: 10, ex: [] } },
  templates: [{ name: 'Old', ex: [{ name: 'Squat', sets: 3, reps: 5, kg: 60 }] }], exInfo: { 'my own lift': { m: 'back' } } });
test('v1 to v2: glasses become ml, everything else stays, twice changes nothing', () => {
  const o = v1(), once = normalise(migrate(o, '2025-02-01')), twice = normalise(migrate(c(once), '2025-02-01'));
  same(once, twice); same(o, v1(), 'the old copy is not touched');
  assert.equal(once.days['2025-01-05'].water, 1600); assert.equal(once.days['2025-01-06'].goal, 2000);
  assert.equal(once.days['2025-01-05'].note, 'felt good'); same(once.days['2025-01-05'].meas, { waist: 80 }); same(once.exInfo, o.exInfo); assert.equal(once.templates[0].name, 'Old');
});
test('a Coach backup added twice is added once', () => {
  const f = { app: 'coach-m', data: { 'w-1': { start: Date.parse('2026-04-01T10:00'), end: Date.parse('2026-04-01T11:00'), ex: [{ id: 'squat', sets: [{ w: 60, r: 8, d: true }] }] }, 'd-2026-04-01': { water: 600, food: [{ id: 'z', n: 'Egg', g: 60, k: 90, p: 7, c: 0, f: 6, m: 'lunch' }] } } };
  const x = normalise({ v: 2, goal: 2000, days: {} }); mergeCoach(x, c(f)); normalise(x); const one = c(x); mergeCoach(x, c(f)); normalise(x); same(x, one);
  assert.equal(x.days['2026-04-01'].ex.length, 1); assert.equal(x.days['2026-04-01'].food.length, 1);
});
