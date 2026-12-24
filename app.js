import { setupHabits, validHabits, habitProgress, habitPoints } from "./habits.js";
import { tier, ranks, rankHelmet, rankOf, setupIsaac, workoutArt } from './isaac.js';
import { setupLibrary } from './library.js';
import { setupPlan } from './plan.js';
import { setupOnboarding } from './onboarding.js';
// inline icons, Lucide-style strokes drawn here: 24 viewBox, 2 px round strokes, currentColor, no fill
const ICONS = {
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
  droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7z"/>',
  utensils: '<path d="M7 2v20M4 2v6a3 3 0 0 0 6 0V2M17 22V2c-2.5 1-4 3.5-4 7v4h4"/>',
  dumbbell: '<path d="M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12"/>',
  watch: '<circle cx="12" cy="12" r="6"/><path d="M12 9.5V12l1.5 1.5M9 6.5 9.5 2h5l.5 4.5M9 17.5l.5 4.5h5l.5-4.5"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z"/>',
  dots: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  flame: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-13-3 2-5 5-5 9-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>',
  settings: '<path d="M10.3 3h3.4l.6 2.6 1.9 1.1 2.5-.8 1.7 3-1.9 1.8v2.6l1.9 1.8-1.7 3-2.5-.8-1.9 1.1-.6 2.6h-3.4l-.6-2.6-1.9-1.1-2.5.8-1.7-3 1.9-1.8v-2.6L3.6 8.9l1.7-3 2.5.8 1.9-1.1z"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  chart: '<path d="M3 3v18h18M7 15l4-4 3 3 5-6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M10 2h4"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  scale: '<path d="M12 3v18M7 21h10M3 7h18M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
  share: '<path d="M12 3v13M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  bookmark: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  arrowL: '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  replay: '<path d="M4 4v5h5M4.6 9A8 8 0 1 1 4 13"/>',
  barbell: '<path d="M9 12h6M6 7v10M18 7v10M3 9.5v5M21 9.5v5M9 7v10M15 7v10"/>',
  apple: '<path d="M12 8c-1.5-1.5-8-2-8 4.5C4 17 7 21 9.5 21c1 0 1.5-.5 2.5-.5s1.5.5 2.5.5C17 21 20 17 20 12.5 20 6 13.5 6.5 12 8zM12 8c0-2 1-4 3.5-5"/>',
  bars: '<path d="M5 20v-6M12 20V9M19 20V4"/>',
  waves: '<path d="M2 7c2 1.5 3.5 1.5 5 0s3-1.5 5 0 3.5 1.5 5 0 3-1.5 5 0M2 13c2 1.5 3.5 1.5 5 0s3-1.5 5 0 3.5 1.5 5 0 3-1.5 5 0M2 19c2 1.5 3.5 1.5 5 0s3-1.5 5 0 3.5 1.5 5 0 3-1.5 5 0"/>',
};
const icon = (name, size = 20) => `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
// static markup names its icons with <i data-icon>; swapped once here, before the first render
document.querySelectorAll('i[data-icon]').forEach(i => {
  const t = document.createElement('template');
  t.innerHTML = icon(i.dataset.icon, +i.dataset.size || 20);
  if (i.className) t.content.firstChild.classList.add(...i.classList);
  i.replaceWith(t.content.firstChild);
});
// see store.js; the old 'easysport-v1' copy is left as it was
const data = await store.load().catch(() => {
  // never start empty beside data that is there but can't be opened right now
  document.body.innerHTML = '<main style="padding:24px 4px"><h2>Your data can\'t be opened right now</h2><p class="sub" style="margin-bottom:16px">Nothing is lost. Close other EasySport windows, then try again. If it stays like this, restart your phone.</p><button type="button" onclick="location.reload()">Try again</button></main>';
  document.body.classList.add('ready');
  return new Promise(() => {});
});
const pGoal = () => data.proteinGoal ?? 140; // not written until the user sets it
// resolves to true once the change is really stored
const save = o => { syncStarted(); return store.save(o); };
// local date, not UTC, so "today" flips at the user's midnight
const today = () => new Date().toLocaleDateString('en-CA');
// new days remember the goals in force that day (goal: water, wg: weekly workouts)
// the day being logged: null is today. Never stored, so a reload always lands on today.
let active = null;
const cur = () => active ?? today();
const day = (d = today()) => { if (!data.days[d]) store.seed(d, data.days[d] = { water: 0, ex: [], goal: data.goal, wg: data.weekGoal, pg: pGoal() }); return data.days[d]; };
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// "3×8 @ 60 kg" when every set is the same, else each one; a finished entry shows only the sets that were done
const fmt = e => {
  const u = e.s && exTag(e.name.toLowerCase()).kind === 'time' ? ' s' : '', d = e.s?.filter(q => q.d) ?? [], S = d.length ? d : e.s;
  if (!S || S.every(q => q.w === S[0].w && q.r === S[0].r)) return `${S?.length ?? e.sets}×${e.reps}${u}${e.kg ? ` @ ${e.kg} kg` : ''}`;
  return S.some(q => q.w) ? `${S.map(q => `${q.w}×${q.r}`).join(', ')} kg` : `${S.map(q => q.r).join(', ')}${u || ' reps'}`;
};
const plain = e => ({ name: e.name, sets: e.sets, reps: e.lo ?? e.reps, kg: e.kg, ...(e.hi > e.lo ? { hi: e.hi } : {}), ...(e.ss ? { ss: true } : {}) });
// Sets one by one: e.s = [{w, r, d}]. Entries logged before that have only sets/reps/kg/done, read here as equal sets.
const setsOf = e => e.s ?? Array.from({ length: e.sets }, (_, i) => ({ w: e.kg, r: e.reps, d: e.done === undefined || i < e.done }));
const split = e => { if (!e.s) { e.s = setsOf(e); e.lo ??= e.reps; e.hi ??= e.lo; } return e; };
const vol = e => e.s ? e.s.reduce((a, q) => a + (q.d ? q.w * q.r : 0), 0) : e.kg > 0 ? Math.min(e.done || 0, e.sets) * e.reps * e.kg : 0;
// Epley estimate; above 12 reps it overshoots, so those sets don't count
const orm = e => Math.max(0, ...setsOf(e).map(q => q.d && q.w > 0 && q.r >= 1 && q.r <= 12 ? q.w * (1 + q.r / 30) : 0));
// food: what was logged item by item plus the protein quick-adds
const foodSum = (x, f) => (x?.food ?? []).reduce((a, i) => a + i[f], 0);
const protOf = x => Math.round((x?.protein ?? 0) + foodSum(x, 'p'));
const litres = ml => `${Math.round(ml / 10) / 100}`;
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : 0; };
const int = n => Math.round(n).toLocaleString('en-US');
const hm = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; };
const FEELS = ['Easy', 'OK', 'Hard']; // e.feel 1-3, set once every set is ticked
// exercise tags: the user's choice (data.exInfo, per field) wins over the built-in table, which is never stored
const MUSCLES = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'quads', 'hamstrings', 'glutes', 'calves', 'abs', 'lower back', 'shins', 'serratus', 'abductors', 'adductors', 'obliques'];
const EQUIP = ['barbell', 'dumbbell', 'machine', 'cable', 'bodyweight', 'kettlebell', 'other'];
const EX_DEFAULT = { // lowercase name: [muscle, equipment]
  'bench press': ['chest', 'barbell'], 'incline dumbbell press': ['chest', 'dumbbell'], 'push-up': ['chest', 'bodyweight'],
  'overhead press': ['shoulders', 'barbell'], 'lateral raise': ['shoulders', 'dumbbell'], 'face pull': ['shoulders', 'cable'],
  'dips': ['triceps', 'bodyweight'], 'tricep pushdown': ['triceps', 'cable'], 'skull crusher': ['triceps', 'barbell'],
  'barbell row': ['back', 'barbell'], 'pull-up': ['back', 'bodyweight'], 'chin-up': ['back', 'bodyweight'],
  'lat pulldown': ['back', 'cable'], 'cable row': ['back', 'cable'], 'shrug': ['back', 'dumbbell'], 'deadlift': ['lower back', 'barbell'],
  'bicep curl': ['biceps', 'dumbbell'], 'hammer curl': ['biceps', 'dumbbell'],
  'squat': ['quads', 'barbell'], 'front squat': ['quads', 'barbell'], 'leg press': ['quads', 'machine'],
  'leg extension': ['quads', 'machine'], 'lunge': ['quads', 'dumbbell'], 'romanian deadlift': ['hamstrings', 'barbell'],
  'leg curl': ['hamstrings', 'machine'], 'hip thrust': ['glutes', 'barbell'], 'sumo deadlift': ['glutes', 'barbell'],
  'calf raise': ['calves', 'machine'], 'plank': ['abs', 'bodyweight'], 'crunch': ['abs', 'bodyweight'],
  'goblet squat': ['quads', 'dumbbell'], 'dumbbell row': ['back', 'dumbbell'], 'dumbbell bench press': ['chest', 'dumbbell'],
  'step-up': ['quads', 'dumbbell'], 'glute bridge': ['glutes', 'bodyweight'],
};
const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];
const HEALTH = ['steps', 'active', 'resting', 'rhr', 'sleep', 'deep', 'rem']; // day.health, each optional
const MEAS = ['waist', 'chest', 'arm', 'thigh']; // day.meas, each optional, in cm
// day.cardio: [{type, min, km?}]. Pace (min/km) for foot and water sports, speed for the bike.
const CARDIO = { run: 'Run', walk: 'Walk', bike: 'Bike', swim: 'Swim', row: 'Row', elliptical: 'Elliptical', stairs: 'Stairs', other: 'Other' };
const CARDIO_ICON = { bike: 'bike', swim: 'waves', row: 'waves' };
const cardioText = c => {
  const parts = [CARDIO[c.type], `${c.min} min`];
  if (c.km) {
    parts.push(`${c.km} km`);
    if (c.type === 'bike') parts.push(`${Math.round(c.km / (c.min / 60) * 10) / 10} km/h`);
    else if (!['other', 'elliptical', 'stairs'].includes(c.type)) { const sec = Math.round(c.min * 60 / c.km); parts.push(`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')} /km`); }
  }
  return parts.join(' · ');
};
// an entry counts once a set is ticked. done 0: planned, or unticked again. No done at all: saved by an older version, always counts.
const lifted = e => e.done === undefined || e.done > 0;
// a workout day: something lifted, or cardio. Places that ask "is anything here?" look at ex itself, so a plan doesn't vanish.
const worked = x => !!x && (x.ex.some(lifted) || x.cardio?.length > 0);
// A started template counts as done once one of its exercises is lifted that day. Starts wait in a UI key outside data and
// backups, newest first, with the date the template had before, so unticking gives that date back.
const started = () => JSON.parse(localStorage.getItem('easysport-started') || '[]');
const startedTpl = s => data.templates[s.i]?.name === s.n ? data.templates[s.i] : data.templates.find(p => p.name === s.n);
const shares = (p, x) => !!x && p.ex.some(a => x.ex.some(e => lifted(e) && e.name.toLowerCase() === a.name.toLowerCase()));
function syncStarted() { // runs on every save
  for (const s of started()) {
    const p = startedTpl(s);
    if (!p) continue;
    if (shares(p, data.days[s.d])) { if (!(p.lastUsed > s.d)) p.lastUsed = s.d; } // an old day doesn't make the template look older
    else if (p.lastUsed === s.d) { if (s.was) p.lastUsed = s.was; else delete p.lastUsed; }
  }
}
const exTag = k => {
  const u = data.exInfo?.[k], l = LIB_BY.get(k) ?? LIB_BY.get(ALIAS[k]), eq = u?.eq ?? EX_DEFAULT[k]?.[1] ?? l?.eq;
  return { m: u?.m ?? EX_DEFAULT[k]?.[0] ?? l?.m, eq, kind: u?.kind ?? l?.kind ?? (eq === 'bodyweight' ? 'bw' : 'w'), cue: u?.cue ?? l?.cue };
};
// plates per side, greedy, in hundredths of a kg so 1.25 adds up exactly
const barKg = () => data.bar ?? 20;
const plateSet = () => data.plates ?? [25, 20, 15, 10, 5, 2.5, 1.25];
const plates = kg => {
  let side = Math.round((kg - barKg()) * 50); const out = [];
  if (side <= 0) return 'Just the bar';
  for (const p of plateSet().map(v => Math.round(v * 100))) while (side >= p) { out.push(p / 100); side -= p; }
  return side ? 'Not exact with your plates' : `Per side: ${out.join(' + ')}`;
};
// warm-up sets for a work weight: bar ×10, then 50/70/85 % rounded to 2.5, dropping any not between the bar and the work weight
const warmup = kg => [[barKg(), 10], ...[[0.5, 5], [0.7, 3], [0.85, 1]].map(([f, r]) => [Math.round(kg * f / 2.5) * 2.5, r])
  .filter(([w]) => w > barKg() && w < kg)];
const daysSince = d => Math.round((new Date(today() + 'T12:00') - new Date(d + 'T12:00')) / 864e5);
const since = d => {
  const n = daysSince(d);
  return n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
};
const ago = d => d ? 'last done ' + since(d) : 'never done';
// a record beats every earlier entry for that name (oldest day first, then order within the day);
// weighted entries compare kg, bodyweight entries (kg 0) compare reps, and the two groups never mix
const records = () => {
  const best = {}, prs = new Set();
  prs.firsts = new Set(); // first log in its group: a record, but nothing was beaten
  for (const d of Object.keys(data.days).sort()) for (const e of data.days[d].ex) if (lifted(e)) {
    const w = e.kg > 0, v = w ? e.kg : e.reps, k = e.name.toLowerCase() + (w ? '|kg' : '|bw');
    if (v > 0 && v > (best[k] ?? 0)) { if (!(k in best)) prs.firsts.add(e); best[k] = v; prs.add(e); }
  }
  return prs;
};
let rows = []; // the exercises as last drawn: a button means the exercise it was drawn for, even if another tab changed the list since
let editing = null, undo = null; // the entry object being edited; the last deleted {e, i, d}
let openEx = null, addOpen = false; // on Log: the entry opened besides the current one; whether the add form is unfolded
function resetForm() {
  editing = null;
  $('exSubmit').textContent = 'Add'; $('exCancel').hidden = true;
  $('exName').value = ''; $('exKg').value = ''; $('exHint').textContent = '';
  plateLine();
}

