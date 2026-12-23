const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds,ent,S}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const mode of ['split','mixed','active','goal','sunday','empty']){
    const seed=seeds.planned();
    const log=(ex=[])=>({water:0,ex,goal:2000,pg:140,wg:3});
    seed.days={'2026-12-21':log([ent('Bench press',S(3,60,8))]),
      '2026-12-14':log([ent('Squat',S(4,70,8))]),
      '2026-12-18':log([ent('Squat',S(9,70,8))])};
    if(mode==='mixed') seed.plan={3:[{t:'t-push'},{c:'run',min:20}]};
    if(mode==='active') seed.days['2026-12-23']=log([ent('Squat',S(3,70,8,false))]);
    if(mode==='goal') seed.days['2026-12-21'].wg=seed.weekGoal=1;
    if(mode==='empty'){seed.days={};seed.templates=[];}
    const c=await profile(browser,server.url,{seed,context:{viewport:{width:320,height:844},colorScheme:mode==='mixed'?'light':'dark'}});
    const p=await c.newPage();
    await p.clock.setFixedTime(new Date('2026-12-'+(mode==='sunday'?'27':'23')+'T12:00:00Z'));
    await p.goto(server.url);await p.waitForSelector('body.ready');p.setDefaultTimeout(5000);
    await p.click('#weekCard');
    const text=await p.innerText('#weeklyCoach');
    ok(mode+' fits',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(mode==='split'){
      ok('elapsed days only',text.includes('3 vs 4 sets'),text);
      const title=await p.innerText('#coachTitle');
      await p.click('#coachAction');
      ok('matched preview',title==='Consider Pull day' && await p.innerText('#sheetHeading')==='Pull day',title);
      await p.click('[data-s=volume]');
      ok('shorter preview retains selection',await p.innerText('#sheetHeading')==='Pull day');
      await p.click('[data-s=close]');await p.click('#calPrev');
      ok('no current tips on past week',await p.isHidden('#weeklyCoach'));
    }
    if(mode==='mixed') ok('mixed plan counts one day',text.includes('1 more training day')&&text.includes('Push day'),text);
    if(mode==='active'){await p.click('#coachAction');ok('resume',await p.isVisible('#sessionNow'));}
    if(mode==='goal'){await p.click('#coachAction');ok('review',await p.isVisible('#performanceCard details[open]'));}
    if(mode==='sunday')ok('no catch-up pressure',text.includes('Look ahead'),text);
    if(mode==='empty'){await p.click('#coachAction');ok('plan action',await p.isVisible('#sheet'));}
    ok(mode+' no errors',!c.errors.length,c.errors);
    await c.close();
  }
  server.close();
});
