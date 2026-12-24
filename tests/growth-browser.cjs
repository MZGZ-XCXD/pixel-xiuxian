'use strict';
const assert=require('node:assert/strict');
module.exports=async page=>{
 const run=x=>page.evaluate(x),click=x=>page.locator('[data-a="'+x+'"]').last().click({timeout:9000});
 const size=page.viewportSize();
 const scan=async label=>{
  const issues=await run(`(()=>{
   const b=Array.from(document.querySelectorAll('.modal,.growUI,.growthSwitch,.growthValues,.powerRow,.hero,.xp,.xcard,.xgrid,button[data-a^=g],button[data-a^=x]')).filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.dataset.a,el.scrollWidth,el.clientWidth]);
   if(!validate(JSON.parse(JSON.stringify(S))))b.push('invalid');
   if(/undefined|NaN|PX-/.test(root.innerText))b.push('text');
   return b;
  })()`);
  assert.deepEqual(issues,[],label+' '+JSON.stringify(issues.slice(0,4)));
 };
 const reload=async()=>{await page.reload({timeout:100000,waitUntil:'load'});assert(await run("storageOK"));await click('depart')};
 await run("guide.skip();S=fresh();S.tips=['*'];p=null;gotoMap();Adventure.reset();build(7);enroll(0);S.res=[300,300,145];render(true);save()");
 await page.setViewportSize({width:390,height:844});
 await click('gOpen:0');await click('gSelect:3');await click('gInvest:40');await click('gAuto');
 assert(await run("S.hill.xp[3]===40&&S.hill.auto&&S.res[2]===105"));
 await click('gOpen:1');await click('gBuild:0');await click('gOpen:2');await click('gWork:0');
 await click('gOpen:1');await click('gMill:0');await click('gBuild:1');
 await run('collect(S.at+3600000);render()');
 await click('gMill:1');assert(await run('S.hill.stores[2]===1'));
 for(const [width,height] of [[320,568],[568,320],[390,844],[1440,900]]){
  await page.setViewportSize({width,height});
  for(let i=0;i<5;i++){await run("command('gOpen:"+i+"')");await scan('growth '+width+' '+i)}
 }
 await click('close');await click('depart');
 await run("S.draft.traits=S.draft.offers.slice(0,3);command('begin');p.arts.iron=14;render()");
 await click('xforge');await click('xmake:0');await click('xhone:0');await click('xkeep:0');
 await scan('forge');await click('xtower');await click('xmode:2');
 await run("p.rank=16;p.limit=700;save();render()");
 await click('xclimb:-1');await click('xselect:4');await click('xstrike');
 const before=await run("JSON.stringify(p.duel)");await reload();assert.equal(await run("JSON.stringify(p.duel)"),before);
 const win=async()=>{
  await run("while(!p.duel.result)Arts.act(p.duel,Arts.auto(p.duel));save();render(true)");
  assert.equal(await run('p.duel.result'),'won');await click('xsettle');
 };
 await win();assert(await run("!p.duel&&S.hill.floor===1&&S.hill.stores[3]===6&&Adventure.view==='tower'"));
 await click('xseal');await click('xrepeat');await click('xclimb:-1');await win();assert.equal(await run("S.hill.stores[3]"),2);
 await click('xclimb:1');await win();assert.equal(await run("p.bossLoot[0]"),1);
 for(const [width,height] of [[320,568],[568,320],[390,844],[1440,900]]){
  await page.setViewportSize({width,height});await scan('tower '+width);
  await run("command('xforge')");await scan('gear '+width);await run("command('xtower')");
 }
 await click('xback');await run("p.age=32;render()");await click('retire');await click('finish');
 assert(await page.locator('.growthResult').isVisible());
 assert(await run("S.res[2]===72&&S.end.growth.spent>0"));
 await click('gobackTrain');await click('gOpen:3');await click('close');await click('depart');
 await run("S.draft.traits=S.draft.offers.slice(0,3);command('begin')");
 assert(await run("p.rank===0&&p.age===16&&p.arts.bag[0].heir&&p.arts.bag[0].refined===1&&Growth.boon('hp')===9"));
 await reload();await scan('new life');assert(await run("p.arts.bag.length===1&&S.count===1"));
 await page.setViewportSize(size);
 await require('./growth-guide.cjs')(page);
 console.log('Growth OK. Upgrade, passive income, legacy, tower save, boss, record, rebirth and four viewports.');
};
