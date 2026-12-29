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
  assert.equal(await run('D.version'),'0.42.0');
  const select=k=>tab.locator('button[data-a="'+k+'"]').last(),tap=k=>select(k).tap();
  const check=async()=>{
   assert.deepEqual(await run(`[document.documentElement.scrollWidth<=innerWidth+1,
    [...document.querySelectorAll('.pWrap button,.pPrep button')].every(n=>n.scrollWidth<=n.clientWidth+2&&n.getBoundingClientRect().height>=43),
    [...document.querySelectorAll('.modal .inside')].every(n=>n.scrollWidth<=n.clientWidth+2&&n.clientHeight>=80)]`),[true,true,true]);
  };
  const tip=async key=>{
   const x=tab.locator('#tour .primary');
   await x.waitFor({state:'visible'});
   assert.equal(await run("document.querySelector('#tour').dataset.key"),key);
   await x.tap();await tab.waitForFunction(()=>!guide.active());
  };
  await run("guide.skip();S=fresh();p=null;gotoMap();build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.traits=[];p.rank=5;p.limit=120;p.age=16;p.exp=80;p.cult.seed=121;S.res=[180,180,180];p.money=50;p.herb=12;Arts.sheet().iron=40;S.tips=[];page='life';panel='';render();save()");
  await tap('vOpen:0');await tip('pavilion0');await check();
  const book=await run("Paths.offers()[0]");
  await tap('vRead:'+book);
  assert.equal(await run("p.spells[0]"),book);
  await tap('vOpen:1');await tip('pavilion1');await check();
  await tap('vForge:0');await tap('vPin:0');await tap('vUp:0');await check();
  assert.deepEqual(await run("[p.cult.bag[0].lv,p.cult.bag[0].lock]"),[1,[0]]);
  await tap('vOpen:2');await tip('pavilion2');await check();
  await tap('vOpen:3');await tip('pavilion3');await tap('vBuild:6');
  await run("Paths.produce(3600000);render()");
  await tap('vBuild:0');await tap('vOpen:4');await tip('pavilion4');await check();
  await tap('vOpen:6');await tip('pavilion6');await check();
  await tap('vOpen:5');await tip('pavilion5');
  const id=await run("Paths.sites()[0]");
  await tap('vVisit:'+id);await tip('wildRoute');
  await check();
  const fight=await run("Paths.routes(Paths.cave())[0]");
  await tap('vRoute:'+fight);await tip('fight');
  assert(await run('!!p.duel?.wild&&Paths.valid(S)'));
  await tab.reload({timeout:90000});await tap('depart');
  assert(await run("!!p.duel?.wild&&Paths.valid(S)&&p.cult.bag[0].lv===1"));
  if(await run("guide.active()"))await tip("parry");
  await tap('xstrike');
  assert(await run('p.duel.round===2||!!p.duel.result'));
  await run("guide.skip();for(let d=p.duel;!d.result;)Arts.act(d,Arts.auto(d));render()");
  assert.equal(await run("p.duel.result"),'won');
  await tap('xsettle');await tip('wildBoon');
  await tap('vPick:'+await run("Paths.boons(Paths.cave())[0]"));
  assert.equal(await run('Paths.cave().step'),1);
  await tap('vPick:-1');await tap('vPick:-1');
  assert(await run('!Paths.cave()&&Paths.valid(S)'));
  await tap('close');
  await run("S.tips=['preparation',...S.tips];p.rank=8;p.exp=target();command('break')");
  await tip('meridian');await tap('vPolish:0');await check();
  assert.equal(await run('p.cult.polish'),1);
  await tap('close');
  for(const [w,h] of [[320,568],[390,844],[844,390],[568,268],[1280,720]]){
   await tab.setViewportSize({width:w,height:h});
   for(const i of [0,1,2,3,4,5,6]){
    await run("command('vOpen:"+i+"')");await check();
   }
   await tap('close');
  }
  assert(await run("validate(JSON.parse(JSON.stringify(S)));true"));
  assert.deepEqual(errors,[]);
  console.log(engine,input,'参悟、配饰、宗门、引导、秘境战斗与中途读档、破境、5 组视口通过');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
