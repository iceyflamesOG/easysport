const {serve,profile,day,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const mode of ['standard','over','untargeted','cheat']){
    const seed=seeds.planned(),today=seed.days[day()];
    today.protein=20;
    today.food=[{id:'a',n:'Overnight oats',m:'breakfast',g:320,k:520,p:32,c:62,f:16},
      {id:'b',n:'Chicken rice bowl',m:'lunch',g:480,k:760,p:58,c:87,f:20}];
    today.cardio=[{type:'run',min:22,km:3}];
    if(mode!=='untargeted')seed.tg={kcal:mode==='over'?1000:2200,carb:260,fat:70};
    if(mode==='cheat')seed.tg.cheat=new Date(day()+'T12:00').getDay()||7;
    const c=await profile(browser,server.url,{seed,context:{colorScheme:mode==='over'?'light':'dark'}}),p=await c.go();
    const txt=q=>p.textContent(q);
    await p.click('.tabs [data-show=food]');
    const expected={standard:['920','kcal left'],over:['280','kcal over'],untargeted:['1,280','kcal eaten'],cheat:['1,280','kcal eaten']}[mode];
    ok(mode+' energy',await txt('#kcalNum')===expected[0]&&await txt('#kcalOf')===expected[1]);
    ok('protein includes quick add', (await txt('#macros b')).startsWith('110 / 140'));
    const offset=await p.locator('#kcalArc').evaluate(e=>Math.round(+e.style.strokeDashoffset));
    ok('ring capped or neutral',offset===({standard:42,over:0,untargeted:100,cheat:100})[mode]);
    if(process.env.SHOTS){
      await p.waitForTimeout(800);
      await p.screenshot({path:'/tmp/food-'+mode+'.png'});
    }
    await p.click('.tabs [data-show=history]');
    ok('two weekly series',await p.locator('#weekPlot i').count()===14);
    if(process.env.SHOTS){await p.waitForTimeout(500);await p.screenshot({path:'/tmp/history-'+mode+'.png'});}
    await p.click('[data-metric=min]');
    ok('cardio minutes for current weekday',await p.locator('#weekPlot b').nth((new Date(day()+'T12:00').getDay()+6)%7).textContent()==='22');
    await p.click('#calPrev');
    ok('keeps metric on week change',(await txt('#trendCurrent')).includes('min'));
    ok('no errors',!c.errors.length,c.errors);
    await c.close();
  }
  server.close();
});
