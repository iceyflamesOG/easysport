// Each schedule starts on its edit date. Monday is bit zero, 0 means archived.
// Keep check-ins separate from nutrition quantities and workout days.
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const field = v => v && typeof v === 'object' && !Array.isArray(v);
const dateKey = d => /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d+'T12:00Z').toJSON()?.slice(0,10) === d;
const dated = (o,valid) => field(o) && Object.entries(o).every(([d,v])=>dateKey(d) && valid(v));
export function validHabits(items) {
  return items === undefined || field(items) && Object.entries(items).every(([id,h])=>
    /^h[a-z0-9]{6,32}$/.test(id) && field(h) && typeof h.name==='string' && h.name.trim() && h.name.length<=48 &&
    typeof h.note==='string' && h.note.length<=96 &&
    dated(h.plans,n=>Number.isInteger(n) && n>=0 && n<=127) && Object.keys(h.plans).length &&
    dated(h.checks,n=>Number.isSafeInteger(n) && n>=0 && n<=8640000000000000));
}
function schedule(h,d) {
  const start=Object.keys(h.plans).filter(k=>k<=d).sort().at(-1);
  return h.plans[start] ?? 0;
}
const due=(h,d)=>!!(schedule(h,d) & (1<<((new Date(d+'T12:00').getDay()+6)%7)));
const summary=mask=>mask===127?'Every day':mask===31?'Weekdays':mask===96?'Weekends':
  days.filter((_,i)=>mask & (1<<i)).map(d=>d.slice(0,3)).join(', ');

export const habitPoints = { daily:10, bonus:25, interval:5 };

// Count each local date once, including archived routines and corrected history.
// A bonus belongs to the date it was reached, even across a year boundary.
export function habitProgress(items, now, from='0', to='9999') {
  const dates=new Set();
  for(const h of Object.values(items??{})){
    for(const d of Object.keys(h.checks)) if(d<=now && d<=to) dates.add(d);
  }
  let before=0;
  for(const d of dates) if(d<from) before++;
  const {daily,bonus,interval}=habitPoints;
  const count=dates.size-before;
  const bonuses=Math.floor(dates.size/interval)-Math.floor(before/interval);
  return {count,bonuses,xp:count*daily+bonuses*bonus,remaining:interval-dates.size%interval};
}

