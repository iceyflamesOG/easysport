import {outline} from './silhouettes.js';
// Display state only. The existing XP ledger and saved exercises stay unchanged.
export const ranks = [[1,'Rookie'],[10,'Bronze'],[20,'Silver'],[30,'Gold'],[40,'Platinum'],
  [50,'Diamond'],[60,'Elite'],[75,'Master'],[100,'Legend']];
export const tier = level => ranks.reduce((best,[min],i) => level >= min ? i : best, 0);
export const rankOf = level => ranks[tier(level)][1];

const armorLock = `<svg class="armorLock" aria-hidden="true" viewBox="0 0 24 24" fill="none">
  <path d="M7 10V7a5 5 0 0 1 10 0v3" stroke="white" stroke-width="2.4"/>
  <rect x="4" y="9" width="16" height="13" rx="3.5" fill="white"/>
  <path d="M12 14v3" stroke="#15181e" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;

export const rankHelmet = level => portrait(tier(level), false, true);

function portrait(i, rear=false, helmet=false) {
  const x = [230,633,1034,1435][i%4];
  let file = 1 + (i>=4 ? 1 : 0) + (rear ? 2 : 0);
  let box = helmet ? [x-57,75,114,114] : [x-185,64,370,746];
  if (i===8) {
    file = 5;
    box = helmet ? (rear ? [1140,144,465,530] : [600,144,465,530]) : [183,27,370,768];
    if (!rear && !helmet) { file = 6; box = [273,108,360,890]; }
  }
  const [path,transform] = outline(i,rear);
  const mask = helmet ? '' : `<defs><clipPath id="suitCut"><path d="${path}" transform="${transform}"/></clipPath></defs>`;
  const size = file===6 ? 'width="1254" height="1254"' : 'width="1672" height="941"';
  return `<svg class="isaacPortrait" viewBox="${box.join(' ')}" aria-hidden="true">${mask}<image ${!helmet?'clip-path="url(#suitCut)"':''} href="media/ranks-${file}.webp" ${size}/></svg>`;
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
  $('isaacSide').onclick=()=>{rear=!rear;$('isaacFigure').classList.add('turned');render()};
  $('isaacStyle').onclick=()=>$('suitPicker').showModal();
  $('suitClose').onclick=()=>$('suitPicker').close();
  $('suitChoices').onclick=e=>{
    const button=e.target.closest('button[data-suit]');
    if(!button||button.disabled)return;
    put('style',button.dataset.suit);
    $('suitPicker').close();
    render();
  };
  $('isaacMap').onclick=e=>{
    const key=e.target.dataset.zone, value=e.target.dataset.mode;
    if (key) selected=key;
    else if (value) mode=value;
    else return;
    paint();
  };
  $('mapJump').onclick=()=>{show('history');$('mapHeading').focus({preventScroll:true});$('isaacMap').scrollIntoView({block:'center'})};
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
      $('rankChip').innerHTML=portrait(equipped,false,true);
      $('rankChip').setAttribute('aria-label','Profile · Isaac wears '+rank);
    }
    if (!$('athlete').hidden){
      const figure=$('isaacFigure');
      if (figure.dataset.rank!==String(equipped) || figure.classList.contains('rear')!==rear)
        figure.innerHTML=portrait(equipped,rear);
      $('isaacFigure').setAttribute('aria-label',`Isaac · ${rank} · ${rear?'rear':'front'}`);
      $('isaacSide').setAttribute('aria-label',rear?'Show front':'Show back');
      const picked=choice===String(equipped)?choice:'auto';
      $('isaacFigure').dataset.rank=equipped;
      $('isaacFigure').classList.toggle('rear',rear);
      $('suitLabel').textContent=(picked==='auto'?'Auto · ':'')+rank;
      $('armorCount').textContent = (peak+1)+' of '+ranks.length+' unlocked'+(peak+1<ranks.length ? ' · Next armor at level '+ranks[peak+1][0] : ' · Collection complete');
      const picker=$('suitChoices');
      const key=peak+'/'+picked;
      if(picker.dataset.key!==key){
        picker.dataset.key=key;
        picker.innerHTML=`<button data-suit="auto" aria-pressed="${picked==='auto'}">Auto · Highest unlocked</button>`+
          ranks.map(([level,name],i)=>`<button data-suit="${i}" aria-pressed="${picked===String(i)}" ${i>peak?'disabled':''}>
          <span class="armorThumb">${portrait(i,false,true)}${i>peak?armorLock:''}</span>
          <b>${name}</b><small>${i>peak?'<span class="sr">Locked until level </span><span aria-hidden="true">Lv </span>'+level:'Unlocked'}</small></button>`).join('');
      }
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
export function workoutArt(kind, exercises, lookup, equipped, clipId = 'trainingCrop') {
  const targets = exercises.map(e=>lookup(e.name.toLowerCase()));
  const main = new Set(targets.flatMap(x=>x.primary));
  const help = new Set(targets.flatMap(x=>x.supporting));
  const lower = new Set(AREAS.legs);
  const legs = [...main].some(m=>lower.has(m));
  const trunk = m => m==='erectors' || AREAS.core.includes(m);
  const upper = [...main].some(m=>!lower.has(m) && !trunk(m));
  // For mixed routines pick the view that exposes more primary targets.
  const visible = side => [...main].filter(m => ANATOMY[side].parts[m]).length;
  const rear = ['pull','posterior'].includes(kind) ||
    (kind === 'full' && upper && visible('back') > visible('front')) ||
    (!upper && (main.has('hamstrings') || main.has('glutes') || main.has('erectors')) && !main.has('quads') && !main.has('shins'));
  const side = rear ? 'back' : 'front';
  // Mixed push/pull sessions are still upper body. Keep the whole figure only for mixed body regions.
  const crop = !legs ? [0,0,380,350] : upper ? [0,0,380,744] :
    [...main].some(trunk) ? [70,196,240,548] : [70,278,240,466];
  const [x,y,width,height]=crop;
  // Legs only: narrow beside the thighs so the hands stay out, wide below them so the feet stay whole.
  const cut = legs && !upper ? `M94 ${y}H286V560H310V744H70V560H94Z` : `M${x} ${y}h${width}v${height}h${-width}Z`;
  const zones=Object.entries(ANATOMY[side].parts).map(([m,d])=>
    main.has(m)||help.has(m) ? `<path class="zone" data-target="${m}" fill="${main.has(m)?'#ff394b':'#ff912e'}" d="${d}"/>`:'').join('');
  const trim=['#77808b','#d58d61','#e1e6ef','#ffcb50','#8af1ef','#3f9fff','#b074ff','#ff3548','#edbf54'][equipped];
  const crest=rear?'M150 46Q151 13 190 13T230 46L229 52Q190 39 151 52Z':'M150 51Q151 13 190 13T230 51Z';
  return `<svg viewBox="${crop.join(' ')}" preserveAspectRatio="xMidYMin meet" data-region="${legs ? upper ? 'full' : 'lower' : 'upper'}" data-view="${side}">
    <defs><clipPath id="${clipId}"><path d="${cut}"/></clipPath></defs>
    <g clip-path="url(#${clipId})"><image href="media/isaac-${side}.webp" width="380" height="744"/>${zones}
    <path d="${crest}" class="zone" fill="${trim}"/>
    <path d="${rear?'M154 71 Q190 62 226 71':'M157 57 Q190 61 223 57'}" stroke="${equipped===8?'#C4F042':trim}" stroke-width="3" fill="none"/>
  </g></svg>`;
}
