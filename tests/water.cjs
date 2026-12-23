const {serve,profile,day,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const colorScheme of ['dark','light']){
    const seed=seeds.planned();
    seed.days[day()].water=0;
    const c=await profile(browser,server.url,{seed,context:{colorScheme}}),p=await c.go();
    const card=p.locator('#waterCard'), level=()=>card.evaluate(e=>e.style.getPropertyValue('--level'));
    ok('empty at zero',await level()==='0%');
    const add=n=>p.evaluate(n=>{while(n--)document.querySelector('#tilePlus').click()},n);
    await add(4);
    await p.waitForTimeout(1000);
    ok('rapid taps fill to 40%',await level()==='40%'&&await p.textContent('#hwPct')==='40%');
    if(process.env.SHOTS)await p.locator('#goalCards').screenshot({path:'/tmp/'+colorScheme+'40.png'});
    await add(6);
    await p.waitForTimeout(1000);
    ok('goal reached',await card.evaluate(e=>e.matches('.filled.splash')));
    if(process.env.SHOTS)await p.locator('#goalCards').screenshot({path:'/tmp/'+colorScheme+'100.png'});
    await p.click('#undo button');
    ok('undo lowers level',await level()==='90%');
    await p.emulateMedia({reducedMotion:'reduce'});
    await add(2);
    ok('reduced motion and over goal',await level()==='100%'&&await p.textContent('#hwPct')==='110%'&&await card.evaluate(e=>!e.getAnimations({subtree:true}).length));
    ok('no errors',!c.errors.length,c.errors);
    await c.close();
  }
  server.close();
});
