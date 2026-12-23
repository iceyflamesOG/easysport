const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
 const server=await serve();
 for(const theme of ['light','dark']){
 const rookie=await profile(browser,server.url,{seed:seeds.empty(),context:{colorScheme:theme}});
 const page=await rookie.go();
 await page.click('#rankChip');await page.click('#isaacStyle');
 const cards=page.locator('#suitChoices button:disabled');
 ok(theme+' eight locks',await cards.count()===8 && await cards.locator('.armorLock').count()===8);
 ok(theme+' only helmets blurred',await cards.evaluateAll(nodes=>nodes.every(n=>
   getComputedStyle(n.querySelector('.isaacPortrait')).filter.includes('blur(')&&
   getComputedStyle(n.querySelector('small')).filter==='none')));
 ok(theme+' rookie stays clear',await page.locator('#suitChoices button:enabled .isaacPortrait').evaluate(n=>getComputedStyle(n).filter==='none'));
 if(process.env.SHOTS)await page.locator('#suitPicker').screenshot({path:'/tmp/'+theme+'locks.png'});
 await rookie.close();
 const c=await profile(browser,server.url,{seed:seeds.empty(),ls:{'easysport-isaac-peak':'8'},context:{colorScheme:theme}}),p=await c.go();
 p.setDefaultTimeout(4000);
 await p.click('#rankChip');
 for(let i=0;i<9;i++){
   await p.click('#isaacStyle');
   if(i===0)ok(theme+' unlocked gallery has no locks',await p.locator('.armorLock').count()===0);
   if(process.env.SHOTS&&i===0)await p.screenshot({path:'/tmp/'+theme+'picker.png'});
   await p.click('[data-suit="'+i+'"]');
   for(let j=0;j<2;j++){
     const figure=p.locator('#isaacFigure');
     ok(theme+i+' view '+j,await figure.getAttribute('data-rank')===String(i)&&
       (await figure.getAttribute('aria-label')).includes(j?'rear':'front')&&
       await figure.locator('image').getAttribute('clip-path')==='url(#suitCut)');
     if(process.env.SHOTS)await p.locator('.suitStage').screenshot({path:'/tmp/'+theme+j+i+'.png'});
     await p.click('#isaacSide');
   }
 }
 await p.click('#isaacStyle');await p.click('[data-suit=auto]');
 ok('auto restores highest rank',await p.textContent('#suitLabel')==='Auto · Legend');
 ok('no errors',!c.errors.length,c.errors);
 await c.close();
 }
 server.close();
});
