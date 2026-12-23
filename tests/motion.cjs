const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
 const server=await serve(),c=await profile(browser,server.url,{seed:seeds.planned(),context:{colorScheme:'dark'}}),p=await c.go();
 ok('seven dashboard days',await p.locator('#weekStrip b').count()===7);
 if(process.env.SHOTS)await p.screenshot({path:'/tmp/dash.png'});
 await p.click('.tabs [data-show=workout]');await p.click('#libBtn');await p.click('[data-f=motion]');
 const keys=await p.locator('#lbOut [data-open]').evaluateAll(nodes=>nodes.map(n=>n.dataset.open));
 ok('21 demos',keys.length===21);
 for(const key of keys){
  await p.click('[data-open="'+key+'"]');
  if(await p.locator('.motion').count()){
   const seek=p.locator('#exView input'), limb=p.locator('.limb').first();
   const before=await limb.innerHTML();
   await seek.fill('500');
   ok(key,before!==await limb.innerHTML()&&!/NaN|undefined/.test(await limb.innerHTML()));
   if(await p.locator('.floorDemo').count()){
     const svg=p.locator('.floorDemo svg');
     ok(key+' main and supporting highlights',await svg.locator('[fill="url(#hot)"]').count()>0 && await svg.locator('[fill="url(#warm)"]').count()>0);
     await seek.fill('1000');
     ok(key+' returns to start',before===await limb.innerHTML());
     await seek.fill('500');
   }
   if(process.env.SHOTS)await p.locator('.motion').screenshot({path:'/tmp/'+key+'.png'});
   await p.click('.tempo');await p.click('.motion+.vctl .play');await p.waitForTimeout(140);
   ok('playing at half speed',Number(await seek.inputValue())>500);
  } else ok('video',await p.locator('#vVid').count()===1);
  await p.locator('[data-tab=exercise] [data-back]').first().click({timeout:2000});
 }
 await p.click('[data-f=motion]');
 ok('filter resets',await p.locator('#lbOut [data-open]').count()>=79);
 ok('no browser errors',!c.errors.length);await c.close();server.close();
});