// date maths on local YYYY-MM-DD strings; noon keeps daylight-saving shifts from changing the day
const addDays = (d, n) => { const x = new Date(d + 'T12:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('en-CA'); };
const monday = d => addDays(d, -((new Date(d + 'T12:00').getDay() + 6) % 7));
const workedOut = d => worked(data.days[d]);
// every day is stamped (see normalise in store.js); the fallback only covers days that don't exist yet
const waterHit = d => (data.days[d]?.water ?? 0) >= (data.days[d]?.goal ?? data.goal);
const weekCount = mon => [0, 1, 2, 3, 4, 5, 6].filter(i => workedOut(addDays(mon, i))).length;
const weekGoalOf = mon => [0, 1, 2, 3, 4, 5, 6].map(i => data.days[addDays(mon, i)]?.wg).filter(Boolean).at(-1) ?? data.weekGoal;
// milestones: one-off celebrations. The highest level shown per kind lives in its own key, outside data and backups.
const MILES = { w: [10, 25, 50, 100, 250, 500], s: [100, 500, 1000, 5000], g: [30, 100, 365] };
const MILE_TEXT = { w: 'workouts', s: 'sets ticked', g: 'water-goal days' };
const levels = () => { // one pass: workouts, sets ticked and water-goal days, each turned into the highest milestone reached
  const n = { w: 0, s: 0, g: 0 };
  for (const [d, x] of Object.entries(data.days)) { if (worked(x)) n.w++; for (const e of x.ex) n.s += e.done || 0; if (waterHit(d)) n.g++; }
  for (const k in n) n[k] = MILES[k].findLast(m => m <= n[k]) ?? 0;
  return n;
};
const seedMiles = () => localStorage.setItem('easysport-milestones', JSON.stringify(levels()));
// first run: past totals count as already celebrated
if (!localStorage.getItem('easysport-milestones')) seedMiles();
// called only from rewards(), after a user action that can raise a total; returns the toast text, if any
function milestones() {
  const seen = JSON.parse(localStorage.getItem('easysport-milestones') || '{}'), now = levels();
  const hit = Object.keys(now).filter(k => now[k] > (seen[k] ?? 0));
  if (!hit.length) return '';
  for (const k in now) seen[k] = Math.max(seen[k] ?? 0, now[k]); // never down, so untick and retick doesn't toast twice
  localStorage.setItem('easysport-milestones', JSON.stringify(seen));
  const k = hit.reduce((a, b) => now[b] > now[a] ? b : a); // several at once: one toast, for the biggest number
  return `${now[k].toLocaleString('en-US')} ${MILE_TEXT[k]}!`;
}
// full weeks back from last week, plus this week once it already hit the goal; weeks come from tally(), one pass instead of 14 date parses a week
const weekStreak = weeks => {
  const hit = w => weeks[w]?.c >= weeks[w]?.g, cw = Math.floor((dn(today()) + 3) / 7);
  let n = hit(cw) ? 1 : 0;
  for (let w = cw - 1; hit(w); w--) n++;
  return n;
};
const waterStreak = () => {
  let n = waterHit(today()) ? 1 : 0;
  for (let d = addDays(today(), -1); waterHit(d); d = addDays(d, -1)) n++;
  return n;
};
let calMonth = new Date(); calMonth.setDate(1);
let dayOpen = false; // the exercise list on that card
let calWeek = monday(today()); // the Monday of the week shown on Progress; null: the whole month
let calDay = today(); // the calendar day shown in the card under it
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

const TABS = ['today', 'workout', 'food', 'history', 'athlete'];
function show(tab) {
  document.querySelectorAll('[data-tab]').forEach(s => s.hidden = s.dataset.tab !== tab);
  document.body.dataset.page = tab; // the sideways layout differs per screen
  document.body.classList.toggle('setup', tab === 'setup'); // the welcome screen has no header or tabs
  const home = { library: 'workout', exercise: 'workout', log: 'workout', water: 'today', recovery: 'today', year: 'history', settings: 'athlete' }[tab] ?? tab; // the tab an inner screen belongs to
  document.querySelectorAll('[data-show]').forEach(b => b.dataset.show === home ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  if(home==='athlete') $('rankChip').setAttribute('aria-current','page');
  else $('rankChip').removeAttribute('aria-current');
  // inner screens (water, log, settings, exercise) aren't remembered, so ← Back and a reload land on the last real tab
  if (TABS.includes(tab)) sessionStorage.setItem('easysport-tab', tab);
  if (addOpen && tab !== 'log' && tab !== 'exercise') { addOpen = false; addUI(); }
  scrollTo(0, 0);
  restClock();
  if (tab !== 'exercise') lib.stop();
  if (tab === 'settings') lib.storage();
  if (!document.body.classList.contains('ready') || ['log', 'history', 'athlete', 'year', 'recovery', 'settings', 'library', 'exercise', 'workout'].includes(tab)) render(); // those screens are only drawn while shown; the note is saved without a render, so the day card catches up here
  else if (tab === 'food') renderFood(day(cur()));
}

// Rest clock: counts down to a stored end time, so it stays right after the phone sleeps or the app reloads.
const REST = 'easysport-rest'; // UI state: {end, start}
const restLen = e => data.prog?.[e.name.toLowerCase()]?.rest ?? data.rest ?? 120;
let restState = JSON.parse(localStorage.getItem(REST) || 'null');
const setRest = end => { restState = end ? { end, start: Date.now() } : null; if (end) localStorage.setItem(REST, JSON.stringify(restState)); else localStorage.removeItem(REST); };
function tickRest() {
  const t = data.days[today()], left = restState ? Math.ceil((restState.end - Date.now()) / 1000) : 0;
  // gone 10 minutes after the rest ended, or once nothing is left to do
  const running = !active && !!restState && left > -600 && !!t && !!currentEx(t), on = onLog() && running;
  $('rest').hidden = !on;
  document.body.classList.toggle('resting', on);
  wake(); // every second on Log, and after each render, screen change or return to the app
  const a = Math.abs(left), clock = `${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`, line = left > 0 ? `Rest ${clock}` : `Rest over · ${clock} ago`;
  $('woRest').hidden = !running; $('woRest').textContent = running ? line : '';
  if (!running) return;
  const duration = restState.end - restState.start;
  const remaining = duration > 0 ? Math.max(0, Math.min(1, (restState.end-Date.now())/duration)) : 0;
  $('rest').style.setProperty('--remaining', remaining*100+'%');
  $('restText').textContent = line;
  if (left <= 0 && !restState.rang) { restState.rang = true; if (left > -3) beep(); }
}
// Safari allows sound only after a tap: ticking a set wakes the audio
let audio = null;
const unlockSound = () => { if (data.sound === 'off') return; try { audio ??= new (window.AudioContext ?? window.webkitAudioContext)(); audio.resume(); } catch {} };
function beep() {
  if (data.sound === 'off' || !audio) return;
  try {
    for (const at of [0, .22, .44]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + at); o.stop(audio.currentTime + at + .12);
    }
  } catch {}
}
$('rest').onclick = e => {
  const b = e.target.closest('[data-r]');
  if (b && restState) { setRest(+b.dataset.r ? Math.max(Date.now(), restState.end) + b.dataset.r * 1000 : 0); tickRest(); }
};
const onLog = () => !$('logCard').hidden;
// keep the screen on: only mid-workout today, on Log, visible, and tapped in the last 15 minutes
let lock = null, lockBusy = false, lastTap = Date.now();
const wantLock = () => {
  const t = data.days[today()];
  return !active && onLog() && !document.hidden && Date.now() - lastTap < 9e5 && !!t && t.ex.some(e => e.done > 0) && !!currentEx(t);
};
async function wake() {
  if (lockBusy) return; // one request or release at a time, so there are never two locks; the loop catches changes made meanwhile
  lockBusy = true;
  try {
    while (wantLock() !== !!lock) {
      if (lock) { const l = lock; lock = null; await l.release(); }
      else { const l = lock = await navigator.wakeLock.request('screen'); l.addEventListener('release', () => { if (lock === l) lock = null; }); }
    }
  } catch {} // not supported or refused (low battery): the screen just sleeps as usual
  lockBusy = false;
}
document.addEventListener('pointerdown', () => { lastTap = Date.now(); wake(); });
let restTimer = null;
// ticks once a second only while the Log screen is on screen
function restClock() {
  clearInterval(restTimer);
  restTimer = !document.hidden && (onLog() || document.body.dataset.page === 'today') ? setInterval(tickRest, 1000) : null;
  tickRest();
}
const minutes = (a, b) => Math.round((b - a) / 60000);
// "so far" only mid-workout (sets left, last tick within the rest cutoff); otherwise the finished first-to-last-tick length
// '' when a finished workout is under a minute (a single tick), so callers fall back to other text
const workoutLen = (t, setsLeft) => setsLeft && Date.now() - t.t1 <= 600000
  ? `${minutes(t.t0, Date.now())} min so far` : minutes(t.t0, t.t1) >= 1 ? `${minutes(t.t0, t.t1)} min workout` : '';

// XP, levels and badges are derived from history on every call, never stored: nothing to farm, nothing to repair
const dn = s => Date.UTC(s.slice(0, 4), s.slice(5, 7) - 1, s.slice(8, 10)) / 864e5; // day number without Date parsing
// one pass over the days in [from, to]: XP parts, badge inputs and the year-in-review numbers
function tally(prs, from = '0', to = '9999') {
  const n = { w: 0, r: 0, g: 0, p: 0, k: 0, early: 0, full: 0, sets: 0, kg: 0, heavy: 0, mins: 0, best: 0, cs: 0, ckm: 0, wd: [], months: {}, lifts: {} };
  const weeks = {};
  for (const d of Object.keys(data.days).sort()) {
    if (d < from) continue;
    if (d > to) break;
    const x = data.days[d], wk = weeks[Math.floor((dn(d) + 3) / 7)] ??= { c: 0, g: data.weekGoal }; // Monday-based weeks
    if (x.wg) wk.g = x.wg; // same rule as weekGoalOf: the week's last stamp
    if (waterHit(d)) n.g++;
    if (protOf(x) >= (x.pg ?? pGoal())) n.p++;
    if (!worked(x)) continue;
    n.w++; wk.c++; n.wd.push(dn(d));
    for (const c of x.cardio ?? []) { n.cs++; n.ckm += c.km ?? 0; }
    n.months[d.slice(0, 7)] = (n.months[d.slice(0, 7)] ?? 0) + 1;
    if (x.t0 && new Date(x.t0).getHours() < 7) n.early++;
    if (x.t0 && x.t1 - x.t0 >= 6e4 && x.t1 - x.t0 < 4 * 36e5) n.mins += minutes(x.t0, x.t1); // the History length rule
    if (x.ex.length && x.ex.every(e => (e.done || 0) >= e.sets)) n.full++; // Iron Will: strength days only
    for (const e of x.ex) if (lifted(e)) {
      const done = Math.min(e.done || 0, e.sets), l = n.lifts[e.name.toLowerCase()] ??= { name: e.name, s: 0 };
      n.sets += done;
      n.kg += vol(e);
      n.heavy = Math.max(n.heavy, e.kg);
      if (prs.has(e) && !prs.firsts.has(e)) n.r++;
      if (l.last !== d) { l.last = d; l.s++; } // sessions with this exercise
      if (e.kg > 0) { // best kg of the first and of the latest weighted session
        l.d0 ??= d; if (l.d0 === d) l.k0 = Math.max(l.k0 ?? 0, e.kg);
        if (l.d1 !== d) { l.d1 = d; l.k1 = 0; } l.k1 = Math.max(l.k1, e.kg);
      }
    }
  }
  let run = 0, hit;
  for (const w of Object.keys(weeks).map(Number).sort((a, b) => a - b)) {
    const ok = weeks[w].c >= weeks[w].g;
    if (ok) { n.k++; run = hit === w - 1 ? run + 1 : 1; hit = w; n.best = Math.max(n.best, run); }
  }
  n.ckm = Math.round(n.ckm * 10) / 10;
  n.kg = Math.round(n.kg); // 2.5 kg plates leave halves; shown as whole kg
  n.habits = habitProgress(data.habits, today(), from, to);
  n.xp = n.habits.xp + n.w * 100 + n.r * 75 + n.g * 25 + n.p * 25 + n.k * 250;
  n.weeks = weeks;
  return n;
}
// XP to reach level L = 350·(L−1)^1.6: 3 workouts a week + most water days earn ~40–47k XP a year ≈ Lv 20–22 after 1 year, ≈ Lv 45–52 after 4
const need = L => Math.round(350 * (L - 1) ** 1.6);
const levelOf = xp => { let L = Math.floor((xp / 350) ** (1 / 1.6)) + 1; while (need(L + 1) <= xp) L++; while (L > 1 && need(L) > xp) L--; return L; };
const RARITY = { Mythic: 'var(--mythic)', Legendary: 'var(--legend)', Epic: 'var(--epic)', Rare: 'var(--water-text)', Common: 'var(--common)' }; // rarest first, as text colours
const RARITY_DARK = { Mythic: '#F87171', Legendary: '#E3BC4A', Epic: '#C084FC', Rare: '#60A5FA', Common: '#A1A1AA' }; // the share card is always dark
const RARE = Object.keys(RARITY);
const badges = n => {
  const wd = n.wd, months = Object.keys(n.months).length;
  // back after 21+ empty days, then 4 workouts within 28 days of the return
  const back = wd.some((v, i) => i && v - wd[i - 1] > 21 && wd[i + 3] - v < 28);
  return [
    ['first', 'First Workout', '🏋', 'Common', '1 workout', n.w, 1],
    ['routine', 'Daily Ritual', '✓', 'Common', 'Log a habit on 5 different days', n.habits.count, 5],
    ['distance', 'Going Places', '🏃', 'Rare', 'Log 50 km of cardio', n.ckm, 50],
    ['rhythm', 'In Rhythm', '📆', 'Epic', 'Log a habit on 30 different days', n.habits.count, 30],
    ['early', 'Early Bird', '🌅', 'Rare', '5 workouts started before 07:00', n.early, 5],
    ['club', '100 kg Club', '💪', 'Rare', 'Lift 100 kg', n.heavy, 100],
    ['hydra', 'Hydrated', '💧', 'Rare', '100 water-goal days', n.g, 100],
    ['pro', 'Protein Pro', '🥩', 'Rare', '30 protein-goal days', n.p, 30],
    ['fire', 'On Fire', '🔥', 'Rare', 'An 8-week streak', n.best, 8],
    ['will', 'Iron Will', '🛡️', 'Epic', '25 workouts with every set ticked', n.full, 25],
    ['rec', 'Record Breaker', '🏆', 'Epic', 'Beat 25 records', n.r, 25],
    ['cent', 'Century Club', '💯', 'Epic', '100 workouts', n.w, 100],
    ['back', 'Comeback Champion', '🔁', 'Epic', 'After 3+ weeks off, 4 workouts within 4 weeks', +back, 1],
    ['year', 'One Year Strong', '📅', 'Epic', 'A year from first to latest workout, in 12 different months', months, 12,
      months >= 12 && wd.at(-1) - wd[0] >= 365],
    ['king', 'Consistency King', '👑', 'Legendary', 'A 26-week streak', n.best, 26],
    ['mil', 'Iron Million', '⚙️', 'Mythic', '1,000,000 kg moved', n.kg, 1e6],
  ].map(([id, name, emoji, rarity, req, have, goal, ok = have >= goal]) => ({ id, name, emoji, rarity, req, have, goal, ok }));
};
const medalIcons = {
  first:'dumbbell', routine:'check', distance:'timer', rhythm:'calendar', early:'watch',
  club:'barbell', hydra:'droplet', pro:'utensils', fire:'flame', will:'award', rec:'trophy',
  cent:'bars', back:'replay', year:'calendar', king:'trophy', mil:'scale'
};
function renderRanks(lv,xp) {
  const i = tier(lv), next = ranks[i+1];
  $('xpTotal').textContent = int(xp)+' XP';
  $('rankChip').style.setProperty('--earned', ((xp-need(lv))/(need(lv+1)-need(lv))*360)+'deg');
  $('rankChip').setAttribute('aria-description', 'Level '+lv+' · '+int(xp)+' XP');
  if ($('athlete').hidden) return;
  const title = next ? 'Next rank · '+next[1] : 'Legend · Highest rank';
  const subtitle = next ? int(need(next[0])-xp)+' XP to level '+next[0] : 'All nine armor tiers unlocked';
  const fraction = next ? (xp-need(ranks[i][0]))/(need(next[0])-need(ranks[i][0])) : 1;
  $('rankPath').innerHTML = `<div class="row spread"><b>${title}</b><span>${i+1} / ${ranks.length}</span></div>
    <div class="rankSteps" aria-hidden="true">${ranks.map(([,name],j)=>`<i class="${j<=i?'earned':''}" title="${name}"></i>`).join('')}</div>
    <div class="sub">${subtitle}</div>`;
  $('rankPath').style.setProperty('--toward',fraction*100+'%');
}
let badgeFilter='all';
function renderBadges(bs) {
  const unlocked = bs.filter(b=>b.ok).length;
  $('badgeCount').textContent = unlocked+' / '+bs.length;
  for (const button of $('badgeFilters').children) button.setAttribute('aria-pressed',button.dataset.filter===badgeFilter);
  const ratio = b => Math.min(1,b.have/b.goal);
  const list = bs.filter(b=>badgeFilter==='all'||b.ok===(badgeFilter==='open'))
    .sort((a,b)=>Number(b.ok)-Number(a.ok)||(a.ok ? RARE.indexOf(a.rarity)-RARE.indexOf(b.rarity) : ratio(b)-ratio(a)));
  $('badgeWall').innerHTML = list.map(b=>{
    const unit = b.id==='distance' ? ' km' : b.id==='club'||b.id==='mil' ? ' kg' : b.id==='year' ? ' months' : '';
    const count = v => v.toLocaleString('en-US',{maximumFractionDigits:1});
    const progress = b.id==='year' && !b.ok && b.have>=12 ? '12 months logged · One year required' :
      count(Math.min(b.have,b.goal))+' / '+count(b.goal)+unit;
    return `<article class="badge${b.ok?'':' locked'}" style="--metal:${RARITY[b.rarity]}">
      <div class="medal" aria-hidden="true">${icon(medalIcons[b.id],25)}</div>
      <span class="rar">${b.rarity}</span><b>${b.name}</b>
      <p class="sub">${b.req}</p>
      <div class="badgeProgress">${b.ok ? icon('check',16)+' Unlocked' : icon('lock',14)+' <span class="sr">Locked </span>'+progress}</div>
      <div class="bar" aria-hidden="true"><i style="width:${100*ratio(b)}%"></i></div></article>`;
  }).join('') || `<p class="sub" style="grid-column:1/-1">${unlocked?'All achievements unlocked.':'Complete your first workout to earn a medal.'}</p>`;
}
$('badgeFilters').onclick = e => {
  const b=e.target.closest('[data-filter]');
  if (!b) return;
  badgeFilter=b.dataset.filter;
  renderBadges(badges(tally(records())));
};
// UI keys outside data and backups, like the milestones: seeded silently so loading or importing never toasts
const seedRewards = () => {
  const n = tally(records());
  localStorage.setItem('easysport-level', levelOf(n.xp));
  localStorage.setItem('easysport-badges', JSON.stringify(badges(n).filter(b => b.ok).map(b => b.id)));
};
if (!localStorage.getItem('easysport-level') || !localStorage.getItem('easysport-badges')) seedRewards();
else {
  // Credit existing logs without celebrating past milestones on the next unrelated tap.
  const seen = new Set(JSON.parse(localStorage.getItem('easysport-badges')));
  const before = seen.size;
  for (const b of badges(tally(records()))) if (b.ok && ['routine','rhythm','distance'].includes(b.id)) seen.add(b.id);
  if (seen.size !== before) localStorage.setItem('easysport-badges',JSON.stringify([...seen]));
}
// after a user action: at most one toast, level/rank > badge > record (text) > milestone; every key moves on, so none repeats
function rewards(text) {
  const n = tally(records()), L = levelOf(n.xp), was = +localStorage.getItem('easysport-level') || L;
  const seen = JSON.parse(localStorage.getItem('easysport-badges') || '[]');
  const got = badges(n).filter(b => b.ok && !seen.includes(b.id)).sort((a, b) => RARE.indexOf(a.rarity) - RARE.indexOf(b.rarity));
  localStorage.setItem('easysport-level', Math.max(L, was)); // the highest shown, so undo and redo don't toast twice
  localStorage.setItem('easysport-badges', JSON.stringify([...seen, ...got.map(b => b.id)]));
  const mile = milestones();
  const msg = (L > was && (rankOf(L) !== rankOf(was) ? `New rank: ${rankOf(L)}!` : `Level ${L}!`)) ||
    (got[0] && `Badge unlocked: ${got[0].name}`) || text || mile;
  if (msg) celebrate(msg, L > was ? L : 0);
}
// the record toast for an entry of the logged day, or ''. Shown ones are remembered in a UI key, so a retick stays quiet.
function newRecord(x) {
  const prs = records();
  if (!prs.has(x) || prs.firsts.has(x)) return ''; // a first log isn't a beaten best
  const v = x.kg > 0 ? `${x.kg} kg` : `${x.reps} reps`, id = `${cur()}|${x.name.toLowerCase()}|${v}`;
  const shown = JSON.parse(localStorage.getItem('easysport-records') || '[]');
  if (shown.includes(id)) return '';
  localStorage.setItem('easysport-records', JSON.stringify([...shown, id].slice(-50)));
  return `New record: ${x.name} ${v}`;
}
// Attributes: plain counts from the log, each shown with its formula. Windows never reach back before the first logged day.
function attributes(st) {
  const has = x => x.water || worked(x) || protOf(x), keys = Object.keys(data.days).filter(d => has(data.days[d])).sort(), out = [];
  if (!keys.length) return out;
  const nT = dn(today()), first = dn(keys[0]), pct = (a, b) => Math.round(a / b * 100);
  const cw = Math.floor((nT + 3) / 7), nw = Math.min(12, cw - Math.floor((first + 3) / 7));
  if (nw > 0) {
    let hit = 0;
    for (let w = cw - nw; w < cw; w++) if (st.weeks[w]?.c >= st.weeks[w]?.g) hit++;
    out.push({ name: 'Discipline', v: pct(hit, nw), how: `${hit} of the last ${plural(nw, 'complete week')} hit the weekly goal` });
  }
  const nd = Math.min(28, nT - first), past = Array.from({ length: Math.max(nd, 0) }, (_, i) => addDays(today(), -1 - i));
  if (nd > 0) {
    const h = past.filter(waterHit).length;
    out.push({ name: 'Hydration', v: pct(h, nd), how: `${h} of the last ${plural(nd, 'day')} hit the water goal (today not counted)` });
    if (past.some(d => protOf(data.days[d]) > 0)) {
      const p = past.filter(d => protOf(data.days[d]) >= (data.days[d]?.pg ?? pGoal())).length;
      out.push({ name: 'Nutrition', v: pct(p, nd), how: `${p} of the last ${plural(nd, 'day')} hit the protein goal (today not counted)` });
    }
  }
  const lifts = {};
  let min = 0, cardio = false;
  for (const d of keys) {
    const x = data.days[d], ago = nT - dn(d);
    for (const c of x.cardio ?? []) { cardio = true; if (ago >= 0 && ago < 28) min += c.min; }
    for (const e of x.ex) if (e.kg > 0 && lifted(e)) {
      const l = lifts[e.name.toLowerCase()] ??= { s: 0, then: 0, now: 0 };
      l.name = e.name;
      if (l.last !== d) { l.last = d; l.s++; }
      if (e.reps < 1 || e.reps > 12) continue; // the exercise page's Epley rule
      const v = e.kg * (1 + e.reps / 30);
      if (ago >= 0 && ago < 28) l.now = Math.max(l.now, v); else if (ago >= 56 && ago < 84) l.then = Math.max(l.then, v);
    }
  }
  if (cardio) out.push({ name: 'Endurance', v: Math.min(100, pct(min, 600)), how: `${Math.round(min)} of 600 cardio minutes in the last 28 days (150 a week)` });
  const top = Object.values(lifts).sort((a, b) => b.s - a.s).slice(0, 3).filter(l => l.then && l.now);
  if (top.length) out.push({ name: 'Strength', trend: true, v: Math.round(top.reduce((s, l) => s + (l.now / l.then - 1) * 100, 0) / top.length),
    how: `Average est. 1RM change of ${top.map(l => esc(l.name)).join(', ')}: best of the last 4 weeks vs 9–12 weeks ago` });
  return out;
}

// Share cards: drawn on the device and shared only on a tap. They may be posted publicly, so performance only: never notes, body weight or measurements.
let shareYear = null, shareAth = null; // what the Year and Profile screens last showed, set by render()
function drawCard(kind) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1080; c.height = 1350;
  const font = (w, px) => g.font = `${w} ${px}px -apple-system, system-ui, sans-serif`;
  // text at x,y; shrinks to fit max
  const text = (t, x, y, w, px, color, max = 920, align = 'left') => {
    t = String(t); font(w, px);
    while (g.measureText(t).width > max && px > 18) font(w, px -= 2);
    g.textAlign = align; g.fillStyle = color; g.fillText(t, x, y);
    return g.measureText(t).width;
  };
  const box = (x, y, w, h, rad, color) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, rad); g.fill(); };
  const tile = (x, y, w, h) => { box(x, y, w, h, 28, '#2A2F38'); box(x + 2, y + 2, w - 4, h - 4, 26, '#15181D'); };
  const TEXT = '#F5F7FA', MUTED = '#A4ADBA', LIME = '#C4F042'; // always the dark palette, whatever the app's theme
  box(0, 0, 1080, 1350, 0, '#0B0D10');
  g.fillStyle = LIME; for (const x of [80, 106]) { g.beginPath(); g.moveTo(x + 14, 84); g.lineTo(x + 26, 84); g.lineTo(x + 12, 120); g.lineTo(x, 120); g.fill(); }
  text('EasySport', 146, 120, 'italic 800', 46, TEXT);
  const stat = (x, y, h, [k, v, sub]) => {
    tile(x, y, 450, h); text(k, x + 36, y + 58, 500, 32, MUTED, 378);
    text(v, x + 36, y + 136, 700, 72, LIME, 378); if (sub) text(sub, x + 36, y + 182, 500, 28, MUTED, 378);
  };
  if (kind === 'year') {
    text(`${shareYear.y} in review`, 80, 250, 700, 96, TEXT);
    shareYear.stats.forEach((s, i) => stat(80 + i % 2 * 470, 320 + Math.floor(i / 2) * 235, 215, s));
  } else {
    const a = shareAth;
    text(a.rank.toUpperCase(), 80, 225, 700, 42, LIME);
    text(`Level ${a.lv}`, 80, 335, 700, 112, TEXT);
    box(80, 380, 920, 20, 10, '#2A2F38'); box(80, 380, Math.max(20, 920 * a.pct), 20, 10, LIME);
    text(`${a.xp.toLocaleString('en-US')} XP`, 80, 450, 500, 32, MUTED);
    stat(80, 490, 180, ['Streak', plural(a.streak, 'week')]);
    stat(550, 490, 180, ['Workouts', a.workouts]);
    tile(80, 695, 920, 290); text('Top lifts', 116, 753, 500, 32, MUTED);
    a.lifts.forEach((l, i) => { text(l.name, 116, 820 + i * 60, 600, 42, TEXT, 600); text(`${l.kg} kg`, 964, 820 + i * 60, 700, 42, LIME, 240, 'right'); });
    if (!a.lifts.length) text('No weighted lifts yet', 116, 820, 500, 36, TEXT);
    tile(80, 1010, 920, 220); text('Badges', 116, 1068, 500, 32, MUTED);
    text(a.badges.map(b => b.emoji).join(' ') || 'None yet', 116, 1135, 500, 48, TEXT, 848);
    let x = 116;
    for (const k of RARE) { const n = a.badges.filter(b => b.rarity === k).length; if (n) x += text(`${n} ${k}`, x, 1195, 600, 32, RARITY_DARK[k], 200) + 32; }
  }
  text('Tracked with EasySport', 80, 1300, 500, 28, MUTED);
  return c;
}
async function shareCard(kind) {
  // built without awaiting: Safari only allows share() straight from the tap
  const bytes = Uint8Array.from(atob(drawCard(kind).toDataURL('image/png').split(',')[1]), ch => ch.charCodeAt(0));
  const file = new File([bytes], `easysport-${kind === 'year' ? shareYear.y : 'profile'}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); } catch {} return; } // cancelled: say nothing
  download(file);
}

// Appearance: auto (no attribute, the system decides), dark or light. UI state in its own key, outside data and backups.
function applyTheme() {
  const th = localStorage.getItem('easysport-theme') ?? '';
  if (th) document.documentElement.dataset.theme = th; else delete document.documentElement.dataset.theme;
  for (const m of document.querySelectorAll('meta[name="theme-color"]')) m.content = (th || (m.media.includes('light') ? 'light' : 'dark')) === 'light' ? '#F4F6F8' : '#0B0D10';
  for (const b of $('themeSeg').children) b.setAttribute('aria-pressed', b.dataset.th === th);
}
applyTheme();
$('themeSeg').onclick = e => {
  const b = e.target.closest('[data-th]');
  if (!b) return;
  if (b.dataset.th) localStorage.setItem('easysport-theme', b.dataset.th); else localStorage.removeItem('easysport-theme');
  applyTheme();
};

let yearShown = null;
const yearsWithData = () => [...new Set(Object.keys(data.days).filter(d => worked(data.days[d]) || data.days[d].water).map(d => +d.slice(0, 4)))].sort((a, b) => a - b);

const trail = []; // the screens the exercise page was opened from, newest last: {tab, y, k}
let exKeys = [], exOpen = null; // names array (rebuilt every render) and the lowercase name of the open exercise page
const shortDate = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
// pts: [{d, v, pr}] oldest first; x follows real dates so gaps between sessions show
function chart(name, pts, unit, title = `${name} ${unit === 'kg' ? 'best weight' : 'best reps'}`, per = 'session') {
  const W = 300, R = 292, T = 14, B = 118;
  const vs = pts.map(p => p.v), lo = Math.min(...vs), hi = Math.max(...vs);
  const L = Math.max(48, 9 + 7 * (String(hi).length + unit.length + 1));
  const t0 = new Date(pts[0].d + 'T12:00'), span = new Date(pts.at(-1).d + 'T12:00') - t0;
  const x = p => span ? L + (R - L) * (new Date(p.d + 'T12:00') - t0) / span : (L + R) / 2;
  const y = v => hi > lo ? B - (B - T) * (v - lo) / (hi - lo) : (T + B) / 2;
  const label = pts.length === 1 ? `${title}, ${hi} ${unit}, 1 ${per}` : `${title}, ${lo} to ${hi} ${unit} over ${pts.length} ${per}s`;
  const latest = pts.at(-1), change = Math.round((latest.v-pts[0].v)*100)/100;
  const summary = pts.length > 1 ? `<p class="trendSummary"><b>${latest.v} ${esc(unit)}</b><span>${change>0?'+':''}${change} ${esc(unit)} since ${shortDate(pts[0].d)}</span></p>` : '';
  return `${summary}<svg class="chart" viewBox="0 0 ${W} 140" role="img" aria-label="${esc(label)}">
    <path d="M${L} ${T}H${R} M${L} ${(T+B)/2}H${R} M${L} ${B}H${R}" stroke="var(--line)" stroke-dasharray="3 4"/>
    <polyline points="${pts.map(p => `${x(p)},${y(p.v)}`).join(' ')}" fill="none" stroke="var(--accent-text)" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map(p => `<circle cx="${x(p)}" cy="${y(p.v)}" r="${p.pr ? 6 : 4}" fill="${p.pr ? 'var(--green-text)' : 'var(--accent-text)'}"/>`).join('')}
    <text x="${L - 8}" y="${y(hi) + 4}" text-anchor="end">${hi} ${unit}</text>
    ${hi > lo ? `<text x="${L - 8}" y="${y(lo) + 4}" text-anchor="end">${lo} ${unit}</text>` : ''}
    <text x="${pts.length > 1 ? L : W / 2}" y="136" text-anchor="${pts.length > 1 ? 'start' : 'middle'}">${shortDate(pts[0].d)}</text>
    ${pts.length > 1 ? `<text x="${R}" y="136" text-anchor="end">${shortDate(pts.at(-1).d)}</text>` : ''}
  </svg>${pts.length === 1 ? '<p class="muted">Log it again to see a trend.</p>' : ''}`;
}

// Waits for a save that is under way, so "saved" and "added" never appear for something that isn't stored; a failed save has its own bar
let said = '';
function toast(text, level = 0) {
  said = text;
  const show = ok => {
    if (!ok || said !== text) return;
    $('toast').textContent = text;
    $('toast').classList.toggle('levelReward', !!level);
    if (level) $('toast').insertAdjacentHTML('afterbegin', rankHelmet(level));
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { $('toast').textContent = said = ''; }, 2500);
  };
  if (store.busy) store.busy.then(show); else show(true);
}
const CONFETTI = ['--accent', '--accent-text', '--primary', '--text']; // the palette, not a rainbow
function celebrate(text, level) {
  toast(text, level);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 30; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}%; background:var(${CONFETTI[i % 4]}); --x:${Math.random() * 120 - 60}px; animation-delay:${Math.random() * 0.3}s`;
    document.body.append(c);
    setTimeout(() => c.remove(), 2000);
  }
}

// rings keep their elements between renders so the dashoffset transition shows; the pulse runs once, when a goal is newly reached
function setRing(id, pct, color) {
  const f = $(id), svg = f.ownerSVGElement, full = pct >= 1;
  f.style.strokeDashoffset = 314 * (1 - Math.min(Math.max(pct, 0), 1));
  f.style.stroke = color;
  if (full && svg.dataset.full === 'false') { svg.classList.remove('pulse'); svg.getBoundingClientRect(); svg.classList.add('pulse'); }
  svg.dataset.full = full;
}
let pop = null; // "row-set" of the dot just ticked, so only that dot pops
const cap = s => s[0].toUpperCase() + s.slice(1);
let cType = 'run'; // the cardio type picked in the form
let exMode = 'best'; // the exercise chart: best weight or estimated 1RM
let bodyK = 'bw', tmDate = null; // the Body chart shown; the Time Machine date (null: 90 days ago)
// Then → Now on Progress, computed only while Progress is shown. One pass over the days.
function timeMachine(prs, st) {
  const keys = Object.keys(data.days).sort(), has = x => x.water || worked(x) || x.bw || x.meas || protOf(x);
  const first = keys.find(d => has(data.days[d])), yest = addDays(today(), -1), off = !first || first > yest;
  $('tmCard').classList.toggle('off', off);
  if (off) return;
  const D = [tmDate ?? addDays(today(), -90)].map(d => d < first ? first : d > yest ? yest : d)[0];
  Object.assign($('tmDate'), { min: first, max: yest, value: D });
  $('tmNow').textContent = `since ${shortDate(D)}`;
  const nD = dn(D), nT = dn(today()), then = {}, now = {}, c = { tw: 0, nw: 0, tg: 0, ng: 0 }, lifts = {};
  for (const d of keys) {
    const x = data.days[d], n = dn(d), past = d <= D;
    for (const k of ['bw', ...MEAS]) { const v = k === 'bw' ? x.bw : x.meas?.[k]; if (v) { now[k] = v; if (past) then[k] = v; } }
    // 30-day windows ending on the date and on today, both ends included
    if (past && n > nD - 30) { if (worked(x)) c.tw++; if (waterHit(d)) c.tg++; }
    if (n > nT - 30 && n <= nT) { if (worked(x)) c.nw++; if (waterHit(d)) c.ng++; }
    for (const e of x.ex) if (e.kg > 0 && lifted(e)) {
      const l = lifts[e.name.toLowerCase()] ??= { s: 0, now: 0 };
      if (l.last !== d) { l.last = d; l.s++; } // sessions, for "most logged"
      l.name = e.name; l.now = Math.max(l.now, e.kg); if (past) l.then = Math.max(l.then ?? 0, e.kg);
    }
  }
  // judge: green when up; body weight and waist only show the signed change
  const row = (label, a, b, unit = '', judge = true) => {
    const d = a === undefined ? null : Math.round((b - a) * 10) / 10;
    const delta = d === null ? '' : ` <span style="color:${judge && d > 0 ? 'var(--green-text)' : 'var(--muted)'}">(${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)})</span>`;
    return `<li><span>${label}</span><span class="tmd tn">${a ?? '—'} → ${b}${unit}${delta}</span></li>`;
  };
  $('tmList').innerHTML = (now.bw ? row('Body weight', then.bw, now.bw, ' kg', false) : '') +
    MEAS.filter(k => then[k] && now[k]).map(k => row(cap(k), then[k], now[k], ' cm', k !== 'waist')).join('') +
    row('Level', levelOf(tally(prs, '0', D).xp), levelOf(st.xp)) +
    row('Workouts, 30 days', c.tw, c.nw) + row('Water-goal days, 30 days', c.tg, c.ng) +
    Object.values(lifts).sort((a, b) => b.s - a.s).slice(0, 5).map(l => row(esc(l.name), l.then, l.now, ' kg')).join('');
}
// 0 % when there is no goal, never past 100 % on the bar; the numbers beside it stay the real ones
let waterFrame;
const goalBar = (id, v, goal) => { const p = goal > 0 ? v / goal : 0; $(id+'Pct').style.setProperty('--arc', Math.min(1,Math.max(0,p))*360+'deg'); $(id + 'Fill').style.width = `${Math.min(1, Math.max(0, p)) * 100}%`; $(id + 'Pct').textContent = `${Math.round(p * 100)}%`; };
const tracksProt = () => data.prot !== 'off';
let lastIllustration = null;
// One top working set per date. Compare reps only at the same load.
function performanceTrends(dates, only) {
  const history = new Map(), td = today();
  for (const d of dates) {
    if (d > td) continue;
    for (const e of data.days[d].ex) {
      const k = e.name.toLowerCase();
      if ((only && k !== only) || e.light || !lifted(e)) continue;
      const days = history.get(k) ?? [];
      if (days.length >= 6 && days.at(-1).d !== d) continue;
      for (const q of setsOf(e)) {
        if (!q.d || q.x || q.type === 'B' || !q.r) continue;
        const last = days.at(-1), point = { d, w: q.w || 0, r: q.r };
        if (last?.d !== d) days.push(point);
        else if (point.w > last.w || (point.w === last.w && point.r > last.r)) days[days.length - 1] = point;
      }
      if (days.length) history.set(k, days);
    }
  }
  const trends = new Map();
  for (const [k, days] of history) {
    if (days.length < 2) continue;
    const [now, prev] = days, timed = exTag(k).kind === 'time';
    const flat = days.every(p => p.w === now.w && p.r === now.r);
    const plateau = flat && days.length === 6;
    const label = plateau ? 'Possible plateau' : now.w !== prev.w ? (now.w > prev.w ? 'Heavier set' : 'Lower load')
      : now.r === prev.r ? 'Steady' : timed ? (now.r > prev.r ? 'Longer hold' : 'Shorter hold')
      : now.r > prev.r ? 'More reps' : 'Fewer reps';
    const value = p => (p.w ? p.w + ' kg × ' : '') + (timed ? p.r + ' s' : plural(p.r, 'rep'));
    const summary = flat ? value(now) + ' · ' + days.length + ' sessions'
      : value(prev) + ' → ' + value(now);
    const detail = plateau ? 'Same top set for six sessions. If this is intentional, keep your plan. Otherwise review your targets.'
      : 'Top working sets on ' + shortDate(prev.d) + ' and ' + shortDate(now.d) + '.';
    trends.set(k, { label, summary, detail, plateau, date: now.d });
  }
  return trends;
}

let heroEx = [], heroDo = () => {}; // what the workout card shows and what its button does
// minutes: about 40 s a set (timed sets their own length), the rest you set, and a minute to change over; to the nearest five
const lengthOf = L => Math.max(5, Math.round(L.reduce((a, x) => a + x.sets * ((exTag(x.name.toLowerCase()).kind === 'time' ? x.reps : 40) + restLen(x)) + 60, 0) / 300) * 5);
const musclesOf = L => { const n = {}; for (const x of L) { const m = exTag(x.name.toLowerCase()).m; if (m) n[m] = (n[m] ?? 0) + x.sets; } return cap(Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).join(', ') || ' ').trim(); };
// the mannequin that shows what this workout trains: at least half of its sets must fall in that picture's groups
const ART = { push: ['chest', 'shoulders', 'triceps'], pull: ['back', 'biceps', 'forearms'], legs: ['quads', 'hamstrings', 'glutes', 'calves', 'shins', 'abductors', 'adductors'], posterior: ['hamstrings', 'glutes', 'lower back'], shoulders: ['shoulders'], arms: ['biceps', 'triceps', 'forearms'], core: ['abs', 'lower back', 'obliques', 'serratus'] };
function artFor(L) {
  const n = {}; let sum = 0;
  for (const x of L) { const m = exTag(x.name.toLowerCase()).m; if (m) { n[m] = (n[m] ?? 0) + x.sets; sum += x.sets; } }
  if (!sum) return '';
  const share = k => ART[k].reduce((a, m) => a + (n[m] ?? 0), 0) / sum, tight = ['shoulders', 'arms', 'core', 'posterior'].find(k => share(k) >= .8);
  const best = tight ?? ['push', 'pull', 'legs'].reduce((a, b) => share(b) > share(a) ? b : a), k = share(best) >= .6 ? best : 'full';
  return HEROES.includes(k) ? k : "";
}
// one week in numbers, against the week before; only what was logged
let trendMetric = 'sets';
$('trendMode').onclick = e => {
  const button = e.target.closest('[data-metric]');
  if (!button) return;
  trendMetric = button.dataset.metric;
  weekReport(records());
};
function weeklyPlot(a,b,now) {
  const current = a.daily.map(d => d[trendMetric]), previous = b.daily.map(d => d[trendMetric]);
  const max = Math.max(1,...current,...previous);
  for (const button of $('trendMode').children) button.setAttribute('aria-pressed',button.dataset.metric===trendMetric);
  const label = trendMetric==='sets' ? 'sets' : 'min';
  $('trendCurrent').textContent = (now ? 'This week' : 'Selected week')+' · '+int(a[trendMetric])+' '+label;
  $('trendPrevious').textContent = 'Previous · '+int(b[trendMetric])+' '+label;
  const descriptions = [];
  const plot = current.map((v,i) => {
    const day = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][i];
    const future = addDays(calWeek,i)>today();
    descriptions.push(day+' '+(future ? 'upcoming' : int(v))+' vs '+int(previous[i]));
    return `<div><b>${future ? '–' : int(v)}</b><div class="pair"><i style="height:${100*v/max}%"></i><i style="height:${100*previous[i]/max}%"></i></div>${day}</div>`;
  }).join('');
  if ($('weekPlot').innerHTML !== plot) $('weekPlot').innerHTML = plot;
  $('weekPlot').setAttribute('aria-label',label+' by day compared with previous week. '+descriptions.join(', '));
}
// Current week only. Compare elapsed weekdays and count a mixed training day once.
function weeklyCoach(week, previous, goal) {
  const td = today(), t = data.days[td], elapsed = dn(td) - dn(calWeek) + 1;
  const left = Math.max(0, goal - week.w), free = 8 - elapsed - Number(worked(t));
  const pending = [], scheduled = new Set();
  for (let i = elapsed - 1; i < 7; i++) {
    const d = addDays(calWeek, i);
    for (const item of plan.on(d) ?? []) {
      if (d === td && plan.doneItem(item, t)) continue;
      pending.push({ d, item });
      if (d !== td || !worked(t)) scheduled.add(d);
    }
  }
  const action = (title, text, label, fn) => {
    $('coachTitle').textContent = title;
    $('coachReason').textContent = text;
    $('coachAction').textContent = label;
    $('coachAction').onclick = fn;
  };
  const last = previous.daily.slice(0,elapsed);
  const comparison = (key, unit) => {
    const prior = last.reduce((sum,d)=>sum+d[key],0);
    return week[key] || prior ? week[key] + ' vs ' + prior + ' ' + unit : '';
  };
  const stats = [comparison('sets','sets'),comparison('min','cardio min')].filter(Boolean);
  $('coachPace').textContent = stats.length ? 'Through ' + plan.wday(td) + ' · This week vs last week · ' + stats.join(' · ') : '';
  const resume = t && currentEx(t);
  if (resume) return action('Continue ' + resume.name, 'You have an unfinished session today. Check your remaining sets before adding another workout.', 'Open workout', () => show('log'));
  if (!left) return action('Weekly goal reached', 'You trained on ' + plural(week.w,'day') + (week.recs ? ' and set ' + plural(week.recs,'new record') : '') + '. Review your recent top sets before choosing your next target.', 'Review performance', () => {
    const panel = $('performanceCard').querySelector('details');
    panel.open = true;
    panel.querySelector('summary').focus();
    panel.scrollIntoView({block:'center'});
  });
  const next = pending[0];
  const gap = left - scheduled.size;
  const message = free < left ? 'There aren’t enough days left to reach the goal. Plan ahead for next week instead of doubling up.'
    : gap > 0 ? plural(gap,'more training day') + ' needed beyond your schedule. Choose a day that fits your week.'
    : 'Your scheduled days cover the remaining goal. Keep your plan.';
  if (next) return action((next.d === td ? 'Today' : plan.wday(next.d)) + ' · ' + plan.label(next.item), message,
    next.d === td && gap <= 0 ? 'Open Today' : 'Review schedule', next.d === td && gap <= 0 ? () => show('today') : toWeek);
  if (free < left || plan.active() || worked(t) || !data.templates.length)
    return action(free < left ? 'Look ahead to next week' : 'Plan your next training day', message, 'Plan my week', () => plan.planSheet());

  // With no schedule, prefer a known split covering muscles absent from this week's log.
  const trained = muscleSets(Array.from({length:elapsed},(_,i)=>data.days[addDays(calWeek,i)]?.ex ?? []).flat(),true);
  const options = data.templates.filter(p=>p.ex.length).map(p=>{
    const groups = [...muscleSets(p.ex).keys()];
    return {p, fresh:groups.filter(m=>!trained.has(m))};
  }).sort((a,b)=>b.fresh.length-a.fresh.length || (a.p.lastUsed||'').localeCompare(b.p.lastUsed||''));
  const pick = options[0];
  if (!pick) return action('Build your week',message,'Plan my week',()=>plan.planSheet());
  const reason = trained.size && pick.fresh.length ? 'No primary sets logged this week for ' + pick.fresh.join(', ') + '.'
    : 'You have no scheduled sessions left. This template is one option for your next training day.';
  action('Consider ' + pick.p.name,reason,'Preview workout',()=>heroSheet(false,pick.p));
}

