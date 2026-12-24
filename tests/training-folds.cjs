const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve(),c=await profile(browser,server.url,{seed:seeds.planned(),context:{colorScheme:'light'}}),p=await c.go();
  await p.click('.tabs [data-show=workout]');
  const tall=()=>p.evaluate(()=>document.documentElement.scrollHeight), closed=await tall();
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/folds-closed.png',fullPage:true});
  for(const [fold,row,count,n] of [['#tplFold','#tplList li','#tplCount',3],['#exFold','#exList li','#exCount'],['#musFold','#muscleList li','#musCount']]){
    const rows=await p.locator(row).count();
    ok(fold+' starts closed',await p.locator(row).first().isHidden());
    ok(fold+' says how many',+await p.textContent(count)===rows&&rows>0&&(!n||rows===n),await p.textContent(count));
    await p.click(fold+'>summary');
    ok(fold+' opens',await p.locator(row).first().isVisible());
    if(fold==='#tplFold'&&process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/folds-open.png',fullPage:true});
  }
  const open=await tall();
  ok('closed page is much shorter',closed<open*.6,[closed,open]);
  await p.locator('#exList [data-ex]').first().click();await p.click('.exhd [data-back]');
  ok('still open after looking at an exercise',await p.locator('#exList li').first().isVisible());
  for(const f of ['#musFold','#exFold','#tplFold'])await p.click(f+'>summary');
  ok('all close again',await p.locator('#tplList li').first().isHidden()&&Math.abs(await tall()-closed)<2,[await tall(),closed]);
  await p.focus('#tplFold>summary');await p.keyboard.press('Enter');
  ok('keyboard opens it',await p.locator('#tplList li').first().isVisible());
  await p.locator('#tplList [data-start]').first().click();
  ok('Start still starts a workout',await p.isVisible('#todayList'));
  ok('no errors',!c.errors.length,c.errors);
  await c.close();server.close();
});
