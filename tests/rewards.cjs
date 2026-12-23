const {serve,profile,ok,run,day}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const colorScheme of ['dark','light']){
    const seed=seeds.empty();
    seed.me={name:'Alex'};
    seed.days[day()]={ex:[],water:0,cardio:[{type:'run',min:30,km:5}]};
    seed.habits={h000001:{name:'Stretch',note:'',plans:{[day(-60)]:127},checks:{}}};
    for(let i=1;i<=5;i++)seed.habits.h000001.checks[day(-i)]=0;
    const c=await profile(browser,server.url,{seed,context:{colorScheme}}),p=await c.go();
    await p.click('#rankChip');
    const xp=Number((await p.textContent('#xpTotal')).split(' ')[0]);
    ok('rank XP from ledger',xp===175&&(await p.textContent('#rankPath')).includes((Math.round(350*9**1.6)-xp).toLocaleString('en-US')));
    ok('nine ranks, rookie earned',await p.locator('.rankSteps i').count()===9&&await p.locator('.rankSteps .earned').count()===1);
    ok('collection collapsed',await p.isHidden('#badgeWall'));
    if(process.env.SHOTS){await p.waitForTimeout(600);await p.screenshot({path:'/tmp/profile-'+colorScheme+'.png'});}
    await p.locator('summary').filter({hasText:'Achievements'}).click();
    await p.click('[data-filter=open]');
    ok('existing habits credited',await p.locator('.badge').count()===2&&(await p.textContent('#badgeWall')).includes('Daily Ritual'));
    await p.click('[data-filter=locked]');
    ok('distance progress', (await p.textContent('#badgeWall')).includes('5 / 50 km'));
    await p.click('[data-filter=all]');
    ok('all medals',await p.locator('.badge').count()===16);
    if(process.env.SHOTS){
      await p.locator('#badgeFilters').evaluate(e=>e.closest('section').scrollIntoView());
      await p.waitForTimeout(500);await p.screenshot({path:'/tmp/medals-'+colorScheme+'.png'});
    }
    await p.click('#isaacStyle');
    ok('armor collection count', (await p.textContent('#armorCount')).includes('1 of 9'));
    ok('no errors',!c.errors.length,c.errors);
    await c.close();
  }
  const legend=seeds.empty();
  for(let i=0;i<3600;i++)legend.days[day(-i)]={water:2000,ex:[],cardio:[{type:'run',min:20,km:3}]};
  const max=await profile(browser,server.url,{seed:legend}),q=await max.go();
  await q.click('#rankChip');
  ok('Legend has no next threshold',(await q.textContent('#rankPath')).includes('Highest rank')&&await q.locator('.rankSteps .earned').count()===9);
  ok('all armor unlocked',await q.locator('#suitChoices :disabled').count()===0);
  ok('no errors at maximum rank',!max.errors.length,max.errors);
  await max.close();
  server.close();
});
