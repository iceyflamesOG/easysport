// Display state only. The existing XP ledger and saved exercises stay unchanged.
export const ranks = [[1,'Rookie'],[10,'Bronze'],[20,'Silver'],[30,'Gold'],[40,'Platinum'],
  [50,'Diamond'],[60,'Elite'],[75,'Master'],[100,'Legend']];
export const tier = level => ranks.reduce((best,[min],i) => level >= min ? i : best, 0);
export const rankOf = level => ranks[tier(level)][1];

function portrait(i, rear=false, helmet=false) {
  const x = [230,633,1034,1435][i%4];
  let file = 1 + (i>=4 ? 1 : 0) + (rear ? 2 : 0);
  let box = helmet ? [x-57,75,114,114] : [x-185,64,370,746];
  if (i===8) {
    file = 5;
    box = helmet ? (rear ? [1140,144,465,530] : [600,144,465,530]) : [183,27,370,768];
    if (!rear && !helmet) { file = 6; box = [273,108,360,890]; }
  }
  const mask = file===6 ? '<defs><clipPath id="legendCut"><path d="M383 114H531V220L580 257L596 480L580 548L598 576V995H305L316 862L311 680L330 573L358 493L334 420L330 560H278L278 355L300 257L383 210Z"/></clipPath></defs>' : '';
  const size = file===6 ? 'width="1254" height="1254"' : 'width="1672" height="941"';
  return `<svg class="isaacPortrait" viewBox="${box.join(' ')}" aria-hidden="true">${mask}<image ${file===6?'clip-path="url(#legendCut)"':''} href="media/ranks-${file}.webp" ${size}/></svg>`;
}

// Seven local calendar dates. Historical sessions with no reliable timestamp
// still contribute to the set counts. Never fabricate a clock time for them.
export function loadByMuscle(days, dates, lookup) {
  const result = {};
  dates.forEach((date,age) => {
    for (const e of days[date]?.ex ?? []) {
      const sets = e.s ? e.s.filter(q=>q.d) : Array.from({length:Math.min(e.done??e.sets,e.sets)},()=>({}));
      if (!sets.length) continue;
      const exercise = lookup(e.name.toLowerCase());
      if (!exercise) continue;
      const effort = sets.reduce((n,q)=>n+(Number.isFinite(q.e)?Math.min(1.15,Math.max(.7,1.1-.08*q.e)):1),0);
      for (const m of new Set([...exercise.primary,...exercise.supporting])) {
        const direct = exercise.primary.includes(m);
        const row = result[m] ??= {direct:0, supporting:0, age, load:0};
        row[direct?'direct':'supporting'] += sets.length;
        row.load += effort * (direct?1:.5) * 2**(-age);
      }
    }
  });
  return result;
}

