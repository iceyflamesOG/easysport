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

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const isPlain = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const eq = (a, b) => {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null || Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((v, i) => eq(v, b[i]));
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => eq(a[k], b[k]));
};

// ---------- merging: two open copies of the app each send only what they changed
// Things that are counted up are merged as differences, never by taking the larger total.
const COUNTER = /^days\/[^/]+\/(water|protein)$/;
// what makes a list item the same item in two copies; sets have no name, they go by position
const keysOf = (L, path) => {
  const seen = {}, by = /\/(s|wu)$/.test(path) ? null : x => x?.id ?? x?.n ?? x?.name ?? JSON.stringify(x);
  return by && L.map(x => { const k = by(x); seen[k] = (seen[k] ?? 0) + 1; return `${k}#${seen[k]}`; });
};
const LISTS = /^(templates|templates\/[^/]+\/ex|days\/[^/]+\/(ex|food|cardio)|foods\/(list|meals)|foods\/meals\/[^/]+\/L)$|\/(s|wu)$/; // other arrays (plates, grid) are one value

// b: what both copies started from, m: this copy now, t: what is stored now. Returns the result; none of the three is changed.
function merge3(b, m, t, path = '') {
  if (eq(m, b)) return t;
  if (eq(t, b)) return m; // no shortcut for m = t: two copies that each added 200 ml look the same and still make 400
  if (m === undefined) return t; // deleted here but edited there: the edit stays
  if (t === undefined) return m;
  if (COUNTER.test(path)) return Math.max(0, t + m - (b ?? 0));
  const k = path.split('/').pop();
  if (/^days\/[^/]+\/t0$/.test(path)) return Math.min(m, t);
  if (/^days\/[^/]+\/t1$/.test(path) || k === 'lastUsed') return m > t ? m : t;
  const sub = p => path ? `${path}/${p}` : p;
  if (isPlain(m) && isPlain(t)) {
    const B = isPlain(b) ? b : {}, o = {};
    for (const p of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = merge3(B[p], m[p], t[p], sub(p)); if (v !== undefined) o[p] = v; }
    return /^days\/[^/]+\/ex\/[^/]+$/.test(path) && o.s?.length ? syncEntry(o) : o;
  }
  if (Array.isArray(m) && Array.isArray(t) && LISTS.test(path)) {
    const B = Array.isArray(b) ? b : [], kb = keysOf(B, path);
    if (!kb) { // sets, by position: the shared ones are merged one by one, the ones added on either side all stay
      const out = [];
      for (let i = 0; i < B.length; i++) { const v = merge3(B[i], m[i], t[i], sub('q')); if (v !== undefined) out.push(v); }
      return [...out, ...m.slice(B.length), ...t.slice(B.length)];
    }
    const km = keysOf(m, path), kt = keysOf(t, path), of = (K, L) => new Map(K.map((k, i) => [k, L[i]])), Mb = of(kb, B), Mm = of(km, m), Mt = of(kt, t), res = new Map();
    for (const k of new Set([...kt, ...km])) { const v = merge3(Mb.get(k), Mm.get(k), Mt.get(k), sub('q')); if (v !== undefined) res.set(k, v); }
    // whoever changed the order decides it; what only the other copy has goes behind the item it stood behind there
    const both = kb.filter(k => Mm.has(k)), moved = !eq(both, km.filter(k => Mb.has(k)));
    const [lead, other] = moved ? [km, kt] : [kt, km], order = lead.filter(k => res.has(k));
    other.forEach((k, i) => {
      if (!res.has(k) || order.includes(k)) return;
      let at = -1; for (let j = i - 1; j >= 0 && at < 0; j--) at = order.indexOf(other[j]);
      order.splice(at + 1, 0, k);
    });
    return order.map(k => res.get(k));
  }
  return m;
}
// Makes target equal to src while keeping the same objects, so a row or a sheet that is open keeps pointing at the right thing
function blend(target, src) {
  if (Array.isArray(target) && Array.isArray(src)) {
    const kt = keysOf(target, '') ?? [], old = new Map(kt.map((k, i) => [k, target[i]])), positional = src.every(q => isPlain(q) && !('id' in q) && !('n' in q) && !('name' in q));
    const next = keysOf(src, '').map((k, i) => { const was = positional ? target[i] : old.get(k); return was === undefined ? src[i] : blend(was, src[i]); });
    target.length = 0; target.push(...next); return target;
  }
  if (isPlain(target) && isPlain(src)) {
    for (const k of Object.keys(target)) if (!(k in src)) delete target[k];
    for (const k of Object.keys(src)) target[k] = blend(target[k], src[k]);
    return target;
  }
  return src;
}
// Every logged exercise, food and template carries an id, so two copies can tell them apart. ref: an earlier copy to take ids from.
function ensureIds(x, ref) {
  const fill = (L, R) => { const used = new Set(L.map(e => e.id)); L.forEach((e, i) => {
    if (e.id) return;
    const was = [R?.[i], ...(R ?? [])].find(r => r?.id && !used.has(r.id) && r.name === e.name);
    used.add(e.id = was?.id ?? uid());
  }); };
  for (const [d, o] of Object.entries(x.days ?? {})) { fill(o.ex, ref?.days?.[d]?.ex); if (o.food) fill(o.food, ref?.days?.[d]?.food); }
  fill(x.templates, ref?.templates);
  return x;
}
// defaults and stamps; the same input always gives the same output
function normalise(x, ref) {
  x.templates ??= []; x.weekGoal ??= 3; x.days ??= {};
  for (const d of Object.values(x.days)) { d.goal ??= x.goal; d.wg ??= x.weekGoal; d.pg ??= x.proteinGoal ?? 140; }
  return ensureIds(x, ref);
}

