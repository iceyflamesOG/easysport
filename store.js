// Storage and data conversion. Everything lives on the device.
// Version 1 was localStorage['easysport-v1'], with water in glasses. It is read once and never changed or removed: it is the way back.
const GLASS = 200; // ml
const clone = x => JSON.parse(JSON.stringify(x));
const localDay = t => new Date(t).toLocaleDateString('en-CA');

function migrate(old, now = localDay(Date.now())) {
  if (old?.v === 2) return old;
  const x = clone(old);
  x.v = 2;
  const goal = x.goal ?? 8;
  for (const d of Object.values(x.days ??= {})) { d.water = (d.water ?? 0) * GLASS; d.goal = (d.goal ?? goal) * GLASS; } // a past day hits its goal exactly as before
  x.goal = Math.max(goal * GLASS, 2000); // 2-2.5 l a day from now on; a higher goal stays
  if (x.goal <= 2500) x.goalTop = 2500;
  if (x.days[now]) x.days[now].goal = x.goal;
  return x;
}

const store = {
  db: null,
  onerror: () => {},
  async load() {
    const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
    let x = null;
    try {
      this.db = await new Promise((ok, no) => {
        const r = indexedDB.open('easysport', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
      });
      x = await new Promise((ok, no) => { const r = this.db.transaction('kv').objectStore('kv').get('data'); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => no(r.error); });
      navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it
    } catch { this.db = null; }
    x ??= read('easysport-v2'); // written only where IndexedDB doesn't work
    if (x) return x;
    const v1 = read('easysport-v1');
    x = v1 ? migrate(v1) : { v: 2, goal: 2000, goalTop: 2500, days: {} };
    this.save(x);
    return x;
  },
  save(x) {
    try {
      if (!this.db) return localStorage.setItem('easysport-v2', JSON.stringify(x));
      const t = this.db.transaction('kv', 'readwrite');
      t.objectStore('kv').put(x, 'data'); // copies x now, so later edits don't slip in
      t.onerror = t.onabort = () => this.onerror();
    } catch { this.onerror(); }
  },
};

// one entry's summary fields from its sets: records, XP and charts all read these
function syncEntry(e) {
  const d = e.s.filter(q => q.d), pool = d.length ? d : e.s;
  e.sets = e.s.length; e.done = d.length;
  e.kg = Math.max(...pool.map(q => q.w)); e.reps = Math.max(...pool.filter(q => q.w === e.kg).map(q => q.r));
  return e;
}

// Adds a Coach backup ({app:'coach-m', data}) to x and returns what was added. Values already in EasySport win; nothing is removed.
function mergeCoach(x, file) {
  const D = file.data ?? { // the older Coach setup file: routines and exercises only
    custom: { list: (file.custom ?? []).map(c => ({ ...c, eq: c.equipment, cue: (c.cues ?? []).join('. ') })) }, prog: file.prog,
    ...Object.fromEntries((file.routines ?? []).map((r, i) => ['r-' + i, { name: r.name, o: i, items: (r.items ?? []).map(q => ({ id: typeof q === 'string' ? q : q.exId ?? q.id })) }])) };
  const got = { workouts: 0, days: 0, templates: 0, both: 0 };
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const MUS = { chest: 'chest', back: 'back', shoulders: 'shoulders', biceps: 'biceps', triceps: 'triceps', legs: 'quads', glutes: 'glutes', core: 'abs', forearms: 'forearms' };
  const EQ = ['barbell', 'dumbbell', 'cable', 'machine', 'bodyweight'];
  const CARD = { treadmill: 'run', 'outdoor-run': 'run', 'stationary-bike': 'bike', 'rowing-machine': 'row', 'stair-climber': 'stairs', elliptical: 'elliptical' };
  const custom = new Map((D.custom?.list ?? []).map(c => [c.id, c]));
  const info = id => {
    const c = custom.get(id), s = String(id).replace(/^[bc]:/, '');
    if (c) return { name: String(c.name || 'Exercise').slice(0, 60), kind: c.kind, c };
    if (CARD[s]) return { name: s, kind: 'cardio', type: CARD[s] };
    const l = LIB.find(q => slug(q.name) === s);
    return l ? { name: l.name, kind: l.kind } : { name: s.replace(/-/g, ' ').slice(0, 60) || 'Exercise', kind: 'w' };
  };
  const day = d => x.days[d] ??= { water: 0, ex: [], goal: x.goal, wg: x.weekGoal ?? 3, pg: x.proteinGoal ?? 140 };
  for (const c of custom.values()) {
    const k = info(c.id).name.toLowerCase(), t = {}, m = MUS[String(c.muscle).toLowerCase()], eq = String(c.eq).toLowerCase();
    if (c.kind === 'cardio' || LIB_BY.has(k) || x.exInfo?.[k]) continue;
    if (m) t.m = m; if (EQ.includes(eq)) t.eq = eq; if (['w', 'bw', 'time'].includes(c.kind)) t.kind = c.kind; if (c.cue) t.cue = String(c.cue).slice(0, 500);
    if (Object.keys(t).length) (x.exInfo ??= {})[k] = t;
  }
  for (const [id, p] of Object.entries(D.prog ?? {})) {
    const q = info(id), k = q.name.toLowerCase(), o = {};
    if (!p || q.kind === 'cardio' || x.prog?.[k]) continue;
    for (const f of ['sets', 'min', 'max', 'inc', 'rest']) if (num(p[f]) > 0) o[f] = num(p[f]);
    const g = (Array.isArray(p.grid) ? p.grid : []).map(num).filter(v => v > 0).sort((a, b) => a - b);
    if (g.length) o.grid = g; if (p.note) o.note = String(p.note).slice(0, 200);
    if (Object.keys(o).length) (x.prog ??= {})[k] = o;
  }
  const same = (a, b) => a.name.toLowerCase() === b.name.toLowerCase() && JSON.stringify(a.s) === JSON.stringify(b.s);
  const workout = w => {
    if (!w?.start || !Array.isArray(w.ex)) return;
    const d = localDay(w.start), t = day(d), had = t.ex.length > 0; let n = 0;
    for (const e of w.ex) {
      const q = info(e.id), S = Array.isArray(e.sets) ? e.sets : [];
      if (q.kind === 'cardio') {
        for (const s of S) if (s.d && num(s.r) > 0) {
          const c = { type: q.type ?? 'other', min: num(s.r) }; if (num(s.w) > 0) c.km = num(s.w);
          if (!(t.cardio ?? []).some(o => o.type === c.type && o.min === c.min && o.km === c.km)) { (t.cardio ??= []).push(c); n++; }
        }
        continue;
      }
      const set = s => ({ w: num(s.w), r: Math.max(1, Math.round(num(s.r) || num(s.t) || 1)), d: !!s.d }), main = S.filter(s => !s.wu).map(set), wu = S.filter(s => s.wu).map(set);
      if (!main.length) continue;
      const p = x.prog?.[q.name.toLowerCase()] ?? {}, o = { name: q.name, lo: p.min ?? 8, hi: Math.max(p.max ?? 12, p.min ?? 8), s: main };
      if (wu.length) o.wu = wu; if (e.ss) o.ss = true; if (w.light) o.light = true; if (e.note) o.note = String(e.note).slice(0, 500);
      const f = { easy: 1, good: 2, hard: 3 }[e.feel]; if (f) o.feel = f;
      if (t.ex.some(z => same(z, o))) continue; // already imported
      t.ex.push(syncEntry(o)); n++;
    }
    if (!n) return;
    got.workouts++; if (had) got.both++;
    if (w.end > w.start) { t.t0 = Math.min(t.t0 ?? w.start, w.start); t.t1 = Math.max(t.t1 ?? w.end, w.end); }
  };
  for (const [id, v] of Object.entries(D)) {
    if (!v || typeof v !== 'object') continue;
    if (id.startsWith('w-')) workout(v);
    else if (/^d-\d{4}-\d{2}-\d{2}$/.test(id)) {
      const t = day(id.slice(2)), was = JSON.stringify(t), have = new Set((t.food ?? []).map(f => f.id));
      for (const f of v.food ?? []) if (!have.has(String(f.id))) (t.food ??= []).push({ id: String(f.id), n: String(f.n || 'Food').slice(0, 80), g: num(f.g), k: num(f.k), p: num(f.p), c: num(f.c), f: num(f.f),
        m: ['breakfast', 'lunch', 'dinner', 'snacks'].includes(f.m) ? f.m : 'snacks' });
      t.water = Math.max(t.water, Math.round(num(v.water)));
      for (const k of ['steps', 'active', 'resting', 'rhr', 'sleep', 'deep', 'rem']) if (num(v.health?.[k]) > 0) (t.health ??= {})[k] ??= num(v.health[k]);
      if (num(v.weight) > 0) t.bw ??= num(v.weight);
      if (num(v.waist) > 0) (t.meas ??= {}).waist ??= num(v.waist);
      if (JSON.stringify(t) !== was) got.days++;
    }
  }
  if (D.active) workout(D.active);
  x.templates ??= [];
  for (const [, r] of Object.entries(D).filter(([k]) => k.startsWith('r-')).sort((a, b) => (a[1]?.o || 0) - (b[1]?.o || 0))) {
    const name = String(r?.name || 'Routine').slice(0, 60);
    if (!Array.isArray(r?.items) || x.templates.some(p => p.name.toLowerCase() === name.toLowerCase())) continue;
    x.templates.push({ name, ex: r.items.filter(i => info(i.id).kind !== 'cardio').map(i => {
      const n = info(i.id).name, p = x.prog?.[n.toLowerCase()] ?? {}, w = D.prog?.[i.id]?.w;
      return { name: n, sets: p.sets ?? 3, reps: p.min ?? 8, hi: Math.max(p.max ?? 12, p.min ?? 8), kg: num(w), ...(i.ss ? { ss: true } : {}) };
    }) });
    got.templates++;
  }
  const F = D.foods ?? {}, food = f => ({ n: String(f.n || 'Food').slice(0, 80), k: num(f.k), p: num(f.p), c: num(f.c), f: num(f.f) });
  for (const f of F.list ?? []) { const o = food(f), L = (x.foods ??= {}).list ??= []; if (!L.some(q => q.n === o.n)) L.push(o); }
  for (const m of F.meals ?? []) { const n = String(m.n || 'Meal').slice(0, 80), L = (x.foods ??= {}).meals ??= []; if (!L.some(q => q.n === n)) L.push({ n, L: (m.L ?? []).map(f => ({ ...food(f), g: num(f.g) })) }); }
  const s = D.settings ?? {}, fill = (o, k, v) => { if (v > 0) (x[o] ??= {})[k] ??= v; };
  for (const [k, f] of [['kcal', 'kcal'], ['carb', 'carb'], ['fat', 'fat'], ['steps', 'steps']]) fill('tg', k, num(s[f]));
  if (num(s.prot) > 0) x.proteinGoal ??= Math.round(num(s.prot));
  for (const k of ['age', 'height', 'act']) fill('me', k, num(s[k]));
  if (['m', 'f'].includes(s.sex)) (x.me ??= {}).sex ??= s.sex;
  if (['maintain', 'build', 'lose'].includes(s.goal)) (x.me ??= {}).goal ??= s.goal;
  if (num(s.rest) > 0) x.rest ??= num(s.rest);
  return got;
}
if (typeof module !== 'undefined') module.exports = { migrate, mergeCoach, syncEntry };