const palette = ['transparent','#ff394b','#ff912e','#ffdb43','#b7ed43'];
const labels = {
  recovery:['No sets','High load','Recovering','Easing','Low load'],
  training:['No sets','Direct','Supporting']
};
function band(item, mode) {
  if (!item) return 0;
  if (mode==='training') return item.direct ? 1 : 2;
  return item.load>=3 ? 1 : item.load>=1.5 ? 2 : item.load>=.6 ? 3 : 4;
}
export function setupIsaac({$,show,render}) {
  let rear=false, equipped=0, peak=0, mode='recovery', selected='chest', stats={};
  const get = k=>localStorage.getItem('easysport-isaac-'+k);
  const put = (k,v)=>{ try { localStorage.setItem('easysport-isaac-'+k,String(v)); } catch { $('isaacStyle').setAttribute("title","Could not save armor preference"); } };
  const select = $('isaacMuscle');
  for (const [k,[name]] of Object.entries(BODY)) select.add(new Option(name,k));
  select.onchange=()=>{ selected=select.value; paint(); };
  $('isaacSide').onclick=()=>{rear=!rear;render()};
  $('isaacStyle').onchange=e=>{put('style',e.target.value);render()};
  $('isaacMap').onclick=e=>{
    const key=e.target.dataset.zone, value=e.target.dataset.mode;
    if (key) selected=key;
    else if (value) mode=value;
    else return;
    paint();
  };
  $('mapJump').onclick=()=>{show('history');select.focus({preventScroll:true});$('isaacMap').scrollIntoView({block:'center'})};
  function paint(){
    select.value=selected;
    for(const btn of $('isaacMap').querySelectorAll('[data-mode]')) btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode));
    for(const p of $('isaacMap').querySelectorAll('[data-zone]')){
      p.style.fill=palette[band(stats[p.dataset.zone],mode)];
      p.classList.toggle('chosen',p.dataset.zone===selected);
    }
    const row=stats[selected], state=labels[mode][band(row,mode)];
    const last=!row?'':row.age===0?'Today':row.age===1?'Yesterday':row.age+' days ago';
    $('isaacDetail').textContent=row?`${state} · ${row.direct} direct sets · ${row.supporting} supporting sets · ${last}`:'No logged sets for this muscle in the last seven days.';
    $('isaacLegend').innerHTML=labels[mode].map((s,i)=>`<span style="--dot:${i?palette[i]:'#a4adba'}">${s}</span>`).join('');
  }
  $('isaacBodies').innerHTML=['front','back'].map(side=>`<figure><svg aria-hidden="true" viewBox="0 0 380 744">
    <image width="380" height="744" href="media/isaac-${side}.webp"/>
    ${Object.entries(ANATOMY[side].parts).map(([m,d])=>`<path data-zone="${m}" d="${d}"/>`).join('')}
    </svg><figcaption>${side}</figcaption></figure>`).join('');
  return (level,days,dates,lookup)=>{
    const current=tier(level), old=Number(get('peak'));
    peak=Math.max(current,Number.isInteger(old)&&ranks[old]?old:0);
    if(peak>old||!Number.isFinite(old)) put('peak',peak);
    const choice=get('style');
    equipped=choice!==null&&choice!=='auto'&&ranks[choice]&&+choice<=peak ? +choice : peak;
    const rank=ranks[equipped][1];
    if ($('rankChip').dataset.tier!==String(equipped)){
      $('rankChip').dataset.tier=equipped;
      $('rankChip').innerHTML=portrait(equipped,false,true)+'<span>'+rank+'</span>';
      $('rankChip').setAttribute('aria-label','Profile · Isaac wears '+rank);
    }
    if (!$('athlete').hidden){
      $('isaacFigure').innerHTML=portrait(equipped,rear);
      $('isaacFigure').setAttribute('aria-label',`Isaac · ${rank} · ${rear?'rear':'front'}`);
      $('isaacSide').textContent=rear?'Show front':'Show back';
      const menu=$('isaacStyle');
      if(menu.options.length!==ranks.length+1||menu.dataset.peak!==String(peak)){
        menu.dataset.peak=peak;
        menu.replaceChildren(new Option('Auto · '+ranks[peak][1],'auto'));
        ranks.forEach(([min,label],i)=>{
          const o=new Option(label+(i>peak?' · Lv '+min:''),String(i));
          o.disabled=i>peak;menu.add(o);
        });
      }
      menu.value=choice===String(equipped)?choice:'auto';
    }
    if (!$('isaacMap').hidden || !$('mapJump').hidden){
      stats=loadByMuscle(days,dates,lookup);
      const n=Object.keys(stats).length;
      $('mapSummary').textContent=n?`${n} muscle groups · Last 7 days`:'See your first logged sets here';
      if (!$('isaacMap').hidden) paint();
    }
    return equipped;
  };
}

// Draw only muscles from the selected workout. A main target takes precedence.
export function workoutArt(kind, exercises, lookup, equipped) {
  const rear = ['pull','posterior'].includes(kind);
  const side = rear ? 'back' : 'front';
  const targets = exercises.map(e=>lookup(e.name.toLowerCase()));
  const main = new Set(targets.flatMap(x=>x.primary));
  const help = new Set(targets.flatMap(x=>x.supporting));
  const crop = kind==='legs' ? '22 270 336 466' : kind==='full' ? '0 0 380 744' : '8 0 364 365';
  const zones=Object.entries(ANATOMY[side].parts).map(([m,d])=>
    main.has(m)||help.has(m) ? `<path class="zone" data-target="${m}" fill="${main.has(m)?'#ff394b':'#ff912e'}" d="${d}"/>`:'').join('');
  const trim=['#77808b','#d58d61','#e1e6ef','#ffcb50','#8af1ef','#3f9fff','#b074ff','#ff3548','#edbf54'][equipped];
  const crest=rear?'M150 46Q151 13 190 13T230 46L229 52Q190 39 151 52Z':'M150 51Q151 13 190 13T230 51Z';
  return `<svg viewBox="${crop}" preserveAspectRatio="xMidYMin meet" data-view="${side}">
    <image href="media/isaac-${side}.webp" width="380" height="744"/>${zones}
    <path d="${crest}" class="zone" fill="${trim}"/>
    <path d="${rear?'M154 71 Q190 62 226 71':'M157 57 Q190 61 223 57'}" stroke="${equipped===8?'#C4F042':trim}" stroke-width="3" fill="none"/>
  </svg>`;
}
