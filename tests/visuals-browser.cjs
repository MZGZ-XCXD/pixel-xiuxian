'use strict';
// 在隔离的新页面检查真实触点。WebKit 的文件页面禁用外部请求，不切断其文件协议。
const pw=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',engine='chromium']=process.argv.slice(2),web=input.startsWith('https://');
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

  const expect=async kind=>tab.locator('.brush-'+kind).waitFor({state:'visible',timeout:45000});
  const tap=a=>tab.locator('[data-a="'+a+'"]').last().tap();
  const layout=async()=>assert.equal(await run("document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('main.scroll,.modal .inside,.destiny')].every(n=>n.scrollWidth<=n.clientWidth+2)"),true);
  await run(`
   window.trace=[];
   const palette=new Map(Object.entries(PIXEL_DATA).map(([key,url])=>[new URL(url,location.href).href,key]));
   const paint=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
    if(img instanceof HTMLImageElement&&args.length===8){
     const key=palette.get(img.src);
     if(key)trace.push([key,args[0]/args[2],args[1]/args[3]]);
    }
    return paint.call(this,img,...args)
   };
   window.advance=ms=>{sim+=ms;trace.length=0;document.dispatchEvent(new Event('visibilitychange'));return trace.slice()};
   window.sim=2400;Object.defineProperty(performance,'now',{value:()=>sim});
   guide.skip();S=fresh();p=null;S.tips=['*'];S.count=6;gotoMap();S.level=[3,2,2,2,2,2,2];enroll(0);enroll(1);enroll(2);render(true);
  `);
  const rows=async key=>run("advance(140).filter(r=>r[0]==='"+key+"').map(r=>r[2])");
  await expect('map');
  const buildings=await rows('courtyard');
  for(let k=0;k<12;k++)assert(buildings.includes(k),'missing building '+k);
  await run("S.level=[1,0,0,0,0,0,0];S.line.members=[];render(true)");
  assert.deepEqual(await rows('courtyard'),[]);
  await run("draft();S.draft.blood=21;S.draft.rolls[0][0]=21;S.draft.offers=[...new Set([D.traits.findIndex(o=>o[1]===5),...S.draft.offers])].slice(0,9);S.draft.traits=S.draft.offers.slice(0,3);page='draft';render(true)");
  assert.equal(await tab.locator('.omen').count(),3);
  await tab.locator('.person .omen').waitFor({state:'visible'});
  await layout();
  await run("S.draft.rolls[0][0]=0;S.draft.blood=0;render()");
  assert.equal(await tab.locator('.omen').count(),1);
  await run("begin();p.traits=[];p.money=80;p.herb=60;p.age=39;p.rank=29;p.root=9;p.apt=65;p.wit=72;p.luck=52;p.limit=1500;page='life';panel='';p.spells=indices(D.spells);window.bag=Arts.sheet();bag.main=0;bag.bar=[5,6,2,3,4,17];bag.bag=[0,1,2,3,4,5,6,7].map(k=>({...Affix.drop(12,k>>2,40,0),kind:k}));bag.slots=[2,3+4];render(true);command('xforge')");
  await expect('forge');await layout();
  assert.deepEqual(await run("Array.from(document.querySelectorAll('canvas.brush'),c=>[c.width,c.height])"),[[480,268]]);
  // 男、女两套衣袍各自有八帧待机。无装备时才需要画通用起手剑。
  const poses=await run(`(()=>{
   const result=[];
   for(let face=0;face<2;face++){
    p.face=face;bag.slots=[-1,-1];render(true);
    const frames=new Set();
    for(let step=0;step<10;step++){
     const painted=advance(143),body=painted.find(([k])=>k==='bodies');
     if(!body||body[2]!==face*4||!painted.some(([k,f,row])=>k==='actors'&&row===0&&f===body[1]))return ['missing sword',face];
     frames.add(body[1]);
    }
    result.push(frames.size);
   }
   p.face=0;return result;
  })()`);
  assert.deepEqual(poses,[8,8]);
  const result=await run(`(()=>{
   const check=[];for(let r=0;r<=36;r++){
    p.rank=r;bag.slots=[r%4,4+r%4];render();
    const a=advance(130);
    const row=(k,y)=>a.some(v=>v[0]===k&&v[2]===y);
    const arm=n=>a.some(v=>v[0]==='armory'&&2*v[2]+(v[1]>>3)===n);
    if((r?!row('aura',(r-1)>>2):a.some(v=>v[0]==='aura'))||!arm(r%4*3)||!arm(12+r%4*4)||!arm(31)||!arm(35)||!row('bodies',0)||row('actors',0))check.push(r);
   }
   return check;
  })()`);
  assert.deepEqual(result,[]);
  await tap('xwear:1');
  assert.equal(await run('bag.slots[0]'),1);
  await tab.locator('[data-a="xwear:7"]').evaluate(n=>n.scrollIntoView({block:'center'}));
  const preview=tab.locator('button.watch[aria-label="查看穿戴效果"]');
  await preview.waitFor({state:'visible'});await preview.tap();
  await preview.waitFor({state:'hidden'});
  assert.equal(await tab.locator('.redTreasure').count(),0);
  await run("bag.bag[1].quality=4;bag.bag[1].lv=2;bag.iron=12;render()");
  await tab.locator('.brush-forge').evaluate(c=>c.parentNode.scrollIntoView({block:'center'}));
  const orange=await rows('armory');assert(orange.includes(14));
  await tap('xraise:1');
  await tab.locator('.redTreasure .omen').waitFor({state:'visible'});
  assert.match(await tab.locator('.redTreasure').innerText(),/伏波刀/);
  await run("advance(2100);render()");
  assert.equal(await tab.locator('.redTreasure').count(),0);
  await run("Paths.give(Paths.gear(112,2,5,1,2));render()");
  assert.equal(await tab.locator('.redTreasure').count(),1);
  await run("advance(2100);command('xback');Arts.start(9);render(true)");
  await expect('duel');
  const actions=await run(`(()=>{
   const failures=[];
   for(let k=5;k<=18;k++){
    p.duel=null;bag.main=k>=7&&k<=16?3*(1+Math.floor((k-7)/2)):0;
    bag.bar=[...new Set([k,2,3,4,5,17])];Arts.start(9);
    const d=p.duel;Object.assign(d,{water:3,sword:5,star:1,puppet:1,debt:1,soul:2,seed:236});
    if(!Motion.play(d,k)){failures.push(k);continue}
    render(true);
    const a=advance(365);
    if(!a.some(([key,f,row])=>key==='techniques'&&row===k-5))failures.push([k,a]);
   }
   return failures
  })()`);
  assert.deepEqual(actions,[]);
  await run("p.duel=null;p.rank=36;p.events=[];p.storm={ways:[]};p.herb=60;checkLife();render(true);S.tips=[];guide.draw('choose')");
  assert.equal(await run('guide.active()'),true);
  await run("guide.skip();S.tips=['*']");
  await expect('storm');
  const hero=await run("p.limit");
  for(const [k,width,height] of [[0,320,568],[1,568,268],[2,390,844],[3,1024,740]]){
   await tab.setViewportSize({width,height});
   await expect(k===3?'heaven':'storm');
   await layout();
   const sequence=await run("Array.from({length:12},(_,i)=>advance(i?135:0).find(r=>r[0]==='heaven')?.slice(1))");
   assert.deepEqual(sequence,Array.from({length:12},(_,i)=>[i,k]));
   if(k<3)await tap('choose:0');
  }
  assert.equal(await run("p.limit"),hero-225);
  assert.equal(await run("p.storm.ways.length"),3);
  await tab.locator('.event .artOpen').first().tap();
  await tab.waitForFunction(()=>Gallery.active());await tab.locator('dialog [data-a="close"]').tap();
  await tap('choose:0');
  assert.equal(await run('S.end.reason'),'渡尽天劫');
  assert.deepEqual(errors,[]);
  console.log(engine,input,'37 个境界状态、四套兵甲、三档山门与六坊、弟子、14 招、异象、三劫、天门、存档结算和触控通过。');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