function weekReport(prs) {
  $('wkReport').classList.toggle('off', !calWeek);
  if (!calWeek) return;
  const sum = mon => {
    const o = { daily: [], w: 0, sets: 0, kg: 0, recs: 0, min: 0, km: 0, water: 0, prot: 0 };
    for (let i = 0; i < 7; i++) { const d = addDays(mon, i), x = data.days[d];
      const daily = {sets:0,min:0};
      o.daily.push(daily);
      if (!x || d > today()) continue;
      if (worked(x)) o.w++; if (waterHit(d)) o.water++; if (protOf(x) >= (x.pg ?? pGoal())) o.prot++;
      for (const e of x.ex) if (lifted(e)) { daily.sets += Math.min(e.done ?? e.sets, e.sets); o.kg += vol(e); if (prs.has(e) && !prs.firsts.has(e)) o.recs++; }
      for (const c of x.cardio ?? []) { daily.min += c.min; o.km += c.km ?? 0; }
      o.sets += daily.sets; o.min += daily.min;
    }
    o.kg = Math.round(o.kg); o.km = Math.round(o.km * 10) / 10; o.min = Math.round(o.min); return o;
  };
  const a = sum(calWeek), b = sum(addDays(calWeek, -7)), g = weekGoalOf(calWeek), now = calWeek === monday(today()), had = b.w || b.water;
  const runs = [0, 1, 2, 3, 4, 5, 6].flatMap(i => data.days[addDays(calWeek, i)]?.cardio ?? []).filter(c => c.type === 'run' && c.km), rk = runs.reduce((s, c) => s + c.km, 0), pace = rk ? Math.round(runs.reduce((s, c) => s + c.min, 0) * 60 / rk) : 0;
  $('wkGoal').textContent = `${a.w} of ${g} workouts`; $('wkBar').style.width = `${Math.min(1, a.w / g) * 100}%`;
  $('weeklyCoach').hidden = !now;
  if (now) weeklyCoach(a,b,g);
  weeklyPlot(a,b,now);
  $('wkStats').innerHTML = [['Sets', a.sets, b.sets], ['kg moved', a.kg, b.kg], ['Records', a.recs, b.recs], ['Cardio min', a.min, b.min], ['Distance km', a.km, b.km], ['Water days', a.water, b.water], ...(tracksProt() ? [['Protein days', a.prot, b.prot]] : [])]
    .filter(([, x, y]) => x || y).map(([k, x, y]) => `<div><b>${x.toLocaleString('en-US')}</b><span>${k}${had ? `<br>Prev. ${y.toLocaleString('en-US')}` : ''}</span></div>`).join('') || '<p class="sub" style="grid-column:1/-1">Nothing logged in this week.</p>';
  $('wkMsg').textContent = [a.w >= g ? 'Goal reached.' : now ? `${plural(g - a.w, 'more workout')} to reach your goal.` : '', pace ? `Average run pace ${Math.floor(pace / 60)}:${String(pace % 60).padStart(2, '0')} /km.` : ''].filter(Boolean).join(' ');
}
// Follow the same exercise as the set editor, including alternating supersets.
$('restText').onclick = $('sessionNow').onclick = () => {
  const row = $('todayList').querySelector('[aria-current="step"]');
  const target = row?.querySelector('.nextSet .dot') ?? row?.querySelector('input');
  target?.focus({preventScroll:true});
  (target ?? row)?.scrollIntoView({block:'center'});
};
function sessionTarget(ex,set) {
  const unit = exTag(ex.name.toLowerCase()).kind==='time' ? 'sec' : 'reps';
  $('sessionTarget').textContent = set ? [set.w && set.w+' kg',set.r+' '+unit].filter(Boolean).join(' × ') : '';
}
function sessionHeader(ex,done,total,equipped) {
  $('sessionNow').hidden = !ex;
  if (!ex || !onLog()) return;
  const sets = setsOf(ex), next = sets.findIndex(q=>!q.d), set = sets[next];
  const kind = artFor([ex]);
  $('sessionArt').innerHTML = kind ? workoutArt(kind,[ex],lib.entry,equipped,'sessionCrop') : icon('dumbbell',36);
  $('sessionExercise').textContent = ex.name;
  $('sessionStage').textContent = set?.x ? 'Drop set' : set?.type ? setLabels[setCode(set)] : 'Set '+(next+1)+' of '+ex.sets;
  sessionTarget(ex,set);
  $('sessionSets').textContent = done+' of '+total+' sets done';
  $('sessionPct').textContent = Math.floor(done/total*100)+'%';
  $('sessionFill').style.width = done/total*100+'%';
}
function finishWorkout() {
  setRest(0);
  tickRest();
  const summary = $('doneCard');
  summary.scrollIntoView({block:'start'});
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  summary.animate([{opacity:.55,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'});
  summary.querySelector('.finishSeal').animate([{transform:'scale(.55)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:520,easing:'ease-out'});
  summary.querySelectorAll('.finishStats b').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,delay:100+i*70,fill:'backwards'}));
}

function render() {
  renderHabits();
  const t = day(cur()), when = active ? 'on ' + shortDate(active) : 'today', goal = t.goal ?? data.goal;
  if (editing && !t.ex.includes(editing)) resetForm(); // deleted, or the day changed under the edit
  $('editBar').hidden = !active;
  if (active) $('editText').textContent = `Editing ${new Date(active + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}`;
  $('hello').textContent = data.me?.name ? `Hi ${data.me.name}` : ''; document.body.classList.toggle('noprot', !tracksProt());
  $('todayDate').textContent = new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  $('goal').value = data.goal; $('goalTop').value = data.goalTop ?? ''; $('platesIn').value = plateSet().join(', '); renderCfg(); $('weekGoal').value = data.weekGoal; $('pGoal').value = pGoal(); $('barKg').value = barKg();

  // water: Home card and the Water screen
  setRing('ringFill', t.water / goal, 'var(--fill)');
  cancelAnimationFrame(waterFrame);
  goalBar('hw', t.water, goal);
  const fraction = goal > 0 ? (t.water || 0) / goal : 0;
  $('waterCard').style.setProperty('--level', Math.max(0, Math.min(1, fraction)) * 100 + '%');
  $('waterCard').classList.toggle('filled', fraction >= 1);
  $('waterCard').classList.toggle('empty', fraction <= 0);
  $('ringText').textContent = `${litres(t.water)}/${litres(goal)} L`;
  $('hwNum').textContent = litres(t.water); $('hwOf').textContent = `${litres(goal)} L`;
  // pace: the goal spread evenly over 08:00-21:00; only live today and while the goal isn't reached
  const now = new Date(), pace = Math.floor(goal * Math.min(Math.max((now.getHours() * 60 + now.getMinutes() - 480) / 780, 0), 1) / 100) * 100;
  const paced = !active && pace > 0 && t.water < goal, tick = `rotate(${pace / goal * 360} 60 60)`;
  const more = !active && t.water >= goal && data.goalTop > t.water;
  $('pace').hidden = !paced && !more;
  $('pace').textContent = more ? `Goal reached · up to ${litres(data.goalTop)} L today`
    : `Pace: ${litres(pace)} L by now${t.water < pace ? ` · ${int(pace - t.water)} ml behind` : ''}`;
  $('paceTick').toggleAttribute('hidden', !paced); $('paceTick').setAttribute('transform', tick); // SVG has no .hidden
  $('ring').setAttribute('aria-label', `Water progress, ${t.water} of ${goal} ml${paced ? `, pace ${pace}` : ''}`);
  $('tWater').setAttribute('aria-label', `Water ${when}, ${t.water} of ${goal} ml${paced ? `, pace ${pace}` : ''}. Open water`);

  // protein: same shape, grams against the day's stamped goal
  const prot = protOf(t), pg = t.pg ?? pGoal();
  const dayName = `${!active ? 'Today · ' : active === addDays(today(), -1) ? 'Yesterday · ' : ''}${new Date(cur() + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}`;
  for (const p of document.querySelectorAll('.daystep p')) { p.textContent = dayName; p.classList.toggle('past', !!active); }
  for (const b of document.querySelectorAll('[data-today]')) b.hidden = !active;
  for (const b of document.querySelectorAll('[data-day="1"]')) b.disabled = !active;
  if (document.body.dataset.page === 'food') renderFood(t);
  renderRecovery(when);
  setRing('pFill', prot / pg, 'var(--fill)');
  goalBar('hp', prot, pg); $('protCard').hidden = !tracksProt(); $('goalCards').classList.toggle('one', !tracksProt());
  $('pText').textContent = `${prot}/${pg} g`;
  $('pRing').setAttribute('aria-label', `Protein progress, ${prot} of ${pg} grams`);
  $('hpNum').textContent = prot; $('hpOf').textContent = `${pg} g`;
  $('tProtein').setAttribute('aria-label', `Food ${when}, ${prot} of ${pg} grams of protein. Open food`);
  // suggested range from the latest logged body weight, 1.6-2.2 g per kg
  const bwDay = Object.keys(data.days).sort().findLast(d => data.days[d].bw), bwNow = bwDay && data.days[bwDay].bw;
  $('pHint').textContent = '≈ 1.6–2.2 g per kg body weight' + (bwNow ? `. For ${bwNow} kg: ${Math.round(bwNow * 1.6)}–${Math.round(bwNow * 2.2)} g` : '');

  const prs = records(), st = tally(prs); // the one pass per render: XP, the level chip and the week streak
  const cup = e => prs.has(e) ? `<span class="cup">${icon('trophy', 14)}<span class="sr"> record</span></span>` : '';

  const lv = levelOf(st.xp), lvFrom = need(lv), lvTo = need(lv + 1);

  const mapDate = today();
  renderRanks(lv,st.xp);
  const equipped = renderIsaac(lv, data.days, Array.from({length:7}, (_,i)=>addDays(mapDate,-i)), lib.entry);

  // this week: workouts against the goal, and four small numbers counted Monday to today
  const mon = monday(today()), wkDays = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(mon, i)), sofar = wkDays.filter(d => d <= today());
  const wk = wkDays.map(workedOut), wc = wk.filter(Boolean).length, wg = weekGoalOf(mon), ws = weekStreak(st.weeks), wa = waterStreak();
  const wkEx = sofar.flatMap(d => data.days[d]?.ex ?? []);
  const wkSets = wkEx.reduce((s, e) => s + Math.min(e.done || 0, e.sets), 0), wkRecs = wkEx.filter(e => prs.has(e) && !prs.firsts.has(e)).length;
  $('weekStrip').innerHTML = wkDays.map((d,i)=>`<span class="${wk[i]?'trained':''}" ${d===mapDate?'aria-current="date"':''}>${'MTWTFSS'[i]}<b>${wk[i]?'✓':Number(d.slice(-2))}</b></span>`).join('');
  $('weekStats').innerHTML = [[wkSets,'Sets'],[wkRecs,'Records'],[ws,'Week streak']]
    .map(([value,label]) => `<span><b>${value}</b> ${label}</span>`).join(' ');
  $('weekCard').setAttribute('aria-description', $('weekStats').textContent+' · '+wkDays.filter((_,i)=>wk[i]).join(', '));
  $('wkFill').style.width = `${Math.min(1, wc / wg) * 100}%`;
  $('wkText').textContent = `${wc} of ${wg} workouts`;
  $('weekCard').setAttribute('aria-label', `This week, ${wc} of ${wg} workouts. Open progress`);
  lib.list(); if (!$('planCard').hidden) plan.week();
  const inProgress = document.body.dataset.page === 'history';
  if (inProgress) weekReport(prs);

  // workout card: in progress, done, next template, or a plain start; follows the logged day
  const setsAll = t.ex.reduce((s, e) => s + e.sets, 0), setsDone = t.ex.reduce((s, e) => s + Math.min(e.done || 0, e.sets), 0);
  // nothing logged yet: what the plan says, else the template done longest ago (never used counts as oldest, ties keep list order)
  const todays = plan.on(cur()), planT = todays?.find(i => i.t && !plan.doneItem(i, t)), planC = todays?.find(i => i.c && !plan.doneItem(i, t));
  const next = t.ex.length ? null : todays ? planT && plan.tpl(planT) : data.templates.reduce((a, p) => !a || (p.lastUsed ?? '') < (a.lastUsed ?? '') ? p : a, null);
  const cx = currentEx(t); // the current exercise
  const begun = started().filter(s => s.d === cur()).map(startedTpl); // a started template names the card before the first tick
  const from = data.templates.find(p => (p.lastUsed === cur() || begun.includes(p)) && p.ex.some(x => t.ex.some(e => e.name.toLowerCase() === x.name.toLowerCase())));
  const wb = $('woBtn'), hero = (over, title, sub, mus, btn, links, ex = [], cardio = null) => {
    $('woLabel').textContent = over + (active ? ` · ${shortDate(active)}` : '');
    $('woTitle').innerHTML = ex.length ? `<button type="button" data-hero="see">${esc(title)}</button>` : esc(title);
    $('woSub').textContent = sub; $('woMus').textContent = mus; $('woMus').hidden = !mus;
    wb.hidden = !btn; wb.innerHTML = btn ? `${btn === 'View workout' ? '' : icon('play', 20)}${btn}` : '';
    $('woMore').innerHTML = links.map(([k, l]) => `<button type="button" data-hero="${k}">${l}</button>`).join('');
    heroEx = ex;
    const art = !ex.length && cardio === 'run' ? 'run' : artFor(ex);
    $('woArt').hidden = !art; $('woCard').classList.toggle('art', !!art);
    const illustration = art === 'run' ? '<img src="media/isaac-run.webp" alt="">' :
      art ? workoutArt(art, ex, lib.entry, equipped) : "";
    if (illustration !== lastIllustration) {
      $('woArt').innerHTML = illustration;
      lastIllustration = illustration;
    }
  };
  wb.className = 'btn-block big'; heroDo = () => show('log');
  $('woBar').hidden = !cx;
  const see = ['see', 'View exercises'];
  if (cx) {
    const n = (cx.done || 0) + 1;
    hero(setsDone ? 'In progress' : 'Ready to start', from?.name ?? 'Workout', `${cx.name} · set ${n} of ${cx.sets}`, `${setsDone} of ${setsAll} sets done`, setsDone ? 'Resume workout' : 'Continue workout', [see], t.ex);
    $('woBar').firstChild.style.width = `${setsDone / setsAll * 100}%`;
    $('woBar').setAttribute('aria-label', `${setsDone} of ${setsAll} sets done`);
  } else if (planC && !planT && !t.ex.length) {
    hero('Next workout', plan.label(planC), 'Planned for today', '', 'Log it', [['week', 'View week']], [], planC.c);
    heroDo = () => { cType = planC.c; show('log'); $('cMin').value = planC.min ?? ''; $('cKm').value = planC.km ?? ''; $('cardioForm').scrollIntoView({ block: 'center' }); };
  } else if (worked(t) && !next) { // strength all ticked, or cardio only
    const cs = (t.cardio ?? []).map(c => `${CARDIO[c.type]} ${c.min} min`);
    hero('Today', 'Workout done', [t.t0 && workoutLen(t, false), t.ex.length && plural(setsAll, 'set'), ...cs].filter(Boolean).join(' · '), planC ? `Still planned: ${plan.label(planC)}` : '', 'View workout', todays ? [['week', 'View week']] : [], t.ex, t.cardio?.at(-1)?.type);
    wb.className = 'btn-block big ghost';
  } else if (next) {
    hero('Next workout', next.name, `${plural(next.ex.length, 'exercise')} · about ${lengthOf(next.ex)} min`, musclesOf(next.ex) + (planC ? ` · plus ${plan.label(planC)}` : ''), 'Start workout', [see, ...(todays ? [] : data.templates.length > 1 ? [['other', 'Another workout']] : [])], next.ex);
    heroDo = () => startTemplate(next);
  } else if (todays) {
    const nx = plan.next(cur());
    hero('Today', 'Rest day', nx ? `Next: ${nx.L.map(plan.label).join(' + ')}, ${nx.d === addDays(cur(), 1) ? 'tomorrow' : plan.wday(nx.d)}` : 'Nothing planned this week.', '', 'View week', [['other', 'Train anyway']]);
    wb.className = 'btn-block big ghost'; wb.textContent = 'View week'; heroDo = () => toWeek();
  } else {
    hero('Today', 'Choose a workout', 'Start from a programme or log your own workout.', '', 'Choose a programme', [['log', 'Quick log']]);
    heroDo = () => { show('workout'); $('progList').classList.remove('off'); $('progBtn').setAttribute('aria-expanded', true); $('progBtn').scrollIntoView(); };
  }
  coachTip(t, next, todays && !next);

  // streak card
  $('tileStreak').innerHTML = `<span class="label"><span style="color:var(--accent-text);display:inline-flex">${icon('flame', 16)}</span>Streak</span>
    <span class="stat">${ws}<small> ${ws === 1 ? 'week' : 'weeks'}</small></span>
    <span class="week">${wk.map(w => `<i${w ? ' class="on"' : ''}></i>`).join('')}</span>
    <span class="sub">${icon('droplet', 14)} ${plural(wa, 'day')}</span>`;
  $('tileStreak').setAttribute('aria-label', `Streak, ${plural(ws, 'week')}, ${plural(wc, 'workout')} this week, water ${plural(wa, 'day')}. Open progress`);

  if (inProgress) {
    // Body card: weight and measurements for the logged day; the chart skips days without the chosen value
    if (document.activeElement !== $('bw')) $('bw').value = t.bw ?? '';
    for (const i of document.querySelectorAll('[data-meas]')) if (document.activeElement !== i) i.value = t.meas?.[i.dataset.meas] ?? '';
    $('bwLabel').innerHTML = `${icon('scale', 16)}Body${active ? ` · ${shortDate(active)}` : ''}`;
    const bwLast = lastBw();
    $('bwNow').textContent = bwLast ? `${bwLast} kg` : 'Add weight';
    const bk = bodyK, bv = x => bk === 'bw' ? x.bw : x.meas?.[bk];
    for (const b of $('bodySeg').children) b.setAttribute('aria-pressed', b.dataset.k === bk);
    const bws = Object.keys(data.days).sort().filter(d => bv(data.days[d])).map(d => ({ d, v: bv(data.days[d]) }));
    $('bwChart').innerHTML = bws.length ? chart('', bws, bk === 'bw' ? 'kg' : 'cm', bk === 'bw' ? 'Body weight' : cap(bk), 'day')
      : `<p class="sub">Log your ${bk === 'bw' ? 'weight' : bk} to see a trend.</p>`;
    // last 12 weeks including this one, each point dated by its Monday; empty weeks are 0
    const weeks = Array.from({ length: 12 }, (_, i) => {
      const d = addDays(mon, (i - 11) * 7);
      return { d, v: [0, 1, 2, 3, 4, 5, 6].reduce((s, j) => s + (data.days[addDays(d, j)]?.ex ?? []).filter(lifted).reduce((a, e) => a + e.sets, 0), 0) };
    });
    $('setsCard').classList.toggle('off', weeks.every(w => !w.v));
    $('setsNow').textContent = `${weeks.at(-1).v} this week`;
    $('setsChart').innerHTML = weeks.some(w => w.v) ? chart('', weeks, 'sets', 'Sets per week', 'week') : '';
  }

  if (document.body.dataset.page === 'settings') backupState();
  backupTip(st.w);

  if (inProgress) {
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    for (const b of $('calSeg').children) b.setAttribute('aria-pressed', (b.dataset.c === 'week') === !!calWeek);
    $('calTitle').textContent = calWeek ? calWeek === mon ? 'This week' : `${shortDate(calWeek)} – ${shortDate(addDays(calWeek, 6))}` : calMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    $('calPrev').setAttribute('aria-label', `Previous ${calWeek ? 'week' : 'month'}`); $('calNext').setAttribute('aria-label', `Next ${calWeek ? 'week' : 'month'}`); $('calNext').disabled = !!calWeek && calWeek >= mon;
    $('cal').innerHTML = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<span class="sub" aria-hidden="true">${w}</span>`).join('') +
      (calWeek ? '' : '<span></span>'.repeat((new Date(y, m, 1).getDay() + 6) % 7)) +
      Array.from({ length: calWeek ? 7 : new Date(y, m + 1, 0).getDate() }, (_, i) => {
        const dt = calWeek ? new Date(addDays(calWeek, i) + 'T12:00') : new Date(y, m, i + 1), d = dt.toLocaleDateString('en-CA'), w = workedOut(d), g = waterHit(d);
        const label = [dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + (w || g ? ':' : ''),
          [w && 'workout', g && 'water goal'].filter(Boolean).join(', ')].join(' ').trim();
        return `<button type="button" data-day="${d}" aria-label="${label}" aria-pressed="${d === calDay}"
          class="${w ? 'w ' : ''}${g ? 'g ' : ''}${d === today() ? 't ' : ''}${d === calDay ? 'sel' : ''}"><i>${dt.getDate()}</i></button>`;
      }).join('');
  }

  // year in review: linked from Progress and Profile
  const years = yearsWithData();
  $('yearLink').hidden = $('yearOpen').hidden = !years.length;

  if (!$('athlete').hidden) {
    const bar = `<div class="bar" role="progressbar" aria-label="XP to level ${lv + 1}" aria-valuemin="0" aria-valuemax="${lvTo - lvFrom}"
      aria-valuenow="${st.xp - lvFrom}"><i style="width:${(st.xp - lvFrom) / (lvTo - lvFrom) * 100}%"></i></div>`;
    $('athName').textContent = data.me?.name ?? ''; $('athName').hidden = !data.me?.name;
    $('athRank').textContent = rankOf(lv);
    $('athLevel').textContent = `Level ${lv}`;
    $('athBar').innerHTML = bar + `<p class="sub" style="margin-top:8px">${st.xp.toLocaleString('en-US')} XP · ${(lvTo - st.xp).toLocaleString('en-US')} to level ${lv + 1}</p>`;
    $('xpList').innerHTML = [['Workouts', st.w, 100], ['Records beaten', st.r, 75], ['Water-goal days', st.g, 25],
      ['Protein-goal days', st.p, 25], ['Weekly goals hit', st.k, 250],
      ['Habit days', st.habits.count, habitPoints.daily], ['Consistency bonuses', st.habits.bonuses, habitPoints.bonus]].map(([k, c, p]) =>
      `<li><span>${k}</span><span class="sub">${c} × ${p} = <b style="color:var(--text)">${(c * p).toLocaleString('en-US')}</b></span></li>`).join('');
    const at = attributes(st);
    $('attrCard').classList.toggle('off', !at.length);
    $('attrList').innerHTML = at.map(a => `<div class="attr"><div class="row spread"><b>${a.name}</b>${a.trend
      ? `<b class="tn" style="color:${a.v > 0 ? 'var(--green-text)' : 'var(--muted)'}">${a.v > 0 ? '+' : a.v < 0 ? '−' : '±'}${Math.abs(a.v)} % in 12 weeks</b>`
      : `<b class="tn">${a.v}</b>`}</div>${a.trend ? '' : `<div class="bar" aria-hidden="true"><i style="width:${a.v}%"></i></div>`}<p class="sub">${a.how}</p></div>`).join('');
    const top = {};
    for (const x of Object.values(data.days)) for (const e of x.ex) if (lifted(e) && e.kg > (top[e.name.toLowerCase()]?.kg ?? 0)) top[e.name.toLowerCase()] = { name: e.name, kg: e.kg };
    const bs = badges(st);
    renderBadges(bs);
    shareAth = { rank: rankOf(lv), lv, xp: st.xp, pct: (st.xp - lvFrom) / (lvTo - lvFrom), streak: ws, workouts: st.w,
      lifts: Object.values(top).sort((a, b) => b.kg - a.kg).slice(0, 3), badges: bs.filter(b => b.ok) };
  }
  if (!$('year').hidden) {
    if (!years.includes(yearShown)) yearShown = years.at(-1);
    const y = yearShown, ys = tally(prs, `${y}-01-01`, `${y}-12-31`);
    const lift = Object.values(ys.lifts), fav = lift.sort((a, b) => b.s - a.s)[0];
    const imp = lift.filter(l => l.d1 > l.d0 && l.k1 > l.k0).sort((a, b) => (b.k1 - b.k0) - (a.k1 - a.k0))[0];
    const busy = Object.entries(ys.months).sort((a, b) => b[1] - a[1])[0];
    const lvA = levelOf(tally(prs, '0', `${y - 1}-12-31`).xp), lvB = levelOf(tally(prs, '0', `${y}-12-31`).xp);
    const small = s => `<span class="sub" style="display:block;font-weight:400">${s}</span>`;
    $('yearTitle').textContent = `${y} in review`;
    $('yearPrev').disabled = y <= years[0]; $('yearNext').disabled = y >= years.at(-1);
    shareYear = { y, stats: [['Workouts', ys.w], ['Sets ticked', ys.sets.toLocaleString('en-US')], ['kg moved', ys.kg.toLocaleString('en-US')],
      ['Records beaten', ys.r], ['Best streak', plural(ys.best, 'week')], ['Favourite exercise', fav?.name ?? '—', fav && plural(fav.s, 'session')],
      ys.cs ? ['Cardio', plural(ys.cs, 'session'), ys.ckm && `${ys.ckm.toLocaleString('en-US')} km`] : ['Most improved', imp?.name ?? '—', imp && `+${imp.k1 - imp.k0} kg`],
      ['Level', `${lvA} → ${lvB}`]] };
    $('yearGrid').innerHTML = [
      ['Workouts', ys.w], ['Training time', ys.mins ? `${Math.floor(ys.mins / 60)} h ${ys.mins % 60} min` : '—'],
      ['Sets ticked', ys.sets.toLocaleString('en-US')], ['kg moved', ys.kg.toLocaleString('en-US')], ['Records beaten', ys.r],
      ['Favourite exercise', fav ? esc(fav.name) + small(plural(fav.s, 'session')) : '—'],
      ['Most improved', imp ? esc(imp.name) + small(`+${imp.k1 - imp.k0} kg`) : '—'],
      ['Best streak', plural(ys.best, 'week')],
      ['Busiest month', busy ? new Date(busy[0] + '-15T12:00').toLocaleDateString(undefined, { month: 'long' }) + small(busy[1]) : '—'],
      ['Water-goal days', ys.g], ...ys.p ? [['Protein-goal days', ys.p]] : [],
      ...ys.cs ? [['Cardio', plural(ys.cs, 'session') + (ys.ckm ? small(`${ys.ckm.toLocaleString('en-US')} km`) : '')]] : [], ['Level', `${lvA} → ${lvB}`],
    ].map(([k, v]) => `<div><p class="sub">${k}</p><b>${v}</b></div>`).join('');
  }

  // every exercise once, newest first; the first spelling met is the most recent one
  const dates = Object.keys(data.days).sort().reverse(), seen = new Map();
  for (const d of dates) for (const e of data.days[d].ex.slice().reverse()) {
    const k = e.name.toLowerCase();
    if (!seen.has(k)) seen.set(k, { k, name: e.name });
    if (lifted(e)) seen.get(k).last ??= d; // no last: only ever planned
  }
  exKeys = [...seen.values()].sort((a, b) => (b.last ?? '').localeCompare(a.last ?? ''));
  const idx = new Map(exKeys.map((x, i) => [x.k, i]));
  const link = e => `<button type="button" class="link" data-ex="${idx.get(e.name.toLowerCase())}">${esc(e.name)}</button>`;

  const trends = inProgress || exOpen ? performanceTrends(dates, inProgress ? null : exOpen) : null;
  if (inProgress) {
    const rows = [...trends].sort((a,b) => Number(b[1].plateau) - Number(a[1].plateau));
    const count = rows.filter(([,t]) => t.plateau).length;
    $('trendCount').textContent = count ? plural(count, 'possible plateau') : plural(rows.length, 'exercise');
    $('trendRows').innerHTML = rows.map(([k,t]) => `<li><button type="button" class="link trendRow" data-ex="${idx.get(k)}">
      <b>${esc(seen.get(k).name)}</b><span>${t.label}</span><small class="sub">${esc(t.summary)} · ${shortDate(t.date)}</small>
    </button></li>`).join('') || '<li class="sub">Log the same exercise on two different days to compare sets.</li>';
  }

  // records card: the newest record that beat an earlier result (dates newest first, later entries in a day first)
  let rec = null;
  for (const d of dates) { const e = data.days[d].ex.findLast(e => prs.has(e) && !prs.firsts.has(e)); if (e) { rec = { d, e }; break; } }
  const rt = $('tileRecord'), trophy = `<span class="label"><span style="color:var(--accent-text);display:inline-flex">${icon('trophy', 16)}</span>Latest record</span>`;
  if (rec) {
    const v = rec.e.kg > 0 ? `${rec.e.kg} kg` : `${rec.e.reps} reps`;
    rt.innerHTML = `${trophy}<b>${esc(rec.e.name)}</b><span class="stat" style="font-size:20px">${v}</span><span class="sub">${since(rec.d)}</span>`;
    rt.setAttribute('aria-label', `Latest record, ${rec.e.name} ${v}, ${since(rec.d)}. Open ${rec.e.name}`);
    rt.dataset.ex = idx.get(rec.e.name.toLowerCase()); delete rt.dataset.go;
  } else {
    rt.innerHTML = `${trophy}<b>None yet</b><span class="sub">Beat a past best to set one</span>`;
    rt.setAttribute('aria-label', 'Records, none yet. Open training');
    rt.dataset.go = 'workout'; delete rt.dataset.ex;
  }
  // the whole row opens the exercise
  $('exList').innerHTML = exKeys.map((x, i) => `<li><button type="button" class="link row spread" data-ex="${i}" style="width:100%;min-height:44px">
    <span style="min-width:0"><b>${esc(x.name)}</b><br><span class="sub">${ago(x.last)}</span></span>${icon('chevR', 18).replace('class="ic"', 'class="ic chev"')}</button></li>`).join('')
    || '<li class="sub">No exercises yet.</li>';

  // muscles: last trained (from each exercise's newest day) and sets ticked this week, primary muscle only; most overdue first
  const mus = {}, untagged = exKeys.filter(x => !exTag(x.k).m);
  const td = today(), weekDays = Object.keys(data.days).filter(d => d >= mon && d <= td); // hoisted: today() is slow
  for (const x of exKeys) { const m = exTag(x.k).m; if (m && x.last) { mus[m] ??= { last: x.last, sets: 0 }; if (x.last > mus[m].last) mus[m].last = x.last; } }
  for (const d of weekDays) for (const e of data.days[d].ex.filter(lifted)) { const m = exTag(e.name.toLowerCase()).m; if (m) mus[m].sets += Math.min(e.done || 0, e.sets); }
  const most = Math.max(1, ...Object.values(mus).map(v => v.sets));
  $('exCount').textContent = exKeys.length || ''; $('musCount').textContent = Object.keys(mus).length || '';
  $('muscleList').innerHTML = Object.entries(mus).sort((a, b) => a[1].last.localeCompare(b[1].last)).map(([m, v]) =>
    `<li><span><b>${m[0].toUpperCase() + m.slice(1)}</b><br><span class="sub">last: ${since(v.last)}</span></span>
      <span class="sub" style="text-align:right">${plural(v.sets, 'set')} this week<span class="bar mbar" aria-hidden="true"><i style="width:${v.sets / most * 100}%"></i></span></span></li>`).join('')
    || '<li class="sub">Tag an exercise to see it here.</li>';
  $('untagged').hidden = !untagged.length;
  $('untagged').innerHTML = `<button type="button" class="link" data-ex="${idx.get(untagged[0]?.k)}" style="min-height:44px">${
    plural(untagged.length, 'exercise')} ${untagged.length === 1 ? 'has' : 'have'} no muscle set</button>`;

  const open = exOpen && (seen.get(exOpen) ?? { k: exOpen, name: LIB_BY.get(exOpen)?.name ?? data.templates.flatMap(p => p.ex).find(x => x.name.toLowerCase() === exOpen)?.name ?? cap(exOpen) }); // a library exercise may not be logged yet
  if (open) {
    const mine = dates.flatMap(d => data.days[d].ex.filter(e => lifted(e) && e.name.toLowerCase() === exOpen).reverse().map(e => ({ d, e })));
    const byKg = mine.some(({ e }) => e.kg > 0), unit = byKg ? 'kg' : exTag(exOpen).kind === 'time' ? 's' : 'reps';
    const est = byKg && exMode === 'orm';
    const pts = [];
    for (const { d, e } of mine.slice().reverse()) { // oldest first, one point per day holding its best value
      if (byKg && !(e.kg > 0)) continue; // bodyweight sessions aren't 0 kg points on a weight chart
      const v = est ? Math.round(orm(e) * 10) / 10 : byKg ? e.kg : e.reps, p = pts.at(-1);
      if (!v) continue; // over 12 reps there is no estimate
      const pr = prs.has(e) && (e.kg > 0) === byKg; // a bodyweight record isn't a record on a weight chart
      if (p?.d === d) { p.v = Math.max(p.v, v); p.pr ||= pr; } else pts.push({ d, v, pr });
    }
    const best = pts.reduce((a, p) => p.v > a.v ? p : a, pts[0]); // earliest day that reached the top value; none if only planned
    $('exTitle').textContent = open.name;
    const tag = exTag(exOpen);
    $('exMuscle').value = tag.m ?? ''; $('exEquip').value = tag.eq ?? '';
    $('renameBtn').hidden = !seen.has(exOpen);
    renderTargets(); lib.detail(exOpen, open.name, mine.length);
    $('exSetup').hidden = !prog(exOpen).note; $('exSetup').textContent = `Setup: ${prog(exOpen).note ?? ''}`;
    $('exSeg').hidden = !byKg;
    for (const b of $('exSeg').children) b.setAttribute('aria-pressed', b.dataset.m === exMode);
    const trend = trends.get(exOpen);
    $('exStall').hidden = !trend || est;
    $('exStall').textContent = trend ? `${trend.label} · ${trend.summary}. ${trend.detail}` : '';
    const top1 = Math.max(0, ...mine.map(({ e }) => orm(e)));
    $('exStats').innerHTML = !best ? '' : [[est ? 'Best est.' : byKg ? 'Best' : unit === 's' ? 'Longest' : 'Best reps', byKg ? `${best.v} kg` : best.v, shortDate(best.d)],
      byKg && top1 && !est && ['Est. 1RM', `${Math.round(top1)} kg`, 'Epley'], ['Sessions', new Set(mine.map(m => m.d)).size, 'logged']]
      .filter(Boolean).map(([k, v, s]) => `<div class="statchip"><span class="sub">${k}</span><b>${v}</b><span class="sub">${s}</span></div>`).join('');
    $('exChartLabel').hidden = !best; $('exChartLabel').textContent = est ? 'Estimated one-rep max per day' : byKg ? 'Best weight per day' : unit === 's' ? 'Longest hold per day' : 'Best reps per day (no weight logged)';
    $('exChart').innerHTML = best ? chart(open.name, pts, unit) : '<p class="sub">Tick a set in a workout and your progress starts here.</p>';
    $('exRecent').innerHTML = mine.slice(0, 10).map(({ d, e }) =>
      `<li><span>${shortDate(d)}</span><span class="sub">${fmt(e)}${e.s?.some(q => q.d && q.e !== undefined) ? ` · ${effText(e.s.findLast(q => q.d && q.e !== undefined).e)}` : ''}${cup(e)}</span></li>`).join('');
  }

  // each of today's names → its newest entry on an earlier day; one walk back, stopping once all are found
  const want = new Set(t.ex.map(e => e.name.toLowerCase())), last = new Map();
  for (const d of dates) {
    if (!want.size) break;
    if (d >= cur()) continue; // only days before the one being logged
    for (const e of data.days[d].ex.filter(lifted).reverse()) if (want.delete(e.name.toLowerCase())) last.set(e.name.toLowerCase(), e);
  }
  // versus last time: weight decides when either side has one, else reps; undefined with no earlier entry
  const vs = e => { const p = last.get(e.name.toLowerCase()); return p && (e.kg > 0 || p.kg > 0 ? e.kg - p.kg : e.reps - p.reps); };
  const home = $('addTpls'), form = $('exForm');
  if (form.nextElementSibling !== home) home.before(form); // an open edit sits in its row: take the form out before the rows are replaced
  $('logCard').classList.toggle('off', !t.ex.length);
  $('logLabel').textContent = `Workout ${when}`;
  sessionHeader(cx,setsDone,setsAll,equipped);
  rows = t.ex.slice();
  $('todayList').innerHTML = t.ex.map((e, i) => {
    // shortcut: at most 30 dots so a huge set count can't flood the page; raise if anyone logs more
    const n = Math.min(e.sets, 30), done = e.done || 0, isCur = e === cx, open = isCur || e === openEx || e === editing;
    const head = `<span><span class="exname">${esc(e.name)}${cup(e)}</span><span class="sub">${fmt(e)}</span></span>`;
    const state = done >= n ? `<span class="okmark">${icon('check', 20)}<span class="sr">done</span></span>` : isCur ? `Set ${done + 1} of ${n}` : `${done}/${n}`;
    const top = isCur ? `<div class="exhead">${head}<span class="sub">${state}</span></div>`
      : `<button type="button" class="link exhead" data-open="${i}" aria-expanded="${open}">${head}<span class="sub">${state}${icon('chevR', 18).replace('class="ic"', 'class="ic chev"')}</span></button>`;
    const li = body => `<li${done >= n ? ' class="done"' : ''}${isCur ? ' aria-current="step"' : ''}>${top}${body}</li>`;
    if (!open) return li('');
    if (e === editing) return li('<div id="editSlot"></div>');
    const k = e.name.toLowerCase(), p = last.get(k), diff = vs(e), tag = exTag(k), time = tag.kind === 'time', S = setsOf(e), P = p ? setsOf(p).filter(q => q.d) : [];
    const nxt = S.find(q => !q.d), plate = plateHtml(e.name, nxt ? nxt.w : e.kg), range = e.hi > e.lo ? `${e.lo}–${e.hi} ${time ? 's' : 'reps'}` : '';
    const setRow = (q, j, wu) => {
      const code = wu ? 'W' : setCode(q);
      const at = `data-i="${i}" ${wu ? 'data-wu' : 'data-d'}="${j + 1}"`, nm = `${wu ? 'Warm-up' : 'Set'} ${j + 1}, ${esc(e.name)}`, z = wu ? null : P[j];
      return `<div class="setrow${q.d ? ' on' : isCur && !wu && q === nxt ? ' nextSet' : ''}"><button type="button" class="setType kind${code}" data-i="${i}" data-kind="${wu?'w':'s'}${j}" aria-label="Change set type, ${setLabels[code]} ${j+1}, ${esc(e.name)}">${code==='N'?j+1:code}</button><span class="sub tn">${q.d && q.e !== undefined ? effText(q.e) : z ? z.w ? `${z.w}×${z.r}` : z.r : '–'}</span>
        <input ${at} data-f="w" inputmode="decimal" value="${q.w || ''}" placeholder="—" aria-label="${nm}, kg"><input ${at} data-f="r" inputmode="numeric" value="${q.r}" aria-label="${nm}, ${time ? 'seconds' : 'reps'}">
        <button type="button" class="dot${q.d ? ' on' : ''}${!wu && pop === `${i}-${j + 1}` ? ' pop' : ''}" ${at} aria-label="${nm}" aria-pressed="${q.d}">${icon('check', 18)}</button></div>`;
    };
    const feel = done >= n ? `<span class="feel">${FEELS.map((f, j) =>
      `<button type="button" class="chip" data-i="${i}" data-f="${j + 1}" aria-pressed="${e.feel === j + 1}" aria-label="${f}, ${esc(e.name)}">${f}</button>`).join('')}</span>` : '';
    const sub = [p && `Last: ${fmt(p)}${diff > 0 ? ' ↑' : diff < 0 ? ' ↓' : ''}`, range && `Aim for ${range}`, e.ss && t.ex[i + 1] && `Superset with ${t.ex[i + 1].name}`, e.light && 'Lighter on purpose', data.prog?.[k]?.note, e.note].filter(Boolean);
    return li(`${sub.map(x => `<p class="sub">${esc(x)}</p>`).join('')}
     <div class="sets"><div class="setrow h"><span></span><span>Last</span><span>${tag.kind === 'w' ? 'kg' : '+ kg'}</span><span>${time ? 'Seconds' : 'Reps'}</span><span></span></div>
     ${e.wu?.length ? `<details class="warmGroup" data-i="${i}" ${warmClosed.has(e)?'':'open'}><summary>Warm-up · ${e.wu.filter(q=>q.d).length}/${e.wu.length} · ${prog(k).warmRest??60}s rest</summary>${e.wu.map((q,j)=>setRow(q,j,true)).join('')}</details>` : ''}${S.map((q, j) => setRow(q, j)).join('')}</div>${effort(S, i, e.name)}
     <div class="setacts"><button type="button" data-i="${i}" data-act="add">+ Set</button>${S.length > 1 && !S.at(-1).d ? `<button type="button" data-i="${i}" data-act="less">− Set</button>` : ''}${S.at(-1).w > 0 ? `<button type="button" data-i="${i}" data-act="drop">+ Drop set</button>` : ''}
     ${setControls(e,i)}</div>${feel}
     ${plate ? `<p class="sub" style="margin-top:10px">${plate}</p>` : ''}
     <span class="acts"><button type="button" data-ex="${idx.get(k)}" aria-label="History of ${esc(e.name)}">${icon('chart', 18)}</button>
     <button type="button" data-edit="${i}" aria-label="Edit ${esc(e.name)}">${icon('pencil', 18)}</button>
     <button type="button" data-i="${i}" data-act="more" aria-label="More for ${esc(e.name)}">${icon('dots', 18)}</button>
     <button type="button" data-i="${i}" data-act="del" aria-label="Delete ${esc(e.name)}">${icon('x', 18)}</button></span>`);
  }).join('');
  $('editSlot')?.append(form);
  addUI();

  // finish summary: shown while every set of the logged day is ticked, nothing stored
  const finished = setsAll > 0 && setsDone === setsAll;
  $('doneCard').hidden = !finished;
  if (finished) {
    const kg = Math.round(t.ex.reduce((s, e) => s + vol(e), 0));
    const recs = t.ex.filter(e => prs.has(e) && !prs.firsts.has(e)).length; // a first log isn't a beaten best
    const ds = t.ex.map(vs).filter(v => v !== undefined);
    const cmp = [['up', ds.filter(v => v > 0)], ['same', ds.filter(v => v === 0)], ['down', ds.filter(v => v < 0)]]
      .filter(([, l]) => l.length).map(([w, l]) => `${l.length} ${w}`).join(' · ');
    const metrics = [[setsAll,'Sets'],[int(kg),'kg moved'],[recs,'Records']];
    $('doneCard').innerHTML = `<div class="finishHead">
        <span class="finishSeal" aria-hidden="true">${rankHelmet(ranks[equipped][0])}</span>
        <div><b>${icon('check',18)} Workout done</b>
          <p class="sub">${[plural(t.ex.length,'exercise'),t.t0 && workoutLen(t,false)].filter(Boolean).join(' · ')}</p>
        </div></div>
      <div class="finishStats">${metrics.map(([value,label],i)=>`<div><b${i===1?' id="finishKg"':''}>${value}</b>${label}</div>`).join('')}</div>
      ${cmp ? `<p class="sub">vs last time: ${cmp}</p>` : ''}
      <p class="label" style="margin:12px 0 0">Next time</p>${t.ex.map(e => { const s = suggest(e.name, null, true);
        return s ? `<p class="next"><span>${esc(e.name)}</span><span class="sub"${s.up ? ' style="color:var(--accent-text)"' : ''}>${s.kg ? `${s.kg} kg × ` : ''}${s.reps}${s.up ? ' ↑' : ''}</span></p>` : ''; }).join('')}`;
  }

  if (!$('tplList').closest('section').hidden) {
    $('tplCount').textContent = data.templates.length || '';
    $('tplList').innerHTML = data.templates.map((p, i) => {
      const kind = artFor(p.ex), muscles = musclesOf(p.ex);
      const preview = kind ? workoutArt(kind, p.ex, lib.entry, equipped, 'tplCrop'+i) : icon('barbell', 28);
      return `<li class="templateCard">
        <button type="button" class="link" data-tpl="${i}">
          <span class="templateArt" aria-hidden="true">${preview}</span>
          <span class="templateCopy"><b>${esc(p.name)}</b>
            <span class="sub">${plural(p.ex.length, 'exercise')}${p.ex.length ? ' · ~'+lengthOf(p.ex)+' min' : ''}</span>
            ${muscles ? `<span class="templateMuscles">${esc(muscles)}</span>` : ''}
          </span>
        </button>
        <div class="templateActions"><span class="sub">${ago(p.lastUsed)}</span>
          <button type="button" data-del="${i}" aria-label="Delete template ${esc(p.name)}">${icon('x', 18)}</button>
          <button type="button" class="start btn-sm" data-start="${i}" aria-label="Start ${esc(p.name)}">${icon('play', 16)}Start</button>
        </div></li>`;
    }).join('') || '<li class="sub">No templates yet.</li>';
  }

  home.hidden = !data.templates.length;
  $('logTpls').innerHTML = data.templates.map((p, i) =>
    `<li><span>${esc(p.name)}</span><button type="button" class="start btn-sm" data-start="${i}" aria-label="Start ${esc(p.name)}">Start</button></li>`).join('');

  if (onLog()) {
    const names = new Set([...Object.values(data.days).flatMap(d => d.ex.map(e => e.name)), ...lib.all().map(x => x.name)]);
    $('exNames').innerHTML = [...names].map(n => `<option value="${esc(n)}">`).join('');
  }

  if (inProgress) {
    // the tapped calendar day: water, protein, body weight and the workout
    const x = data.days[calDay];
    $('dayTitle').textContent = new Date(calDay + 'T12:00').toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
    // workout length from the first to the last set tick; under 4 h, so a forgotten tick late at night doesn't count
    const len = x?.t0 && x.t1 - x.t0 >= 6e4 && x.t1 - x.t0 < 4 * 36e5 ? ` · ${minutes(x.t0, x.t1)} min` : '';
    $('dayInfo').innerHTML = (!x || !x.water && !x.ex.length && !worked(x) && !x.bw && !x.meas && !x.note && !protOf(x) && !x.food?.length && !x.health ? '<p class="sub">Nothing logged this day.</p>' :
      `<p class="row" style="flex-wrap:wrap;gap:4px 12px"><span style="color:var(--water-text)">${icon('droplet', 16)}</span>${litres(x.water)}/${litres(x.goal ?? data.goal)} L${
        protOf(x) > 0 ? `<span><span style="color:var(--accent-text)">${icon('utensils', 16)}</span> ${protOf(x)}/${x.pg ?? pGoal()} g${x.food?.length ? ` · ${int(foodSum(x, 'k'))} kcal` : ''}</span>` : ''}${
        x.bw ? `<span>${icon('scale', 16)} ${x.bw} kg</span>` : ''}</p>` +
      (x.health ? `<p class="sub" style="margin-top:4px">${icon('moon', 16)} ${healthText(x.health)}</p>` : '') +
      (x.meas ? `<p class="sub" style="margin-top:4px">${MEAS.filter(k => x.meas[k]).map(k => `${cap(k)} ${x.meas[k]}`).join(' · ')} cm</p>` : '') +
      (x.ex.length ? `<div class="fold" style="margin-top:8px"><details id="dayEx"${dayOpen ? ' open' : ''}><summary><span class="sub" style="flex:1">${icon('dumbbell', 16)} ${plural(x.ex.length, 'exercise')}${len}</span><i class="chev">${icon('chevR')}</i></summary><ul style="margin-top:8px">${x.ex.map(e =>
        `<li><span><b>${link(e)}</b>${cup(e)}<br><span class="sub">${fmt(e)}</span></span>
         <span class="sub">${e.done === undefined ? '' : e.done >= e.sets ? '✓' + (e.feel ? ` · ${FEELS[e.feel - 1]}` : '') : `${e.done}/${e.sets} sets`}</span></li>`).join('')}</ul></details></div>`
        : x.cardio ? '' : '<p class="sub" style="margin-top:8px">No workout.</p>') +
      (x.cardio ? `<p class="sub" style="margin:8px 0 0">${icon('timer', 16)} Cardio</p><ul>${x.cardio.map(c => `<li><span>${cardioText(c)}</span></li>`).join('')}</ul>` : '') +
      // free text: always through esc()
      (x.note ? `<p class="sub" style="margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere">${esc(x.note)}</p>` : '')) +
      (calDay < today() ? `<button id="editDay" type="button" class="ghost btn-block" style="margin-top:12px">${icon('pencil', 16)}Edit this day</button>` : '');
  }

  // never overwrite what's being typed
  if (document.activeElement !== $('note')) $('note').value = t.note ?? '';
  $('cardioTypes').innerHTML = Object.entries(CARDIO).map(([k, v]) =>
    `<button type="button" class="chip" data-ct="${k}" aria-pressed="${k === cType}">${CARDIO_ICON[k] ? icon(CARDIO_ICON[k], 16) : ''}${v}</button>`).join('');
  $('cardioList').innerHTML = (t.cardio ?? []).map((c, i) => `<li><span>${cardioText(c)}</span>
    <button type="button" data-ci="${i}" aria-label="Delete ${CARDIO[c.type]} ${c.min} min" style="min-width:44px;min-height:44px">${icon('x', 18)}</button></li>`).join('');
  if (!$('tmCard').hidden) timeMachine(prs, st);
  tickRest(); offerUpdate();
}

document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
  const t = day(cur()), n = +b.dataset.w;
  t.water = Math.max(0, t.water + n); save(); render(); if (n > 0) rewards();
});
// saved on change and on blur (iOS can skip change when the app closes); no render, so a tap elsewhere isn't swallowed
$('note').onchange = $('note').onblur = e => {
  const v = e.target.value.trim(), t = day(cur());
  e.target.value = v;
  if (v === (t.note ?? '')) return;
  if (v) t.note = v; else delete t.note;
  save();
};
// a goal change also moves today's stamp; past days keep theirs
$('goal').onchange = e => { const g = parseInt(e.target.value); if (g > 0) { data.goal = day().goal = g; if (data.goalTop <= g) delete data.goalTop; save(); } render(); };
$('goalTop').onchange = e => { const g = parseInt(e.target.value); if (g > data.goal) data.goalTop = g; else delete data.goalTop; save(); render(); };
// measurements: an emptied field is removed, and so is an empty meas
document.querySelectorAll('[data-meas]').forEach(i => i.onchange = () => {
  const t = day(cur()), v = parseFloat(i.value), k = i.dataset.meas;
  if (i.value === '') { if (t.meas) delete t.meas[k]; } else if (v > 0) (t.meas ??= {})[k] = v;
  if (t.meas && !Object.keys(t.meas).length) delete t.meas;
  save(); render();
});
$('cardioTypes').onclick = e => { const b = e.target.closest('[data-ct]'); if (b) { cType = b.dataset.ct; render(); } };
$('cardioForm').onsubmit = e => {
  e.preventDefault();
  const min = +$('cMin').value, km = +$('cKm').value;
  if (!(min > 0) || $('cKm').value !== '' && !(km > 0)) return;
  const t = day(cur()), c = { type: cType, min };
  if (km > 0) c.km = km;
  (t.cardio ??= []).push(c);
  $('cMin').value = $('cKm').value = '';
  save(); render(); rewards();
};
$('cardioList').onclick = e => {
  const b = e.target.closest('[data-ci]');
  if (!b) return;
  const d = cur(), t = day(d), i = +b.dataset.ci, [c] = t.cardio.splice(i, 1);
  if (!t.cardio.length) delete t.cardio;
  clearTimeout(undo?.t);
  undo = { cardio: { d, i, c }, t: setTimeout(() => { undo = null; $('undo').innerHTML = ''; }, 5000) };
  $('undo').innerHTML = `<span>Deleted ${CARDIO[c.type]} ${c.min} min</span><button type="button">Undo</button>`;
  save(); render();
};
$('bodySeg').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { bodyK = b.dataset.k; render(); } };
$('tmDate').onchange = e => { tmDate = e.target.value || null; render(); };
$('bw').onchange = e => {
  const v = parseFloat(e.target.value);
  if (e.target.value === '') delete day(cur()).bw; else if (v > 0) day(cur()).bw = v;
  save(); render();
};
$('weekGoal').onchange = e => { const g = parseInt(e.target.value); if (g >= 1 && g <= 7) { data.weekGoal = day().wg = g; save(); } render(); };
$('cal').onclick = e => {
  const b = e.target.closest('[data-day]');
  if (!b) return;
  calDay = b.dataset.day;
  render();
  $('cal').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
};
// Move through the calendar without tabbing through every date.
$('cal').onkeydown = e => {
  if (e.altKey || e.ctrlKey || e.metaKey || !e.target.dataset.day) return;
  const by = {ArrowLeft:-1, ArrowRight:1, ArrowUp:-7, ArrowDown:7}[e.key];
  if (!by) return;
  e.preventDefault();
  const next = addDays(e.target.dataset.day, by);
  if (next > today()) return;
  calDay = next;
  if (calWeek) calWeek = monday(next);
  else calMonth = new Date(next.slice(0,7)+'-01T12:00');
  render();
  $('cal').querySelector('[aria-pressed=true]')?.focus();
};
const calStep = n => { if (calWeek) calWeek = addDays(calWeek, 7 * n); else calMonth.setMonth(calMonth.getMonth() + n); render(); };
$('calPrev').onclick = () => calStep(-1);
$('calNext').onclick = () => calStep(1);
$('calSeg').onclick = e => { const b = e.target.closest('[data-c]'); if (b) { calWeek = b.dataset.c === 'week' ? monday(calDay) : null; if (!calWeek) { calMonth = new Date(calDay + 'T12:00'); calMonth.setDate(1); } render(); } };
$('exForm').onsubmit = e => {
  e.preventDefault();
  const f = { name: $('exName').value.trim(), sets: Math.min(30, Math.max(1, Math.round(+$('exSets').value))), reps: Math.max(1, Math.round(+$('exReps').value)), kg: num($('exKg').value) };
  if (!f.name) return;
  if (editing) { // in place, so position and ticks survive; no celebration for edits
    const e = editing;
    if (day(cur()).ex.includes(e)) {
      if (e.sets !== f.sets || e.reps !== f.reps || e.kg !== f.kg) {
        const was = setsOf(e);
        e.s = Array.from({ length: f.sets }, (_, i) => ({ ...was[i], w: f.kg, r: f.reps, d: was[i]?.d ?? false }));
        if (!(f.reps >= e.lo && f.reps <= e.hi)) e.lo = e.hi = f.reps;
        syncEntry(e);
      }
      e.name = f.name; save();
    }
    closeEdit(); return;
  }
  const sg = suggest(f.name), x = newEntry(f.name, { ...f, ...(sg && f.reps >= sg.lo && f.reps <= sg.hi ? { lo: sg.lo, hi: sg.hi } : {}), light: sg?.light && f.kg === sg.kg });
  day(cur()).ex.push(x);
  openEx = x; addOpen = false;
  save(); resetForm(); render();
  rowOf(x).scrollIntoView({ block: 'nearest' });
  if (lifted(x)) rewards(newRecord(x)); // today's rewards wait for the first tick
};
const rowOf = e => $('todayList').children[day(cur()).ex.indexOf(e)];
// redraws with e's row staying where it is on screen, and puts the focus back on the button matching sel
function redraw(e, sel) {
  const top = rowOf(e)?.getBoundingClientRect().top;
  render();
  if (top !== undefined) scrollBy(0, rowOf(e).getBoundingClientRect().top - top);
  $('todayList').querySelector(sel)?.focus({ preventScroll: true });
}
function closeEdit() {
  const e = editing;
  resetForm();
  if (!e) return;
  redraw(e, `[data-edit="${day(cur()).ex.indexOf(e)}"]`);
  rowOf(e)?.scrollIntoView({ block: 'nearest' });
}
$('exCancel').onclick = closeEdit;
// the add form and templates are folded away once the day has exercises
function addUI() {
  const has = day(cur()).ex.length > 0;
  $('addBtn').hidden = !has; $('addBtn').setAttribute('aria-expanded', addOpen);
  $('addPanel').hidden = has && !addOpen;
  $('addPanel').style.marginTop = has ? '16px' : '';
}
$('addBtn').onclick = () => { addOpen = !addOpen; if (editing) closeEdit(); addUI(); };
// ---------- coach: what to lift next, worked out from the log every time, so correcting an old day corrects the advice
const prog = k => data.prog?.[k] ?? {}; // the user's targets for an exercise
const r2 = x => Math.round(x * 100) / 100;
const incOf = k => prog(k).inc ?? { barbell: 2.5, dumbbell: 2, cable: 2.5, machine: 5 }[exTag(k).eq] ?? 2.5;
const nextW = (k, w) => prog(k).grid?.length ? prog(k).grid.find(x => x > w + .01) ?? w : r2(w + incOf(k));
const lighter = (k, w, f) => { // down to a weight that exists; never 0
  const g = prog(k).grid, s = incOf(k);
  return !w ? w : g?.length ? g.findLast(x => x <= w * f + .01) ?? g[0] : r2(Math.floor(w * f / s + 1e-9) * s) || w;
};
const mainSets = e => e.s ? e.s.filter(q => !q.x && q.type !== 'B').length : e.sets; // drop sets are extra: they never decide the next weight
const tough = e => { const at = setsOf(e).filter(q => q.d && !q.x && q.type !== 'B' && q.w === e.kg), lo = e.lo ?? e.reps; return e.kg > 0 && at.filter(q => q.r < lo).length > at.length / 2; };
// e: the last entry, prior: the ones before it, newest first, want: {sets, lo, hi} set by a template.
// Every set at the top of the range: one step up. Three tough sessions in a row: 10 % off. A Hard finish stays put.
function judge(k, e, prior, want) {
  const p = prog(k), kind = exTag(k).kind, at = setsOf(e).filter(q => q.d && !q.x && q.type !== 'B' && q.w === e.kg), least = Math.min(...at.map(q => q.r));
  const lo = want?.lo ?? p.min ?? e.lo ?? e.reps, hi = Math.max(lo, want ? want.hi ?? lo : p.max ?? (p.min ? lo : e.hi ?? lo)), range = hi > lo;
  const full = at.length >= mainSets(e), hard = full && e.feel === 3, top = full && (least >= hi || e.feel === 1 && least >= (lo + hi) / 2);
  const base = { sets: want?.sets ?? p.sets ?? mainSets(e), lo, hi, kg: e.kg, reps: Math.min(hi, Math.max(lo, least + (range ? 1 : 0))), up: null, why: null };
  if (hard) return { ...base, reps: Math.min(hi, Math.max(lo, least)), why: `Same ${e.kg ? 'weight' : 'reps'}: it felt hard last time` };
  if (top && (e.kg > 0 || kind === 'bw' && range)) {
    const n = nextW(k, e.kg);
    return n > e.kg ? { ...base, kg: n, reps: lo, up: `+${r2(n - e.kg)} kg` } : { ...base, reps: hi, why: 'Heaviest weight you have: slow the reps down' };
  }
  if (top) { const d = kind === 'time' ? 5 : 1, r = least + d; return { ...base, reps: r, lo: range ? lo : r, hi: Math.max(range ? hi : r, r), up: `+${d} ${kind === 'time' ? 's' : 'rep'}` }; }
  if (tough(e)) {
    if (prior.length >= 2 && prior.slice(0, 2).every(q => q.kg === e.kg && tough(q))) return { ...base, kg: lighter(k, e.kg, .9), reps: lo, why: 'Three tough sessions: a bit lighter, then build back' };
    return { ...base, why: `Same weight until every set reaches ${lo}` };
  }
  return base;
}
// UI state outside data and backups: the day a lighter session was chosen or the hint dismissed
const lightDay = () => localStorage.getItem('easysport-light');
const easyWeek = () => !!data.easy?.at && cur() >= data.easy.at && cur() < addDays(data.easy.at, 7);
const lightF = () => easyWeek() ? .85 : lightDay() === cur() ? .9 : 0;
// Returns {sets, reps, kg, lo, hi, up, why, light} or null if the exercise was never logged. after: as if today were over.
const suggest = (name, want, after) => {
  const k = name.trim().toLowerCase(), found = [];
  for (const d of Object.keys(data.days).sort().reverse()) {
    if (d > cur()) continue; // a past day learns only from before it
    for (const e of data.days[d].ex.slice().reverse()) if (lifted(e) && e.name.toLowerCase() === k) {
      if (!e.s?.some(q=>q.x || q.type==='B')) { found.push({d,e}); continue; }
      const primary = e.s.filter(q=>!q.x && q.type!=='B');
      if (primary.some(q=>q.d)) found.push({d,e:syncEntry({...e,s:primary})});
    }
    if (found.filter(f => !f.e.light).length >= 3) break;
  }
  if (!found.length) return null;
  const real = found.filter(f => !f.e.light), use = real.length ? real : found, { d, e } = use[0]; // lighter sessions don't change the plan
  const s = judge(k, e, use.slice(1).map(f => f.e), want);
  if (after) return s;
  // comeback: no workout at all in the 14 days before the logged day; lighter, and it overrides everything else
  const lastAny = d < cur() && Object.keys(data.days).filter(x => x < cur() && data.days[x].ex.some(lifted)).sort().at(-1);
  if (lastAny && lastAny < addDays(cur(), -14)) {
    const gap = dn(cur()) - dn(lastAny) - 1, off = gap >= 21 ? plural(Math.floor(gap / 7), 'week') : `${gap} days`;
    return { ...s, reps: e.kg ? s.lo : Math.max(1, e.reps - 2), kg: lighter(k, e.kg, .9), up: null, light: true, why: `Welcome back: a bit lighter after ${off} off` };
  }
  const f = lightF();
  return f ? { ...s, kg: lighter(k, e.kg, f), reps: s.lo, up: null, light: true, why: f < .9 ? 'Easy week: about 15% lighter' : 'Lighter session today' } : s;
};
// a new entry; on a past day the sets count as done, because it's logged after the fact
const newEntry = (name, s) => syncEntry({ id: uid(), name, lo: s.lo ?? s.reps, hi: s.hi ?? s.lo ?? s.reps, ...(s.light ? { light: true } : {}), ...(s.ss ? { ss: true } : {}),
  s: Array.from({ length: Math.min(30, s.sets) }, () => ({ w: s.kg || 0, r: s.reps, d: cur() < today() })) });
$('exName').oninput = () => {
  $('exHint').textContent = '';
  if (!editing) {
    const s = suggest($('exName').value);
    if (s) {
      $('exSets').value = s.sets; $('exReps').value = s.reps; $('exKg').value = s.kg || '';
      $('exHint').textContent = s.up ? `${s.up}: you finished every set last time` : s.why ?? '';
    }
  }
  plateLine();
};
// barbell exercises only: plates per side
const plateHtml = (name, kg) => {
  if (!(kg > 0) || exTag(name.trim().toLowerCase()).eq !== 'barbell') return '';
  const p = plates(kg);
  return p === 'Just the bar' ? `Just the bar (${barKg()} kg)` : `${p} (${barKg()} kg bar)`;
};
function plateLine() {
  $('plateLine').innerHTML = plateHtml($('exName').value, +$('exKg').value || 0);
  $('plateLine').hidden = !$('plateLine').innerHTML;
}
$('exKg').oninput = plateLine;
$('exMuscle').innerHTML = '<option value="">—</option>' + MUSCLES.map(m => `<option value="${m}">${m[0].toUpperCase() + m.slice(1)}</option>`).join('');
$('exEquip').innerHTML = '<option value="">—</option>' + EQUIP.map(q => `<option value="${q}">${q[0].toUpperCase() + q.slice(1)}</option>`).join('');
// "—" clears the user's choice, so a built-in default shows again
const setTag = (f, v) => {
  const s = (data.exInfo ??= {})[exOpen] ??= {};
  if (v) s[f] = v; else delete s[f];
  if (!Object.keys(s).length) delete data.exInfo[exOpen];
  if (!Object.keys(data.exInfo).length) delete data.exInfo;
  save(); render();
};
$('exMuscle').onchange = e => setTag('m', e.target.value);
$('exEquip').onchange = e => setTag('eq', e.target.value);
$('barKg').onchange = e => { const v = +e.target.value; if (v > 0) { data.bar = v; save(); } render(); plateLine(); };
// optional effort of the last ticked set, stored as reps left; RPE is ten minus that
const effText = e => data.effort === 'rpe' ? `RPE ${10 - e}` : `${e}${e === 4 ? '+' : ''} left`;
const effort = (S, i, name) => {
  const j = S.findLastIndex(q => q.d);
  return !data.effort || j < 0 ? '' : `<p class="sub" style="margin-top:12px">Set ${j + 1}: ${data.effort === 'rpe' ? 'how hard, RPE?' : 'how many reps were left?'}</p><div class="chips effort">${[4, 3, 2, 1, 0].map(v => `<button type="button" class="chip" data-i="${i}" data-e="${j}-${v}" aria-pressed="${S[j].e === v}" aria-label="${effText(v)}, set ${j + 1}, ${esc(name)}">${data.effort === 'rpe' ? 10 - v : v === 4 ? '4+' : v}</button>`).join('')}</div>`;
};
// Keep the preview and the actual starting targets in sync.
function templateTarget(x, shorter = false) {
  const want = x.hi || x.fix ? { sets: x.sets, lo: x.reps, hi: x.hi } : null;
  const prior = suggest(x.name, want);
  const target = prior ?? { ...x, lo: x.reps, why: 'Template target · no previous log' };
  if (easyWeek() && (!prior || !target.kg)) {
    const kg = prior ? target.kg : lighter(x.name.toLowerCase(),target.kg||0,.85);
    return {...target,kg,sets:Math.max(1,target.sets-1),light:true,why:target.sets>1?'Easy week · fewer sets':'Easy week · one set'};
  }
  return shorter && target.sets > 1 ? { ...target, sets: target.sets - 1, light: true } : target;
}

// adds the template's exercises that aren't in today's list yet, filled from last time; the template itself is unchanged
function startTemplate(p, shorter = false) {
  const t = day(cur()), have = new Set(t.ex.map(e => e.name.toLowerCase()));
  let added = 0, up = 0;
  for (const x of p.ex) {
    if (have.has(x.name.toLowerCase())) continue;
    const s = templateTarget(x, shorter);
    t.ex.push(newEntry(x.name, { ...s, ss: x.ss }));
    have.add(x.name.toLowerCase()); added++; if (s.up) up++;
  }
  const all = started(), i = data.templates.indexOf(p);
  if (!all.some(s => s.d === cur() && s.n === p.name && s.i === i)) // a second Start must not overwrite the date from before the first
    localStorage.setItem('easysport-started', JSON.stringify([{ d: cur(), i, n: p.name, was: p.lastUsed }, ...all].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 20)));
  addOpen = false;
  save(); show('log');
  if (active && added) rewards(); // today's rewards wait for the first tick
  if (up) toast(`${plural(up, 'exercise')} moved up`);
  else if (!added) toast(`${p.name} is already in today's list`);
}
$('exForm').onclick = e => {
  const b = e.target.closest('[data-step]');
  if (!b) return;
  const inp = $(b.dataset.for);
  inp.value = Math.max(+inp.min, Math.round(((+inp.value || 0) + +b.dataset.step) * 100) / 100);
  plateLine();
};
function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$('athShare').onclick = () => shareCard('athlete');
$('yearShare').onclick = () => shareCard('year');
// Export, check and restore. A share or download that was started is not yet a backup that works, so the two are kept apart.
const BAK = 'easysport-last-backup', CHECKED = 'easysport-checked-backup'; // UI state: the day of each
const saveFile = async (x, name) => {
  const file = new File([JSON.stringify(x)], name, { type: 'application/json' });
  // iPhone home-screen apps handle blob downloads badly: use the Share sheet (Save to Files) when available
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return true; } catch { return false; } } // cancelled
  download(file); return true;
};
const exportData = async () => { if (await saveFile(data, `easysport-backup-${today()}.json`)) { localStorage.setItem(BAK, today()); render(); } };
$('exportBtn').onclick = exportData;
const filled = x => x.water || x.ex.length || worked(x) || x.bw || x.meas || x.protein || x.note || x.food?.length || x.health;
const contents = x => { const D = Object.keys(x.days).filter(d => filled(x.days[d])).sort(); return { days: D.length, from: D[0], to: D.at(-1), workouts: D.filter(d => worked(x.days[d])).length,
  foods: D.reduce((a, d) => a + (x.days[d].food?.length ?? 0), 0), templates: x.templates?.length ?? 0, custom: Object.keys(x.exInfo ?? {}).length }; };
const compareTable = (a, b, ha, hb) => { const A = contents(a), B = contents(b); return `<table class="cmp"><thead><tr><th></th><th scope="col">${ha}</th><th scope="col">${hb}</th></tr></thead><tbody>${[['Days with entries', 'days'], ['First day', 'from'], ['Last day', 'to'], ['Workouts', 'workouts'],
  ['Foods logged', 'foods'], ['Templates', 'templates'], ['Exercise settings', 'custom']].map(([l, k]) => { const f = v => k === 'from' || k === 'to' ? v ? new Date(v + 'T12:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—' : int(v); return `<tr><th scope="row">${l}</th><td>${f(A[k])}</td><td>${f(B[k])}</td></tr>`; }).join('')}</tbody></table>`; };
async function backupState() {
  const at = localStorage.getItem(BAK), ck = localStorage.getItem(CHECKED), kept = await navigator.storage?.persisted?.().catch(() => false), rec = await store.recovery().catch(() => null);
  $('storeInfo').textContent = `Your data is stored on this device only. ${kept ? 'The browser has agreed to keep it.' : 'The browser may clear it if space runs out, or if you delete the app.'} A backup file is your safety net.`;
  $('lastBackup').textContent = `Last export started: ${at ? since(at) : 'never'}. Last backup checked: ${ck ? since(ck) : 'never'}.`;
  $('recoverBtn').hidden = !rec;
  if (rec) $('recoverBtn').textContent = `Go back to before the restore (${shortDate(localDay(rec.at))})`;
}
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);
const isNum = n => typeof n === 'number' && Number.isFinite(n);
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
// every field is checked: a bad name crashes render(), and sets/reps/kg/done go into innerHTML unescaped
const opt = (v, f) => v === undefined || f(v);
const isText = n => v => typeof v === 'string' && v.length <= n;
const isSet = q => isObj(q) && isNum(q.w) && isNum(q.r) && typeof q.d === 'boolean' && opt(q.type, v=>v==='F'||v==='B') && opt(q.slot, n=>Number.isInteger(n)&&n>=0&&n<100) && opt(q.x, v => v === true) && opt(q.e, isNum); // x: drop set, e: reps left in reserve
const isEntry = e => isObj(e) && typeof e.name === 'string' && isNum(e.sets) && isNum(e.reps) && isNum(e.kg) &&
  opt(e.done, isNum) && opt(e.feel, f => [1, 2, 3].includes(f)) && opt(e.lo, isNum) && opt(e.hi, isNum) && opt(e.note, isText(500)) &&
  opt(e.s, s => Array.isArray(s) && s.length > 0 && s.length <= 100 && s.every(isSet)) && opt(e.wu, s => Array.isArray(s) && s.length <= 100 && s.every(isSet)) &&
  ['ss', 'light', 'fix'].every(k => opt(e[k], v => typeof v === 'boolean'));
