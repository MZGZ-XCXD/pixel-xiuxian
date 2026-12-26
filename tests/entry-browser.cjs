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
  let old;
  if(previous){
   await tab.goto(pathToFileURL(previous).href,{timeout:90000});
   assert.equal(await run('D.version'),'0.19.2');
   old=await run(`(()=>{
    guide.skip();S=fresh();p=null;S.tips=['*'];build(7);draft();roll();roll();roll();
    const d=S.draft;d.name="云知微";d.rolls[3]=[0,97,65,84];d.choice=3;d.traits=d.offers.slice(0,3);save();
    return JSON.parse(localStorage.getItem(KEY));
   })()`);
  }
  if(web)await ctx.setOffline(false);
  await tab.goto(web?input:pathToFileURL(input).href,{timeout:90000});
  assert.equal(await run('D.version'),'0.30.3');
  await run('guide.skip()');
  if(old){
   await run('command("options")');
   await tab.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
   await tap('accept');await tap('depart');
   assert.deepEqual(await run('S.draft.traits'),old.draft.traits);
   await tap('enterLife');
   assert.deepEqual(await run('[p.age,p.name,p.apt,p.wit,p.luck,p.traits,p.legacy]'),[16,'云知微',97,65,84,old.draft.traits,[]]);
  }
  await run('S=fresh();p=null;S.tips=["*"];gotoMap();build(7);command("depart")');
  const choices=await run('S.draft.offers.slice(0,3)');
  for(const id of choices){
   assert(await action('begin').isDisabled());assert.equal(await action('enterLife').count(),0);
   await tap('trait:'+id);
  }
  await tap('trait:'+choices[2]);assert(await action('begin').isDisabled());assert.equal(await action('enterLife').count(),0);
  await tap('trait:'+choices[2]);
  const name=tab.locator('#name');
  await name.fill('云知微');
  await name.dispatchEvent('keydown',{key:'Enter',isComposing:true});
  assert(await run('document.activeElement.id==="name"'));
  await name.press('Enter');assert(await run('document.activeElement.id!=="name"'));
  await tab.reload({timeout:90000});await tap('depart');
  assert.deepEqual(await run('[S.draft.name,S.draft.traits,S.draft.legacy]'),['云知微',choices,[]]);
  const hit=async k=>action(k).evaluate(el=>{
   const r=el.getBoundingClientRect();
   return !el.disabled&&r.height>=32&&r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth&&
    el.scrollWidth<=el.clientWidth+2&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===el;
  });
  for(const [width,height] of [[320,568],[390,510],[784,1252],[844,390],[1366,768],[390,844]]){
   await tab.setViewportSize({width,height});
   await name.focus();
   await run('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))');
   await run("(()=>{const el=document.querySelector('main.scroll');el.scrollTop=el.scrollHeight})()");
   assert.equal(await run('document.activeElement.id'),'name');
   assert(await hit('begin'),'bottom entry '+width+'x'+height);
   if(width<height){
    await action('enterLife').scrollIntoViewIfNeeded();
    assert(await hit('enterLife'),'inline entry '+width+'x'+height);
   }else assert(await action('enterLife').isHidden());
  }
  if(screenshot)await tab.screenshot({path:screenshot});
  await tap('begin');
  assert.deepEqual(await run('[page,p.age,p.traits,p.legacy,S.draft]'),['life',16,choices,[],null]);
  await tab.reload({timeout:90000});await tap('depart');
  assert.deepEqual(await run('[p.age,p.name,p.traits]'),[16,'云知微',choices]);
  await run('S=fresh();p=null;S.tips=["*"];gotoMap();build(7);command("depart")');
  for(const id of await run('S.draft.offers.slice(0,3)'))await tap('trait:'+id);
  await tab.addStyleTag({content:'.draftDock{display:none!important}'});
  await tap('enterLife');
  assert.deepEqual(await run('[page,p.age,p.traits.length,S.draft]'),['life',16,3,null]);
  assert.deepEqual(errors,[]);
  console.log('入世检查通过',input,'6 组视口、改名、天赋、空传承、两处入口、刷新',old?'含 v0.19.2 择命存档':'');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
