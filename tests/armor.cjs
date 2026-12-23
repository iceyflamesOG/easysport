const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
 const server=await serve();
 for(const theme of ['light','dark']){
 const c=await profile(browser,server.url,{seed:seeds.empty(),ls:{'easysport-isaac-peak':'8'},context:{colorScheme:theme}}),p=await c.go();
 p.setDefaultTimeout(4000);
 await p.click('#rankChip');
 for(let i=0;i<9;i++){
   await p.click('#isaacStyle');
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