const isFood = f => isObj(f) && isText(80)(f.n) && ['k', 'p', 'c', 'f'].every(k => isNum(f[k])) && opt(f.g, isNum) && opt(f.id, isText(60)) && opt(f.m, m => MEALS.includes(m));
const isNums = keys => o => isObj(o) && Object.entries(o).every(([k, v]) => keys.includes(k) && isNum(v) && v > 0);
const isProg = p => isObj(p) && opt(p.ramp,validRamp) && opt(p.warmRest,n=>Number.isInteger(n)&&n>=0&&n<=3600) && ['sets', 'min', 'max', 'inc', 'rest'].every(k => optPos(p[k])) && opt(p.note, isText(200)) && opt(p.grid, g => Array.isArray(g) && g.every(isNum));
const posInt = n => Number.isInteger(n) && n > 0;
const isWg = g =>Number.isInteger(g) && g >= 1 && g <= 7;
const optPos = v => v === undefined || isNum(v) && v > 0; // optional field: missing, or a number above 0
const isPlan = L => Array.isArray(L) && L.every(i => isObj(i) && (isText(80)(i.t) || Object.hasOwn(CARDIO, i.c) && optPos(i.min) && optPos(i.km)));
const isDay = d => isObj(d) && isNum(d.water) && Array.isArray(d.ex) && d.ex.every(isEntry) &&
  optPos(d.goal) && (d.wg === undefined || isWg(d.wg)) && optPos(d.bw) && optPos(d.t0) && optPos(d.t1) &&
  (d.protein === undefined || isNum(d.protein) && d.protein >= 0) && (d.pg === undefined || posInt(d.pg)) &&
  opt(d.note, isText(500)) && opt(d.food, f => Array.isArray(f) && f.every(x => isFood(x) && isText(60)(x.id) && MEALS.includes(x.m) && isNum(x.g))) && opt(d.health, isNums(HEALTH)) &&
  (d.cardio === undefined || Array.isArray(d.cardio) && d.cardio.every(c => isObj(c) && Object.keys(c).every(k => ['type', 'min', 'km'].includes(k)) &&
    Object.hasOwn(CARDIO, c.type) && isNum(c.min) && c.min > 0 && optPos(c.km))) &&
  (d.meas === undefined || isObj(d.meas) && Object.entries(d.meas).every(([k, v]) => MEAS.includes(k) && isNum(v) && v > 0));
