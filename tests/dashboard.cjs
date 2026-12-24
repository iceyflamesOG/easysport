const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  for(const colorScheme of ['dark','light']){
    const c=await profile(browser,server.url,{seed:seeds.rest(),context:{colorScheme}}),p=await c.go();
    ok('three weekly metrics',await p.locator('#weekStats b').count()===3);
    await p.click('.tabs [data-show=workout]');
    ok('weekly dates and progress',await p.locator('#planList .planDate b').count()===7 && /days done/.test(await p.textContent('#planProgress')));
    ok('template previews use independent muscle crops',await p.evaluate(()=>{
      const svg=[...document.querySelectorAll('.templateArt svg')];
      return svg.length===3&&new Set(svg.map(s=>s.querySelector('clipPath')?.id)).size===3&&svg.every(s=>s.querySelector('[data-target]'));
    }));
    ok('pull routine shows the back',await p.locator('[data-tpl="1"] svg').getAttribute('data-view')==='back');
    if(process.env.SHOTS){
      await p.waitForTimeout(500);
      await p.screenshot({path:'/tmp/tr-'+colorScheme+'.png'});
      await p.locator('#templates').evaluate(e=>e.scrollIntoView());
      await p.screenshot({path:'/tmp/tpl-'+colorScheme+'.png'});
    }
    await p.click('#tplFold>summary');
    await p.click('.templateArt');
    ok('preview opens editor',await p.inputValue('#tN')==='Push day');
    ok('no errors',!c.errors.length,c.errors);
    await c.close();
  }
  server.close();
});
