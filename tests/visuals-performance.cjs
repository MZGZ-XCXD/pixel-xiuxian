'use strict';
// 在隔离的新页面检查真实触点。WebKit 的文件页面禁用外部请求，不切断其文件协议。
const pw=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='dist/pixel-xiuxian.html',engine='chromium']=process.argv.slice(2),web=input.startsWith('https://');
(async()=>{
 const browser=await pw[engine].launch({headless:true,executablePath:engine==='chromium'?process.env.CHROME_PATH:undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:engine!=='firefox',reducedMotion:'no-preference'});
  const tab=await ctx.newPage(),errors=[],run=s=>tab.evaluate(s);
  tab.setDefaultTimeout(15000);
  tab.on('pageerror',e=>errors.push(e.message));
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(['file:','data:','blob:'].includes(url.protocol)||web&&url.origin===new URL(input).origin)return r.continue();
   errors.push(url.origin);return r.abort();
  });
  if(!web&&engine!=='webkit')await ctx.setOffline(true);
  await tab.goto(web?input:pathToFileURL(input).href,{timeout:90000});
  assert.equal(await run('D.version'),'0.43.0');


  // 每个样本独占一个绘制周期，避免把多次绘制挤在同一帧里。
  const wait=async name=>tab.locator('.brush-'+name).waitFor({state:'visible'});
  await run("guide.skip();S=fresh();p=null;S.tips=['*'];S.count=6;gotoMap();S.level=[3,2,2,2,2,2,2];enroll(0);enroll(1);enroll(2);render(true)");
  await wait('map');
  await run(`
   window.pixelcost=()=>{const t=performance.now();document.dispatchEvent(new Event("visibilitychange"));return performance.now()-t};
   window.nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   window.values=async()=>{
    const frames=[];
    for(let i=0;i<120;i++){await nextPaint();frames.push(pixelcost())}
    frames.sort((a,b)=>a-b);
    return [frames[59],frames[113],frames[119]].map(x=>Math.round(100*x)/100)
   };
   window.cacheFrames=0;
   const renderFrame=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...args){if(this.canvas.classList.contains("brush"))cacheFrames++;return renderFrame.apply(this,args)}
  `);
  const cdp=await ctx.newCDPSession(tab);const slow=rate=>cdp.send('Emulation.setCPUThrottlingRate',{rate});
  const sample=async kind=>{
   await slow(4);
   const stats=await run("values()");
   console.log(kind,'ms median,p95,max',stats);
   await slow(1);
  };
  await sample('map');
  await run("draft();S.draft.blood=21;S.draft.rolls[0][0]=21;S.draft.offers=[...new Set([D.traits.findIndex(o=>o[1]===5),...S.draft.offers])].slice(0,9);S.draft.traits=S.draft.offers.slice(0,3);page='draft';render(true);begin();p.traits=[];p.money=80;p.herb=60;p.age=39;p.rank=29;p.root=9;p.apt=65;p.wit=72;p.luck=52;p.limit=1500;page='life';panel='';p.spells=indices(D.spells);window.bag=Arts.sheet();bag.main=0;bag.bar=[5,6,2,3,4,17];bag.bag=[0,1,2,3,4,5,6,7].map(k=>({...Affix.drop(12,k>>2,40,0),kind:k}));bag.slots=[2,3+4];render(true);Arts.start(9);p.duel.seed=236;render(true)");
  await wait('duel');
  await sample('idle');
  await slow(4);
  const measure=await run(`(async()=>{
   window.sim=performance.now();const now=performance.now.bind(performance);
   Object.defineProperty(performance,'now',{value:()=>window.sim});
   const a=[];
   const moves=[];
   for(let j=0;j<10;j++){
    p.duel=null;Arts.start(9);p.duel.seed=236;p.duel.sword=5;
    await nextPaint();const t=now();if(!Motion.play(p.duel,6))throw Error("move rejected");render(true);moves.push(now()-t);
    for(let i=0;i<20;i++){await nextPaint();sim+=36;const start=now();document.dispatchEvent(new Event('visibilitychange'));a.push(now()-start)}
    if(document.querySelectorAll('.brush').length!==1)throw Error("stale canvas");
   }
   a.sort((x,y)=>x-y);moves.sort((x,y)=>x-y);
   return {moves:moves.length,renderFrames:a.length,p50:a[99],p95:a[189],slowest:a.at(-1),medianInput:moves[4],slowestInput:Math.max(...moves)};
  })()`);
  console.log('4x CPU',JSON.stringify(measure));await slow(1);
  await run("Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));window.cacheFrames=0");
  await tab.waitForTimeout(550);assert.equal(await run('cacheFrames'),0);
  await run("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))");
  assert(await run('cacheFrames>0'));
  await run("S.motion=false;render();window.cacheFrames=0");
  await tab.waitForTimeout(550);assert.equal(await run('cacheFrames'),0);assert.equal(await tab.locator('.brush').count(),0);
  console.log('No background or disabled drawing.');assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