const validBackup = x => isObj(x) && validHabits(x.habits) && isNum(x.goal) && x.goal > 0 && isObj(x.days) &&
  Object.entries(x.days).every(([k, d]) => isDate(k) && isDay(d)) &&
  (x.templates === undefined || Array.isArray(x.templates) && x.templates.every(p => isObj(p) && typeof p.name === 'string' &&
    (p.lastUsed === undefined || isDate(p.lastUsed)) && Array.isArray(p.ex) && p.ex.every(isEntry))) &&
  (x.weekGoal === undefined || isWg(x.weekGoal)) && (x.proteinGoal === undefined || posInt(x.proteinGoal)) && optPos(x.bar) &&
  (x.exInfo === undefined || isObj(x.exInfo) && Object.values(x.exInfo).every(v => isObj(v) &&
    Object.entries(v).every(([f, t]) => f === 'm' ? MUSCLES.includes(t) : f === 'eq' ? EQUIP.includes(t) : f === 'kind' ? ['w', 'bw', 'time'].includes(t) : (f === 'cue' || f === 'id') && isText(500)(t)))) &&
  optPos(x.goalTop) && optPos(x.rest) && opt(x.sound, v => v === 'off') && opt(x.prot, v => v === 'off') && opt(x.effort, v => ['rir', 'rpe'].includes(v)) &&
  opt(x.gym, g => Array.isArray(g) && g.every(isText(20))) && opt(x.plan, p => isObj(p) && Object.entries(p).every(([k, L]) => /^[1-7]$/.test(k) && isPlan(L))) && opt(x.planAt, p => isObj(p) && Object.entries(p).every(([k, L]) => isDate(k) && isPlan(L))) && opt(x.plates, g => Array.isArray(g) && g.length > 0 && g.every(v => isNum(v) && v > 0)) &&
  opt(x.tg, isNums(['kcal', 'carb', 'fat', 'steps', 'cheat'])) && opt(x.prog, p => isObj(p) && Object.values(p).every(isProg)) &&
  opt(x.me, m => isObj(m) && opt(m.name, isText(40)) && opt(m.sex, v => ['m', 'f'].includes(v)) && opt(m.goal, v => ['maintain', 'build', 'lose'].includes(v)) && ['age', 'height', 'act'].every(k => optPos(m[k]))) &&
  opt(x.easy, o => isObj(o) && optPos(o.every) && opt(o.at, isDate) && opt(o.snooze, isDate)) &&
  opt(x.foods, o => isObj(o) && opt(o.list, l => Array.isArray(l) && l.every(isFood)) && opt(o.meals, l => Array.isArray(l) && l.every(m => isObj(m) && isText(80)(m.n) && Array.isArray(m.L) && m.L.every(f => isFood(f) && isNum(f.g)))));
