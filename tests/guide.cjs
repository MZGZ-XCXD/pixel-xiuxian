'use strict';
const gcase=async(page)=>{
const assert=require('node:assert/strict');
const tap=a=>page.locator('[data-a="'+a+'"]').last().click();
const read=key=>page.evaluate(key);
const check=async key=>{
 assert.equal(await page.locator('#tour').getAttribute('data-key'),key);
 const ok=await page.evaluate(()=>{
  const el=document.getElementById('tour');
  const rect=sel=>document.querySelector(sel).getBoundingClientRect();
  const target=rect(el.dataset.target+(el.dataset.focus==='name'?' b':'')),hit=rect('#tour .spot'),card=rect('.tourCard');
  return target.width>0&&target.top>=-2&&target.bottom<=innerHeight+3&&
     hit.top<=target.top+2&&hit.bottom>=target.bottom-2&&hit.width>=target.width-2&&
     (hit.bottom<=card.top||hit.top>=card.bottom||hit.right<=card.left||hit.left>=card.right);
 });
 assert(ok,key+' spotlight');
};
const tip=async(k='go')=>page.locator('.tourCard [data-guide="'+k+'"]').tap();
// 首屏可能刚从桌面切到手机尺寸，等浏览器完成布局后再量高亮框。
await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
await check('welcome');
assert.equal(await read('S.res.join()'),'24,20,0');
await tip();assert.equal(await read('panel'),'site');assert.equal(await read('S.res.join()'),'24,20,0');
await tap('build:7');await check('depart');await tip();
await check('draft');await tip();
assert.equal(await read('S.draft.traits.length'),0);
for(const i of await read("S.draft.offers.slice(0,3)"))await tap('trait:'+i);
await tap('begin');await check('life');await tip();assert.equal(await read('p.age'),16);
await tap('rAtlas');await check('atlas');await tip('close');await tap('rLog');await check('ledger');await tip();
assert.equal(await read("guide.active()"),false);
await tap('rRegion:0');await check('story');await tip();
assert.equal(await read('lands().job'),null);
await tap('rTake:0');await check('goals');await tip();
await tap('rLane:0');await check('styles');await tip();
await tap('rStyle:1');await check('move');await tip();
assert.equal(await read('lands().job.turn'),0);
for(let i=0;i<8&&!(await read('lands().job.phase'));i++)await tap('rMove');
await check('retry');await tip();
assert.equal(await read('area(0).raw'),0);
await page.reload({timeout:90000});await tap('rAtlas');
if(await read('guide.active()'))await tip('close');
await tap('rJob');await tap('rRetry');
assert.equal(await read('lands().job.turn'),0);
for(let i=0;i<8&&!(await read('lands().job.phase'));i++){
 const [lane,k,aid,w]=await read('('+require('../tools/tactics.cjs').toString()+')(lands().job)');
 await tap('rLane:'+lane);await tap('rWay:'+w);await tap('rStyle:'+k);
 if(aid)await tap('rAid');await tap('rMove');
 if(await read('document.getElementById("tour")?.dataset.key==="risk"'))await tip();
}
const amount=await read('roundReward(lands().job,1).raw');
await check('reward');await tip();await tap('rResolve:1');await check('wait');
assert.equal(await read('area(0).raw'),amount);
await tip();await check('returnTrip');await tip();
assert.equal(await read('p.age'),16);
await page.reload({timeout:90000});assert.equal(await read('guide.active()'),false);
await tap('depart');assert.equal(await read('guide.active()'),false);
await tap('rJob');assert.equal(await read('guide.active()'),false);await tap('rLog');
assert.equal(await read('guide.active()'),false);await tap('options');await tap('review');await check('ledger');
await tip('stop');assert.equal(await read("guide.enabled()"),false);
await tap('options');await tap('quiet');assert.equal(await read("guide.enabled()"),true);
await tap('close');assert.equal(await read("lands().job.stage"),1);
console.log('Guide OK. First repair, draft, life, atlas, journal, first field, reward, age gate, pause and replay.');
};
module.exports=gcase;
if(require.main===module)(async()=>{
 const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
  const src=process.argv[2]||'dist/pixel-xiuxian.html',local=!src.startsWith('https:');
  const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  if(local)await ctx.setOffline(true);
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(local?pathToFileURL(src).href:src,{timeout:120000});
  await gcase(page);
  require('node:assert/strict').deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
