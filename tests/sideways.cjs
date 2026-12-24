// The workout page on a phone held sideways, with an iPhone's notch and home-bar margins.
const {serve,profile,day,ok,run}=require('./helper.cjs');
const {seeds,ent,S}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve(), seed=seeds.active();
  seed.days[day()].ex=[ent('Leg press',S(3,0,12)),ent('Romanian Deadlift',[...S(1,20,8),...S(2,20,8,false)]),...['Leg extension','Seated leg curl','Standing calf raise'].map(n=>ent(n,S(3,0,8,false)))];
  const box=(p,s)=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width}},s);
  const apart=(a,b)=>a.r<=b.l||b.r<=a.l||a.b<=b.t||b.b<=a.t;
  await Promise.all([[852,393,59],[740,360,0]].map(async([width,height,side])=>{
    const T=n=>width+' '+n, c=await profile(browser,server.url,{seed,context:{colorScheme:'dark',viewport:{width,height}}}),p=await c.go();
    if(side){const cdp=await p.context().newCDPSession(p);await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:side,right:side,bottom:21}});}
    await p.evaluate(()=>{document.querySelector('.tabs [data-show=workout]').click();document.getElementById('trLog').click()});
    ok(T('Back clear of the title'),apart(await box(p,'[data-tab=log] [data-back]'),await box(p,'#logCard > .label')));
    await p.click('#todayList .nextSet .dot');
    await p.waitForSelector('#rest',{state:'visible'});
    await p.evaluate(()=>scrollTo(0,400));await p.waitForTimeout(500);
    const now=await box(p,'#sessionNow'),rest=await box(p,'#rest'),list=await box(p,'#todayList');
    if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/side-'+width+'.png'});
    ok(T('current exercise stays in view'),now.t>=0&&now.b<=height,now);
    ok(T('rest clock clear of the sets and the card'),apart(rest,list)&&apart(rest,now)&&rest.b<=height&&rest.t>=0,{rest,now,list});
    ok(T('sets sit beside the card'),list.l>=now.r&&list.r<=width-side&&list.w>now.w,list);
    ok(T('no sideways scroll'),await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await p.evaluate(()=>{for(let b;b=document.querySelector('#todayList .dot:not(.on)')??document.querySelector('#todayList [data-open][aria-expanded=false]:not(li.done *)');)b.click()});
    await p.waitForSelector('#doneCard',{state:'visible'});
    const done=await box(p,'#doneCard');
    ok(T('summary fits beside the sets'),done.b-done.t<=height&&done.r<=(await box(p,'#todayList')).l,done);
    await p.setViewportSize({width:390,height:844});
    ok(T('upright again: one column'),(await box(p,'#todayList')).w>300&&(await box(p,'#doneCard')).b<=(await box(p,'#todayList')).t);
    ok(T('no errors'),!c.errors.length,c.errors);
    await c.close();
  }));
  server.close();
});
