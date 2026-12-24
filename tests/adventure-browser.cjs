'use strict';
const assert=require('node:assert/strict');
module.exports=async page=>{
 const click=code=>page.locator('[data-a="'+code+'"]').last().click({timeout:9000}),run=s=>page.evaluate(s);
 const reload=async()=>{await page.reload({waitUntil:'load',timeout:115000});await click('depart');assert(await run("storageOK&&!!p"))};
 await run("guide.skip();S=fresh();p=null;S.tips=['*'];panel='';page='map';build(7);command('depart');S.draft.traits=S.draft.offers.slice(0,3);command('begin')");
 await click('xstudy');await click('xforge');await click('xmake:0');await click('xtrain');await click('xpractice');
 await click('xselect:2');await click('xstrike');
 const state=await run("JSON.stringify(p.duel)");await reload();assert.equal(await run("JSON.stringify(p.duel)"),state);
 await click('xauto');await page.waitForFunction(()=>!!p.duel.result,null,{timeout:16000});await click('xsettle');
 assert.equal(await run("p.arts.wins"),0);
 await run("queue('trial',0);render(true)");await click('choose:0');await click('xtreasure');await reload();
 assert.equal(await run("p.duel.treasure"),true);
 for(let k=0;k<10&&await run('!p.duel.result');k++){
  await click("xselect:"+await run("Arts.auto(p.duel)"));await click("xstrike");
 }
 assert.equal(await run("p.duel.result"),"won");await reload();await click('xsettle');
 assert(await run("p.exp===6&&gear(1)&&p.arts.wins===1"));
 await click('xclans');await click('xrival:0');await click('xsiege');assert(await run("p.duel.boss&&document.querySelector('[data-a=xauto]').disabled"));
 await click('xescape');await click('xquit');await click('xsettle');await click('xclans');await click('xpeace');await click('xback');
 assert(await run("!p.arts.feud"));
 await run("p.spells=indices(D.spells);p.arts.iron=22;p.age=49;p.rank=10;p.limit=200;p.bonds[2]=5;p.spouse=[2];p.pet=true;command('xstudy')");
 const sim=require('../tools/expedition.cjs').toString();
 for(const [width,height,job] of [[320,568,0],[844,390,14],[390,844,17],[1280,840,6]]){
  await page.setViewportSize({width,height});
  const out=await run('('+check.toString()+')('+sim+','+job+')');
  assert.deepEqual(out,[],JSON.stringify(out.slice(0,5)));
 }
 await run("lands().job=lands().camp=null;page='life';p.age=33;command('rAtlas');command('rRegion:0');command('rTake:0');const fortCase=lands().job;fortCase.i=8;startRound(fortCase);render(true)");
 await click('zstart:0');await click('zpause:0');const before=await run('activeRoad().board.step');await page.waitForTimeout(1350);
 assert.equal(await run('activeRoad().board.step'),before);
 await reload();await click('rJob');assert.equal(await run('activeRoad().board.running'),false);
 console.log('Realms OK. Four viewports, 48 boards, combat, auto, settlement, forge, rival, siege, pause, reload.');
};
function check(expedition,j){
 const errors=[];let place=-1;
 const scan=code=>{
  const box=root.querySelector('main.scroll');
  if(box.scrollWidth>box.clientWidth+2||root.innerText.match(/undefined|NaN|PX-\d/))errors.push([place,code,box.scrollWidth,box.clientWidth]);
  if(!validate(JSON.parse(JSON.stringify(S))))throw Error("save failure");
 };
 Adventure.reset();page='life';panel='';
 for(let k of ['xstudy','xforge','xclans','xtrain','xback']){command(k);scan(k)}
 const orig=World.play,act=Arts.act,settle=Arts.settle;
 const press=code=>{
  const el=root.querySelector('[data-a="'+code+'"]');
  if(!el||el.disabled){errors.push([place,code,'button']);return false}
  command(code);scan(code);return true;
 };
 try{
  World.play=(q,code,i)=>{
   if(code==='boat'&&!q.board.hard)return true;
   World.play=orig;
   if(!press('z'+code+':'+i))throw Error(JSON.stringify(errors.slice(-3)));
   World.play=wrapped;return true;
  };
  const wrapped=World.play;
  Arts.act=(d,k)=>{
   Arts.act=act;
   if(!press('xselect:'+k)||!press('xstrike'))throw Error('move button');
   Arts.act=hit;return true;
  };
  const hit=Arts.act;
  Arts.settle=()=>{Arts.settle=settle;press('xsettle');Arts.settle=win};
  const win=Arts.settle;
  for(place=0;place<12;place++){
   const c=lands(),i=place;
   c.job=c.camp=null;roadView=business(j)?'camp':'job';page='river';c.region=i;
   const q=c[roadView]={i,j,part:0,stage:0,tier:0,started:S.count,seed:137+i*152,vote:-1,score:0};
   startRound(q);render(true);scan('first');
   try{expedition(q)}catch(e){throw Error('region '+i+' case '+j+' turn '+q.turn+' '+e.message.slice(0,180))}
   if(q.phase!==1)errors.push([i,j,q.phase,q.board.log]);
  }
 }finally{World.play=orig;Arts.act=act;Arts.settle=settle}
 return errors;
}