const replaceData = x => { for (const k of Object.keys(data)) delete data[k]; Object.assign(data, normalise(x)); };
// a Coach backup is added to what's here, on a copy first, so a bad file changes nothing
function importCoach(file) {
  let copy, got;
  try { copy = structuredClone(data); got = mergeCoach(copy, file); } catch { copy = null; }
  if (!copy || !validBackup(copy)) return alert('That Coach backup could not be read. Nothing was changed.');
  openSheet(`${sheetHead('Add from Coach')}<p>${plural(got.workouts, 'workout')}, ${plural(got.days, 'day')} of food and health, ${plural(got.templates, 'template')}.</p>
    <p class="sub" style="margin-top:8px">${got.both ? `${plural(got.both, 'workout')} fall on days that already have one: both are kept. ` : ''}Nothing in EasySport is removed.</p>
    <button type="button" class="btn-block" data-s="ok" style="margin-top:16px">Add to my data</button>`, {
    ok: async () => {
      // worked out again on the data as it is now, in case something was logged while this was open
      const now = structuredClone(data); mergeCoach(now, file); replaceData(now); closeSheet(); seedMiles(); seedRewards();
      const ok = await save(); render(); endImport(); if (ok) toast('Coach backup added');
    },
  });
}
const endImport = () => { localStorage.setItem('easysport-setup-done', today()); if (document.body.classList.contains('setup')) show('today'); }; // a restore from the welcome screen ends it
const readBackup = async file => { try { return JSON.parse(await file.text()); } catch { return null; } };
const NOT_OURS = 'That file is not an EasySport or Coach backup. Nothing was changed.';
async function restore(x, why, done) {
  replaceData(x);
  localStorage.removeItem('easysport-started'); // starts of the replaced data
  seedMiles(); seedRewards(); // imported totals count as celebrated, so the next tick doesn't toast old ones
  resetForm();
  const ok = await save({ replace: why }); render(); endImport(); if (ok) toast(done);
}
$('importFile').onchange = async e => {
  const file = e.target.files[0];
  e.target.value = ''; // so the same file can be picked again
  if (!file) return;
  const x = await readBackup(file);
  if (x?.app === 'coach-m' && isObj(x.data) || Array.isArray(x?.routines)) return importCoach(x);
  if (!validBackup(x)) return alert(NOT_OURS);
  const next = migrate(x), empty = !Object.values(data.days).some(filled) && !data.templates.length; // an older backup has water in glasses
  openSheet(`${sheetHead('Restore this backup?')}${compareTable(next, data, 'In the file', 'On this device')}
    <p class="sub" style="margin:12px 0">${empty ? '' : 'Everything on this device is replaced by the file. A copy of what you have now is kept, so you can go back from Settings.'}</p>
    ${empty ? '' : '<button type="button" class="ghost btn-block" data-s="copy">Save my current data to a file first</button>'}
    <button type="button" class="btn-block" data-s="ok" style="margin-top:8px">${empty ? 'Restore' : 'Replace my data'}</button>`, {
    copy: async b => { if (await saveFile(data, `easysport-backup-${today()}-before-restore.json`)) b.textContent = 'File saved. Check it is where you expect'; },
    ok: () => { closeSheet(); restore(next, 'restore', 'Backup restored'); },
  });
};
$('checkFile').onchange = async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  const x = await readBackup(file), good = validBackup(x), y = good && normalise(migrate(x));
  if (good) { localStorage.setItem(CHECKED, today()); render(); }
  openSheet(`${sheetHead(good ? 'This backup works' : 'This file can\'t be restored')}${good ? `${compareTable(y, data, 'In the file', 'On this device')}<p class="sub" style="margin-top:12px">${contents(y).days < contents(data).days ? 'It opens and every entry is valid. You have logged more since, so export again when you can.' : 'It opens, every entry is valid and it holds as many days as this device.'} Nothing was changed.</p>`
    : '<p class="sub">It is damaged or from another app. Your data on this device is fine. Export a new backup.</p>'}`, {});
};
$('recoverBtn').onclick = async () => {
  const rec = await store.recovery();
  if (!rec) return;
  openSheet(`${sheetHead('Go back?')}${compareTable(rec.data, data, 'Before', 'Now')}<p class="sub" style="margin:12px 0">What you have now is kept the same way, so you can switch back.</p><button type="button" class="btn-block" data-s="ok">Go back</button>`, {
    ok: () => { closeSheet(); restore(rec.data, 'undo restore', 'Your earlier data is back'); } });
};
const left = e => (e.done || 0) < e.sets;
// the first with sets left; inside a superset, the one with fewer sets done, so the two alternate
const currentEx = t => {
  const i = t.ex.findIndex(left);
  if (i < 0) return undefined;
  const group = [t.ex[i]];
  for (let j = i; t.ex[j].ss && t.ex[j + 1]; j++) group.push(t.ex[j + 1]);
  return group.filter(left).reduce((a, b) => (b.done || 0) < (a.done || 0) ? b : a);
};
$('logTpls').onclick = e => { const b = e.target.closest('[data-start]'); if (b) startTemplate(data.templates[b.dataset.start]); };
$('todayList').addEventListener('toggle', e => {
  if (!e.target.isConnected || !e.target.matches('.warmGroup')) return;
  const x = rows[e.target.dataset.i];
  if (x) e.target.open ? warmClosed.delete(x) : warmClosed.add(x);
},true);
$('todayList').onclick = e => {
  if (!e.target.isConnected || e.target.closest('#exForm')) return; // the edit form inside a row has its own handlers (its Warm-up tap has already redrawn)
  const t = day(cur()), ed = e.target.closest('button[data-edit]');
  if (ed) {
    editing = rows[ed.dataset.edit];
    $('exName').value = editing.name; $('exSets').value = editing.sets; $('exReps').value = editing.reps; $('exKg').value = editing.kg || '';
    $('exHint').textContent = ''; $('exSubmit').textContent = 'Save'; $('exCancel').hidden = false;
    plateLine(); addOpen = false;
    if (editing !== currentEx(t)) openEx = editing;
    const x = editing;
    redraw(x, '#exForm [data-step]'); // a stepper button, so no keyboard pops up
    rowOf(x).scrollIntoView({ block: 'nearest' });
    return;
  }
  const op = e.target.closest('button[data-open]');
  if (op) {
    const x = rows[op.dataset.open];
    if (editing) resetForm(); // one open row besides the current one, so this closes an edit
    openEx = openEx === x ? null : x;
    return redraw(x, `[data-open="${op.dataset.open}"]`);
  }
  const b = e.target.closest('button[data-i]');
  if (!b) return;
  const x = rows[b.dataset.i], i = t.ex.indexOf(x), was = x?.done;
  if (i < 0) return render(); // deleted in another tab
  let up = false;
  if (b.dataset.kind) return chooseSet(x,i,b.dataset.kind[0]==='w',Number(b.dataset.kind.slice(1)));
  if (b.dataset.act && b.dataset.act !== 'del') return rowAct(b.dataset.act, t, i);
  if (b.dataset.wu) { const q = x.wu[b.dataset.wu - 1]; q.d = !q.d; unlockSound();
    const seconds = prog(x.name.toLowerCase()).warmRest ?? 60;
    if (cur() === today()) setRest(q.d && seconds ? Date.now()+seconds*1000 : 0);
  }
  else if (b.dataset.d) {
    const k = +b.dataset.d, q = split(x).s[k - 1];
    up = q.d = !q.d; pop = up ? `${i}-${k}` : null;
    syncEntry(x);
    // only ticks that add a set, live today, move the workout clock; filling in a past day doesn't
    if (up && cur() === today()) {
      const now = Date.now(); t.t0 ??= now; t.t1 = now; unlockSound();
      setRest(x.s[k]?.x && !x.s[k].d || x.ss && t.ex[i + 1] && x.done > (t.ex[i + 1].done || 0) ? 0 : now + restLen(x) * 1000); // straight on to a drop set or the other half of a superset
    }
    if (!up && cur() === today()) { setRest(0); if (!t.ex.some(e => e.done > 0)) { delete t.t0; delete t.t1; } } // nothing ticked: the workout hasn't begun
    if (up && x.done >= x.sets && !editing) openEx = x; // the next exercise becomes current; this one stays open for the feel buttons
  }
  else if (b.dataset.e) { const [j, v] = b.dataset.e.split('-').map(Number), q = split(x).s[j]; if (q.e === v) delete q.e; else q.e = v; }
  else if (b.dataset.f) { const f = +b.dataset.f; if (x.feel === f) delete x.feel; else x.feel = f; } // tap the chosen one again to clear
  else {
    t.ex.splice(i, 1);
    clearTimeout(undo?.t); // only the latest delete can be undone
    undo = { e: x, i, d: cur(), t: setTimeout(() => { undo = null; $('undo').innerHTML = ''; }, 5000) };
    $('undo').innerHTML = `<span>Deleted ${esc(x.name)}</span><button type="button">Undo</button>`;
  }
  save();
  redraw(x, 'button' + Object.entries(b.dataset).map(([k, v]) => `[data-${k}="${v}"]`).join('')); pop = null;
  if (up && x.done >= x.sets) $('todayList').querySelector('[aria-current] .sets')?.scrollIntoView({ block: 'nearest' }); // the next set to do, clear of the rest clock
  if (up && cur() === today() && !$('doneCard').hidden) finishWorkout();
  if (up) rewards((was === 0 || cur() === today()) && newRecord(x)); // an old day's entry that already counted has no news
};
$('undo').onclick = e => {
  if (!e.target.closest('button') || !undo) return;
  clearTimeout(undo.t);
  if (undo.cardio) { const { d, i, c } = undo.cardio; (day(d).cardio ??= []).splice(i, 0, c); }
  else if (undo.add) { const { d, f, n } = undo.add, x = day(d); x[f] = Math.max(0, (x[f] ?? 0) - n); }
  else if (undo.rename) {
    for (const [x, n] of undo.rename.names) x.name = n;
    for (const [f, q, v] of undo.rename.tags) { if (v !== undefined) (data[f] ??= {})[q] = v; else if (data[f]) delete data[f][q]; }
    for (const f of ['exInfo', 'prog']) if (data[f] && !Object.keys(data[f]).length) delete data[f];
    exOpen = undo.rename.old; resetForm();
  }
  else day(undo.d).ex.splice(undo.i, 0, undo.e);
  undo = null; $('undo').innerHTML = '';
  save(); render();
};
$('renameBtn').onclick = () => { $('renameForm').hidden = false; $('renameName').value = $('exTitle').textContent; $('renameName').focus(); };
// renames every entry with that name in every day and template; a name that already exists merges the two histories
$('renameForm').onsubmit = e => {
  e.preventDefault();
  const name = $('renameName').value.trim(), old = exOpen, k = name.toLowerCase();
  if (!name) return toast('The name can\'t be empty');
  const all = [...Object.values(data.days).flatMap(d => d.ex), ...data.templates.flatMap(p => p.ex)];
  if (k !== old && all.some(x => x.name.toLowerCase() === k) &&
    !confirm(`"${name}" already exists. Both histories will be combined. Continue?`)) return;
  // what undo puts back: only the names and tags this rename touched, so anything logged meanwhile stays
  const names = all.filter(x => x.name.toLowerCase() === old).map(x => [x, x.name]), tags = ['exInfo', 'prog'].flatMap(f => [old, k].map(q => [f, q, structuredClone(data[f]?.[q])]));
  for (const [x] of names) x.name = name;
  // the tag (stored or built-in) moves with the name; on a merge the target keeps its own
  if (k !== old) {
    const tag = { ...Object.fromEntries(Object.entries(exTag(old)).filter(([, v]) => v)), ...(lib.catalogOf(old) ? { id: lib.catalogOf(old).id } : {}) };
    if (data.prog?.[old]) { data.prog[k] ??= data.prog[old]; delete data.prog[old]; }
    delete data.exInfo?.[old];
    if (!data.exInfo?.[k] && !EX_DEFAULT[k] && !LIB_BY.has(k) && Object.keys(tag).length) (data.exInfo ??= {})[k] = tag;
    if (data.exInfo && !Object.keys(data.exInfo).length) delete data.exInfo;
  }
  exOpen = k; $('renameForm').hidden = true; resetForm();
  save(); render();
  clearTimeout(undo?.t); // the rename takes the undo bar; an older delete can't be undone after it
  undo = { rename: { names, tags, old }, t: setTimeout(() => { undo = null; $('undo').innerHTML = ''; }, 5000) };
  $('undo').innerHTML = `<span>Renamed to ${esc(name)}</span><button type="button">Undo</button>`;
};
$('editDone').onclick = () => { active = null; addOpen = false; resetForm(); render(); };
$('dayInfo').onclick = e => { if (e.target.id === 'editDay') { active = calDay; resetForm(); show('log'); } };
// an inline field, not prompt(): some in-app browsers don't support pop-ups
$('tplForm').onsubmit = e => {
  e.preventDefault();
  const ex = day(cur()).ex, name = $('tplName').value.trim();
  if (!ex.length) return toast('Log some exercises today first, or tap Build a template.');
  if (!name) return;
  data.templates.push({ name, ex: ex.map(plain) });
  $('tplName').value = '';
  save(); render(); toast(`Saved template "${name}"`);
};
// Plan only open dates. Prefer space between sessions, then rotate primary groups.
function adaptiveWeek(mon) {
  const td = today(), dates = Array.from({length:7},(_,i)=>addDays(mon,i));
  const occupied = dates.filter(d=>workedOut(d) || (d>=td && (plan.on(d)?.length || data.days[d]?.ex.length)));
  const goal = weekGoalOf(mon), count = Math.max(0,goal-occupied.length);
  const candidates = dates.filter(d=>d>=td && !occupied.includes(d) && !data.planAt?.[d] && !data.days[d]?.ex.length);
  const chosen = [], anchors = [...occupied];
  for (const d of [addDays(mon,-1),addDays(mon,7)]) if (workedOut(d)||plan.on(d)?.length) anchors.push(d);
  const distance = d => anchors.length ? Math.min(...anchors.map(a=>Math.abs(dn(a)-dn(d)))) : 0;
  while (chosen.length<count && candidates.length) {
    candidates.sort((a,b)=>distance(b)-distance(a));
    const d = candidates.shift();
    chosen.push(d); anchors.push(d);
  }
  const pool = data.templates.filter(t=>t.id && t.ex.length);
  const recent = new Map(), used = new Map(), additions = new Map();
  for (let i=-7;i<7;i++) {
    const d=addDays(mon,i);
    const exercises = data.days[d]?.ex ?? [];
    const groups = muscleSets(exercises,true);
    const planned = (plan.on(d)??[]).filter(item=>item.t).map(plan.tpl);
    if (chosen.includes(d) && pool.length) {
      const ranked = pool.map(t=>{
        const keys = [...muscleSets(t.ex).keys()];
        const overlap = keys.filter(m=>recent.has(m) && i-recent.get(m)<=2).length;
        return {t, score: (used.get(t.id)??0)*2 + (keys.length ? overlap/keys.length : 1), keys};
      }).sort((a,b)=>a.score-b.score || (a.t.lastUsed??'').localeCompare(b.t.lastUsed??''));
      const pick=ranked[0];
      additions.set(d,pick.t); planned.push(pick.t);
    }
    for (const m of groups.keys()) recent.set(m,i);
    if (d>=td) for (const t of planned) {
      if (i>=0) used.set(t.id,(used.get(t.id)??0)+1);
      for (const m of muscleSets(t.ex).keys()) recent.set(m,i);
    }
  }
  return {dates,goal,occupied,additions,pool};
}
function adaptiveSheet(next=false) {
  const mon=addDays(monday(today()),next?7:0);
  const {dates,goal,occupied,additions,pool}=adaptiveWeek(mon);
  const rows=dates.map(d=>{
    const title=plan.wday(d)+' · '+shortDate(d), pick=additions.get(d);
    const planned=plan.on(d)??[];
    if (pick) return `<li><label class="check"><input type="checkbox" checked value="${d}" class="adaptPick"><span>${title}<br><b class="coachPick">${esc(pick.name)}</b><br><span class="sub">${esc(musclesOf(pick.ex))} · ~${lengthOf(pick.ex)} min</span></span></label></li>`;
    const status=workedOut(d)?'Logged':d<today()?'Past':planned.length?planned.map(plan.label).join(' + '):data.days[d]?.ex.length?'In progress':'Rest';
    return `<li><span>${title}<br><span class="sub">${esc(status)}</span></span>${d>=today() && data.planAt?.[d]?.length && !workedOut(d)?`<button class="ghost btn-sm" data-s="edit" data-v="${d}">Edit</button>`:''}</li>`;
  });
  const note=occupied.length>=goal?'Your goal is covered.':!pool.length?'Add a programme or build a template first.':!additions.size?'No open days left.': 'Suggestions rotate your templates and consider recent primary muscles. Uncheck any day to keep it free.';
  openSheet(`${sheetHead('Adaptive programme')}
    <div class="seg"><button data-s="thisWeek" aria-pressed="${!next}">This week</button><button data-s="nextWeek" aria-pressed="${next}">Next week</button></div>
    <p><b>${occupied.length} of ${goal} days covered</b></p><p class="sub">${note}</p>
    <ul class="adaptDays">${rows.join('')}</ul>
    ${additions.size?'<p class="sub">Selected dates only. Your recurring plan stays unchanged.</p><button class="btn-block" data-s="applyWeek">Save selected days</button>':''}`,{
    thisWeek:()=>adaptiveSheet(false), nextWeek:()=>adaptiveSheet(true),
    edit:b=>plan.dateSheet(b.dataset.v),
    applyWeek:()=>{
      const selected=[...$('sheetBody').querySelectorAll('.adaptPick:checked')].map(n=>n.value);
      if (!selected.length) return toast('Select at least one day');
      const fresh=adaptiveWeek(mon);
      if (selected.some(d=>fresh.additions.get(d)?.id!==additions.get(d).id)) {
        adaptiveSheet(next); return toast('Plan changed. Review the new suggestions.');
      }
      for (const d of selected) plan.setAt(d,[{t:additions.get(d).id}]);
      closeSheet(); save(); render(); toast('Scheduled '+plural(selected.length,'workout'));
    }
  });
}
$('adaptWeek').onclick=()=>adaptiveSheet();

// starter programmes: kg 0, so suggest() fills real weights from the user's own history later
const PROGRAMMES = [
  ['Push Pull Legs', [
    ['Push', 'Bench press 4×8, Overhead press 3×8, Incline dumbbell press 3×10, Lateral raise 3×12, Tricep pushdown 3×12'],
    ['Pull', 'Deadlift 3×5, Pull-up 3×8, Barbell row 3×8, Face pull 3×15, Bicep curl 3×12'],
    ['Legs', 'Squat 4×6, Romanian deadlift 3×8, Leg press 3×10, Leg curl 3×12, Calf raise 4×12']]],
  ['Upper Lower', [
    ['Upper', 'Bench press 4×6, Barbell row 4×8, Overhead press 3×8, Lat pulldown 3×10, Bicep curl 2×12, Tricep pushdown 2×12'],
    ['Lower', 'Squat 4×6, Romanian deadlift 3×8, Leg press 3×10, Leg curl 3×12, Calf raise 3×15']]],
  ['Full Body', [
    ['Full Body A', 'Squat 3×5, Bench press 3×5, Barbell row 3×8, Lateral raise 3×12, Crunch 3×15'],
    ['Full Body B', 'Deadlift 3×5, Overhead press 3×8, Pull-up 3×8, Lunge 3×10, Calf raise 3×15']]],
  ['Home Workout', [
    ['Home A', 'Push-up 3×12, Goblet squat 3×12, Dumbbell row 3×10, Glute bridge 3×15, Crunch 3×15'],
    ['Home B', 'Dumbbell bench press 3×10, Step-up 3×10, Hammer curl 3×12, Lunge 3×10, Push-up 3×10']]],
];
PROGRAMMES.push(['No Equipment', [
  ['Bodyweight A', 'Bodyweight Squat 3×10–20, Push-up 3×6–15, Glute bridge 3×10–20, Bodyweight Standing Calf Raise 3×12–20, Plank 3×30'],
  ['Bodyweight B', 'Seated Knee Extension (No Machine) 3×10–20, Push-up 3×6–15, Bodyweight Squat 3×10–20, Crunch 3×10–20, Side Plank 3×20']]]);
// the rep-range plans use the names already in the log, so "Tricep pushdown" doesn't split into two exercises
for (const [name, days] of Object.entries(PLANS)) PROGRAMMES.push([`${name.replace(/ \/ /g, ' ').replace(/\b\w/g, c => c.toUpperCase())}, 8–12 reps`,
  Object.entries(days).map(([n, L]) => [`${n} 8–12`, L.map(x => { const plank = x === 'Plank'; return `${x} 3×${plank ? 30 : '8–12'}`; }).join(', ')])]);
const progTemplates = i => PROGRAMMES[i][1].map(([name, list]) => ({ name, ex: list.split(', ').map(x => {
  const [, n, sets, reps, hi] = x.match(/^(.+) (\d+)×(\d+)(?:–(\d+))?$/);
  return { name: hi ? myName(n) : n, sets: +sets, reps: +reps, kg: 0, ...(hi ? { hi: +hi } : {}) };
}) }));
// appends the programme's templates, skipping names already there (any case); returns how many were added
const addProgramme = i => {
  const have = new Set(data.templates.map(p => p.name.toLowerCase())), add = progTemplates(i).filter(p => !have.has(p.name.toLowerCase()));
  data.templates.push(...add); $('tplFold').open = true; // a new template is shown, not hidden in the closed list
  return add.length;
};
const progInfo = ([name, ts]) => `<span><b>${name}</b>${ts.map(([t, list]) =>
  `<p class="sub"><b style="color:var(--text)">${t}:</b> ${list.split(', ').map(x => x.replace(/ \d+×[\d–]+$/, '')).join(', ')}</p>`).join('')}</span>`;
$('progList').innerHTML = PROGRAMMES.map((p, i) => `<div class="prog">${progInfo(p)}<button type="button" class="btn-sm" data-prog="${i}" aria-label="Add ${p[0]}">Add</button></div>`).join('');
$('progBtn').onclick = () => { const open = $('progList').classList.toggle('off'); $('progBtn').setAttribute('aria-expanded', !open); };
$('progList').onclick = e => {
  const b = e.target.closest('[data-prog]');
  if (!b) return;
  const n = addProgramme(+b.dataset.prog);
  if (n) { save(); render(); }
  toast(n ? `Added ${plural(n, 'template')}` : 'Already added');
};

// first run: only for a brand-new user (no data, no templates, key unset); the key is UI state, outside data and backups
const needSetup = !localStorage.getItem('easysport-setup-done') && !data.templates.length &&
  !Object.values(data.days).some(x => x.water || x.ex.length || worked(x) || x.bw || x.meas || x.protein || x.note || x.food || x.health);
$('tplList').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.tpl) return tplSheet(data.templates[b.dataset.tpl]);
  const p = data.templates[b.dataset.start ?? b.dataset.del];
  if (b.dataset.start) startTemplate(p);
  else if (confirm(`Delete template "${p.name}"?`)) { data.templates.splice(b.dataset.del, 1); save(); render(); }
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ex]');
  if (b && exKeys[b.dataset.ex]) openExercise(exKeys[b.dataset.ex].k, 'hist');
  const go = e.target.closest('[data-go]');
  if (go) show(go.dataset.go);
  // Back on the exercise page returns to the same spot it was opened from; other inner screens return to the last tab
  if (e.target.closest('[data-back]')) {
    if (active && document.body.dataset.page === 'water') goDay(today()); // Today always opens on today
    const from = !$('exTitle').closest('[data-tab]').hidden && trail.pop();
    if (from?.k) { exOpen = from.k; lib.stop(); render(); show('exercise'); }
    else { exOpen = null; if (from?.tab === 'library') lib.back(); else { if (document.body.dataset.page === 'library') lib.endPick(); show(from ? from.tab : sessionStorage.getItem('easysport-tab') || 'today'); } }
    if (from && from.tab !== 'library') scrollTo(0, from.y);
  }
});

// protein: the logged day's total, never below 0
const addProtein = g => { const t = day(cur()); t.protein = Math.max(0, (t.protein ?? 0) + g); save(); render(); if (g > 0) rewards(); };
document.querySelectorAll('[data-p]').forEach(b => b.onclick = () => addProtein(+b.dataset.p));
$('pForm').onsubmit = e => { e.preventDefault(); const g = Math.round(+$('pAmount').value); if (g) addProtein(g); $('pAmount').value = ''; };
// like the water goal: today's stamp moves too, past days keep theirs
$('pGoal').onchange = e => { const g = parseInt(e.target.value); if (g > 0) { data.proteinGoal = day().pg = g; save(); } render(); };
$('dayInfo').addEventListener('toggle', e => { if (e.target.id === 'dayEx') dayOpen = e.target.open; }, true);
$('yearOpen').onclick = () => { yearShown = null; show('year'); };
// step through years that have data, skipping empty ones
const stepYear = s => { const ys = yearsWithData(); yearShown = ys[ys.indexOf(yearShown) + s] ?? yearShown; render(); };
$('yearPrev').onclick = () => stepYear(-1);
$('yearNext').onclick = () => stepYear(1);
// Home quick adds: the add only, undoable from the bar (the screens' own buttons stay as they were)
function quickAdd(f, n) {
  const d = cur(), x = day(d);
  x[f] = (x[f] ?? 0) + n; save(); render(); rewards();
  clearTimeout(undo?.t);
  undo = { add: { d, f, n }, t: setTimeout(() => { undo = null; $('undo').innerHTML = ''; }, 5000) };
  $('undo').innerHTML = `<span>Added ${f === 'water' ? n + ' ml' : n + ' g'}</span><button type="button">Undo</button>`;
}
$('wForm').onsubmit = e => {
  e.preventDefault();
  const ml = Math.round(+$('wAmount').value);
  if (ml > 0) quickAdd('water', ml);
  $('wAmount').value = ''; $('wAmount').blur(); // closes the keyboard, so the ring and Undo are visible
};
$('tilePlus').onclick = () => {
  const card = $('waterCard'), counter = $('hwPct');
  const from = parseInt(counter.textContent, 10), wasFull = card.classList.contains('filled');
  cancelAnimationFrame(waterFrame);
  quickAdd('water', GLASS);
  navigator.vibrate?.(12);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Restart the surface motion on each tap. CSS retargets the rising fill in place.
  card.classList.remove('ripple', 'splash');
  void card.offsetWidth;
  card.classList.add('ripple');
  if (!wasFull && card.classList.contains('filled')) card.classList.add('splash');
  const to = parseInt(counter.textContent, 10), start = performance.now();
  const tick = now => {
    const progress = Math.min(1, Math.max(0, (now - start) / 240));
    counter.textContent = Math.round(from + (to - from) * progress) + '%';
    if (progress < 1) waterFrame = requestAnimationFrame(tick);
  };
  tick(start);
};
$('tileP20').onclick = () => quickAdd('protein', 20);
let going = false; // one start per tap, also when tapped twice
$('woBtn').onclick = () => { if (going) return; going = true; setTimeout(() => { going = false; }, 600); heroDo(); };
// Compare primary muscle groups only. Unknown exercises cannot earn a recommendation.
function muscleSets(list, logged = false) {
  const counts = new Map();
  for (const e of list) {
    const m = exTag(e.name.toLowerCase()).m;
    const n = logged ? setsOf(e).filter(q => q.d && !q.x).length : e.sets;
    if (m && n) counts.set(m, (counts.get(m) || 0) + n);
  }
  return counts;
}
function pickWorkout() {
  const yesterday = muscleSets(data.days[addDays(cur(), -1)]?.ex ?? [], true);
  const choices = data.templates.map((p, i) => {
    const groups = muscleSets(p.ex);
    const overlap = [...groups.keys()].filter(m => yesterday.has(m));
    const known = groups.size && p.ex.every(x => exTag(x.name.toLowerCase()).m);
    return { p, i, overlap, known };
  });
  const current = choices.find(x => x.p.ex === heroEx);
  const best = current?.overlap.length && choices.filter(x => x.known && !x.overlap.length)
    .sort((a,b) => (a.p.lastUsed || '').localeCompare(b.p.lastUsed || ''))[0];
  const rows = choices.map(({p,i,overlap}) => choice('go', `<b>${esc(p.name)}</b>${best?.i === i ? '<br><strong class="coachPick">Suggested · no primary muscle overlap</strong>' : ''}
    <br><span class="sub">${plural(p.ex.length, 'exercise')} · ${ago(p.lastUsed)}${overlap.length ? '<br>Also trained yesterday · ' + esc(overlap.join(', ')) : ''}</span>`, i));
  openSheet(`${sheetHead('Choose a workout')}<ul>${rows.join('')}</ul><button type="button" class="ghost btn-block" data-s="log" style="margin-top:8px">Quick log</button>`, {
    go: b => { closeSheet(); startTemplate(data.templates[b.dataset.v]); }, log: () => { closeSheet(); show('log'); } });
}
$('woCard').addEventListener('click', e => {
  const k = e.target.closest('[data-hero]')?.dataset.hero;
  if (k === 'see') heroSheet();
  if (k === 'log') show('log');
  if (k === 'week') toWeek();
  if (k === 'other') pickWorkout();
});
const toWeek = () => { show('workout'); $('planCard').scrollIntoView({ block: 'start' }); };
function recoveryPanel(template, targets, shorter) {
  const groups = muscleSets(template.ex), totals = new Map();
  for (let i = 1; i <= 3; i++) {
    const logged = muscleSets(data.days[addDays(cur(), -i)]?.ex ?? [], true);
    for (const [m, n] of logged) if (groups.has(m)) totals.set(m, (totals.get(m) || 0) + n);
  }
  const recent = [...totals].sort((a,b) => b[1] - a[1]).map(([m,n]) => esc(cap(m)) + ' · ' + plural(n, 'set'));
  const health = data.days[cur()]?.health ?? {};
  const readings = [health.sleep > 0 && hm(health.sleep) + ' sleep', health.rhr > 0 && Number(health.rhr) + ' bpm resting'].filter(Boolean);
  const count = targets.reduce((n,t) => n + t.sets, 0);
  const adjustable = !easyWeek() && (shorter || targets.some(t => t.sets > 1));
  const hint = shorter ? 'One fewer set per exercise, minimum one. Weights and reps stay as shown. Your template stays unchanged.'
    : adjustable ? 'Feeling tired? Try fewer sets for this workout only.' : '';
  return `<div class="recoveryPanel">
    <strong>Recovery check</strong>
    ${readings.length ? '<div class="sub">' + readings.join(' · ') + '</div>' : ''}
    <div class="sub">${recent.length ? 'Matching primary muscles over the past 3 days' : 'No matching primary sets logged in the past 3 days.'}</div>
    ${recent.length ? '<div class="coachPick">' + recent.join(' · ') + '</div>' : ''}
    ${hint ? '<div>' + hint + '</div>' : ''}
    ${adjustable ? `<button type="button" class="ghost btn-block" data-s="volume" aria-pressed="${shorter}">${shorter ? 'Restore full session' : 'Try fewer sets'}</button>` : ''}
    <b>${plural(count,'working set')} planned</b>
  </div>`;
}
function heroSheet(shorter = false, preview = null) {
  const exercises = preview?.ex ?? heroEx;
  const template = preview ?? data.templates.find(p => p.ex === exercises);
  const targets = template && exercises.map(e => templateTarget(e, shorter));
  const rows = exercises.map((e, i) => {
    const k = e.name.toLowerCase(), target = targets && targets[i];
    const value = target ? `${target.sets} × ${target.reps}${exTag(k).kind === 'time' ? ' s' : ''}${target.kg ? ' @ ' + target.kg + ' kg' : ''}`
      : `${e.sets} × ${e.lo ?? e.reps}${e.hi > (e.lo ?? e.reps) ? '–' + e.hi : ''}`;
    const reason = target && (target.why || (target.up ? target.up + ' · previous target met' : 'Build on your last session'));
    return `<li style="padding:4px 0"><button type="button" class="link row" data-s="ex" data-v="${i}" style="gap:12px">${lib.thumb(lib.entry(k))}<span style="min-width:0"><b>${esc(e.name)}</b><br><span class="sub">${value}</span>${reason ? '<br><span class="' + (target.up ? 'coachPick' : 'sub') + '">' + esc(reason) + '</span>' : ''}</span></button></li>`;
  });
  openSheet(`${sheetHead(esc(preview?.name ?? $('woTitle').textContent))}${template ? recoveryPanel(template, targets, shorter) + '<p class="label">Suggested starting targets</p>' : ''}<ul>${rows.join('')}</ul>
    ${template ? '<button type="button" class="btn-block" data-s="begin">Start workout</button>' : ''}`, {
    volume: () => { heroSheet(!shorter,preview); $('sheet').querySelector('[data-s=volume]').focus(); },
    begin: () => { closeSheet(); startTemplate(template, shorter); },
    ex: b => { closeSheet(); openExercise(exercises[b.dataset.v].name.toLowerCase()); } });
}
$('trLog').onclick = () => show('log');
$('weekCard').onclick = () => { calWeek = monday(today()); show('history'); };
$('tileStreak').onclick = () => show('history');
$('yearLink').onclick = () => { yearShown = null; show('year'); };
document.querySelector('.tabs').onclick = e => {
  const b = e.target.closest('[data-show]');
  if (!b) return;
  if (active) { active = null; resetForm(); render(); } // a bottom tab always goes back to today
  if (b.dataset.show === 'history') {
    calDay = today();
    calWeek = monday(calDay);
    dayOpen = false;
  }
  show(b.dataset.show);
};
// refresh when the app comes back from the background (e.g. next morning)
document.addEventListener('visibilitychange', () => { if (!document.hidden) { refresh(); store.pull(); } restClock(); });
for (const ev of ['focus', 'pageshow', 'online']) addEventListener(ev, () => store.pull());

// ---------- other tabs, failed saves and new versions
// Someone else's change is in the data already; the screen follows at once, or as soon as you have finished typing
const typing = () => { const a = document.activeElement; return !!a?.closest('main') && a.matches('input:not([type=checkbox], [type=radio], [type=file]), textarea, select'); };
let later = false;
function refresh() { if (later = typing()) return; render(); }
document.addEventListener('focusout', () => setTimeout(() => { if (later) refresh(); }, 350)); // after the tap that ended the typing
store.onchange = refresh;
store.onstate = s => { $('saveErr').hidden = s !== 'failed'; };
$('saveErr').onclick = async e => {
  const b = e.target.closest('[data-err]');
  if (b?.dataset.err === 'retry' && await store.save()) toast('Saved');
  if (b?.dataset.err === 'export') exportData();
};
addEventListener('beforeunload', e => { if (store.state === 'failed') e.preventDefault(); });
// the data lives on one device: a quiet reminder to export after a month, at most every two weeks
const SNOOZE = 'easysport-backup-later';
function backupTip(workouts) {
  const at = localStorage.getItem(BAK), wait = localStorage.getItem(SNOOZE);
  $('bakTip').hidden = document.body.dataset.page !== 'today' || workouts < 5 || !!active || at && daysSince(at) < 30 || wait && daysSince(wait) < 14;
  $('bakText').textContent = `Your training log is on this device only. Last export: ${at ? since(at) : 'never'}.`;
}
$('bakTip').onclick = e => { const b = e.target.closest('[data-bak]')?.dataset.bak; if (b === 'go') exportData(); if (b === 'later') { localStorage.setItem(SNOOZE, today()); render(); } };
const midWorkout = () => { const t = data.days[today()]; return !!t && t.ex.some(e => e.done > 0) && !!currentEx(t) && Date.now() - (t.t1 ?? 0) < 3 * 36e5; };
let reg = null, asked = false, checkedAt = Date.now();
const offerUpdate = () => { $('updBar').hidden = !(reg?.waiting && navigator.serviceWorker.controller) || midWorkout() || typing(); };
async function serviceWorker() {
  if (!('serviceWorker' in navigator)) return;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked || had && !midWorkout() && !typing() && !$('sheet').open) location.reload(); });
  try { reg = await navigator.serviceWorker.register('sw.js'); } catch {}
  if (!reg) return;
  const watch = w => w?.addEventListener('statechange', offerUpdate);
  watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing)); offerUpdate();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - checkedAt > 36e5) { checkedAt = Date.now(); reg.update().catch(() => {}); } });
}
$('updBtn').onclick = async () => { asked = true; await store.busy; reg?.waiting?.postMessage('update'); };

