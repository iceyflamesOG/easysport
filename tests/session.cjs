const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const colorScheme of ['dark','light']){
    const seed=seeds.active(), reduced=colorScheme==='light';
    const c=await profile(browser,server.url,{seed,context:{colorScheme,reducedMotion:reduced?'reduce':'no-preference'}}),p=await c.go();
    // Record starts so a slow CI run cannot miss a short animation.
    const watchFinish = () => {
      const card = document.querySelector('#doneCard');
      const animate = card.animate.bind(card);
      card.animate = (...args) => {
        card.dataset.played = 'yes';
        return animate(...args);
      };
    };
    await p.evaluate(watchFinish);
    await p.click('#woBtn');
    const txt=id=>p.textContent('#'+id);
    ok('resumes third set',await txt('sessionStage')==='Set 3 of 4'&&await txt('sessionPct')==='20%');
    await p.click('#sessionNow');
    ok('jump focuses next working set',await p.evaluate(()=>document.activeElement.matches('.nextSet .dot')));
    await p.fill('.nextSet [data-f=w]','75');
    ok('weight updates in header',(await txt('sessionTarget')).includes('75 kg'));
    await p.click('.nextSet .dot');
    ok('rest starts',await p.isVisible('#rest'));
    await p.click('#restText');
    ok('rest clock focuses next set',await p.evaluate(()=>document.activeElement.matches('.nextSet .dot')));
    await p.click('[data-r="30"]');
    ok('rest can be extended',await p.isVisible('#rest'));
    if(process.env.SHOTS){await p.evaluate(()=>scrollTo(0,0));await p.waitForTimeout(2700);await p.screenshot({path:'/tmp/session-'+colorScheme+'.png'});}
    await p.click('[data-r="0"]');
    ok('skip rest',await p.isHidden('#rest'));
    await p.click('.nextSet .dot');
    ok('new exercise',await txt('sessionExercise')==='Overhead press');
    for(let i=0;i<6;i++)await p.click('.nextSet .dot');
    ok('completion replaces active header',await p.isVisible('#doneCard')&&await p.isHidden('#sessionNow')&&await p.isHidden('#rest'));
    ok('completed volume',await txt('finishKg')==='3,975');
    ok('animation follows motion preference',await p.locator('#doneCard').evaluate(e=>e.dataset.played==='yes')===!reduced);
    if(process.env.SHOTS){await p.waitForTimeout(650);await p.screenshot({path:'/tmp/finish-'+colorScheme+'.png'});}
    await p.reload();await p.waitForSelector('body.ready');
    await p.evaluate(watchFinish);
    await p.click('#woBtn');
    ok('no replay after reopening',await p.isVisible('#doneCard')&&await p.locator('#doneCard').evaluate(e=>!e.dataset.played&&!e.getAnimations({subtree:true}).length));
    await p.click('[data-open="2"]');
    await p.click('button[data-i="2"][data-d="3"]');
    ok('untick reopens session',await txt('sessionPct')==='90%'&&await p.isHidden('#doneCard'));
    ok('no errors',!c.errors.length,c.errors);
    await c.close();
  }
  server.close();
});
