const {serve,profile,ok,run,day}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
 const server=await serve();
 for (const [label,names,expected] of [
   ['Upper 8–12',['Bench Press','Lat Pulldown','Seated Cable Row','Dumbbell Shoulder Press','Dumbbell Curl','Triceps Pushdown'],350],
   ['Lower',['Leg Press','Standing Calf Raise'],466],
   ['Lower with core',['Leg Press','Standing Calf Raise','Plank'],548],
   ['Full',['Leg Press','Bench Press'],744]
 ]){
   const seed=seeds.planned();
   seed.templates=[{...seed.templates[0],name:label,ex:names.map(name=>({name,sets:3,reps:10}))}];
   seed.days[day()].health={sleep:4.28};
   const c=await profile(browser,server.url,{seed,context:{colorScheme:'dark'}}),p=await c.go();
   if(process.env.SHOTS)await p.screenshot({path:'/tmp/'+expected+'.png'});
   ok(label+' crop',await p.locator('#woArt svg').evaluate(s=>s.viewBox.baseVal.height)===expected);
   ok('art ends before prompt',await p.evaluate(()=>document.querySelector('#woArt').getBoundingClientRect().bottom<=document.querySelector('#woTip').getBoundingClientRect().top&&!document.querySelector('#woTip').hidden));
   ok('four tabs and no Today Library',await p.locator('.tabs button').count()===4 && !await p.getByText('Library',{exact:true}).first().isVisible());
   await p.click('#rankChip');
   ok('helmet opens profile',await p.isVisible('#athlete'));
   await p.click('.tabs [data-show=workout]');await p.click('#libBtn');
   ok('Training opens Library',await p.isVisible('#lbQ'));
   ok('no errors',!c.errors.length,c.errors);
   await c.close();
 }
 server.close();
});