// ---------- bottom sheet: openSheet(html, {name: fn}); a tap on [data-s="name"] calls fn(element)
let sheetActs = {};
function openSheet(html, acts) {
  sheetActs = acts;
  const dialog = $('sheet');
  $('sheetBody').innerHTML = html;
  const heading = dialog.querySelector('h2');
  if (heading) {
    heading.id = 'sheetHeading';
    heading.tabIndex = -1;
    dialog.setAttribute('aria-labelledby',heading.id);
  } else dialog.removeAttribute('aria-labelledby');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  heading?.focus({preventScroll:true});
}
const closeSheet = () => $('sheet').close();
$('sheet').onclick = e => {
  if (e.target === $('sheet')) { const r = $('sheet').getBoundingClientRect(); if (e.clientY < r.top) closeSheet(); return; } // the dimmed part
  const b = e.target.closest('[data-s]');
  if (b?.dataset.s === 'close') return closeSheet();
  if (b) sheetActs[b.dataset.s]?.(b);
};
const sheetHead = t => `<div class="row spread" style="margin-bottom:12px"><h2 style="margin:0;min-width:0;overflow-wrap:anywhere">${t}</h2><button type="button" class="ghost btn-sm" data-s="close" style="flex:none">Close</button></div>`;
const choice = (s, label, v = '') => `<li><button type="button" class="link" data-s="${s}" data-v="${v}">${label}</button></li>`;

// ---------- exercise library: what's in the log keeps its own name, the rest comes from lib.js
const logged = () => new Set([...Object.values(data.days).flatMap(d => d.ex), ...data.templates.flatMap(p => p.ex)].map(e => e.name.toLowerCase()));
const myName = n => {
  const k = n.toLowerCase(), have = logged();
  if (have.has(k)) return n;
  const a = Object.keys(ALIAS).find(x => ALIAS[x] === k && have.has(x));
  return a ? cap(a) : n;
};
function pickExercise(title, pick, back) {
  let q = '', m = '';
  const all = lib.all().map(x => ({ ...x, words: lib.words(x) }));
  const list = () => all.filter(x => (!m || x.m === m) && fold(q).split(' ').every(w => x.words.includes(w)))
    .map(x => `<li style="padding:4px 0"><button type="button" class="link row" data-s="pick" data-v="${all.indexOf(x)}" style="gap:12px">${lib.thumb(x)}<span style="min-width:0"><b>${esc(x.name)}</b><br><span class="sub">${esc([x.m, lib.eqText(x)].filter(Boolean).join(' · '))}</span></span></button></li>`).join('') || '<li class="sub">No match.</li>';
  const chips = () => ['', ...MUSCLES].map(x => `<button type="button" class="chip" data-s="mus" data-v="${x}" aria-pressed="${x === m}">${x ? cap(x) : 'All'}</button>`).join('');
  openSheet(`${sheetHead(title)}<input id="libQ" type="search" placeholder="Search" aria-label="Search exercises"><button type="button" class="ghost btn-block" data-s="lib" style="margin-top:8px">${icon('search')}Open the library with the muscle map</button><div id="libM" class="chips scroll">${chips()}</div><ul id="libL">${list()}</ul>`, {
    mus: b => { m = b.dataset.v; const x = $('libM').scrollLeft; $('libM').innerHTML = chips(); $('libM').scrollLeft = x; $('libL').innerHTML = list(); },
    pick: b => pick(all[b.dataset.v].name),
    lib: () => { closeSheet(); const from = document.body.dataset.page, home = () => { exOpen = null; show(from); }; lib.open({ label: `${title}: open one, then tap Use`, short: 'this', back: () => { home(); back?.(); }, fn: n => { home(); pick(n); } }); },
  });
  $('libQ').oninput = e => { q = e.target.value; $('libL').innerHTML = list(); };
}
function openExercise(k, tab = 'tech') {
  const at = document.querySelector('[data-tab]:not([hidden])').dataset.tab;
  if (at !== 'exercise') trail.length = 0;
  trail.push({ tab: at, y: scrollY, k: at === 'exercise' ? exOpen : null });
  exOpen = k; $('renameForm').hidden = true; lib.tab(tab); lib.stop(); render(); show('exercise');
}
$('libBtn').onclick = () => lib.open();
$('exBrowse').onclick = () => pickExercise('Pick an exercise', n => { closeSheet(); $('exName').value = n; $('exName').oninput(); });
$('exSeg').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { exMode = b.dataset.m; render(); } };

// ---------- targets on the exercise page
function renderTargets() {
  const f = $('progForm'), p = prog(exOpen), s = suggest(exOpen, null, true);
  $('exNext').textContent = s ? `Next: ${s.kg ? `${s.kg} kg × ` : ''}${s.reps}${s.up ? ` (${s.up})` : s.why ? `. ${s.why}` : ''}` : 'First time? Pick a weight you could lift a few reps more with.';
  if (f.contains(document.activeElement) && f.dataset.k === exOpen) return; // never overwrite what's being typed
  f.dataset.k = exOpen;
  for (const k of ['min', 'max', 'sets', 'inc', 'rest', 'note']) f.elements[k].value = p[k] ?? '';
  f.elements.min.placeholder = s?.lo ?? '8'; f.elements.max.placeholder = s?.hi ?? '12'; f.elements.sets.placeholder = s?.sets ?? '3';
  f.elements.inc.placeholder = incOf(exOpen); f.elements.rest.placeholder = data.rest ?? 120;
  f.elements.grid.value = (p.grid ?? []).join(', '); f.elements.kind.value = exTag(exOpen).kind;
}
// "5, 7.5, 10": also "7,5" when the numbers are separated by spaces or semicolons
const weights = t => [...new Set(t.split(/[;\s]+|,\s+|,(?=\d+(?:,|$))/).map(num).filter(x => x > 0))].sort((a, b) => a - b);
$('progForm').onsubmit = e => {
  e.preventDefault();
  const f = e.target.elements, p = {};
  for (const key of ['ramp','warmRest']) if (prog(exOpen)[key] !== undefined) p[key] = prog(exOpen)[key];
  for (const k of ['min', 'max', 'sets', 'inc', 'rest']) { const v = num(f[k].value); if (v > 0) p[k] = ['inc'].includes(k) ? v : Math.round(v); }
  if (p.max && !p.min) p.min = Math.min(p.max, suggest(exOpen, null, true)?.lo ?? 8);
  if (p.max < p.min) p.max = p.min;
  const g = weights(f.grid.value), note = f.note.value.trim();
  if (g.length) p.grid = g; if (note) p.note = note;
  if (Object.keys(p).length) (data.prog ??= {})[exOpen] = p; else if (data.prog) delete data.prog[exOpen];
  document.activeElement?.blur();
  if (f.kind.value !== exTag(exOpen).kind) setTag('kind', f.kind.value); else { save(); render(); }
  toast('Targets saved');
};

const setLabels = { W: 'Warm-up', N: 'Normal', D: 'Drop set', F: 'Failure', B: 'Back-off' };
const setCode = q => q.x ? 'D' : q.type === 'F' || q.type === 'B' ? q.type : 'N';
const warmClosed = new WeakSet();
function warmPlan(x) {
  const k = x.name.toLowerCase(), w = setsOf(x)[0].w, custom = prog(k).ramp;
  if (!w) return [];
  if (!custom && exTag(k).eq === 'barbell') return warmup(w).filter(([v],i,L) => v < w && (!i || v > L[i-1][0]));
  const steps = custom ?? [[40,10],[60,6],[80,3]];
  return steps.map(([pct,r]) => [lighter(k,w,pct/100),r])
    .filter(([v]) => v > 0 && v < w && (exTag(k).eq !== 'barbell' || v >= barKg()));
}
function setControls(x,i) {
  const plan = !x.wu?.length && !x.done ? warmPlan(x) : [];
  return `<button type="button" data-i="${i}" data-act="ramp">Set options</button>
    ${plan.length ? `<button type="button" class="warmOffer" data-i="${i}" data-act="warm"><b>+ Warm-up</b><span>${plan.map(([w,r])=>w+' kg × '+r).join(' · ')}</span></button>` : ''}`;
}
function chooseSet(x,i,warm,j) {
  split(x);
  const source = warm ? x.wu : x.s, q = source[j], code = warm ? 'W' : setCode(q);
  const last = !warm && source.length === 1;
  const apply = b => {
    const next = b.dataset.v;
    closeSheet();
    if (!day(cur()).ex.includes(x) || source[j] !== q || next === code) return;
    if (warm && next !== 'remove' && x.s.length >= 100) return toast('Set limit reached');
    if (next === 'W' && x.wu?.length >= 100) return toast('Warm-up limit reached');
    if (warm || next === 'W') source.splice(j,1);
    if (next === 'W') {
      q.slot = j;
      (x.wu ??= []).push(q);
      warmClosed.delete(x);
      if (last) x.s.push({w:q.w,r:q.r,d:false});
    } else if (warm && next !== 'remove') {
      x.s.splice(q.slot ?? 0,0,q);
      delete q.slot;
    }
    if (!x.wu?.length) delete x.wu;
    if (q.type === 'F') delete q.e;
    delete q.type; delete q.x;
    if (next === 'W') delete q.e;
    if (next === 'D') q.x = true;
    if (next === 'B' || next === 'F') q.type = next;
    if (next === 'F') q.e = 0;
    syncEntry(x);
    if (x.done < x.sets) delete x.feel;
    if (cur() === today() && !day(cur()).ex.some(e=>e.done)) {
      delete day(cur()).t0; delete day(cur()).t1;
    }
    save(); redraw(x, `[data-i="${i}"].setType`);
  };
  openSheet(`${sheetHead('Set type')}<p class="sub">${esc(x.name)} · ${setLabels[code]} ${j+1}</p>
    <ul>${Object.entries(setLabels).map(([v,label])=>choice('kind',`<span class="setBadge kind${v}">${v}</span> ${label}${code===v?' ✓':''}`,v)).join('')}
    ${warm ? choice('kind','Remove warm-up','remove') : ''}</ul>
    <p class="sub">Warm-ups are separate from workout totals. Failure records zero reps in reserve. Drop and back-off sets count toward volume but don’t set your next target.${last?' Moving the only set to warm-ups leaves a fresh working set.':''}</p>`,{kind:apply});
}
function rampSheet(x,i) {
  const k=x.name.toLowerCase(), p=prog(k);
  openSheet(`${sheetHead('Set options')}<p class="sub">${esc(x.name)} · Saved for this exercise</p>
    <form id="rampForm">
    <label>Warm-up steps (% × reps)<input name="steps" placeholder="40x10, 60x6, 80x3" value="${(p.ramp??[]).map(a=>a.join('x')).join(', ')}"></label>
    <p class="sub">Leave blank for automatic steps. Use up to six increasing percentages. We round to available loads and skip steps at or above the working weight. Existing rows stay unchanged.</p>
    <label>Warm-up rest (seconds, 0 to skip)<input type="number" name="warm" min="0" max="3600" required value="${p.warmRest??60}"></label>
    <label>Working rest (seconds)<input type="number" name="work" min="1" placeholder="${data.rest??120}" value="${p.rest??''}"></label>
    <button class="btn-block">Save options</button></form>`,{});
  const form=$('rampForm'), f=form.elements;
  f.steps.oninput=()=>f.steps.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    const raw=f.steps.value.trim(), ramp=raw ? raw.split(',').map(s=>s.trim().split(/%?\s*[x×]\s*/i).map(Number)) : [];
    if (!validRamp(ramp)) {
      f.steps.setCustomValidity('Use 1–99% × 1–100 reps in increasing order, for example 40x10, 70x5');
      return f.steps.reportValidity();
    }
    if (!day(cur()).ex.includes(x)) return closeSheet();
    const prefs={...prog(k),warmRest:+f.warm.value};
    if (ramp.length) prefs.ramp=ramp; else delete prefs.ramp;
    if (f.work.value) prefs.rest=+f.work.value; else delete prefs.rest;
    (data.prog??={})[k]=prefs;
    closeSheet(); save(); redraw(x,`[data-i="${i}"][data-act="ramp"]`);
  };
}
function validRamp(a) {
  return Array.isArray(a) && a.length<=6 && a.every((pair,i)=>Array.isArray(pair) && pair.length===2 &&
    pair.every(Number.isInteger) && pair[0]>(i?a[i-1][0]:0) && pair[0]<100 && pair[1]>0 && pair[1]<=100);
}
// ---------- log rows
function rowAct(act, t, i) {
  const x = t.ex[i], done = () => { save(); redraw(x, `[data-i="${i}"][data-act]`); };
  if (act === 'add') { const q = split(x).s.at(-1); if (x.s.length < 30) { x.s.push({ w:q.w, r:q.r, d:false }); } syncEntry(x); return done(); }
  if (act === 'less') { split(x).s.pop(); syncEntry(x); return done(); }
  if (act === 'drop') { const q = split(x).s.at(-1), k = x.name.toLowerCase(); if (x.s.length < 30) x.s.push({ w: lighter(k, q.w, .8), r: q.r, d: false, x: true }); syncEntry(x); return done(); }
  if (act === 'ramp') return rampSheet(x,i);
  if (act === 'warm') {
    const W = warmPlan(x);
    if (!W.length) return toast('No lower weights available');
    warmClosed.delete(x);
    split(x).wu = W.map(([v, r]) => ({ w: v, r, d: false }));
    return done();
  }
  const mv = n => () => { const i = t.ex.indexOf(x); t.ex.splice(i, 1); t.ex.splice(i + n, 0, x); closeSheet(); save(); redraw(x, '[data-act="more"]'); };
  openSheet(`${sheetHead(esc(x.name))}<ul>${choice('form', 'Technique and demonstration')}${choice('targets', 'Targets and history')}${x.done ? '' : choice('swap', 'Swap for something similar')}
    ${i < t.ex.length - 1 ? choice('ss', x.ss ? 'Undo superset' : `Superset with ${esc(t.ex[i + 1].name)}`) : ''}
    ${i ? choice('up', 'Move up') : ''}${i < t.ex.length - 1 ? choice('down', 'Move down') : ''}</ul>
    <label style="display:block;margin-top:12px">Note for this exercise<input id="rowNote" maxlength="500" value="${esc(x.note ?? '')}"></label><button type="button" class="btn-block" data-s="note" style="margin-top:12px">Save note</button>`, {
    form: () => { closeSheet(); openExercise(x.name.toLowerCase()); },
    targets: () => { closeSheet(); openExercise(x.name.toLowerCase(), 'hist'); },
    ss: () => { if (x.ss) delete x.ss; else x.ss = true; closeSheet(); done(); },
    up: mv(-1), down: mv(1),
    note: () => { const v = $('rowNote').value.trim(); if (v) x.note = v; else delete x.note; closeSheet(); done(); },
    swap: () => {
      const k = x.name.toLowerCase(), tag = exTag(k), have = new Set(t.ex.map(e => e.name.toLowerCase())), best = lib.instead({ ...lib.entry(k), k }), id = y => best.findIndex(b => b.k === y.k);
      // the closest first, then the rest of the same muscle group; what you can use comes before what you can't
      const L = lib.all().filter(y => !have.has(y.k) && (id(y) >= 0 || y.m === tag.m) && y.kind === tag.kind).sort((a, b) => lib.have(b) - lib.have(a) || (id(b) >= 0) - (id(a) >= 0) || id(a) - id(b));
      openSheet(`${sheetHead('Swap for')}<ul>${L.map((y, n) => choice('to', `<b>${esc(y.name)}</b><br><span class="sub">${esc(lib.eqText(y))}${lib.have(y) ? '' : ', not on your equipment list'}</span>`, n)).join('') || '<li class="sub">Nothing similar in the library.</li>'}</ul>`, {
        to: b => {
          const n = L[b.dataset.v].name, s = suggest(n) ?? { sets: x.sets, reps: x.lo ?? x.reps, lo: x.lo, hi: x.hi, kg: 0 };
          const i = t.ex.indexOf(x), y = t.ex[i] = newEntry(n, { ...s, ss: x.ss });
          closeSheet(); save(); redraw(y, `[data-i="${i}"]`);
        },
      });
    },
  });
}
// typing in a set: saved at once, without a redraw, so the keyboard and the next tap aren't disturbed
$('todayList').addEventListener('input', e => {
  const n = e.target;
  if (!n.dataset.f || n.dataset.i === undefined || n.tagName !== 'INPUT') return;
  const x = rows[n.dataset.i], v = num(n.value);
  if (!day(cur()).ex.includes(x)) return;
  if (n.dataset.wu) {
    if (n.dataset.f === 'r' && v < 1) return;
    x.wu[n.dataset.wu - 1][n.dataset.f] = n.dataset.f === 'r' ? Math.round(v) : v;
  }
  else {
    const j = n.dataset.d - 1, S = split(x).s;
    if (n.dataset.f === 'r' && !(v >= 1)) return; // being cleared to type another number
    S[j][n.dataset.f] = n.dataset.f === 'r' ? Math.round(v) : v;
    // a new weight carries to the sets still to do
    if (n.dataset.f === 'w' && !S[j].d && !S[j].x && S[j].type !== 'B') for (let m = j + 1; m < S.length; m++) if (!S[m].d && !S[m].x && S[m].type !== 'B') {
      S[m].w = v; $('todayList').querySelector(`input[data-i="${n.dataset.i}"][data-d="${m + 1}"][data-f="w"]`).value = v || '';
    }
    syncEntry(x);
    if (!j && n.dataset.f === 'w') {
      const controls = rowOf(x).querySelector('.setacts');
      controls.querySelector('[data-act=ramp]').remove();
      controls.querySelector('.warmOffer')?.remove();
      controls.insertAdjacentHTML('beforeend',setControls(x,n.dataset.i));
    }
    if (x === currentEx(day(cur()))) sessionTarget(x,S.find(q=>!q.d));
    if (!$('doneCard').hidden) $('finishKg').textContent = int(day(cur()).ex.reduce((sum,e)=>sum+vol(e),0));
  }
  save();
});
$('todayList').addEventListener('focusin', e => { if (e.target.dataset.f && e.target.tagName === 'INPUT') e.target.select(); });

// ---------- easy weeks and lighter days, on the workout card
function coachTip(t, next, resting) {
  const box = $('woTip'), td = today(), h = data.days[td]?.health ?? {}, E = data.easy ?? {};
  box.hidden = true;
  if (active) return;
  const say = (text, ...bs) => { box.hidden = false; box.innerHTML = `${text}<div class="row">${bs.map(([k, l], i) => `<button type="button" class="btn-sm${i ? ' ghost' : ''}" data-tip="${k}">${l}</button>`).join('')}</div>`; };
  if (easyWeek()) return say(`Easy week through ${shortDate(addDays(E.at, 6))}. New targets use lighter weights or fewer sets.`, ['endEasy', 'End it now']);
  if (t.ex.length) return;
  if (lightDay() === td) return say('Lighter session today: weights are about 10% lower.', ['normal', 'Train normally']);
  const past = Array.from({ length: 21 }, (_, i) => data.days[addDays(td, -i - 1)]?.health?.rhr).filter(Boolean).sort((a, b) => a - b), usual = past.length > 4 ? past[past.length >> 1] : 0;
  const low = [h.sleep < 6 && `${hm(h.sleep)} of sleep`, usual && h.rhr >= usual + 5 && `resting heart rate ${h.rhr - usual} above your usual`].filter(Boolean);
  const fine = localStorage.getItem('easysport-fine') === td;
  if (resting) return; // a planned rest day needs no lighter session
  if (low.length && !fine) return say(`${cap(low.join(' and '))}. A session about 10% lighter still counts.`, ['light', 'Go lighter'], ['fine', 'I feel fine']);
  // the same muscles with six or more sets yesterday: say so, and leave the choice
  if (next && !fine) {
    const was = muscleSets(data.days[addDays(td, -1)]?.ex ?? [], true), now = muscleSets(next.ex);
    const tired = [...now.keys()].filter(m => now.get(m) >= 3 && was.get(m) >= 6);
    if (tired.length) return say(`You did ${tired.map(m => `${was.get(m)} sets for ${esc(m)}`).join(' and ')} yesterday, and this workout trains ${tired.length > 1 ? 'them' : 'it'} again. Another day or workout gives more rest.`, ['fine', 'Keep it'], ...(data.templates.length > 1 ? [['other', 'Another workout']] : []));
  }
  if (!next || E.snooze > td) return;
  // Only rated working sessions count. A lighter day or easy week resets the run.
  const rated = [];
  for (let i=1;i<=14 && rated.length<3;i++) {
    const d=addDays(td,-i);
    if (E.at && d<addDays(E.at,7)) break;
    const entries=(data.days[d]?.ex??[]).filter(lifted);
    if (entries.length && entries.every(e=>e.light)) break;
    const scores=entries.filter(e=>!e.light && e.feel && e.done===e.sets);
    if (scores.length) rated.push(scores.filter(e=>e.feel===3).length*2>=scores.length);
  }
  const hard=!E.disableRatings && rated.length===3 && rated.every(Boolean);
  const due=[6,8,10,12].includes(E.every) && (!E.at || td>=addDays(E.at,7+7*E.every)) &&
    Array.from({length:E.every},(_,w)=>Array.from({length:7},(_,i)=>data.days[addDays(td,-1-w*7-i)])
      .some(day=>day?.ex.some(e=>lifted(e)&&!e.light))).every(Boolean);
  if (hard || due) {
    const why=hard?'At least half your rated exercises felt hard in each of your last three rated sessions.':`You logged strength work in each of the last ${E.every} weeks.`;
    say(why+' Try a 7-day deload? New workout targets use lighter weights or fewer sets.', ['easy','Start easy week'], ['snooze','Ask in 7 days']);
  }
}
$('woTip').onclick = e => {
  const k = e.target.closest('[data-tip]')?.dataset.tip, td = today();
  if (!k) return;
  if (k === 'other') return pickWorkout();
  if (k === 'light') localStorage.setItem('easysport-light', td);
  if (k === 'normal') localStorage.removeItem('easysport-light');
  if (k === 'normal' || k === 'fine') localStorage.setItem('easysport-fine', td);
  if (k === 'easy') { (data.easy ??= {}).at = td; save(); }
  if (k === 'snooze') { (data.easy ??= {}).snooze = addDays(td, 7); save(); }
  if (k === 'endEasy') { data.easy.at = addDays(td, -7); save(); }
  render();
};

