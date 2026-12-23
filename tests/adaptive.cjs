const {serve,profile,ok,run,idb}=require('./helper.cjs');
const {seeds,ent,S}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const mode of ['plan','easy','snooze','disabled','light','interval','gap']){
    const seed=seeds.planned();
    seed.days={};
    const log=(date,light=false)=>seed.days[date]={water:0,goal:2000,wg:3,pg:140,ex:[{...ent('Bench press',S(4,100,8)),feel:3,light}]};
    for (const d of ['2026-12-17','2026-12-19','2026-12-22']) log(d);
    if(mode==='plan'){
      seed.plan={3:[{c:'run',min:20}]};
      seed.planAt={'2026-12-24':[]};
    }
    if(mode==='disabled') seed.easy={disableRatings:1};
    if(mode==='light') log('2026-12-22',true);
    if(['interval','gap'].includes(mode)){
      seed.easy={every:6,disableRatings:1};
      for(const d of ['2026-12-14','2026-12-07','2026-11-30','2026-11-23','2026-11-16']) log(d);
      if(mode==='gap') delete seed.days['2026-11-16'];
    }
    const c=await profile(browser,server.url,{seed,context:{viewport:{width:320,height:780}}});
    const p=await c.newPage();p.setDefaultTimeout(5000);
    await p.clock.setFixedTime(new Date('2026-12-23T12:00:00Z'));
    await p.goto(server.url);await p.waitForSelector('body.ready');
    if(mode==='plan'){
      await p.click('[data-show=workout]');await p.click('#adaptWeek');
      const picks=p.locator('.adaptPick');
      ok('counts run and previous strength day',await picks.count()===1);
      ok('explicit rest protected',!await p.locator('.adaptPick[value="2026-12-24"]').count());
      await p.click('[data-s=nextWeek]');
      ok('next week preserves run',await picks.count()===2);
      ok('fits mobile',await p.locator('#sheet').evaluate(e=>e.scrollWidth<=e.clientWidth));
      await picks.first().uncheck();
      const chosen=await picks.last().inputValue();
      await p.click('[data-s=applyWeek]');await p.waitForTimeout(300);
      const state=await idb(p);
      ok('only selected dates saved',state.planAt[chosen]?.[0].t && Object.keys(state.planAt).length===2,state.planAt);
      ok('recurring plan unchanged',state.plan[3][0].c==='run' && Object.keys(state.plan).length===1);
      await p.click('#adaptWeek');await p.click('[data-s=nextWeek]');
      await p.click('[data-s=edit]');await p.click('[data-s=move]');
      const destinations=await p.locator('[data-s=to]').evaluateAll(nodes=>nodes.map(b=>b.dataset.v));
      ok('move stays in selected week',destinations.length===6 && destinations.every(d=>d>='2026-12-28' && d<='2027-01-03'),destinations);
      const target=destinations.find(d=>d!=='2026-12-30');
      await p.click('[data-s=to][data-v="'+target+'"]');await p.waitForTimeout(300);
      const moved=await idb(p);
      ok('moves only the selected entry',moved.planAt[chosen].length===0 && moved.planAt[target][0].t===state.planAt[chosen][0].t);
    }else if(mode==='easy'){
      await p.click('[data-tip=easy]');await p.click('#woTitle button');
      const text=await p.innerText('#sheet');
      ok('weighted deload',text.includes('85 kg'),text);
      ok('new exercise gets fewer sets',text.includes('Easy week · fewer sets'));
      await p.click('[data-s=close]');await p.click('[data-tip=endEasy]');
      ok('end resets prompt',await p.isHidden('[data-tip=easy]'));
    }else if(mode==='snooze'){
      await p.click('[data-tip=snooze]');await p.waitForTimeout(300);
      ok('seven day snooze',(await idb(p)).easy.snooze==='2026-12-30');
    }else ok(mode+' prompt',await p.isVisible('[data-tip=easy]')===(mode==='interval'));
    ok(mode+' no errors',!c.errors.length,c.errors);
    await c.close();
  }
  server.close();
});