export function setupHabits({$,data,esc,uid,today,cur,shortDate,monday,addDays,save,render,rewards}) {
  const card=$('habitCard'), dialog=$('habitDialog');
  let week, editing, mode;
  const items=()=>Object.entries(data.habits??{});
  const allDays=()=>days.map((_,i)=>addDays(week,i));
  const checked=(h,d)=>Object.hasOwn(h.checks,d);
  function dashboard() {
    const d=cur(), list=items(), rows=list.filter(([,h])=>due(h,d)||(schedule(h,d)&&checked(h,d)));
    const total=rows.filter(([,h])=>checked(h,d)).length;
    const progress=habitProgress(data.habits,today());
    const {daily,bonus,interval}=habitPoints;
    const oldFocus=card.contains(document.activeElement)?document.activeElement?.dataset.check:null;
    card.innerHTML=`<div class="row spread"><h2>Habits</h2><button class="ghost" data-add>＋ Add</button></div>
      <div class="sub" aria-live="polite">${rows.length?`${total} of ${rows.length} done · ${d===today()?'Today':shortDate(d)}`:list.length?'Nothing scheduled for '+shortDate(d):'Track creatine, vitamins or your own routine.'}</div>
      ${rows.length?`<div class="bar"><i style="width:${100*total/rows.length}%"></i></div>`:''}
      ${list.length?`<details class="habitXP"><summary>Isaac · ${progress.xp.toLocaleString('en-US')} XP from habits</summary>
        <p class="sub">Earn ${daily} XP once per day and ${bonus} extra XP every ${interval} active days. Missed days never reset your progress.</p></details>
        <div class="habitMilestone" role="status"><span aria-hidden="true">${days.slice(0,interval).map((_,i)=>`<i class="${i<interval-progress.remaining?'earned':''}"></i>`).join('')}</span>
        ${progress.remaining} ${progress.remaining===1?'day':'days'} to +${bonus} XP</div>`:''}
      ${rows.map(([id,h])=>{
        const on=checked(h,d),stamp=h.checks[d];
        const time=on && stamp && new Date(stamp).toLocaleDateString('en-CA')===d ?
          new Date(stamp).toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'}):'';
        return `<div class="habitLine"><button data-check="${id}" aria-pressed="${on}" data-date="${d}">
          <i aria-hidden="true">${on?'✓':''}</i><span><b>${esc(h.name)}</b><small>${esc(h.note||summary(schedule(h,d)))}</small></span>
          ${time?`<small>${time}</small>`:''}</button>
          <button data-edit="${id}" aria-label="Edit ${esc(h.name)}">•••</button></div>`;
      }).join('')}
      ${list.length?'<button class="habitReview" data-history>Weekly history &amp; manage <span>›</span></button>':''}`;
    if(oldFocus)card.querySelector('[data-check="'+oldFocus+'"]')?.focus({preventScroll:true});
    if(dialog.open && mode==='history')history();
  }
  function display(html) {
    dialog.innerHTML=html;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    dialog.querySelector('h2').focus({preventScroll:true});
  }
  const header=t=>`<div class="row spread"><h2 tabindex="-1" id="habitTitle">${t}</h2><button class="ghost" data-close aria-label="Close">✕</button></div>`;
  function edit(id) {
    const h=data.habits?.[id];
    if(id&&!h)return;
    mode='form'; editing=id;
    const mask=h?schedule(h,today())||127:127;
    display(header(h?(schedule(h,today())?'Edit habit':'Restore habit'):'New habit')+`
      ${!h?`<div class="chips">${['Creatine','Protein shake','Vitamins','Pills'].map(n=>`<button class="chip" data-preset="${n}">${n}</button>`).join('')}</div>`:''}
      <form id="habitForm">
        <label>Habit name<input name="title" maxlength="48" required placeholder="e.g. Morning walk" value="${esc(h?.name??'')}"></label>
        <label>Note (optional)<input name="note" maxlength="96" placeholder="e.g. After breakfast" value="${esc(h?.note??'')}"></label>
        <fieldset><legend>Repeat from today</legend><div class="habitDays">${days.map((d,i)=>`<button type="button" aria-label="${d}" data-bit="${i}" aria-pressed="${!!(mask & (1<<i))}">${d.slice(0,2)}</button>`).join('')}</div></fieldset>
        <p class="sub">Check-ins only. Food and protein totals stay separate.</p>
        <p role="alert"></p>
        <button type="submit" class="btn-block">${h?(schedule(h,today())?'Save changes':'Restore habit'):'Add habit'}</button>
        ${h&&schedule(h,today())?'<button type="button" class="ghost btn-block" data-archive>Archive and keep history</button>':''}
      </form>`);
  }
  function history() {
    mode='history';
    const now=today(),dates=allDays();
    const archived=items().filter(([,h])=>!schedule(h,now));
    display(header('Habit history')+`
      <div class="row spread"><button class="ghost" data-week="-7" aria-label="Previous week">‹</button>
      <b>${shortDate(week)} – ${shortDate(dates[6])}</b>
      <button class="ghost" data-week="7" aria-label="Next week" ${week>=monday(now)?'disabled':''}>›</button></div>
      <p class="sub">Tap a day to correct a check-in. Dashes mark days off.</p>
      ${items().filter(([,h])=>schedule(h,now)||dates.some(d=>checked(h,d)||due(h,d))).map(([id,h])=>{
        const count=dates.filter(d=>checked(h,d)).length;
        const expected=dates.filter(d=>d<=now&&(checked(h,d)||due(h,d))).length;
        return `<div class="habitWeek"><button data-edit="${id}">${esc(h.name)} · Edit</button><small>${count}/${expected} due so far</small>
          <div class="habitDays">${dates.map((d,i)=>{
            const on=checked(h,d), active=due(h,d)||on;
            return `<button data-check="${id}" data-date="${d}" aria-label="${esc(h.name)}, ${d}" aria-pressed="${on}" ${d>now||!active?'disabled':''}>${days[i].slice(0,2)}<br>${on?'✓':active?Number(d.slice(-2)):'–'}</button>`;
          }).join('')}</div></div>`;
      }).join('')}
      ${archived.length?'<h3>Archived</h3>'+archived.map(([id,h])=>`<button class="ghost btn-block" data-edit="${id}">Restore · ${esc(h.name)}</button>`).join(''):''}
      <button class="btn-block" data-add>＋ Add habit</button>`);
  }
  function commit() {
    if(mode==='form')dialog.close();
    save();render();
  }
  dialog.onsubmit=e=>{
    e.preventDefault();
    const form=e.target, error=form.querySelector('[role=alert]');
    const name=form.elements.title.value.trim(), note=form.elements.note.value.trim();
    const mask=[...form.querySelectorAll('[data-bit][aria-pressed=true]')].reduce((n,b)=>n|(1<<b.dataset.bit),0);
    if(!name||!mask){error.textContent='Enter a name and choose at least one day.';return}
    const id=editing||'h'+uid(), now=today();
    if(editing&&!data.habits?.[id]){error.textContent='This habit is no longer available.';return}
    if(items().some(([k,h])=>k!==id && schedule(h,now) && h.name.toLowerCase()===name.toLowerCase())){
      error.textContent='Choose a distinct name, such as Vitamins AM.';return
    }
    const h=(data.habits??={})[id]??={plans:{},checks:{}};
    Object.assign(h,{name,note});
    if(schedule(h,now)!==mask)h.plans[now]=mask;
    commit();
  };
  card.onclick=dialog.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||button.disabled)return;
    const b=button.dataset;
    if('close' in b)dialog.close();
    else if('add' in b)edit();
    else if(b.edit)edit(b.edit);
    else if(b.preset)$('habitForm').elements.title.value=b.preset;
    else if('bit' in b)button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
    else if('history' in b){week=monday(cur());history()}
    else if(b.week){week=addDays(week,Number(b.week));history()}
    else if('archive' in b){
      const h=data.habits?.[editing];
      if(h){h.plans[today()]=0;commit()}
    } else if(b.check){
      const h=data.habits?.[b.check],d=b.date;
      if(!h||d>today())return;
      if(checked(h,d))delete h.checks[d];
      else if(due(h,d))h.checks[d]=d===today()?Date.now():0;
      else return;
      const added=checked(h,d);
      const scroll=dialog.scrollTop;
      save();render();
      if(added)rewards();
      if(dialog.open){
        dialog.scrollTop=scroll;
        dialog.querySelector(`[data-check="${b.check}"][data-date="${d}"]`)?.focus({preventScroll:true});
      }
    }
  };
  return dashboard;
}