// ---------- food
const cheatDay = d => data.tg?.cheat === (new Date(d + 'T12:00').getDay() || 7);
function renderFood(t) {
  const F = t.food ?? [], k = foodSum(t, 'k'), g = data.tg?.kcal, cheat = cheatDay(cur());
  const target = !cheat && g > 0;
  $('kcalArc').style.visibility = target && k > 0 ? 'visible' : 'hidden';
  $('kcalNum').textContent = int(target ? Math.abs(g-k) : k);
  $('kcalOf').textContent = target ? (k > g ? 'kcal over' : 'kcal left') : 'kcal eaten';
  $('kcalTotal').textContent = target ? int(k)+' kcal eaten' : plural(F.length, 'food')+' logged';
  $('kcalTarget').textContent = target ? 'Goal · '+int(g)+' kcal' : cheat ? 'Cheat day · No target' : 'No calorie target';
  $('kcalArc').style.strokeDashoffset = target ? 100-Math.min(100,k/g*100) : 100;
  $('fuel').classList.toggle('overGoal', target && k > g);
  const macros = [[protOf(t), tracksProt() ? t.pg ?? pGoal() : null], [foodSum(t,'c'),data.tg?.carb], [foodSum(t,'f'),data.tg?.fat]];
  macros.forEach(([value,goal],i) => {
    const row = $('macros').children[i];
    row.querySelector('b').textContent = int(value)+(goal ? ' / '+int(goal) : '')+' g';
    row.querySelector('.bar').hidden = !goal;
    row.querySelector('i').style.width = (goal ? Math.min(100,value/goal*100) : 0)+'%';
  });
  $('meals').innerHTML = MEALS.map(m => {
    const L = F.filter(f => f.m === m);
    return `<div class="row spread meal"><h2 style="margin:0;font-size:17px">${cap(m)}</h2><span class="row" style="gap:12px">${L.length ? `<span class="sub">${int(L.reduce((a, f) => a + f.k, 0))} kcal</span>` : ''}<button type="button" class="iconbtn" data-addto="${m}" aria-label="Add food to ${m}">${icon('plus')}</button></span></div>${L.length ? `<ul>${L.map(f =>
      `<li><button type="button" class="link" data-food="${F.indexOf(f)}" style="flex:1;min-height:44px;color:var(--text)"><b>${esc(f.n)}</b><br><span class="sub">${int(f.g)} g · ${int(f.p)} g protein</span></button><span class="sub">${int(f.k)}</span></li>`).join('')}</ul><button type="button" class="link sub" data-keep="${m}" style="min-height:44px">Save as a meal</button>` : ''}`;
  }).join('');
  const quick = Math.round(t.protein ?? 0), fromFood = Math.round(foodSum(t, 'p'));
  $('pSplit').textContent = `${fromFood} g from foods + ${quick} g quick add = ${protOf(t)} g. Use quick add for what you don't log as food, so nothing counts twice.`;
  const L = data.foods?.meals ?? [], mine = data.foods?.list ?? [];
  $('myMeals').innerHTML = L.slice(0, allMeals ? L.length : 5).map((m, i) => `<li><button type="button" class="link" data-meal="${i}" style="flex:1;min-height:44px;color:var(--text)"><b>${esc(m.n)}</b><br><span class="sub">${mealLine(m.L)}</span></button><i class="chev">${icon('chevR')}</i></li>`).join('') ||
    '<li class="sub">Save what you eat often, then add it with a tap.</li>';
  $('mealsAll').hidden = L.length <= 5; $('mealsAll').textContent = allMeals ? 'Show fewer' : `Show all ${L.length}`;
  $('myFoodsN').textContent = mine.length;
  $('myFoods').innerHTML = mine.map((f, i) => `<li><button type="button" class="link" data-mine="${i}" style="flex:1;min-height:44px;color:var(--text)"><b>${esc(f.n)}</b><br><span class="sub">${int(f.k)} kcal · ${f.p} g protein per 100 g</span></button><i class="chev">${icon('chevR')}</i></li>`).join('');
  $('foodCopy').hidden = F.length > 0 || !data.days[addDays(cur(), -1)]?.food?.length;
}
let mealFor = null; // set while adding from one meal's + button
const mealNow = () => { if (mealFor) return mealFor; const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h >= 18 ? 'dinner' : 'snacks'; };
const foodDone = text => { closeSheet(); said = ''; save(); render(); rewards(); if (text && !said) toast(text); };
const addFoods = (L, m) => (day(cur()).food ??= []).push(...L.map(f => ({ id: uid(), n: f.n, g: f.g, k: f.k, p: f.p, c: f.c, f: f.f, m })));
const scaleFood = (f, g) => { const r = v => Math.round(v * g / 10) / 10; return { n: f.n, g, k: r(f.k), p: r(f.p), c: r(f.c), f: r(f.f) }; };
const per100 = f => { const q = 100 / (f.g || 100); return { n: f.n, k: f.k * q, p: f.p * q, c: f.c * q, f: f.f * q }; };
const sumOf = (L, k) => L.reduce((a, f) => a + f[k], 0);
const mealLine = L => `${int(sumOf(L, 'k'))} kcal · ${int(sumOf(L, 'p'))} g protein`;
let allMeals = false, mealDraft = null; // the draft keeps an unsaved new meal if the sheet is closed by accident
// then: what to do with the chosen food (values per 100 g)
function foodSheet(then = gramSheet, title = 'Add food') {
  let q = '';
  const mine = data.foods?.list ?? [], known = [...mine, ...FOODS], recent = new Map();
  // what you logged in the last three weeks comes first
  for (let i = 0; i < 21 && recent.size < 6; i++) for (const f of data.days[addDays(cur(), -i)]?.food ?? []) if (recent.size < 6 && !recent.has(f.n)) recent.set(f.n, known.find(x => x.n === f.n) ?? { n: f.n, ...Object.fromEntries(Object.entries(per100(f)).filter(([k]) => k !== 'n').map(([k, v]) => [k, Math.round(v * 10) / 10])) });
  const all = [...recent.values(), ...known.filter(f => !recent.has(f.n))], meals = then === gramSheet ? data.foods?.meals ?? [] : [];
  const list = () => all.filter(f => f.n.toLowerCase().includes(q.toLowerCase())).slice(0, 40).map(f =>
    choice('pick', `<b>${esc(f.n)}</b>${recent.has(f.n) ? ' <span class="sub">recent</span>' : mine.includes(f) ? ' <span class="sub">yours</span>' : ''}<br><span class="sub">${int(f.k)} kcal · ${f.p} g protein per 100 g</span>`, all.indexOf(f))).join('') || '<li class="sub">Not in the list. Add it as your own food.</li>';
  openSheet(`${sheetHead(title)}<input id="foodQ" type="search" placeholder="Search foods" aria-label="Search foods">
    ${meals.length ? `<div class="chips scroll">${meals.map((m, i) => `<button type="button" class="chip" data-s="meal" data-v="${i}">${esc(m.n)}</button>`).join('')}</div>` : ''}
    <button type="button" class="ghost btn-block" data-s="own" style="margin:12px 0">Add your own food</button><ul id="foodL">${list()}</ul>`, {
    pick: b => then(all[b.dataset.v]),
    meal: b => mealSheet(meals[b.dataset.v]),
    own: () => ownFood(then),
  });
  $('sheet').scrollTop = 0;
  $('foodQ').oninput = e => { q = e.target.value; $('foodL').innerHTML = list(); };
}
// add a saved meal: how much, and when
function mealSheet(meal) {
  let m = mealNow(), x = 1;
  const part = () => meal.L.map(f => scaleFood(per100(f), Math.round(f.g * x * 10) / 10)), chip = (s, v, on, t) => `<button type="button" class="chip" data-s="${s}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  const draw = () => {
    $('mX').innerHTML = [[.5, '½'], [1, '1'], [1.5, '1½'], [2, '2']].map(([v, t]) => chip('x', v, v === x, t)).join('');
    $('mM').innerHTML = MEALS.map(v => chip('m', v, v === m, cap(v))).join('');
    const L = part();
    $('mSum').textContent = `${mealLine(L)} · ${int(sumOf(L, 'c'))} g carbs · ${int(sumOf(L, 'f'))} g fat`;
    $('mL').innerHTML = L.map(f => `<li><span>${esc(f.n)}</span><span class="sub">${f.g} g</span></li>`).join('');
  };
  openSheet(`${sheetHead(esc(meal.n))}<p id="mSum" class="sub"></p>
    <p class="label" style="margin:16px 0 0">Portions</p><div id="mX" class="chips"></div>
    <p class="label" style="margin:16px 0 0">Meal</p><div id="mM" class="chips"></div>
    <button type="button" class="btn-block" data-s="ok">Add</button><button type="button" class="ghost btn-block" data-s="edit" style="margin-top:8px">Edit this meal</button><ul id="mL" style="margin-top:12px"></ul>`, {
    x: b => { x = +b.dataset.v; draw(); },
    m: b => { m = b.dataset.v; draw(); },
    edit: () => mealEdit(meal),
    ok: () => {
      addFoods(part(), m);
      const M = data.foods.meals; M.splice(M.indexOf(meal), 1); M.unshift(meal); // last used first
      foodDone('Meal added');
    },
  });
  $('sheet').scrollTop = 0; draw();
}
const mealTaken = (n, meal) => (data.foods?.meals ?? []).some(x => x !== meal && x.n.toLowerCase() === n.toLowerCase());
// build a new meal, or change a saved one; nothing is stored until Save
function mealEdit(meal) {
  const d = meal ? { n: meal.n, L: meal.L.map(f => ({ ...f })) } : mealDraft ??= { n: '', L: [] };
  const err = t => { $('eErr').textContent = t; };
  const amount = (f, i) => {
    const line = () => { $('gOut').textContent = mealLine([scaleFood(f, num($('gIn').value))]); };
    openSheet(`${sheetHead(esc(f.n))}<label>Grams<input id="gIn" inputmode="decimal" value="${i === undefined ? 100 : d.L[i].g}"></label><p id="gOut" class="sub" style="margin-top:8px"></p>
      <button type="button" class="btn-block" data-s="ok" style="margin-top:12px">${i === undefined ? 'Add to meal' : 'Save'}</button><button type="button" class="ghost btn-block" data-s="back" style="margin-top:8px">Back to meal</button>`, {
      back: draw,
      ok: () => { const g = num($('gIn').value); if (!g) return $('gIn').focus(); if (i === undefined) d.L.push(scaleFood(f, g)); else d.L[i] = scaleFood(f, g); draw(); },
    });
    $('sheet').scrollTop = 0; $('gIn').oninput = line; line();
  };
  function draw() {
    openSheet(`${sheetHead(meal ? 'Edit meal' : 'New meal')}<label>Name<input id="mN" maxlength="80" placeholder="Chicken and rice" value="${esc(d.n)}"></label>
      <ul style="margin-top:12px">${d.L.map((f, i) => `<li><button type="button" class="link" data-s="item" data-v="${i}" style="flex:1"><b>${esc(f.n)}</b><br><span class="sub">${f.g} g · ${int(f.k)} kcal</span></button><button type="button" data-s="rm" data-v="${i}" aria-label="Remove ${esc(f.n)}" style="min-width:44px;font-size:20px">×</button></li>`).join('') || '<li class="sub">No foods yet.</li>'}</ul>
      ${d.L.length ? `<p style="margin-top:12px"><b>Total: ${mealLine(d.L)}</b></p>` : ''}<p id="eErr" class="sub" role="alert" style="color:var(--accent-text);margin-top:8px"></p>
      <button type="button" class="ghost btn-block" data-s="add" style="margin-top:8px">Add a food</button><button type="button" class="btn-block" data-s="ok" style="margin-top:8px">Save meal</button>
      ${meal ? '<button type="button" class="ghost btn-block" data-s="del" style="margin-top:8px">Delete meal</button>' : ''}`, {
      item: b => amount(per100(d.L[b.dataset.v]), +b.dataset.v),
      rm: b => { d.L.splice(b.dataset.v, 1); draw(); },
      add: () => foodSheet(amount, 'Add to meal'),
      ok: () => {
        const n = d.n.trim(), F = data.foods ??= {};
        if (!n) { err('Give the meal a name.'); return $('mN').focus(); }
        if (!d.L.length) return err('Add at least one food.');
        if (mealTaken(n, meal)) return err(`You already have a meal called “${n}”.`);
        if (meal) Object.assign(meal, { n, L: d.L }); else { F.meals = [{ n, L: d.L }, ...(F.meals ?? [])]; mealDraft = null; }
        foodDone('Meal saved');
      },
      del: b => { // second tap deletes
        if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; }
        data.foods.meals.splice(data.foods.meals.indexOf(meal), 1); foodDone('Meal deleted. Days you logged keep it.');
      },
    });
    $('sheet').scrollTop = 0; $('mN').oninput = e => { d.n = e.target.value; };
  }
  draw();
}
// f: values per 100 g; item: the logged food being changed
function gramSheet(f, item) {
  let m = item?.m ?? mealNow();
  const line = () => { const g = num($('gIn').value) / 100; $('gOut').textContent = `${int(f.k * g)} kcal · ${int(f.p * g)} g protein · ${int(f.c * g)} g carbs · ${int(f.f * g)} g fat`; };
  const chips = () => MEALS.map(x => `<button type="button" class="chip" data-s="m" data-v="${x}" aria-pressed="${x === m}">${cap(x)}</button>`).join('');
  openSheet(`${sheetHead(esc(f.n))}<label>Grams<input id="gIn" inputmode="decimal" value="${item?.g ?? 100}"></label><p id="gOut" class="sub" style="margin-top:8px"></p>
    <div id="gM" class="chips">${chips()}</div><button type="button" class="btn-block" data-s="ok">${item ? 'Save' : 'Add'}</button>
    ${item ? '<div class="row" style="margin-top:8px"><button type="button" class="ghost btn-block" data-s="fav">Keep in my foods</button><button type="button" class="ghost btn-block" data-s="del">Delete</button></div>' : ''}`, {
    m: b => { m = b.dataset.v; $('gM').innerHTML = chips(); },
    ok: () => {
      const g = num($('gIn').value);
      if (!g) return $('gIn').focus();
      const v = { ...scaleFood(f, g), m };
      if (item) Object.assign(item, v); else addFoods([v], m);
      foodDone(item ? '' : 'Added');
    },
    fav: () => { keepFood(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, k === 'n' ? v : Math.round(v * 10) / 10]))); foodDone('Kept in your foods'); },
    del: () => { const x = day(cur()); x.food.splice(x.food.indexOf(item), 1); if (!x.food.length) delete x.food; foodDone(); },
  });
  $('gIn').oninput = line; line();
}
const keepFood = f => { const F = data.foods ??= {}; F.list = [f, ...(F.list ?? []).filter(x => x.n !== f.n)]; };
// then: what to do with a new food; old: the saved food being changed
function ownFood(then, old) {
  openSheet(`${sheetHead(old ? 'Edit food' : 'Your own food')}<label>Name<input id="oN" maxlength="80" value="${esc(old?.n ?? '')}"></label><p class="sub" style="margin-top:12px">Per 100 g</p>
    <div class="mgrid">${[['k', 'Calories'], ['p', 'Protein (g)'], ['c', 'Carbs (g)'], ['f', 'Fat (g)']].map(([k, l]) => `<label>${l}<input id="o-${k}" inputmode="decimal" value="${old?.[k] ?? ''}"></label>`).join('')}</div>
    <p id="oErr" class="sub" role="alert" style="color:var(--accent-text);margin-top:8px"></p><button type="button" class="btn-block" data-s="ok" style="margin-top:8px">Save</button>
    ${old ? '<button type="button" class="ghost btn-block" data-s="del" style="margin-top:8px">Delete food</button>' : ''}`, {
    del: b => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; }
      data.foods.list.splice(data.foods.list.indexOf(old), 1); foodDone('Food deleted');
    },
    ok: () => {
      const n = $('oN').value.trim();
      if (!n) return $('oN').focus();
      const f = { n, k: num($('o-k').value), p: num($('o-p').value), c: num($('o-c').value), f: num($('o-f').value) };
      if ((data.foods?.list ?? []).some(x => x !== old && x.n.toLowerCase() === n.toLowerCase())) { $('oErr').textContent = `You already have a food called “${n}”.`; return; }
      if (old) { Object.assign(old, f); return foodDone('Food saved'); }
      keepFood(f); save();
      if (then) { render(); then(f); } else foodDone('Food saved');
    },
  });
}
$('foodAdd').onclick = () => { mealFor = null; foodSheet(); };
$('mealNew').onclick = () => mealEdit();
$('mealsAll').onclick = () => { allMeals = !allMeals; render(); };
$('myMeals').onclick = e => { const b = e.target.closest('li')?.querySelector('[data-meal]'); if (b) mealSheet(data.foods.meals[b.dataset.meal]); };
$('foodNew').onclick = () => ownFood();
$('myFoods').onclick = e => { const b = e.target.closest('li')?.querySelector('[data-mine]'); if (b) ownFood(null, data.foods.list[b.dataset.mine]); };
// day arrows on Water and Nutrition: everything on the page then reads and writes that day
const goDay = d => { active = d < today() ? d : null; mealFor = null; resetForm(); render(); };
document.querySelectorAll('[data-day]').forEach(b => b.onclick = () => goDay(addDays(cur(), +b.dataset.day)));
document.querySelectorAll('[data-today]').forEach(b => b.onclick = () => { goDay(today()); b.closest('[data-tab]').querySelector('[data-day="-1"]').focus(); });
$('foodCopy').onclick = () => { for (const f of data.days[addDays(cur(), -1)].food) addFoods([f], f.m); save(); render(); rewards(); };
$('meals').onclick = e => {
  const b = e.target.closest('[data-food]'), keep = e.target.closest('[data-keep]')?.dataset.keep, F = day(cur()).food;
  const to = e.target.closest('[data-addto]')?.dataset.addto;
  if (to) { mealFor = to; foodSheet(); }
  if (b) { const f = F[b.dataset.food]; gramSheet(per100(f), f); }
  if (keep) openSheet(`${sheetHead('Save as meal')}<label>Name<input id="mN" maxlength="80" value="${cap(keep)}"></label><p id="eErr" class="sub" role="alert" style="color:var(--accent-text);margin-top:8px"></p><button type="button" class="btn-block" data-s="ok" style="margin-top:8px">Save</button>`, {
    ok: () => {
      const n = $('mN').value.trim(), o = data.foods ??= {};
      if (!n) return $('mN').focus();
      if (mealTaken(n)) { $('eErr').textContent = `You already have a meal called “${n}”. Choose another name.`; return; }
      o.meals = [{ n, L: F.filter(f => f.m === keep).map(({ n, g, k, p, c, f }) => ({ n, g, k, p, c, f })) }, ...(o.meals ?? [])];
      foodDone('Meal saved');
    },
  });
};

// ---------- recovery: steps, sleep and energy, from the watch or typed in
const healthText = h => [h.steps && `${int(h.steps)} steps`, h.sleep && `${hm(h.sleep)} sleep`, h.rhr && `${h.rhr} bpm`, h.active && `${int(h.active)} active kcal`].filter(Boolean).join(' · ');
const lastBw = () => { const d = Object.keys(data.days).sort().findLast(d => d <= cur() && data.days[d].bw); return d && data.days[d].bw; };
// resting burn (Mifflin-St Jeor); null until sex, age, height and a body weight are known
const bmr = () => { const m = data.me ?? {}, w = lastBw(); return w && m.age && m.height && m.sex ? Math.round(10 * w + 6.25 * m.height - 5 * m.age + (m.sex === 'm' ? 5 : -161)) : null; };
function renderRecovery(when) {
  const d = cur(), x = data.days[d], h = x?.health ?? {}, goal = data.tg?.steps ?? 10000;
  $('recBtn').innerHTML = `<span style="color:var(--accent-text);display:inline-flex">${icon('moon')}</span><span style="min-width:0">Recovery<br><span class="sub" style="font-weight:400">${healthText(h) || 'Add steps, sleep and heart rate'}</span></span>${icon('chevR').replace('class="ic"', 'class="ic chev"')}`;
  $('recTitle').textContent = `Recovery ${when}`;
  $('stepNum').textContent = h.steps ? int(h.steps) : '—'; $('stepOf').textContent = `of ${int(goal)} steps`;
  const week = Array.from({ length: 7 }, (_, i) => data.days[addDays(d, i - 6)]?.health?.steps ?? 0), max = Math.max(goal, ...week);
  $('stepBars').innerHTML = week.map((v, i) => `<i${i === 6 ? ' class="sel"' : ''} style="height:${Math.max(3, v / max * 100)}%"></i>`).join('');
  $('stepBars').setAttribute('aria-label', `Steps over seven days: ${week.join(', ')}`);
  // workouts at 5 kcal a minute when there is no active-calorie number
  const mins = (x?.t0 && x.t1 - x.t0 < 4 * 36e5 ? minutes(x.t0, x.t1) : 0) + (x?.cardio ?? []).reduce((a, c) => a + c.min, 0);
  const act = h.active ?? mins * 5, rest = d < today() && h.resting ? h.resting : bmr(), eat = foodSum(x, 'k'), tot = rest && rest + act, bal = eat - tot;
  $('energy').innerHTML = [['Eaten', int(eat)], [rest ? 'Burned, full day' : 'Active', int(tot || act)], ...(tot && eat ? [['Balance', `${bal > 0 ? '+' : '−'}${int(Math.abs(bal))}`]] : [])]
    .map(([k, v]) => `<div class="statchip"><span class="sub">${k}</span><b>${v}</b></div>`).join('');
  $('energyNote').textContent = `${h.active ? 'Active calories from your watch or typed in.' : 'Active calories are a rough guess from your workout minutes.'}${rest ? '' : ' Add your sex, age, height and weight in Settings for the full picture.'}`;
  const at = +localStorage.getItem('easysport-synced');
  $('syncLast').textContent = at ? `Last sync: ${new Date(at).toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' })}` : 'Run the shortcut first, then tap here.';
  for (const i of document.querySelectorAll('[data-h]')) if (document.activeElement !== i) i.value = h[i.dataset.h] ? Math.round(h[i.dataset.h] * 100) / 100 : '';
}
document.querySelectorAll('[data-h]').forEach(i => i.onchange = () => {
  const t = day(cur()), k = i.dataset.h, v = num(i.value);
  if (v > 0 && v <= (i.max ? +i.max : Infinity)) (t.health ??= {})[k] = v; else if (t.health) delete t.health[k];
  if (t.health && !Object.keys(t.health).length) delete t.health;
  save(); render();
});

// ---------- watch sync: a Shortcut reads Apple Health and copies a short text; health.js reads that text
const SYNCED = 'easysport-synced'; // UI state: when the last sync worked
function takeHealth(p) {
  const t = day(p.day), h = t.health ?? {};
  for (const k of HEALTH) {
    const v = p.h[k];
    if (!(v > 0)) continue;
    // day totals only grow, so an earlier run read later never lowers them
    h[k] = ['steps', 'active', 'resting'].includes(k) ? Math.max(h[k] ?? 0, v) : v;
  }
  if (Object.keys(h).length) t.health = h;
  if (p.h.weight) t.bw ??= p.h.weight; // a weight typed in by hand wins
}
function readWatch(text) {
  const p = parseHealth(text);
  if (!p || p.day > today() || !Object.values(p.h).some(v => v > 0)) return false;
  takeHealth(p);
  localStorage.setItem(SYNCED, Date.now());
  save(); render();
  toast(`Synced ${p.day === today() ? 'today' : shortDate(p.day)}: ${healthText(p.h) || 'done'}`);
  return true;
}
function pasteSheet(why) {
  openSheet(`${sheetHead('Paste from the shortcut')}<p class="sub">${why}</p>
    <textarea id="syncText" rows="7" aria-label="Text from the shortcut" placeholder="Paste here"></textarea>
    <p id="syncErr" class="sub" style="margin-top:8px" role="status"></p><button type="button" class="btn-block" data-s="ok" style="margin-top:12px">Read it</button>`, {
    ok: () => { if (readWatch($('syncText').value)) closeSheet(); else $('syncErr').textContent = 'No health numbers found in that text.'; },
  });
}
$('syncBtn').onclick = async () => {
  let text;
  try { text = await navigator.clipboard.readText(); } // iPhone shows its own small Paste button first
  catch { return pasteSheet('Nothing to read yet. Check that the shortcut ends with Copy to Clipboard and run it again. Then hold your finger in the box and choose Paste.'); }
  if (!readWatch(text)) pasteSheet('What you copied has no health numbers. Run the shortcut, then paste its text here.');
};
const SYNC_TEXT = 'coach sync\nday: [Current Date]\nsteps: [Steps]\nactive: [Active]\nresting: [Resting]\nrhr: [Heart]\nstages: [Sleep, Value]\nstarts: [Sleep, Start Date]\ntimes: [Sleep, Duration]';
$('syncHelp').onclick = () => openSheet(`${sheetHead('Set up the shortcut')}<p class="sub">Once, about 10 minutes. In the Shortcuts app tap +, name it “Watch sync” and add these actions in order. Allow Health access when asked.</p>
  <ol class="how">
    <li><b>Find Health Samples</b>: type Steps, Start Date is today, Source is your Apple Watch. The source stops the phone and watch counting twice.</li>
    <li><b>Calculate Statistics</b>: Sum. Then <b>Set Variable</b>: Steps.</li>
    <li>The same three actions with <b>Active Energy</b> (variable Active), then with <b>Resting Energy</b> (variable Resting).</li>
    <li><b>Find Health Samples</b>: Resting Heart Rate, sort by Start Date, latest first, limit 1. <b>Set Variable</b>: Heart.</li>
    <li><b>Find Health Samples</b>: Sleep, Start Date in the last 2 days, Source is your Apple Watch. <b>Set Variable</b>: Sleep.</li>
    <li><b>Text</b>: paste the template below and swap each [bracket] for its variable. For Sleep, tap the variable and pick Value, Start Date or Duration. Set the format of Current Date and Start Date to ISO 8601, with time on.</li>
    <li><b>Copy to Clipboard</b>: the text.</li>
  </ol>
  <pre id="syncTpl">${SYNC_TEXT}</pre><button type="button" class="ghost btn-block" data-s="copy">Copy the template</button>
  <p class="sub" style="margin-top:16px">Every day: run the shortcut, come back here and tap Sync from watch. In the evening it has the full day; running it twice is fine.</p>`, {
  copy: async b => { try { await navigator.clipboard.writeText(SYNC_TEXT); b.textContent = 'Copied'; } catch { b.textContent = 'Hold the text above to copy it'; } },
});

// ---------- settings bound by path: data-cfg="tg.kcal"
function renderCfg() {
  for (const i of document.querySelectorAll('[data-cfg]')) if (document.activeElement !== i) {
    const [a, b] = i.dataset.cfg.split('.');
    i.value = (b ? data[a]?.[b] : data[a]) ?? '';
  }
  const w = lastBw();
  if (document.activeElement !== $('meKg')) $('meKg').value = w ?? '';
  $('meBw').textContent = 'Your weight is shared with Progress. Update it in either place.';
}
document.querySelectorAll('[data-cfg]').forEach(i => i.onchange = () => {
  const [a, b] = i.dataset.cfg.split('.'), text = ['me.name', 'me.sex', 'me.goal', 'sound', 'prot', 'effort'].includes(i.dataset.cfg), v = text ? i.value.trim() : num(i.value);
  const o = b ? data[a] ??= {} : data, k = b ?? a;
  if (v) o[k] = v; else delete o[k];
  if (b && !Object.keys(o).length) delete data[a];
  save(); render();
});
$('meKg').onchange = e => { // same entry as Progress; emptying it never deletes a logged weight
  const v = num(e.target.value), top = () => $('calcBtn').getBoundingClientRect().top, y = top();
  if (v > 0 && v <= 500) { day(cur()).bw = v; save(); }
  render();
  scrollBy(0, top() - y); // the protein hint above can appear now: keep the button under the finger
};
$('platesIn').onchange = e => { const g = weights(e.target.value).reverse(); if (g.length) data.plates = g; else delete data.plates; save(); render(); };
$('calcBtn').onclick = () => {
  const m = data.me ?? {}, b = bmr();
  if (!b) {
    const miss = [['sex', m.sex], ['age', m.age], ['height', m.height], ['weight', lastBw()]].filter(x => !x[1]).map(x => x[0]);
    (miss[0] === 'weight' ? $('meKg') : document.querySelector(`[data-cfg="me.${miss[0]}"]`)).focus();
    return toast(`Still missing: ${miss.join(', ')}`);
  }
  if (m.age < 18) return toast('Under 18: ask a doctor or dietitian for targets');
  const w = lastBw(), k = Math.max(m.sex === 'm' ? 1500 : 1200, Math.round(b * ((m.act ?? 1.4) + .1) * ({ build: 1.08, lose: .85 }[m.goal] ?? 1) / 10) * 10), p = Math.round(w * 1.8), f = Math.round(k * .28 / 9);
  Object.assign(data.tg ??= {}, { kcal: k, fat: f, carb: Math.max(1, Math.round((k - p * 4 - f * 9) / 4)) });
  data.proteinGoal = day().pg = p;
  save(); render(); toast('Goals set. A starting point: adjust as you go');
};

// ---------- template editor
function tplSheet(p) {
  // Give drafts their permanent ID before storage reconciles the live list by ID.
  let draft = !p;
  p ??= { id: uid(), name: '', ex: [] };
  const draw = () => {
    openSheet(`${sheetHead(draft ? 'Build a template' : 'Edit template')}<label>Name<input id="tN" placeholder="e.g. Back + Biceps"  maxlength="60" value="${esc(p.name)}"></label>
    <ul style="margin-top:12px">${p.ex.map((x, i) => `<li><button type="button" class="link" data-s="item" data-v="${i}" style="flex:1"><b>${esc(x.name)}</b><br><span class="sub">${x.sets}×${x.reps}${x.hi > x.reps ? `–${x.hi}` : ''}${x.ss && p.ex[i + 1] ? ' · superset with next' : ''}</span></button>
      ${i ? `<button type="button" data-s="up" data-v="${i}" aria-label="Move ${esc(x.name)} up" style="min-width:44px;font-size:18px">↑</button>` : ''}</li>`).join('') || '<li class="sub">No exercises yet.</li>'}</ul>
    <button type="button" class="ghost btn-block" data-s="add" style="margin-top:12px">Add exercise</button>
    <button type="button" class="btn-block" data-s="finish" style="margin-top:12px">Save template</button>
    <p class="sub" id="tplStatus" role="status">${draft ? 'Add an exercise to start saving automatically.' : 'Changes save automatically.'}</p>
    <div ${draft ? 'hidden' : ''}><div class="row" style="margin-top:8px"><button type="button" class="ghost btn-block" data-s="dup">Duplicate</button><button type="button" class="ghost btn-block" data-s="top">Move to top</button></div></div>`, acts);
    $('tN').oninput = e => { if (e.target.value.trim()) p.name = e.target.value.trim(); };
    $('tN').onchange = () => { if (!draft) keep(); };
  };
  const keep = () => {
    if (draft) {
      if (!p.ex.length) return;
      p.name ||= 'New template';
      data.templates.push(p); $('tplFold').open = true;
      draft = false;
    }
    save(); render();
  };
  const acts = {
    finish: () => {
      if (!p.ex.length) { $('tplStatus').textContent = 'Add at least one exercise to save.'; return; }
      p.name = $('tN').value.trim() || p.name || 'New template';
      keep(); closeSheet(); toast('Template saved');
    },
    item: b => itemSheet(+b.dataset.v),
    up: b => { const i = +b.dataset.v; p.ex.splice(i - 1, 0, ...p.ex.splice(i, 1)); keep(); draw(); },
    add: () => pickExercise('Add exercise', n => { p.ex.push({ name: n, sets: 3, reps: 8, hi: 12, kg: 0 }); keep(); itemSheet(p.ex.length - 1); }, draw),
    dup: () => { data.templates.push({ name: `${p.name} 2`.slice(0, 60), ex: structuredClone(p.ex) }); keep(); closeSheet(); toast('Template duplicated'); },
    top: () => { const i = data.templates.findIndex(t => t.id === p.id); if (i < 0) return; data.templates.splice(i, 1); data.templates.unshift(p); keep(); closeSheet(); toast('Moved to top'); },
  };
  const itemSheet = i => {
    const x = p.ex[i], next = p.ex[i + 1];
    openSheet(`${sheetHead(esc(x.name))}<div class="mgrid">${[['iS', 'Sets', x.sets], ['iL', 'Reps from', x.reps], ['iH', 'Reps to', x.hi ?? x.reps]].map(([id, l, v]) => `<label>${l}<input id="${id}" inputmode="numeric" value="${v}"></label>`).join('')}</div>
      ${next ? `<label class="check" style="margin-top:8px"><input id="iX" type="checkbox"${x.ss ? ' checked' : ''}>Superset with ${esc(next.name)}</label>` : ''}
      <button type="button" class="btn-block" data-s="ok" style="margin-top:12px">Save</button><button type="button" class="ghost btn-block" data-s="rm" style="margin-top:8px">Remove from template</button>`, {
      ok: () => {
        const v = id => Math.round(num($(id).value));
        x.sets = Math.min(30, Math.max(1, v('iS') || x.sets)); x.reps = Math.max(1, v('iL') || x.reps); x.fix = true;
        if (v('iH') > x.reps) x.hi = v('iH'); else delete x.hi;
        if ($('iX')?.checked) x.ss = true; else delete x.ss;
        keep(); draw();
      },
      rm: () => { p.ex.splice(i, 1); keep(); draw(); },
    });
  };
  draw();
}
$('tplNew').onclick = () => tplSheet();

const lib = setupLibrary({ $, esc, icon, data, cap, plural, exTag, myName, logged, toast, save, render, show, openSheet, closeSheet, sheetHead,
  ownList: () => exKeys.filter(x => !catOf(x.k)), go: openExercise, inToday: k => !!data.days[cur()]?.ex.some(e => e.name.toLowerCase() === k),
  // adds with the right way of logging and your last numbers; never ticks anything, never touches what is already there
  add: (k, name) => {
    const t = day(cur()); let x = t.ex.find(e => e.name.toLowerCase() === k);
    if (!x) {
      const time = exTag(k).kind === 'time', s = suggest(name) ?? { sets: prog(k).sets ?? 3, reps: prog(k).min ?? (time ? 30 : 8), lo: prog(k).min ?? (time ? 30 : 8), hi: prog(k).max ?? (time ? 30 : 12), kg: 0 };
      x = newEntry(name, s); for (const q of x.s) q.d = false; syncEntry(x);
      t.ex.push(x); save(); toast('Added to workout');
    }
    openEx = x; addOpen = false; exOpen = null; resetForm(); show('log'); rowOf(x).scrollIntoView({ block: 'center' });
  } });
const renderHabits = setupHabits({ $, data, esc, uid, today, cur, shortDate, monday, addDays, save, render, rewards });
const renderIsaac = setupIsaac({ $, show, render });
const plan = setupPlan({ $, esc, icon, data, cap, plural, today, addDays, monday, CARDIO, shares, worked, save, render, openSheet, closeSheet, sheetHead, choice, toast, num, start: startTemplate,
  openDay: d => { calDay = d; calWeek = monday(d); show('history'); } });
setupOnboarding({ $, esc, data, cap, plural, PROGRAMMES, progTemplates, progInfo, lengthOf, exTag, uid, plan: () => plan, day, today, pGoal, save, render, show });
// Select the initial page before rendering so hidden screens stay idle.
const lastTab = sessionStorage.getItem('easysport-tab');
show(needSetup ? 'setup' : TABS.includes(lastTab) ? lastTab : 'today');
document.body.classList.add('ready');
serviceWorker();
