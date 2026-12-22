// Two made-up devices and a pretend server with the rules of sync/001_backup.sql.
const test = require('node:test'), assert = require('node:assert'), { syncOnce } = require('../sync/client.js'), { merge3 } = require('../store.js'), uid = () => crypto.randomUUID();
const server = () => { let cur = null, rev = 0; const ops = new Map(), s = { down: false, lose: false, get: () => cur, push: async (b, op, body) => { if (s.down) throw new Error('offline'); if (ops.has(op)) return { ok: true, rev }; if (b !== rev) return { ok: false, rev, current: structuredClone(cur) }; cur = structuredClone(body); ops.set(op, ++rev); if (s.lose) { s.lose = false; throw new Error('answer lost'); } return { ok: true, rev }; } }; return s; };
const device = (remote, data) => { const d = { data: structuredClone(data), state: { rev: 0, base: null } }; d.sync = () => syncOnce({ state: d.state, remote, merge: merge3, uid, keep: async () => {}, local: { get: () => d.data, set: async x => { d.data = x; } } }); return d; };
const start = () => ({ goal: 2000, templates: [], days: { '2026-01-01': { water: 200, ex: [] } } });
test('both devices keep each other\'s changes', async () => {
  const s = server(), a = device(s, start()), b = device(s, start()); await a.sync(); await b.sync();
  a.data.days['2026-01-01'].water += 200; b.data.days['2026-01-01'].water += 500; b.data.goal = 2500; s.down = true; await assert.rejects(a.sync()); await assert.rejects(b.sync()); s.down = false;
  await a.sync(); await b.sync(); await a.sync();
  assert.equal(a.data.days['2026-01-01'].water, 900); assert.deepEqual(a.data, b.data); assert.equal(s.get().goal, 2500);
});
test('a lost answer is not counted twice', async () => { const s = server(), a = device(s, start()); await a.sync(); a.data.days['2026-01-01'].water += 200; s.lose = true; await assert.rejects(a.sync()); await a.sync(); assert.equal(s.get().days['2026-01-01'].water, 400); });
test('a new device gets everything back', async () => { const s = server(), a = device(s, { ...start(), templates: [{ id: 't', name: 'Push', ex: [] }] }); await a.sync(); const n = device(s, { goal: 1111, templates: [], days: {} }); await n.sync(); assert.equal(n.data.templates.length, 1); assert.equal(n.data.goal, 2000); assert.equal(n.data.days['2026-01-01'].water, 200); });
