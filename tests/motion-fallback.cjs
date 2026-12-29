'use strict';
// 模拟玩家看到静态原画的两种情形。所有请求都由本地应答。
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH});
 try{
  const tab=await browser.newPage({viewport:{width:375,height:740},hasTouch:true,isMobile:true});
  let blocked=0;const errors=[],run=s=>tab.evaluate(s);
  tab.on('pageerror',e=>errors.push(e.message));
  await tab.route('**/*',r=>{
   const u=new URL(r.request().url());
   if(['file:','data:','blob:'].includes(u.protocol))return r.continue();
   if(u.origin!=='https://example.test')return r.abort();
   if(u.pathname.startsWith('/assets/pixel/')){blocked++;return r.abort()}
   if(/^\/(index\.html|(assets|src)\/[\w/.-]+\.(js|webp))$/.test(u.pathname))return r.fulfill({path:u.pathname.slice(1)});
   return r.abort();
  });
  await tab.context().setOffline(true);
  const game="guide.skip();S=fresh();S.tips=['*'];p=null;gotoMap();build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.rank=9;p.limit=180;p.exp=500;Fate.study(57);Arts.sheet().exp[57]=8;Arts.start(9);page='life';render(true);command('xstrike');save();";
  await tab.goto('https://example.test/index.html');await run(game);
  await tab.waitForFunction(()=>document.querySelector('.fight .painting')?.naturalWidth>0);
  assert(blocked>0);
  assert(await run("document.querySelector('.brush-duel').hidden&&p.duel.round===2"));
  await tab.reload();await run("guide.skip();command('depart');command('xstrike')");
  assert.equal(await run("p.duel.round"),3);
  if(process.argv[2]){
   assert(fs.existsSync(process.argv[2]));
   await tab.goto(pathToFileURL(process.argv[2]).href);
   assert(['0.35.0','0.36.0','0.42.0'].includes(await run('D.version')));
   const old=await run(game+'[JSON.stringify(S),p.duel.hp,p.duel.enemy,p.duel.round]');
   for(const src of ['index.html','dist/pixel-xiuxian.html']){
    await tab.goto(pathToFileURL(src).href);
    await run("guide.skip();command('options')");
    await tab.locator('#import').setInputFiles({name:'duel.json',mimeType:'application/json',buffer:Buffer.from(old[0])});
    await tab.locator('[data-a="accept"]').tap();await tab.locator('[data-a="depart"]').tap();
    assert.deepEqual(await run("[p.arts.exp[57],p.duel.hp,p.duel.enemy,p.duel.round]"),[8,...old.slice(1)]);
    await tab.locator('.brush-duel').waitFor({state:'visible'});
    await run("command('xstrike')");assert.equal(await run('p.duel.round'),3);
   }
  }
  assert.deepEqual(errors,[]);console.log('动画加载受阻、静态原画、出招、刷新和进度保留通过。',process.argv[2]?'含上一版斗法存档。':'');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
