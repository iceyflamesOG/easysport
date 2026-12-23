// Sagittal projection in a 560 × 300 stage. Solve the free joint between
// planted endpoints as the intersection of two circles of fixed radii.
const poses = new Map([
  ['push-up',['Lower','Press up']], ['close-grip-push-up',['Lower · elbows tucked','Press up']],
  ['knee-push-up',['Lower from knees','Press up']], ['crunch',['Curl up','Lower']],
  ['glute-bridge',['Lift hips','Lower']], ['single-leg-glute-bridge',['Lift hips','Lower · switch sides']]
]);
export const floorMove = id => poses.has(id);
const along = ([x,y],a,l)=>[x+l*Math.cos(a),y+l*Math.sin(a)];
function joint([x,y],[u,v],a,b,side){
  const d=Math.hypot(u-x,v-y), m=(d*d+a*a-b*b)/(2*d);
  const h=side*Math.sqrt(Math.max(0,a*a-m*m));
  return [x+((u-x)*m-(v-y)*h)/d,y+((v-y)*m+(u-x)*h)/d];
}
const link=(el,[x,y],[u,v],length,flip=1)=>{
  el.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(v-y,u-x)*180/Math.PI}) scale(${Math.hypot(v-y,u-x)/length} ${flip})`);
};
export function floorDiagram(x,paint){
  const push=x.id.endsWith('push-up'), knees=x.id==='knee-push-up', close=x.id==='close-grip-push-up';
  const single=x.id==='single-leg-glute-bridge', crunch=x.id==='crunch';
  const leg=`<g class="thigh"><path fill="url(#metal)" d="M-5-20Q42-33 106-12L113 10Q50 28-5 25Z"/>
    <path fill="${paint('hamstrings')}" d="M9-20Q47-30 101-10Q50 0 15-3Z"/>
    <path fill="${paint('glutes')}" d="M-26 4Q-33-29-2-29Q27-29 34-8L13 12Z"/></g>
    <g class="shin"><circle r="15" fill="url(#iron)"/><path fill="url(#metal)" d="M0-12Q20-22 60-12L110-7V8L0 13Z"/><path fill="url(#iron)" d="M2-8Q36-23 74-8L21 0Z"/></g>
    <g class="shoe"><path fill="url(#iron)" d="M-13-5L5-12L22 1L41 6Q49 8 44 17H-14Z"/><path stroke="#b3bec8" stroke-width="4" d="M-14 16H43"/></g>`;
  const html=`<ellipse cx="280" cy="254" rx="251" ry="12" fill="#06080b" opacity=".6"/>
    <path d="M16 250H544" stroke="#66717b" stroke-width="2"/>
    <g class="limb" stroke="#11161d" stroke-width="2" stroke-linejoin="round">
    <g class="far" opacity=".65">${leg}</g>
    ${crunch?'<path fill="url(#iron)" d="M225 201Q254 174 297 204L302 241H225Z"/>':''}
    <g class="body">
      <path fill="url(#iron)" d="M-46-15L0-27Q49-36 107-19L${crunch?"116-20L119 24":"158-24L173 19"}L80 26Q28 44-12 25Z"/>
      <path fill="url(#metal)" d="M-10-24Q30-37 100-17L64 6L0 14Z"/>
      <path fill="${paint('chest')}" d="M-9 5Q24-8 66 8L57 31Q21 42-9 25Z"/>
      <path fill="${paint('obliques','serratus')}" d="M61 5L102-16L135-8L119 18L68 16Z"/>
      ${[0,1,2].map(i=>`<path transform="translate(${62+23*i} ${-i*2})" fill="${paint('abs')}" d="M0 11L21 12L23 28L1 30Z"/>`).join('')}
      ${crunch?'':'<path fill="url(#metal)" d="M130-14L158-23L172 18L143 23L121 9Z"/>'}
      <g class="helmet" transform="translate(-51 -2)">
        <path fill="url(#metal)" d="M-26 7Q-34-27-4-29Q26-31 27-4L21 15L-7 29L-25 23Z"/>
        <path fill="#07090e" d="M-27 4L12 3L-9 22L-25 18Z"/>
        <path stroke="#c7ed4b" d="M-25 5H5"/><circle cx="13" cy="-2" r="9" fill="url(#iron)"/>
      </g>
    </g>
    <g class="near">${leg}</g>
    <g class="upper"><path fill="url(#metal)" d="M0-16Q48-20 78-10V10Q36 20 0 16Z"/>
      <path fill="${paint('triceps')}" d="M13-14Q51-22 76-7L44 0L14-1Z"/>
      <path fill="${paint('delts-front')}" d="M-17-12Q4-31 31-9L23 15Q-22 30-17-12Z"/></g>
    <g class="lower"><circle r="12" fill="url(#iron)"/><path fill="url(#metal)" d="M0-11Q20-21 75-7V7Q10 19 0 11Z"/></g>
    <path class="hand" fill="url(#metal)" d="M7-5L9 11H-29Q-34 2-12 0L-6-7Z"/></g>`;
  function mount(svg){
    const find=q=>svg.querySelector(q);
    const legs=['.near','.far'].map(side=>['.thigh','.shin','.shoe'].map(q=>find(side+' '+q)));
    const helmet=find(".helmet"),body=find('.body'),upper=find('.upper'),lower=find('.lower'),hand=find('.hand');
    function legAt(i,hip,knee,ankle,angle){
      const [thigh,shin,shoe]=legs[i];
      link(thigh,hip,knee,110,push?1:-1);link(shin,knee,ankle,110,push?1:-1);
      shoe.setAttribute('transform',`translate(${ankle}) rotate(${angle})`);
    }
    return (t,phase)=>{
      let shoulder,hip,knee,ankle,elbow,wrist;
      if(push){
        const anchor=knees?[378,235]:[490,207], length=knees?270:380;
        const a=Math.asin((anchor[1]-85-111*t)/length);
        shoulder=along(anchor,a,-length); hip=along(shoulder,a,160);
        knee=along(hip,a,110); ankle=knees?along(knee,-.42,110):anchor;
        wrist=[knees?148:close?143:135,238];
        elbow=joint(shoulder,wrist,79,76,-1);
      }else{
        const a=crunch ? .48*t : -.39*t;
        if(!crunch)helmet.setAttribute("transform",`rotate(${a*180/Math.PI}) translate(-51 -1)`);
        hip=crunch?[292,220]:along([132,220],a,160);
        shoulder=crunch?along([239,220],a,-107):along(hip,a,-160);ankle=[crunch?437:386,232];
        knee=joint(hip,ankle,110,110,-1);
        wrist=crunch?along(shoulder,a,-42):[286,238];
        elbow=joint(shoulder,wrist,79,76,1);
      }
      // Curl around the lower ribs while the pelvis stays on the mat.
      link(body,shoulder,crunch?along(shoulder,.48*t,160):hip,160,push?1:-1);
      legAt(0,hip,knee,ankle,push?95:0);
      if(single){
        const raised=along(hip,-1.23,110);
        legAt(1,hip,raised,along(raised,.24,110),-65);
      }else legAt(1,hip,[knee[0]+7,knee[1]-3],[ankle[0]+8,ankle[1]-3],push?95:0);
      link(upper,shoulder,elbow,79,push?-1:1);
      link(lower,elbow,wrist,76);
      hand.setAttribute('transform',`translate(${wrist}) scale(${push||crunch?1:-1} 1)`);
      return phase===0||phase===1?'Start':poses.get(x.id)[phase<.5?0:1];
    };
  }
  return {html,mount};
}
