// First run: five questions, one recommended programme you can still change, and the ways out (build your own, restore, skip).
export function setupOnboarding(ctx) {
  const { $, esc, data, cap, plural, PROGRAMMES, progTemplates, lengthOf, plan, day, today, pGoal, save, render, show } = ctx;
  const Q = [
    ['goal', 'What is your main goal?', [['build', 'Build muscle'], ['strong', 'Get stronger'], ['lose', 'Lose fat'], ['fit', 'Stay fit']]],
    ['exp', 'How long have you been lifting?', [['new', 'New to it'], ['some', 'Under 2 years'], ['long', 'Over 2 years']]],
    ['days', 'How many days a week?', [2, 3, 4, 5, 6].map(n => [n, String(n)])],
    ['eq', 'What can you use?', [['gym', 'A gym'], ['home', 'Dumbbells and a bench'], ['none', 'No equipment']]],
    ['len', 'How long is a session?', [[30, '30 min'], [45, '45 min'], [60, '60 min'], [90, 'No limit']]],
  ];
  const A = { goal: 'build', exp: 'new', days: 3, eq: 'gym', len: 45 };
  let own = null, T = null; // own: a programme chosen by hand; T: its templates, as edited here
  const at = n => PROGRAMMES.findIndex(p => p[0] === n);
  function recommend() {
    const d = +A.days, n = plural(d, 'day');
    if (A.eq === 'none') return [at('No Equipment'), `Two alternating sessions that need nothing but some floor, on ${n} a week.`];
    if (A.eq === 'home') return [at('Home Workout'), `Two alternating full-body sessions with dumbbells, on ${n} a week.`];
    const heavy = A.goal === 'strong' && A.exp !== 'new', end = heavy ? 'Lower repetitions, for strength.' : 'Sets of 8 to 12: a range that is easy to learn and to build on.';
    if (d <= (A.exp === 'new' ? 3 : 2)) return [at(heavy ? 'Full Body' : 'Full Body, 8–12 reps'), `On ${n} a week, training everything each time gives every muscle enough practice. ${end}`];
    if (d === 4 || A.exp === 'new') return [at(heavy ? 'Upper Lower' : 'Upper Lower, 8–12 reps'), `${cap(n)} a week split well into upper and lower body, so each half rests while you train the other. ${end}`];
    return [at(heavy ? 'Push Pull Legs' : 'Push Pull Legs, 8–12 reps'), `${cap(n)} a week suit a push, pull and legs rotation: muscles that work together train together. ${end}`];
  }
  const start = () => { const [i, why] = own === null ? recommend() : [own, 'You chose this one.']; T = progTemplates(i); let cut = 0; for (const t of T) while (lengthOf(t.ex) > +A.len + 5 && t.ex.length > 3) { t.ex.pop(); cut++; } return { i, why: why + (cut ? ` Shortened to fit ${A.len} minutes.` : '') }; };
  function ask() {
    $('suBody').innerHTML = Q.map(([k, q, L]) => `<fieldset class="ask"><legend>${q}</legend><div class="chips">${L.map(([v, t]) => `<label class="chip pickc"><input type="radio" name="${k}" value="${v}"${String(A[k]) === String(v) ? ' checked' : ''}>${t}</label>`).join('')}</div></fieldset>`).join('') + '<button type="button" id="suNext" class="btn-block big" style="margin-top:20px">See my plan</button>';
  }
  function offer() {
    const { i, why } = start();
    const draw = () => { $('suDays').innerHTML = T.map((t, n) => `<div class="prog"><span><b>${esc(t.name)}</b> <span class="sub">about ${lengthOf(t.ex)} min</span><ul>${t.ex.map((e, m) => `<li style="padding:4px 0;border:0"><span>${esc(e.name)} <span class="sub">${e.sets} × ${e.reps}${e.hi ? `–${e.hi}` : ''}${ctx.exTag(e.name.toLowerCase()).kind === 'time' ? ' s' : ''}</span></span><button type="button" data-rm="${n}-${m}" aria-label="Remove ${esc(e.name)}" style="min-width:44px;font-size:18px">×</button></li>`).join('')}</ul></span></div>`).join(''); };
    $('suBody').innerHTML = `<p class="over" style="margin-top:16px">Recommended for you</p><h2 style="margin:4px 0;font-size:24px">${esc(PROGRAMMES[i][0])}</h2><p class="sub">${why}</p><div id="suDays" class="progs"></div>
      <p class="sub" style="margin-top:12px">You can change exercises, days and sets any time under Training.</p>
      <button type="submit" class="btn-block big" style="margin-top:16px">Start with this plan</button>
      <div class="btngrid" style="margin-top:8px"><button type="button" class="ghost" data-su="back">Change answers</button><button type="button" class="ghost" data-su="other">Other programmes</button></div>
      <button type="button" class="ghost btn-block" data-su="own" style="margin-top:8px">I'll build my own</button>`;
    draw();
    $('suDays').onclick = e => { const b = e.target.closest('[data-rm]'); if (!b) return; const [n, m] = b.dataset.rm.split('-'); if (T[n].ex.length > 1) { T[n].ex.splice(m, 1); draw(); } };
  }
  const others = () => { $('suBody').innerHTML = `<div class="progs" style="margin-top:16px">${PROGRAMMES.map((p, i) => `<button type="button" class="prog" data-pick="${i}" style="color:var(--text);text-align:left;font-weight:400">${ctx.progInfo(p)}</button>`).join('')}</div><button type="button" class="ghost btn-block" data-su="see" style="margin-top:12px">Back to the recommendation</button>`; };
  function finish(withPlan) {
    const name = $('suName').value.trim(), me = data.me ??= {};
    if (name) me.name = name;
    me.goal = { build: 'build', strong: 'build', lose: 'lose', fit: 'maintain' }[A.goal];
    data.weekGoal = +A.days;
    if (A.eq !== 'gym') data.gym = A.eq === 'home' ? ['dumbbell', 'bench'] : [];
    if (withPlan) { const have = new Set(data.templates.map(t => t.name.toLowerCase())), add = T.filter(t => !have.has(t.name.toLowerCase())); for (const t of add) t.id = ctx.uid(); data.templates.push(...add); plan().spread(add, +A.days); }
    Object.assign(day(), { goal: data.goal, wg: data.weekGoal, pg: pGoal() }); // today's stamp follows, as in Settings
    save(); render(); leave();
  }
  const leave = () => { localStorage.setItem('easysport-setup-done', today()); show('today'); };
  $('setupForm').onchange = e => { if (e.target.name in A) { A[e.target.name] = e.target.value; own = null; } };
  $('setupForm').onclick = e => {
    const su = e.target.closest('[data-su]')?.dataset.su, p = e.target.closest('[data-pick]');
    if (e.target.closest('#suNext') || su === 'see') { own = null; offer(); scrollTo(0, 0); }
    if (p) { own = +p.dataset.pick; offer(); scrollTo(0, 0); }
    if (su === 'back') { ask(); scrollTo(0, 0); }
    if (su === 'other') { others(); scrollTo(0, 0); }
    if (su === 'own') finish(false);
  };
  $('setupForm').onsubmit = e => { e.preventDefault(); if ($('suDays')) finish(true); else offer(); };
  $('setupSkip').onclick = leave;
  ask();
}
