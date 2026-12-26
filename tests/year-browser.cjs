'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',previous,screenshot]=process.argv.slice(2),web=input.startsWith('https://');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const tab=await ctx.newPage(),run=s=>tab.evaluate(s),errors=[];
  const action=k=>tab.locator('[data-a="'+k+'"]'),tap=k=>action(k).tap();
  tab.setDefaultTimeout(8500);
  tab.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://gityx.com/**',r=>{errors.push('analytics');return r.abort()});
  tab.on('request',q=>{if(!web&&q.url().startsWith('http'))errors.push(q.url().split('?')[0])});
  await ctx.setOffline(true);
  const clip=()=>tab.addStyleTag({content:'main.scroll{clip-path:inset(0)}'});
  const bottom=()=>run('document.querySelector("main.scroll").scrollTop=100000');
  const reachable=k=>action(k).evaluate(el=>{
   const r=el.getBoundingClientRect();
   return !el.disabled&&r.width>0&&r.height>0&&el.scrollWidth<=el.clientWidth+2&&
    document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;
  });
  const setup=`guide.skip();S=fresh();p=null;S.tips=['*'];gotoMap();build(7);command('depart');
   Object.assign(S.draft,{blood:0,rolls:[[0,65,65,84]],choice:0,offers:[14,4,11,3,8,0,2,10,6],traits:[14,11,3]});render();save();`;
  let old;
  if(previous){
   await tab.goto(pathToFileURL(previous).href,{timeout:90000});
   assert.equal(await run('D.version'),'0.30.1');
   await clip();await run(setup);await bottom();
   assert.equal(await reachable('begin'),false,'old entry should be clipped');
   await tap('enterLife');await bottom();
   assert.equal(await reachable('run'),false,'old year control should be clipped');
   old=await run('JSON.parse(localStorage.getItem(KEY))');
  }
  if(web)await ctx.setOffline(false);
  await tab.goto(web?input:pathToFileURL(input).href,{timeout:90000});
  assert.equal(await run('D.version'),'0.30.2');
  await clip();await run('guide.skip()');
  if(old){
   await run('command("options")');
   await tab.locator('#import').setInputFiles({name:'life.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
   await tap('accept');await tap('depart');
  }else await run(setup+'command("begin")');
  await bottom();assert(await reachable('nextYear'));assert(await reachable('run'));
  assert.deepEqual(await run('[p.age,p.money,p.act,p.years]'),[16,6,0,3]);
  const expected=await run('forecast(0).exp');
  if(screenshot)await tab.screenshot({path:screenshot});
  await tap('nextYear');
  assert.deepEqual(await run('[p.age,p.money,p.exp,p.years]'),[17,5,expected,3]);
  await tab.reload({timeout:90000});await clip();await tap('depart');
  assert.deepEqual(await run('[p.age,p.money,p.exp,p.years]'),[17,5,expected,3]);
  await tap('act:1');assert.match(await action('nextYear').innerText(),/谋生.*下一年/);
  await tap('years:6');await tap('nextYear');
  assert.deepEqual(await run('[p.age,p.money,p.years]'),[18,8,6]);
  await tap('run');
  assert.deepEqual(await run('[p.age,p.events[0].type,panel]'),[19,'trip','event']);
  // 不支持吸底布局的浏览器也能在行程卡片下方找到年数与执行按钮。
  const plain=await tab.addStyleTag({content:'.planDock,.draftDock{position:static!important}'});
  await run(setup);await bottom();await tap('begin');await bottom();
  await tap('act:6');await tap('years:1');await tap('run');
  assert.deepEqual(await run('[p.age,p.herb,p.money]'),[17,3,6]);
  await plain.evaluate(el=>el.remove());
  for(const [width,height] of [[320,568],[391,587],[390,844],[782,1174],[844,390],[1366,768]]){
   await tab.setViewportSize({width,height});
   await run('document.documentElement.style.cssText=innerWidth===390?"--cut-b:34px;--cut-t:47px":""');
   await run(setup);await bottom();
   assert(await reachable('begin'),'entry '+width);
   await tap('begin');await bottom();
   if(width<height){
    for(const k of ['nextYear','years:1','years:3','years:6','run'])assert(await reachable(k),k+' '+width);
   }
   await tap('act:1');await tap('nextYear');
   assert.deepEqual(await run('[p.age,p.money,p.years]'),[17,9,3]);
   await run('p.rank=12;p.years=60;p.age=63;p.limit=360;p.act=5;render()');await bottom();
   if(width<height)for(const k of ['years:24','years:60','run'])assert(await reachable(k),k+' '+width);
   await tap('nextYear');assert.deepEqual(await run('[p.age,p.years]'),[64,60]);
  }
  await tab.setViewportSize({width:390,height:844});
  await run(setup+'command("begin");p.money=0;render()');await bottom();
  await tap('nextYear');assert.equal(await run('p.age'),16);
  await tap('act:3');await tap('nextYear');await tap('nextYear');
  assert.deepEqual(await run('[p.age,p.calm]'),[17,true]);
  await run('p.hurt=1;afterStep();render()');await tap('nextYear');
  assert.deepEqual(await run('[p.age,p.hurt,p.act]'),[18,0,0]);
  await run(setup+'command("begin")');await tab.addStyleTag({content:'.planDock{display:none!important}'});
  await tap('nextYear');assert.deepEqual(await run('[p.age,p.money,p.years]'),[17,5,3]);
  assert.deepEqual(errors,[]);
  console.log(input,'通过 6 组视口、裁剪、单年及多年行程、旧档、刷新、奇遇、盘缠、养伤、静悟和隐藏底栏');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
