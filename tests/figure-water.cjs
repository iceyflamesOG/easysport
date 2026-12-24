const {serve,profile,day,ok,run}=require('./helper.cjs');
const {seeds}=require('./seeds.cjs');
run(async browser=>{
  const server=await serve(), seed=seeds.planned();
  seed.days[day()].water=1200;
  const c=await profile(browser,server.url,{seed,context:{colorScheme:'dark'}}),p=await c.go();
  const water=()=>p.evaluate(d=>data.days[d].water,day()).catch(()=>null), ring=()=>p.textContent('#ringText');

  await p.click('#waterCard',{position:{x:20,y:20}});
  ok('water page opens',await p.isVisible('#wForm'));
  const before=await ring();
  await p.fill('#wAmount','750');await p.click('#wForm button');
  ok('custom amount is added',/^1\.95/.test(await ring()),await ring());
  ok('field is emptied',await p.inputValue('#wAmount')==='');
  await p.click('#undo button');
  ok('undo takes it back',await ring()===before,await ring());
  for(const bad of ['','0','-300','9000']){
    await p.fill('#wAmount',bad);await p.click('#wForm button');
    ok('refuses "'+bad+'"',await ring()===before,await ring());
  }
  await p.fill('#wAmount','330');await p.press('#wAmount','Enter');
  await p.waitForTimeout(400);await p.reload();
  ok('kept after reload',/1\.5/.test(await p.textContent('#waterCard')),await p.textContent('#waterCard'));

  await p.click('#rankChip');
  const side=()=>p.getAttribute('#isaacFigure','aria-label');
  for(const [x,y] of [[.5,.1],[.5,.5],[.5,.9]]){
    const was=await side(), b=await p.locator('#isaacFigure').boundingBox();
    await p.mouse.click(b.x+b.width*x,b.y+b.height*y);
    ok('a tap at '+y+' of the figure turns it',await side()!==was);
  }
  await p.focus('#isaacSide');const was=await side();await p.keyboard.press('Enter');
  ok('keyboard turns it too',await side()!==was);
  ok('no errors',!c.errors.length,c.errors);
  await c.close();server.close();
});
