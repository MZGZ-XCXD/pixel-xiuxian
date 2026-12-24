const {chromium}=require("playwright"),{pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true,args:['--no-first-run']});
 try{
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:1440,height:900}});
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(4000);
 const click=a=>page.locator('[data-a="'+a+'"]').last().click({timeout:3500});
 const evaluate=s=>page.evaluate(s);
 page.on('pageerror',e=>{console.log(e.message,e.stack?.slice(0,230));errors.push(e.message)});
 page.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,130))});
 const start=async(file='index.html')=>{await page.goto(file.startsWith("https:")?file:pathToFileURL(path.resolve(file)).href,{waitUntil:"load",timeout:100000})};
const src=process.argv[2]||'dist/pixel-xiuxian.html';
if(!process.argv[2]){
 let delayed=0;
 await page.route(/\/src\/ui\.js\?v=/,async route=>{
  delayed++;await page.waitForTimeout(1250);await route.continue();
 },{times:1});
 await start();assert.equal(delayed,1);assert.deepEqual(errors,[]);
 assert(await evaluate("!!root.querySelector('[data-a=depart]')"));
 console.log('Slow start OK. UI script delayed by 1250ms.');
}
if(!src.startsWith('https'))await ctx.setOffline(true);await start(src);
await require('./settings.cjs')(page);
await page.setViewportSize({width:320,height:568});
await require('./settings.cjs')(page);
const sizes=[[320,568],[360,740],[375,667],[390,844],[412,915],[430,932],[568,320],[667,375],[736,414],[844,390],[915,412],[768,1024],[1024,768],[1366,768]];
let failures=[];
async function scan(v){
 const bad=await page.evaluate(()=>{
  const errors=[];
  const select=el=>Array.from(document.querySelectorAll(el));
  for(let el of select('.river,.roadgrid,.roadchoices,.sectionPic,.regionCard,.roadstock,.omens,.river button,.stock,nav,header,.modal,.inside,main,.life,.frame:not(.modal),.draftbody,.hallsky,.columns,.bio,.actions,.draftDock,.planDock,.wealth,.card,.line,.price,.actions button,.inside button,.person,.risk,.friend,.meet,.row,.tabs,.go,.option')){
   if(!el.getClientRects().length)continue;
   if(el.scrollWidth>el.clientWidth+3)errors.push(el.className+' +'+(el.scrollWidth-el.clientWidth));
  }
  for(let el of select('button:not(.building),select,input')){
   if(!el.getClientRects().length)continue;
   const r=el.getBoundingClientRect();if(r.x< -3||r.right>innerWidth+3)errors.push(el.dataset.a+' outside');
   if(el.closest('.planDock,.draftDock')&&matchMedia('(orientation:portrait) and (max-width:740px)').matches&&(r.bottom>innerHeight||r.top<0))errors.push('dock');
  }
  return errors
 });
 if(bad.length)failures.push([page.viewportSize().width,v,bad.slice(0,5)]);
}
for(let [w,h] of sizes){
 await page.setViewportSize({width:w,height:h});
 await page.evaluate(([w,h])=>{document.documentElement.style.cssText=w===390?'--cut-b:34px;--cut-t:47px':w===844?'--cut-l:48px;--cut-r:48px;--cut-b:20px':'';},[w,h]);
 await evaluate('S=fresh();S.tips=["*"];p=null;gotoMap();render(true)');await scan('map');
 await evaluate('build(7);enroll(0);command("hall:1")');await scan('hall');
 await evaluate('command("depart")');await scan('draft');
 await evaluate('S.draft.traits=S.draft.offers.slice(0,3);command("begin");');await scan('life');
 await evaluate("command('rAtlas')");await scan('atlas');
 await evaluate("command('rRegion:0')");await scan('region');
 for(let j of [1,2,3,0]){await evaluate("command('rTab:"+j+"')");await scan("tab"+j)}
 await evaluate("command('rTake:0')");await scan('tactic');
 await evaluate("command('zrow:6');");await scan('status');
 await evaluate("Object.assign(lands().job,{phase:3,turn:lands().job.rounds});render()");await scan('retry');
 await evaluate("command('rRetry');Object.assign(lands().job,{phase:1,goals:[0,0,0],marks:lands().job.need});render()");await scan('reward');
 await evaluate("command('rLife')");
 await evaluate('p.rank=12;p.age=60;p.wit=53;p.pills[3]=1;p.years=60;p.exp=216;p.money=1289;p.herb=100;p.limit=360;p.act=5;render()');await scan('late');
 for(let code of ['break','social','book','hero','brew','options','updates','erase','place','history','medals','all','help']){
  await evaluate('command("'+code+'")');await scan(code);if(code==='place')await page.keyboard.press('Escape');
 }
 await evaluate('panel="";queue("exam",0,3);p.age=30;render()');await scan('exam');
 await evaluate('p.events=[];p.rank=36;p.age=1000;p.limit=1500;finish("渡尽天劫");S.end=null;gotoMap();command("first")');
 await scan('first');
 const close=await page.locator('.first [data-a="close"]').boundingBox();
 assert(close&&close.y>=0&&close.y+close.height<=h);
 await page.locator('.first [data-a="close"]').tap();
 assert.equal(await evaluate("panel"),'');
}
console.log('layout',sizes.length,'viewports',failures.length,'errors',JSON.stringify(failures.slice(0,30)));assert.equal(failures.length,0);
await require('./guide-layout.cjs')(page);
assert.deepEqual(errors,[]);console.log("OK")
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message,e.stack?.slice(0,350));process.exit(1)})
