const {serve, profile, ok, run, idb, day}=require('./helper.cjs');
run(async browser=>{
 const server=await serve(),c=await profile(browser,server.url),p=await c.go();
 await p.click('.tabs [data-show=workout]');await p.click('#libBtn');
 await p.click('#lbList');
 const groups=await p.locator('#lbNames button').evaluateAll(nodes=>nodes.map(b=>b.dataset.v));
 for(const m of groups){
   await p.locator('#lbNames [data-v="'+m+'"]').click();
   const count=await p.evaluate(()=> {
     const out=document.querySelector('#lbOut'), first=out.querySelector('h2');
     let n=0;
     for(let row=first.nextElementSibling;row && row.tagName!=='H2';row=row.nextElementSibling) n++;
     return first.textContent.startsWith('Main target')?n:0;
   });
   const label=await p.locator('#lbNames [data-v="'+m+'"]').textContent();
   ok(m+' direct targets match count',count>=5 && label.endsWith('· '+count));
 }
 await p.click('#lbClear');
 await p.fill('#lbQ','tibialis');
 await p.click('[data-open="wall tibialis raise"]');
 ok('shin guide', (await p.textContent('#exLegend')).includes('Main: Shins'));
 await p.click('[data-x=open][data-v="seated toe raise"]');
 ok('related variation opens', !(await p.textContent('#exTitle')).includes('Wall Tibialis') && (await p.textContent('#exLegend')).includes('Shins'));
 await p.click('#exAdd');
 ok('new exercise logs', (await idb(p)).days[day()].ex.length===1);
 await p.click('.tabs [data-show=today]');
 await p.click('.tabs [data-show=workout]');await p.click('#libBtn');
 await p.fill('#lbQ','dumbbell floor press');
 await p.click('[data-open="dumbbell floor press"]');
 await p.click('#moreMoves summary');
 const choice=p.locator('#moreMoves [data-x=open]').first();
 const name=await choice.locator('b').textContent();
 await choice.click();
 ok('expanded variations open', (await p.textContent('#exTitle')).toLowerCase()===name.toLowerCase());
 ok('no errors',!c.errors.length);await c.close();server.close();
});
