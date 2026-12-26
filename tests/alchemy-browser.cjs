'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',previous]=process.argv.slice(2),web=input.startsWith('https://');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
  const tab=await ctx.newPage(),run=s=>tab.evaluate(s),click=k=>tab.locator('[data-a="'+k+'"]').last().click();
  tab.setDefaultTimeout(8500);tab.on('pageerror',e=>errors.push(e.message));
  await ctx.route('https://gityx.com/**',r=>{errors.push('analytics');return r.abort()});
  tab.on('request',q=>{if(!web&&q.url().startsWith('http'))errors.push(q.url().split('?')[0])});
  await ctx.setOffline(true);
  let old;
  if(previous){
   await tab.goto(pathToFileURL(previous).href,{timeout:90000});
   assert.equal(await run('D.version'),'0.29.0');
   old=await run(`(()=>{guide.skip();S=fresh();S.tips=['*'];p=null;build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
   p.rank=8;p.herb=40;p.money=50;p.events=[];brew(2);brew(2);save();return JSON.parse(localStorage.getItem(KEY))})()`);
   assert.equal(old.life.pills.length,9);
  }
  if(web)await ctx.setOffline(false);
  await tab.goto(web?input:pathToFileURL(input).href,{timeout:90000});assert.equal(await run('D.version'),'0.30.3');
  await run('guide.skip()');
  if(old){
   await run('command("options")');await tab.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
   await click('accept');await click('depart');assert.deepEqual(await run('[p.pills.length,p.pills[2],p.alchemy.life,S.book.pills.includes(2)]'),[50,2,0,true]);
  }
  await run(`S=fresh();p=null;S.tips=['*'];gotoMap();build(7);command('depart');Object.assign(S.draft,{rolls:[[0,99,90,70]],choice:0,blood:0,traits:[1,2,3]});command('begin');
   p.rank=17;p.limit=490;p.age=110;p.herb=300;p.money=500;p.events=[];p.ach=indices(D.medals).map(i=>i+1);p.alchemy.mat.fill(17);save();render()`);
  await click('brew');await click('craft');await click('refire:4');
  assert.deepEqual(await run('[p.pills[4],p.alchemy.high[4],p.alchemy.mat[4]]'),[2,1,16]);
  await click('doseTab:2');await click('mix:17');await click('takeDose:17');
  await click('refire:17');await click('takeDose:17');assert.equal(await run('p.apt'),104);
  assert(await tab.locator('[data-a="mix:17"]').isDisabled());
  await click('doseTab:3');
  for(const id of [26,27,28]){await click('mix:'+id);await click('takeDose:'+id)}
  assert.deepEqual(await run('[p.limit,p.alchemy.life,Alchemy.count("life")]'),[506,16,3]);
  await click('doseTab:6');await click('mix:40');await click('takeDose:40');
  assert(await run("panel==='alter'"));await click('backDose');assert.equal(await run('p.pills[40]'),1);
  await click('takeDose:40');await tab.locator('[data-a^="chooseDose:"]').first().click();await click('confirmDose');
  assert(await run("p.root!==0&&p.alchemy.used[40]===1"));assert(await tab.locator('[data-a="mix:41"]').isDisabled());
  await click('doseTab:1');await click('mix:9');await click('takeDose:9');
  await click('doseTab:5');await click('mix:34');await click('takeDose:34');
  await click('doseTab:9');await click('seek:1');
  assert.deepEqual(await run('[p.where,p.act,p.age,p.alchemy.aura.left,p.alchemy.combat.id]'),[2,6,110,8,34]);
  await tab.reload({timeout:90000});await click('depart');
  assert.deepEqual(await run('[p.apt,p.alchemy.life,p.limit,p.alchemy.aura.left,p.alchemy.combat.id]'),[104,16,506,8,34]);
  await run(`p.rank=29;p.limit=1100;p.events=[];Arts.start(0);Arts.act(p.duel,0);save();render()`);
  await tab.reload({timeout:90000});await click('depart');assert.equal(await run('p.duel.medicine.id'),34);
  await run("p.duel.result='won';render()");assert.match(await tab.innerText('.fight'),/石心丹/);await click('xsettle');
  await click('brew');await click('doseTab:7');assert.equal(await tab.locator('.doseCard').count(),8);
  assert.equal(await tab.locator('.doseCard [data-a^="mix:"]').count(),0);
  await click('takeDose:42');assert.equal(await run('p.alchemy.combat.id'),42);
  await click('doseTab:3');assert(await tab.locator('[data-a="mix:30"]').isDisabled());
  const failures=await run(`['mat','life','gain','used','high','combat','spoils'].filter(k=>{
   let s=structuredClone(S),a=s.life.alchemy;
   if(k==='life')a.life=31;else if(k==='combat')a.combat.id=99;else if(k==='spoils')a.spoils=[1,1];
   else a[k][0]=k==='gain'?13:k==='high'?500:-2;
   try{validate(s);return true}catch{return false}
  })`);assert.deepEqual(failures,[]);
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1280,800]]){
   await tab.setViewportSize({width,height});
   const bad=await tab.evaluate(()=>{
    const bad=[];
    for(let i=0;i<10;i++){
     command('doseTab:'+i);
     for(const node of document.querySelectorAll('.brew,.brew .inside,.doseNav,.doseCard,.doseGrid,.doseLimits,.brew button'))
      if(node.clientWidth>0&&node.scrollWidth>node.clientWidth+2)bad.push([i,node.className,node.dataset.a,node.clientWidth,node.scrollWidth]);
    }
    return bad;
   });
   assert.deepEqual(bad,[],width+' '+JSON.stringify(bad.slice(0,2)));
  }
  await run("command('close');command('book');command('tab:pills')");
  assert.equal(await tab.locator('.modal.book .grid .entry').count(),50);
  assert.match(await tab.innerText('.modal.book'),/九转还魂丹/);
  await run('command("close");p.age=1668;p.limit=1670;note("长寿");save()');
  await tab.reload({timeout:90000});assert.equal(await run('p.age'),1668);
  assert.deepEqual(errors,[]);console.log(input,'OK. 50 pills, 5 widths, 10 sections, migration, cap, reroll, battle, save, age.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
