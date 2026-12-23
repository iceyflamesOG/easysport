// The week plan: which workouts and runs belong to which weekday, one-off moves, and what Today offers.
// data.plan = {1: [item], …} by weekday (1 Monday … 7 Sunday); data.planAt = {date: [item]} replaces one date. item: {t: template id} or {c: cardio type, min, km?}
export function setupPlan(ctx) {
  const { $, esc, icon, data, cap, plural, today, addDays, monday, CARDIO, shares, worked, save, render, openSheet, closeSheet, sheetHead, choice, toast } = ctx;
  const dow = d => new Date(d + 'T12:00').getDay() || 7, NAMES = [1, 2, 3, 4, 5, 6, 7].map(n => new Date(2024, 0, n, 12).toLocaleDateString(undefined, { weekday: 'long' }));
  const tpl = i => data.templates.find(p => p.id === i.t), live = L => (L ?? []).filter(i => i.c || tpl(i)); // a deleted template drops out
  const active = () => Object.values(data.plan ?? {}).some(L => live(L).length);
  const on = d => active() || data.planAt?.[d] ? live(data.planAt?.[d] ?? data.plan?.[dow(d)]) : null; // null: no plan at all
  const label = i => i.c ? `${CARDIO[i.c]}${i.min ? ` ${i.min} min` : ''}${i.km ? ` ${i.km} km` : ''}` : tpl(i).name;
  const doneItem = (i, x) => i.c ? !!x?.cardio?.some(c => c.type === i.c) : shares(tpl(i), x);
  const next = d => { for (let n = 1; n <= 7; n++) { const L = on(addDays(d, n)); if (L?.length) return { d: addDays(d, n), L }; } return null; };
  const wday = d => NAMES[dow(d) - 1];

  function week() {
    const td = today(), mon = monday(td);
    const dates = Array.from({length:7}, (_, i) => addDays(mon, i));
    const scheduled = dates.filter(d => on(d)?.length);
    const complete = scheduled.filter(d => on(d).every(item => doneItem(item, data.days[d])));
    $('planProgress').textContent = scheduled.length ? complete.length+' / '+scheduled.length+' days done' : '';
    $('planSub').textContent = active() ? 'Tap a day to move or change it.' : 'Give your workouts a day and Today offers the right one. Runs can share a day with lifting.';
    $('planList').innerHTML = !active() && !scheduled.length ? '' : dates.map(d => {
      const L = on(d) ?? [], x = data.days[d], done = L.filter(i => doneItem(i, x)).length, extra = !L.length && worked(x);
      return `<li${d === td ? ' class="now"' : ''}><button type="button" data-pd="${d}"${d === td ? ' aria-current="date"' : ''}><span class="planDate">${wday(d).slice(0, 3)} <b>${Number(d.slice(-2))}</b></span><span${L.length ? '' : ' class="sub"'}>${L.length ? esc(L.map(label).join(' + ')) : extra ? 'Extra workout' : 'Rest'}${data.planAt?.[d] ? ' <span class="sub">(this week)</span>' : ''}</span>
        ${L.length && done === L.length || extra ? `<span class="okmark">${icon('check', 18)}<span class="sr">done</span></span>` : icon('chevR', 18).replace('class="ic"', 'class="ic chev"')}</button></li>`;
    }).join('');
    $('planBtn').textContent = active() ? 'Edit the weekly plan' : 'Plan my week';
  }
  const setAt = (d, L) => { (data.planAt ??= {})[d] = L; for (const k of Object.keys(data.planAt)) if (k < addDays(today(), -35)) delete data.planAt[k]; };
  function dateSheet(d) {
    if (d < today()) return ctx.openDay(d);
    const L = on(d) ?? [], isToday = d === today(), rest = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(monday(d), n)).filter(x => x >= today() && x !== d);
    openSheet(`${sheetHead(isToday ? 'Today' : wday(d))}<ul>${L.map((i, n) => `<li><b>${esc(label(i))}</b><span class="row">${isToday && i.t ? `<button type="button" class="btn-sm" data-s="start" data-v="${n}" style="background:var(--accent);color:var(--on-accent)">Start</button>` : ''}${rest.length ? `<button type="button" class="ghost btn-sm" data-s="move" data-v="${n}" style="color:var(--text)">Move</button>` : ''}</span></li>`).join('') || '<li class="sub">Rest day.</li>'}</ul>
      <div style="display:grid;gap:8px;margin-top:12px">${L.length ? '<button type="button" class="ghost btn-block" data-s="rest">Rest on this day instead</button>' : '<button type="button" class="ghost btn-block" data-s="add">Add something on this day only</button>'}
      ${data.planAt?.[d] ? '<button type="button" class="ghost btn-block" data-s="back">Back to the weekly plan</button>' : ''}<button type="button" class="ghost btn-block" data-s="weekly">Change every ${wday(d)}</button></div>`, {
      start: b => { closeSheet(); ctx.start(tpl(L[b.dataset.v])); },
      move: b => openSheet(`${sheetHead(`Move ${esc(label(L[b.dataset.v]))}`)}<p class="sub">Only this week. Your weekly plan stays.</p><ul>${rest.map(x => choice('to', `<b>${wday(x)}</b><br><span class="sub">${esc((on(x) ?? []).map(label).join(' + ') || 'Rest')}</span>`, x)).join('')}</ul>`, {
        to: c => { const x = c.dataset.v, i = L[b.dataset.v]; setAt(x, [...(on(x) ?? []), i]); setAt(d, L.filter(j => j !== i)); closeSheet(); save(); render(); toast(`Moved to ${wday(x)}`); } }),
      rest: () => { setAt(d, []); closeSheet(); save(); render(); },
      add: () => daySheet(L, `Only this ${wday(d)}`, v => setAt(d, v)),
      back: () => { delete data.planAt[d]; closeSheet(); save(); render(); },
      weekly: () => weekly(dow(d)),
    });
  }
  const weekly = n => daySheet(live(data.plan?.[n]), `Every ${NAMES[n - 1]}`, L => { const P = data.plan ??= {}; if (L.length) P[n] = L; else delete P[n]; if (!Object.keys(P).length) delete data.plan; }, planSheet);
  // pick what belongs on a day: any number of templates, and cardio
  function daySheet(L, title, put, then = closeSheet) {
    const c = L.find(i => i.c);
    openSheet(`${sheetHead(title)}${data.templates.map(p => `<label class="check"><input type="checkbox" value="${p.id}"${L.some(i => i.t === p.id) ? ' checked' : ''}>${esc(p.name)}</label>`).join('') || '<p class="sub">No templates yet. Add a programme or build a template on Training first.</p>'}
      <label class="check"><input id="pdC" type="checkbox" value=""${c ? ' checked' : ''}>Cardio</label>
      <div class="mgrid" style="grid-template-columns:1.4fr 1fr 1fr;margin-top:0"><label>Type<select id="pdT">${Object.entries(CARDIO).map(([k, v]) => `<option value="${k}"${c?.c === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Minutes<input id="pdM" inputmode="numeric" value="${c?.min ?? ''}" placeholder="30"></label><label>km<input id="pdK" inputmode="decimal" value="${c?.km ?? ''}" placeholder="—"></label></div>
      <p class="sub" style="margin-top:8px">Nothing ticked means a rest day.</p><button type="button" class="btn-block" data-s="ok" style="margin-top:12px">Save</button>`, {
      ok: () => {
        const out = [...$('sheetBody').querySelectorAll('input[type=checkbox]:checked')].filter(i => i.value).map(i => ({ t: i.value })), m = ctx.num($('pdM').value), k = ctx.num($('pdK').value);
        if ($('pdC').checked) out.push({ c: $('pdT').value, ...(m || !k ? { min: Math.round(m) || 30 } : {}), ...(k ? { km: k } : {}) });
        put(out); save(); render(); then();
      } });
    for (const id of ['pdT', 'pdM', 'pdK']) $(id).oninput = () => { $('pdC').checked = true; };
  }
  function planSheet() {
    openSheet(`${sheetHead('Weekly plan')}<ul class="plan">${NAMES.map((n, i) => { const L = live(data.plan?.[i + 1]); return `<li><button type="button" class="link" data-s="day" data-v="${i + 1}"><span>${n.slice(0, 3)}</span><span${L.length ? '' : ' class="sub"'}>${esc(L.map(label).join(' + ') || 'Rest')}</span>${icon('chevR', 18).replace('class="ic"', 'class="ic chev"')}</button></li>`; }).join('')}</ul>
      ${data.templates.length ? `<button type="button" class="ghost btn-block" data-s="auto" style="margin-top:12px">Spread my templates over ${plural(data.weekGoal, 'day')}</button>` : ''}${active() ? '<button type="button" class="ghost btn-block" data-s="none" style="margin-top:8px">Remove the plan</button>' : ''}`, {
      day: b => weekly(+b.dataset.v),
      auto: () => { spread(data.templates); save(); render(); planSheet(); },
      none: () => { delete data.plan; delete data.planAt; closeSheet(); save(); render(); },
    });
  }
  // n training days with rest between them where it fits; the templates take turns
  const DAYS = { 1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [1, 2, 3, 4, 5, 6, 7] };
  function spread(T, n = data.weekGoal) { if (T.length) data.plan = Object.fromEntries(DAYS[n].map((d, i) => [d, [{ t: T[i % T.length].id }]])); }
  $('planBtn').onclick = planSheet;
  $('planList').onclick = e => { const b = e.target.closest('[data-pd]'); if (b) dateSheet(b.dataset.pd); };
  return { dateSheet, setAt, on, next, label, doneItem, tpl, week, spread, planSheet, active, wday };
}
