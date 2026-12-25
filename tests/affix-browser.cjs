'use strict';
// 用临时浏览器档案验证存档导入和新版界面。第二个参数可提供 v0.22.1 单文件。
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const input=process.argv[2]||'index.html',previous=process.argv[3],web=input.startsWith('https:');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
  const ctx=await b.newContext({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  const errors=[],requests=[];
  await ctx.route('https://gityx.com/**',r=>{errors.push('statistics request');return r.abort()});
  if(!web)await ctx.setOffline(true);
  const page=await ctx.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!web&&/^https?:/.test(r.url()))requests.push(r.url())});
  page.setDefaultTimeout(9000);
  const read=q=>page.evaluate(q),tap=code=>page.locator('[data-a="'+code+'"]').last().click();
  const open=file=>page.goto(file.startsWith('https:')?file:pathToFileURL(file).href,{timeout:90000});
  const resume=async()=>{await page.reload({timeout:90000});await tap('depart')};
  const scan=async()=>{
   for(const [width,height] of [[320,568],[390,844],[740,360],[1366,768]]){
    await page.setViewportSize({width,height});
    const issues=await read(`Array.from(document.querySelectorAll('.talents,.talents button,.insLine,.insChoices,.insChoices button,.xcard,.xp,.modal,.paceLine')).filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.dataset.a,el.scrollWidth,el.clientWidth])`);
    assert.deepEqual(issues,[],width+' '+JSON.stringify(issues));
   }
   await page.setViewportSize({width:390,height:844});
  };
  let old;
  if(previous){
   await open(previous);assert.equal(await read('D.version'),'0.22.1');
   old=await read(`(()=>{
    guide.skip();S=fresh();p=null;build(7);draft();S.draft.traits=[7,11,23];begin();S.tips=['*'];
    S.res[2]=12;const a=Arts.sheet();a.iron=18;
    a.bag=[{kind:0,quality:5,mod:0,lv:2,refined:2},{kind:4,quality:4,mod:4,lv:2,refined:0}];a.slots=[0,1];
    Growth.treasure('keep',0);Growth.treasure('keep',1);save();
    return JSON.parse(localStorage.getItem(KEY));
   })()`);
  }
  await open(input);assert.equal(await read('D.version'),'0.30.0');
  if(old){
   await read("guide.skip();command('options')");
   await page.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
   await tap('accept');await tap('depart');await tap('xforge');
   assert.deepEqual(await read('Arts.sheet().bag.map(o=>Affix.value(o.quality,Affix.lines(o)[0]))'),[12,7]);
   assert(await read('Arts.sheet().bag[0].lines.length>=4&&Arts.sheet().bag[1].lines.length>=3'));
   const before=await read('Affix.copy(Growth.get().relics[0])');
   await tap('xinscribe:1');await scan();
   const pick=await page.locator('.insChoices [data-a^="xrefine:"]').first().getAttribute('data-a');
   await tap(pick);
   const copy=await read('[Arts.sheet().bag[0].lines,Arts.sheet().iron]');
   assert.equal(copy[1],17);assert.deepEqual(copy[0][0],before.lines[0]);assert.notEqual(copy[0][1][0],before.lines[1][0]);
   assert.deepEqual(await read('Growth.get().relics[0]'),before);
   await resume();await tap('xforge');
   assert.deepEqual(await read('Arts.sheet().bag[0].lines'),copy[0]);
   await tap('xkeep:0');assert.deepEqual(await read('Growth.get().relics[0].lines'),copy[0]);
   await tap('gOpen:3');await scan();assert((await page.locator('.modal').innerText()).includes('锐气'));
  }
  await read(`guide.skip();S=fresh();p=null;panel='';Adventure.reset();gotoMap();build(7);S.tips=['*'];S.medals=indices(D.medals).map(i=>i+1);command('depart');
   S.draft.offers=[23,30,59,32,31,19,20,21,22];render(true)`);
  await scan();await tap('trait:23');await tap('trait:30');await tap('trait:59');await tap('begin');
  assert.deepEqual(await read('p.traits'),[23,30,59]);
  await read("p.events=[];queue('learn',18,19,20);afterStep();save();render(true)");
  await tap('choose:1');assert.equal(await read('situation().type'),'learnMore');
  await resume();await scan();await tap('choose:2');
  assert.deepEqual(await read('p.spells'),[19]);
  await read("queue('learn',0,1,2);afterStep();save();render(true)");await tap('choose:0');await tap('choose:1');
  assert.deepEqual(await read('p.spells'),[19,0,2]);assert(await read("p.done.includes('genius')"));
  await read("Arts.start(0);p.duel.seed=25;p.duel.result='won';Arts.settle();save();render()");
  await tap('xforge');assert(await page.locator('.insLine').count());await scan();
  await resume();assert(await read("p.traits.includes(59)&&Arts.valid(p)&&Growth.valid(S)"));
  assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
  console.log(input,'OK',old?'v0.22.1 import, single-slot change, heirloom,':'','9-pick, second spell, reload, loot, 4 viewports');
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack?.slice(0,1100));process.exitCode=1});