// ---------- the store
// One record holds everything. Every save reads that record, adds this copy's changes and writes it back, all inside one
// IndexedDB transaction, so two open copies queue up behind each other and neither can overwrite the other.
// kv: data (the record), meta {rev, epoch, ops}, recovery {at, data} (the state before the last restore).
const LS = 'easysport-v2', LSM = 'easysport-v2-meta', HAD = 'easysport-idb'; // HAD: this browser has kept data in IndexedDB before
const store = {
  db: null, mode: 'idb', base: null, live: null, rev: 0, epoch: null, dirty: false, replacing: null, tries: [], busy: null, state: 'saved',
  onstate: () => {},  // 'saved' | 'saving' | 'failed'
  onchange: () => {}, // another copy's changes are now in the live data
  async open() {
    this.db = await new Promise((ok, no) => {
      const r = indexedDB.open('easysport', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
    });
    this.db.onclose = () => { this.db = null; }; // iOS closes it in the background; the next save opens it again
  },
  // fn(data, meta) → {data?, meta?, recovery?} to write, or nothing. Reads and writes happen in one go.
  async tx(fn) {
    if (this.mode === 'local') {
      const read = k => { const v = localStorage.getItem(k); return v ? JSON.parse(v) : undefined; };
      const work = () => {
        const out = fn(read(LS), read(LSM)) ?? {};
        if (out.recovery) { try { localStorage.setItem('easysport-recovery', JSON.stringify(out.recovery)); } catch {} }
        if (out.data) { localStorage.setItem(LS, JSON.stringify(out.data)); localStorage.setItem(LSM, JSON.stringify(out.meta)); }
        return out;
      };
      return navigator.locks ? navigator.locks.request('easysport-store', work) : work(); // without locks: one synchronous step
    }
    const go = () => new Promise((ok, no) => {
      const t = this.db.transaction('kv', 'readwrite', { durability: 'strict' }), s = t.objectStore('kv'), m = s.get('meta'), d = s.get('data');
      let out = {}, err = null;
      d.onsuccess = () => {
        try { out = fn(d.result, m.result) ?? {}; for (const k of ['data', 'meta', 'recovery']) if (out[k]) s.put(out[k], k); }
        catch (e) { err = e; try { t.abort(); } catch {} }
      };
      t.oncomplete = () => ok(out); t.onerror = t.onabort = () => no(err ?? t.error ?? new Error('aborted'));
    });
    if (this.db) { try { return await go(); } catch (e) { if (e.name !== 'InvalidStateError' && e.name !== 'UnknownError') throw e; this.db = null; } }
    await this.open();
    return go();
  },
  async load() {
    const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
    const had = localStorage.getItem(HAD);
    for (let i = 0; ; i++) {
      try { await this.open(); break; }
      catch (e) {
        if (i < (had ? 4 : 1)) { await new Promise(r => setTimeout(r, 200 * (i + 1))); continue; }
        // the data is in there but the browser can't open it right now: stop rather than start empty beside it
        if (had) throw Object.assign(new Error('locked'), { cause: e });
        this.mode = 'local'; break;
      }
    }
    const out = await this.tx((x, meta) => {
      // the first copy to get here writes; a second one opened at the same moment finds it done
      const next = x ? clone(x) : (this.mode === 'idb' && read(LS)) || (v1 => v1 ? migrate(v1) : { v: 2, goal: 2000, goalTop: 2500, days: {} })(read('easysport-v1'));
      normalise(next);
      const same = x && meta && eq(next, x);
      return { result: next, ...(same ? { was: meta } : { data: next, meta: { rev: (meta?.rev ?? 0) + 1, epoch: meta?.epoch ?? uid(), ops: meta?.ops ?? [] } }) };
    });
    if (this.mode === 'idb') { try { localStorage.setItem(HAD, '1'); } catch {} navigator.storage?.persist?.().catch(() => {}); } // ask the browser not to clear it
    const meta = out.meta ?? out.was;
    this.rev = meta.rev; this.epoch = meta.epoch; this.base = clone(out.result); this.live = clone(out.result);
    if (typeof BroadcastChannel !== 'undefined') { this.channel = new BroadcastChannel('easysport'); this.channel.onmessage = e => { if (e.data?.rev !== this.rev) this.pull(); }; }
    addEventListener('storage', e => { if (e.key === LSM) this.pull(); });
    return this.live;
  },
  // a day that was only opened, not filled in: known on both sides, so it never counts as a change
  seed(d, x) { this.base.days[d] ??= clone(x); },
  set(s) { if (s !== this.state) { this.state = s; this.onstate(s); } },
  // Saves the live data. Resolves to true once it is really on the device, false if it could not be written (it is kept and tried again).
  save(o = {}) {
    if (o.replace) this.replacing = o.replace;
    this.dirty = true;
    return this.busy ??= this.flush().finally(() => { this.busy = null; });
  },
  async flush() {
    this.set('saving');
    while (this.dirty) {
      this.dirty = false;
      const rep = this.replacing, job = { id: uid(), mine: normalise(clone(this.live)) }; // copied now, so later taps don't slip in
      blend(this.live, clone(job.mine)); // the ids just given
      try {
        const out = await this.tx((x, meta) => {
          const ops = meta?.ops ?? [], next = { rev: (meta?.rev ?? 0) + 1, epoch: meta?.epoch ?? uid(), ops: [...ops, job.id].slice(-50), at: Date.now() };
          if (rep) return { data: job.mine, meta: { ...next, epoch: uid() }, ...(x ? { recovery: { at: Date.now(), why: rep, data: x } } : {}) };
          if (!x) return { data: job.mine, meta: next };
          // a save that seemed to fail may have landed after all: then its changes are in there and don't count twice
          const from = this.tries.findLast(j => ops.includes(j.id))?.mine ?? this.base;
          return { data: normalise(merge3(from, job.mine, normalise(clone(x), from)), job.mine), meta: next };
        });
        this.tries = []; if (rep) this.replacing = null;
        this.take(job.mine, out);
        this.channel?.postMessage({ rev: this.rev });
      } catch (e) {
        this.tries.push(job); this.dirty = true; this.error = e; this.set('failed');
        return false;
      }
    }
    this.set('saved');
    return true;
  },
  // what is stored becomes the new starting point; what others added joins the live data. mine: the state this copy's data had when it was last in step
  take(mine, { data, meta }) {
    this.rev = meta.rev; this.epoch = meta.epoch; this.base = clone(data);
    if (eq(mine, data)) return;
    const next = merge3(mine, this.live, data);
    if (!eq(next, this.live)) { blend(this.live, clone(next)); this.onchange(); }
  },
  // another copy saved, or the app came back from the background
  async pull() {
    if (this.busy) { await this.busy; if (this.busy) return; }
    if (this.state === 'failed') return this.save();
    let out;
    try { out = await this.tx((x, meta) => ({ x, m: meta })); } catch { return false; }
    if (this.busy || this.dirty || !out.x || !out.m) return false;
    const x = normalise(clone(out.x), this.base);
    if (out.m.rev === this.rev && eq(x, this.base)) return true;
    const mine = clone(this.live), edited = !eq(mine, this.base);
    this.take(this.base, { data: x, meta: out.m });
    if (edited) this.save();
    return true;
  },
  // the state kept from before the last restore, or null
  async recovery() {
    if (this.mode === 'local') return JSON.parse(localStorage.getItem('easysport-recovery') || 'null');
    if (!this.db) await this.open();
    return new Promise((ok, no) => { const r = this.db.transaction('kv').objectStore('kv').get('recovery'); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => no(r.error); });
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
if (typeof module !== 'undefined') module.exports = { migrate, mergeCoach, syncEntry, merge3, blend, normalise, ensureIds, eq, clone };
