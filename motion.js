import {floorMove,floorDiagram} from './floor-motion.js';
// Orthographic front projection. Elbow flexion toward the camera shortens
// the projected forearm. The two sides share the same shoulder-local pose.
const moves = new Map([
  ['dumbbell-curl','curl'], ['hammer-curl','curl'], ['barbell-curl','curl'],
  ['cable-curl','curl'], ['lateral-raise','raise'], ['front-raise','front'],
  ['dumbbell-shrug','shrug'], ['dumbbell-shoulder-press','press'],
  ['machine-shoulder-press','press'], ['barbell-overhead-press','press'],
  ['upright-row','row'], ['lat-pulldown','pull']
]);
export const animated = id => moves.has(id)||floorMove(id);

export function mountMotion(root,x) {
  const kind=moves.get(x.id), overhead=['press','pull'].includes(kind);
  const bar=/barbell|upright|pulldown|cable/.test(x.id), machine=x.id.startsWith('machine');
  const paint=(...keys)=>keys.some(k=>x.primary.includes(k))?'url(#hot)':
    keys.some(k=>x.supporting.includes(k))?'url(#warm)':'url(#metal)';
  const arm = `<g class="limb">
    <g class="upper">
      <path fill="url(#metal)" d="M-21 0Q-28 32-14 84Q0 102 14 84Q29 36 21 0Z"/>
      <path fill="${paint('biceps')}" d="M-14 24Q7 7 15 37Q21 60 2 80Q-18 71-14 24"/>
      <path fill="${paint('triceps')}" d="M17 23Q33 40 14 78Q23 50 17 23"/>
      <path fill="${paint('delts-front','delts-side')}" d="M-28-12Q-15-39 14-21Q31-12 24 31Q6 10-17 19Z"/>
    </g>
    <g class="lower"><circle r="15" fill="#424750"/><path fill="${paint('forearms')}" d="M-14 0Q-25 16-10 77L10 77Q26 10 14 0Q0-8-14 0"/></g>
    <g class="grip"><path class="wire" stroke="#969da4" stroke-width="3"/>
      <g class="weight"><rect x="-32" y="-5" width="64" height="10" rx="3" fill="url(#metal)"/>
      ${bar||machine?'':[-28,14].map(a=>`<rect x="${a}" y="-18" width="14" height="36" rx="4" fill="url(#iron)" stroke="#9299a1"/>`).join('')}
      <rect x="-13" y="-12" width="26" height="25" rx="9" fill="url(#metal)" stroke="#272a30"/></g>
    </g></g>`;
  const floor=floorMove(x.id) && floorDiagram(x,paint);
  const view=floor?'0 0 560 300':overhead?'-90 -80 560 460':kind==='raise'?'-115 0 610 455':'-20 0 420 450';
  root.innerHTML=`<div class="stage map motion${floor?' floorDemo':''}"><svg viewBox="${view}" role="img" aria-label="${floor?'Side':'Front'} view movement diagram">
    <defs>${[['metal','#555861','#ede9e5','#30323b'],['iron','#191c22','#585f6b','#07090b'],['hot','#9c1026','#ff5e63','#cb0e22'],['warm','#ae4a18','#ffbc67','#c45514']].map(([id,a,b,c])=>`<linearGradient id="${id}"><stop stop-color="${a}"/><stop offset=".37" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')}
    <clipPath id="trunk"><path d="M135 0H245V124L268 144L253 212L239 259L253 345V460H127V345L141 259L127 212L112 144L135 124Z"/></clipPath></defs>
    ${floor?floor.html:`    <image href="media/isaac-front.webp" width="380" height="744" clip-path="url(#trunk)"/>
    ${[1,-1].map(s=>`<g transform="translate(190 0) scale(${s} 1)">${kind==='pull'?'<path fill="url(#hot)" d="M56 185Q53 235 47 247L73 208L77 163Z"/>':''}<path class="trap" fill="${paint('traps')}"/>${arm}</g>`).join('')}
    ${bar&&!['pull'].includes(kind)&&x.id!=='cable-curl'?'<g class="plates"><rect width="14" height="46" rx="4" fill="url(#iron)" stroke="#858c92"/><rect width="14" height="46" rx="4" fill="url(#iron)" stroke="#858c92"/></g>':''}
    <path class="rod" stroke="#999fa9" stroke-width="8" stroke-linecap="round"/>
` }
    </svg>${floor?'<div class="floorKey"><span><i class="dotm"></i>Main</span><span><i class="dotm s"></i>Supporting</span></div>':''}</div>
    <div class="vctl"><div class="row"><button type="button" class="play">Play</button>
    <input type="range" min="0" max="1000" value="0" aria-label="Repetition position">
    <button type="button" class="ghost tempo" aria-label="Playback speed">1×</button></div>
    <div class="sub">${floor?'Side':'Front'} view · Movement diagram · <span></span></div></div>`;
  const one=q=>root.querySelector(q), play=one('.play'), slider=one('input'), speed=one('.tempo');
  const limbs=[...root.querySelectorAll('.limb')].map(g=>['.upper','.lower','.grip','.weight','.wire'].map(q=>g.querySelector(q)));
  const plates=root.querySelectorAll('.plates rect');
  const traps=root.querySelectorAll('.trap'), rod=one('.rod'), label=one('.sub span');
  const drawFloor=floor && floor.mount(one('svg'));
  let phase=0, rate=1, frame=0, last=0;
  function draw(){
    const t=(1-Math.cos(phase*2*Math.PI))/2;
    if(drawFloor){slider.value=Math.round(1000*phase);label.textContent=drawFloor(t,phase);return}
    const h=169-(kind==='shrug'?29*t:0), a=87;
    let angle=.2, bend=.05, depth=1;
    if(kind==='raise'){angle+=1.38*t; bend=angle-.17}
    if(kind==='front'){angle=.22+.14*t; bend=.04; depth=Math.cos(1.52*t)}
    if(kind==='curl'){angle=.24; bend=-.22-.38*t; depth=Math.cos(2.42*t)}
    if(kind==='row'){angle+=1.31*t; bend=-.2-1.42*t}
    const u=kind==='pull'?1-t:t;
    if(overhead){angle=1.12+(kind==='pull'?1.58:1.9)*u; bend=Math.PI-.02}
    let ex=a+89*Math.sin(angle), ey=h+89*Math.cos(angle)*(kind==='front'?depth:1);
    let wx=ex+78*Math.sin(bend), wy=ey+78*Math.cos(bend)*depth;
    if(kind==='row'){wx=90;wy=ey+Math.sqrt(Math.max(0,82**2-(ex-wx)**2))}
    if(overhead && (bar||machine)){wx=kind==='pull'?154:111;wy=ey-Math.sqrt(Math.max(0,78**2-(ex-wx)**2))}
    const segment=(x,y,X,Y,len)=>`translate(${x} ${y}) rotate(${Math.atan2(x-X,Y-y)*180/Math.PI}) scale(1 ${Math.max(.06,Math.hypot(X-x,Y-y)/len)})`;
    limbs.forEach(([upper,lower,grip,weight,wire],i)=>{
      traps[i].setAttribute('d',`M31 113L97 ${h-16}L67 ${h+4}L29 137Z`);
      upper.setAttribute('transform',segment(a,h,ex,ey,89));
      lower.setAttribute('transform',segment(ex,ey,wx,wy,78));
      grip.setAttribute('transform',`translate(${wx} ${wy})`);
      weight.setAttribute('transform',`rotate(${x.id==='hammer-curl'?90:kind==='raise'?85*(1-t):0})`);
      if(machine)wire.setAttribute('d','M0 0L45 0V-185');
    });
    plates.forEach((rect,i)=>rect.setAttribute('transform',`translate(${183+(i?1:-1)*(wx+24)} ${wy-23})`));
    if(bar)rod.setAttribute('d',`M${190-wx-30} ${wy}h${2*wx+60}`+(kind==='pull'?'M190 '+wy+'V-90':x.id==='cable-curl'?'M190 '+wy+'V460':''));
    slider.value=Math.round(1000*phase);
    label.textContent=phase===0||phase===1?'Start':phase<.5?'First half':'Return';
  }
  function tick(now){phase=(phase+Math.min(80,now-last)*rate/3600)%1;last=now;draw();frame=requestAnimationFrame(tick)}
  function pause(){cancelAnimationFrame(frame);frame=0;play.textContent='Play'}
  play.onclick=()=>{if(frame)return pause();last=performance.now();play.textContent='Pause';frame=requestAnimationFrame(tick)};
  slider.oninput=()=>{pause();phase=slider.value/1000;draw()};
  speed.onclick=()=>{rate=rate===1?.5:1;speed.textContent=rate+'×'};
  const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()});
  observer.observe(root);draw();
  return ()=>{observer.disconnect();pause()};
}
