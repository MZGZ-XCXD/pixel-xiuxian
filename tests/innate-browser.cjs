'use strict';
// 第一个参数为项目网页、已发布的地址或离线单文件。第二个可选参数为旧版单文件。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',previous]=process.argv.slice(2),web=input.startsWith('https://');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[];
  await ctx.route('https://gityx.com/**',r=>{errors.push('unexpected analytics');return r.abort()});
  await ctx.setOffline(true);
  const page=await ctx.newPage();page.setDefaultTimeout(6500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!web&&r.url().startsWith('http'))errors.push('external request')});
  const run=s=>page.evaluate(s),click=s=>page.locator('[data-a="'+s+'"]').last().click();
  const open=name=>page.goto(name.startsWith('https:')?name:pathToFileURL(name).href,{timeout:90000});
  const scan=async()=>{
   for(let [width,height] of [[320,568],[390,844],[740,360],[1366,768]]){
    await page.setViewportSize({width,height});
    const clipped=await run(`Array.from(document.querySelectorAll('.person,.innatePaths button,.constitution,.practiceBar button,.life .actions button,.bookSwitch button,.xcard,.paceLine,.bio,.option,.draftbody,.hero')).filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3).map(el=>[el.className,el.dataset.a,el.scrollWidth,el.clientWidth])`);
    assert.deepEqual(clipped,[],width+' '+JSON.stringify(clipped));
   }
   await page.setViewportSize({width:390,height:844});
  };
  let old;
  if(previous){
   await open(previous);assert.equal(await run('D.version'),'0.23.0');
   old=await run(`(()=>{guide.skip();p=null;S=fresh();build(7);draft();Object.assign(S.draft,{blood:2,traits:S.draft.offers.slice(0,3),rolls:[[9,45,60,33]],choice:0});begin();p.events=[];gain('spells',12);p.money=29;S.tips=['*'];save();return JSON.parse(localStorage.getItem(KEY))})()`);
  }
  if(web)await ctx.setOffline(false);
  await open(input);assert.equal(await run('D.version'),'0.30.2');
  await require('./settings.cjs')(page);
  if(old){
   await run("guide.skip();command('options')");
   await page.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
   await click('accept');await click('depart');
   assert.deepEqual(await run("[p.root,D.blood[p.blood][0],p.money,target(12),Practices.active(12)]"),[9,'焚心战体',29,430,false]);
  }
  await run("guide.skip();p=null;S=fresh();S.tips=['*'];gotoMap();Adventure.reset();build(7);command('depart');Object.assign(S.draft,{blood:23,rolls:[[11,45,55,65]],choice:0,offers:[0,1,2,3,4,5,6,7,8]});render(true)");
  assert.match(await page.innerText('.draftbody'),/万劫神体/);await scan();await click('pathway:1');await click('roll');await click('choice:0');
  assert.equal(await run('S.draft.blood'),23);await click('trait:1');await click('trait:3');await click('trait:6');await click('begin');
  assert.deepEqual(await run('[p.root,p.pathway,p.blood,target(12)]'),[11,1,23,620]);
  await run("p.events=[];for(const i of [0,4,12,18])gain('spells',i);p.money=20;save();render(true)");
  await scan();await click('switchArt:12');await click('switchArt:0');await click('switchArt:18');
  assert.deepEqual(await run('[forecast(0).loss,forecast(0).silver,p.cut]'),[2,0,0]);
  await page.reload({timeout:90000});await click('depart');
  assert.deepEqual(await run('[p.blood,p.pathway,Practices.active(12),Practices.active(0),Practices.active(18)]'),[23,1,true,false,true]);
  await click('xstudy');await scan();await click('xtoggleBook:12');await click('xback');
  assert.equal(await run('forecast(0).loss'),0);
  await run("queue('learn',17,2);render(true)");await scan();assert.match(await page.innerText('.modal'),/上阵后.*渡魂/);
  await click('choose:0');assert(await run('spell(17)'));
  await run("p.events=[];p.rank=12;Arts.start(9);render(true);save()");await page.reload({timeout:90000});await click('depart');
  assert(await run('!!p.duel&&Arts.valid(p)'));assert.deepEqual(errors,[]);
  console.log(input,'OK: settings, import, rolls, switches, mixed root, lesson, duel reload and four viewports');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400),e.stack?.slice(-350));process.exitCode=1});
