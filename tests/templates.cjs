const {serve,profile,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve();
  const c=await profile(browser,server.url,{seed:seeds.planned()}),p=await c.go();
  const action=name=>p.click('#sheet [data-s="'+name+'"]');
  await p.click('.tabs [data-show=workout]');
  await p.click('#tplNew');
  await action('finish');
  ok('empty template stays out of the list',await p.locator('#tplList li').count()===3);
  await action('close');
  for(const library of [false,true]){
    const name=library?'From library':'Back + Biceps';
    await p.click('#tplNew');
    await p.fill('#tN',name);
    await action('add');
    if(library){
      await action('lib');
      await p.fill('#lbQ','hammer');
      await p.locator('#lbOut [data-open]').first().click();
      await p.click('#exAdd');
    }else{
      await p.fill('#libQ','hammer');
      await p.locator('#libL [data-s=pick]').first().click();
    }
    await p.fill('#iS','5');
    await action('ok');
    await action(library?'close':'finish');
    ok(name+' shows in the opened list',await p.locator('#tplList [data-tpl]').last().isVisible());
    await p.waitForTimeout(300);
    await p.reload();
    await p.click('#tplFold>summary');
    await p.waitForSelector('#tplList [data-tpl]');
    const list=p.locator('#tplList [data-tpl]');
    ok(name+' appended once without moving others',(await list.first().textContent()).includes('Push day')&&await list.count()===(library?5:4)&&(await list.last().textContent()).includes(name));
    await list.last().click();
    ok('sets persist after reload',/5×/.test(await p.textContent('#sheet')));
    await action('close');
  }
  ok('no errors',!c.errors.length,c.errors);
  await c.close();
  server.close();
});
