'use strict';
// 在隔离的新页面检查真实触点。WebKit 的文件页面禁用外部请求，不切断其文件协议。
const pw=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',engine='chromium']=process.argv.slice(2),web=input.startsWith('https://');
(async()=>{
 const browser=await pw[engine].launch({headless:true,executablePath:engine==='chromium'?process.env.CHROME_PATH:undefined});
 try{
  const ctx=await browser.newContext({viewport:{width:568,height:268},hasTouch:true,isMobile:engine!=='firefox',reducedMotion:'no-preference'});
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

  const button=k=>tab.locator('button[data-a="'+k+'"]').last();
  const tap=k=>button(k).tap(),canvas=name=>tab.locator('.brush-'+name);
  const wait=async name=>canvas(name).waitFor({state:'visible'});
  const changed=async name=>{
   await canvas(name).evaluate(c=>c.parentElement.scrollIntoView({block:'center'}));
   await wait(name);const a=await canvas(name).screenshot();
   await tab.waitForTimeout(340);
   assert.notDeepEqual(await canvas(name).screenshot(),a);
  };
  await run("guide.skip();S=fresh();p=null;S.tips=['*'];gotoMap();build(7);render();save()");
  await changed('map');
  await tap('options');await tap('motion');await tap('close');
  assert.equal(await run("Motion.enabled()"),false);
  await tab.reload({timeout:90000});assert.equal(await run("Motion.enabled()"),false);
  assert.equal(await canvas('map').count(),0);
  await tap('options');await tap('motion');await tap('close');await wait('map');
  await run("draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.traits=[];p.money=80;p.herb=32;page='life';panel='';render();save()");
  await changed('life');
  await tap('brew');await changed('stove');await tap('craft');
  assert.equal(await run("p.pills[0]"),1);
  await tap('close');
  for(const win of [true,false]){
   await run("p.exp=target();p.lastPicture='BR1';queue('result',"+win+",'修行。');render()");
   await changed(win?'success':'failure');
   await tap('choose:0');
  }
  await tab.setViewportSize({width:390,height:844});
  await run("Arts.start(9);render(true)");
  await changed('duel');
  await tab.locator('.fight .artOpen').first().tap();
  await tab.waitForFunction(()=>Gallery.active());
  await tab.locator('dialog [data-a="close"]').tap();
  await tab.waitForFunction(()=>!Gallery.active());
  for(const [width,height] of [[320,568],[390,844],[568,268],[844,390],[1024,740]]){
   await tab.setViewportSize({width,height});
   await run("document.querySelector('.fight details').open=true;document.querySelector('main.scroll').scrollTop=9999");
   if(width<=390||height<=400){
    await tab.locator('header .watch').waitFor({state:'visible'});
    assert(await run(`[...document.querySelectorAll('header .brand,header .watch,header .row button')].every(btn=>{
     const b=btn.getBoundingClientRect();
     return b.width>=43&&b.height>=43&&document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)?.closest('button')===btn
    })`),width+' x '+height);
    await tab.locator('header .watch').tap();await tab.locator('header .watch').waitFor({state:'hidden'});
   }
   assert(await run("document.documentElement.scrollWidth<=innerWidth+1"));
  }
  await run("document.querySelector('.fight details').open=false");
  await tap('xselect:5');await tap('xstrike');
  assert.equal(await run("p.duel.round"),2);
  await tab.reload({timeout:90000});await tap('depart');await wait('duel');
  assert.equal(await run("p.duel.round"),2);
  const diff=await run(`(()=>{
   const copy=()=>JSON.parse(JSON.stringify(S));
   const old=copy(),out=[];
   for(let k=0;k<19;k++){
    S=JSON.parse(JSON.stringify(old));p=S.life;p.duel=null;p.spells=indices(D.spells);p.rank=15;
    const a=Arts.sheet();a.main=k>=7&&k<=16?3*(1+Math.floor((k-7)/2)):0;a.sub=[];a.bar=[...new Set([k,2,3,4,5,17].filter(n=>n>=2))];
    Arts.start(k%10);const d=p.duel;Object.assign(d,{water:3,sword:5,star:1,puppet:1,debt:1,soul:2});
    const start=copy();S.motion=false;if(!Motion.play(d,k))throw Error('move '+k);
    const expected=JSON.stringify(p);S=start;p=S.life;S.motion=true;
    Motion.play(p.duel,k);render();if(JSON.stringify(p)!==expected)out.push(k);
   }
   S=old;p=S.life;render();return out;
  })()`);
  assert.deepEqual(diff,[]);
  await run("delete S.motion;render()");
  await tab.emulateMedia({reducedMotion:'reduce'});
  await tab.waitForFunction(()=>!document.querySelector('canvas.brush'));
  await tab.emulateMedia({reducedMotion:'no-preference'});await wait('duel');
  assert.deepEqual(errors,[]);
  console.log(engine,input,'地图、修行、炼丹、破境、斗法、原图、进度、19 招、动画开关、5 种布局通过');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
