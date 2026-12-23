const {serve,profile,day,ok,run}=require('./helper.cjs');
const {seeds,ent,S}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve(),seed=seeds.planned();
  for(const d of Object.values(seed.days)) d.ex=[];
  for(let i=1;i<=6;i++) seed.days[day(-i)].ex=[
    ent('Bench press',S(3,70,8)),ent('Squat',S(3,90,i===1?10:8)),
    ent('Plank',S(2,0,i===1?40:30)),ent('Deadlift',S(2,i===1?110:100,5))];
  seed.days[day()].ex=[{...ent('Bench press',S(2,60,10)),light:true},
    ent('Row',S(2,50,8)),ent('Row',S(1,55,8))];
  seed.days[day(-1)].ex.push(ent('Bench press',[{w:100,r:8,d:true,x:true},...S(1,110,8,false)]));
  const c=await profile(browser,server.url,{seed,context:{viewport:{width:350,height:744}}}),p=await c.go();
  await p.click('.tabs [data-show=history]');
  await p.click('#performanceCard summary');
  const rows=p.locator('.trendRow');
  ok('only comparable days',await rows.count()===4,await rows.allTextContents());
  ok('one plateau',await p.textContent('#trendCount')==='1 possible plateau');
  ok('excludes light, drop and pending sets',(await rows.first().textContent()).includes('70 kg × 8 reps · 6 sessions'));
  for(const [name,label] of [['Squat','More reps'],['Plank','Longer hold'],['Deadlift','Heavier set']])
    ok(label,(await rows.filter({hasText:name}).textContent()).includes(label));
  ok('fits narrow screen',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await rows.first().click();
  ok('opens detail',(await p.textContent('#exStall')).includes('six sessions'));
  ok('no errors',!c.errors.length,c.errors);
  await c.close();server.close();
});
