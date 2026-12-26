'use strict';
// 在隔离的新页面检查真实触点。WebKit 的文件页面禁用外部请求，不切断其文件协议。
const pw=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',engine='chromium']=process.argv.slice(2),web=input.startsWith('https://');
(async()=>{
 const browser=await pw[engine].launch({headless:true,executablePath:engine==='chromium'?process.env.CHROME_PATH:undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:568,height:268},hasTouch:true,isMobile:engine!=='firefox',reducedMotion:'reduce'});
  const tab=await ctx.newPage(),errors=[],run=s=>tab.evaluate(s);
  tab.setDefaultTimeout(7000);
  tab.on('pageerror',e=>errors.push(e.message));
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(['file:','data:','blob:'].includes(url.protocol)||web&&url.origin===new URL(input).origin)return r.continue();
   errors.push(url.origin);return r.abort();
  });
  if(!web&&engine!=='webkit')await ctx.setOffline(true);
  await tab.goto(web?input:pathToFileURL(input).href,{timeout:90000});
  assert.equal(await run('D.version'),'0.30.3');
  await run("guide.skip();S.tips=['*'];save()");
  // 在线版先用小图，原图解码后才会切换到 blob 地址。刷新前后都要验证切换成功。
  const checkArt=async()=>{
   if(web)await tab.waitForFunction(()=>{
    const style=document.documentElement.style;
    return ['--faces','--map'].every(k=>style.getPropertyValue(k).includes('blob:'))&&
     document.querySelector('.panorama img')?.src.startsWith('blob:');
   },null,{timeout:90000});
  };
  const key=a=>tab.locator('[data-a="'+a+'"]').last(),tap=a=>key(a).tap();
  async function size(width,height,t=0,b=0,l=0){
   await tab.setViewportSize({width,height});
   await tab.evaluate(([t,b,l])=>document.documentElement.style.cssText='--cut-t:'+t+'px;--cut-b:'+b+'px;--cut-l:'+l+'px;--cut-r:'+l+'px',[t,b,l]);
   await run('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))');
  }
  // 直接点屏幕上的按钮中心，防止自动化库滚动或改点边角，漏掉遮挡。
  async function touch(locator){
   const r=await locator.boundingBox();assert(r);
   const x=Math.floor(r.x+r.width/2),y=Math.floor(r.y+r.height/2);
   assert(await locator.evaluate((el,[x,y])=>el.contains(document.elementFromPoint(x,y)),[x,y]),'触点被挡 '+x+','+y);
   await tab.touchscreen.tap(x,y);
  }
  for(const built of [false,true]){
   await size(568,268);
   await touch(key('site:2'));assert.deepEqual(await run('[panel,idx]'),['site',2]);await tap('close');
   await touch(key(built?'gOpen:0':'site:7'));
   if(!built){await tap('build:7');assert(await run('S.level[2]>0'))}
   else{assert.equal(await run('panel'),'growth');await tap('close')}
  }
  for(const args of [[320,568],[360,640],[390,844,47,34],[480,260],[568,265],[600,560],[667,286],[740,554],[780,360,0,21,44],[844,330,0,21,47],[932,430,0,21,59],[768,1024,24,20]]){
   await size(...args);
   const blocked=await tab.evaluate(()=>{
    const problems=[];
    for(const el of document.querySelectorAll('.screen-map button')){
     if(!el.getClientRects().length)continue;
     if(el.matches('.building'))el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
     const r=el.getBoundingClientRect();
     if(!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))problems.push(el.dataset.a||el.className);
    }
    return problems;
   });
   assert.deepEqual(blocked,[],args.join('x')+' '+blocked.join());
  }
  await size(600,560);await touch(tab.locator('.mapPeek'));
  await tab.locator('dialog .scaleArt').tap();await size(844,330,0,21,47);
  await tab.locator('dialog [data-a="close"]').tap();await tab.waitForFunction(()=>!Gallery.active());
  await size(390,844,47,34);await tap('options');await tap('updates');await size(568,268);
  await tap('close');await tap('close');assert.equal(await run('panel'),'');
  await size(390,844,47,34);await tap('depart');await tab.locator('#name').fill('江照月');
  await size(390,480,47,0);await tab.locator('#name').blur();await size(390,844,47,34);
  for(const i of await run('S.draft.offers.slice(0,3)'))await tap('trait:'+i);
  await tap('begin');await tap('act:1');await tap('nextYear');
  assert.deepEqual(await run('[p.name,p.age,p.years]'),['江照月',17,3]);
  await checkArt();
  await tab.reload({timeout:90000});await tap('depart');assert.deepEqual(await run('[p.name,p.age]'),['江照月',17]);
  await checkArt();
  await tap('brew');await size(667,285);await tap('close');await size(390,844,47,34);
  await tap('hero');await tap('close');await tap('break');await tap('close');
  assert.deepEqual(errors,[]);
  console.log(engine,input,'12 组视口、宗门触点、看图、转屏、弹窗、改名、入世、行程与刷新通过');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
