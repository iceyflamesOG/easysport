// Made-up profiles for the tests and screenshots.
const { day } = require('./helper.cjs');
const S = (n, w, r, d = true) => Array.from({ length: n }, () => ({ w, r, d }));
const ent = (name, s) => { const d = s.filter(q => q.d), pool = d.length ? d : s, kg = Math.max(...pool.map(q => q.w)); return { id: 'e' + Math.random().toString(36).slice(2), name, lo: 8, hi: 12, s, sets: s.length, done: d.length, kg, reps: Math.max(...pool.map(q => q.r)) }; };
const T = (id, name, L, lastUsed) => ({ id, name, ex: L.map(([n, sets = 3, reps = 8, hi = 12]) => ({ name: n, sets, reps, hi, kg: 0 })), ...(lastUsed ? { lastUsed } : {}) });
const templates = () => [
  T('t-push', 'Push day', [['Bench press', 4], ['Overhead press'], ['Incline dumbbell press'], ['Lateral raise'], ['Tricep pushdown'], ['Push-up']], day(-9)),
  T('t-pull', 'Pull day', [['Deadlift', 3, 5, 5], ['Pull-up'], ['Barbell row'], ['Face pull'], ['Bicep curl']], day(-4)),
  T('t-legs', 'Leg day', [['Squat', 4], ['Romanian deadlift'], ['Leg press'], ['Leg curl'], ['Calf raise']], day(-2))];
function days() {
  const D = {};
  for (let i = 1; i <= 40; i++) {
    const x = D[day(-i)] = { water: 1400 + (i * 370) % 1000, ex: [], goal: 2000, wg: 3, pg: 140, protein: 90 + (i * 17) % 60 }, w = 60 + Math.floor((40 - i) / 7) * 2.5;
    if (i % 7 === 2) x.ex = [ent('Squat', S(4, w + 20, 8)), ent('Leg press', S(3, 120, 10))];
    if (i % 7 === 4) x.ex = [ent('Pull-up', S(3, 0, 8)), ent('Barbell row', S(3, w, 9))];
    if (i % 7 === 6) { x.ex = [ent('Bench press', S(4, w, 9)), ent('Plank', S(3, 0, 45))]; x.cardio = [{ type: 'run', min: 30, km: 5 }]; }
    if (x.ex.length) { x.t0 = new Date(day(-i) + 'T18:00').getTime(); x.t1 = x.t0 + 45 * 6e4; }
  }
  return D;
}
const base = (more = {}) => ({ v: 2, goal: 2000, weekGoal: 3, proteinGoal: 140, days: {}, templates: [], ...more });
const today = (more = {}) => ({ [day()]: { water: 1200, protein: 90, ex: [], goal: 2000, wg: 3, pg: 140, ...more } });
const seeds = {
  planned: () => base({ templates: templates(), days: { ...days(), ...today() } }),
  active: () => base({ templates: templates(), days: { ...days(), ...today({ t0: Date.now() - 9e5, t1: Date.now() - 2e4, ex: [ent('Bench press', [...S(2, 72.5, 9), ...S(2, 72.5, 9, false)]), ent('Overhead press', S(3, 40, 8, false)), ent('Lateral raise', S(3, 10, 12, false))] }) } }),
  empty: () => base(),
  rest: () => { const d = new Date().getDay() || 7, o = {}; for (const n of [1, 2, 3, 4, 5, 6, 7]) if (n !== d && n % 2 === (d + 1) % 2) o[n] = [{ t: ['t-push', 't-pull', 't-legs'][n % 3] }]; return base({ templates: templates(), days: { ...days(), ...today() }, plan: o }); },
};
module.exports = { seeds, ent, S, T, templates };
