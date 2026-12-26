'use strict';
// 模拟慢网、传输中断和读档。所有请求都在测试环境内处理。
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const [input='index.html',previous]=process.argv.slice(2);
const mock=input==='index.html',live=input.startsWith('https:');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await ctx.newPage(),errors=[],counts={};
  page.setDefaultTimeout(9500);
  page.on('pageerror',e=>errors.push(e.message));
  let slow=true;
  await ctx.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.hostname==='gityx.com'){errors.push('analytics');return route.abort()}
   if(!/^https?:/.test(u.protocol))return route.continue();
   if(live&&u.hostname==='mzgz-xcxd.github.io')return route.continue();
   if(mock&&u.origin==='http://localhost'){
    const file=u.pathname.slice(1);counts[file]=(counts[file]||0)+1;
    if(file==='assets/map.webp'&&counts[file]===1)return route.abort();
    if(file==='assets/story/region0.webp'&&slow)return route.abort();
    if(file==='assets/story/region1.webp'&&counts[file]===1)return route.fulfill({status:200,contentType:'image/webp',body:'invalid'});
    if(/^(?:(?:src|assets)\/[\w/.-]+\.(?:js|webp)|index.html)$/.test(file))return route.fulfill({path:file});
   }
   if(u.pathname!=='/favicon.ico')errors.push(u.origin+u.pathname);
   return route.abort();
  });
  const run=t=>page.evaluate(t),click=k=>page.locator('[data-a="'+k+'"]').last().click();
  let old;
  if(previous){
   await ctx.setOffline(true);await page.goto(pathToFileURL(previous).href,{timeout:90000});
   old=await run(`(()=>{guide.skip();p=null;S=fresh();S.tips=['*'];build(7);draft();
    S.draft.traits=S.draft.offers.slice(0,3);begin();p.events=[];p.rank=5;p.age=23;p.pet=true;
    Arts.start(0);save();return JSON.parse(localStorage.getItem(KEY))})()`);
   assert(old.life.duel.loan);
  }
  await ctx.setOffline(!mock&&!live);
  await page.goto(mock?'http://localhost/index.html':live?input:pathToFileURL(input).href,{timeout:100000});
  assert.equal(await run('D.version'),'0.30.3');
  if(old){
   await run("guide.skip();command('options')");
   await page.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
   await click('accept');await click('depart');
   assert.deepEqual(await run('[target(12),p.duel.charm,p.arts.charm,Potential.left(),p.pet]'),[470,2,0,2,true]);
   await click('xtreasure');await run("p.duel.result='left';Arts.settle();Arts.start(0)");
   assert.equal(await run('p.duel.charm'),0);
  }
  await run(`guide.skip();p=null;S=fresh();S.tips=['*'];gotoMap();Adventure.reset();build(7);command('depart');
   Object.assign(S.draft,{rolls:[[0,98,100,99]],blood:0,choice:0,traits:S.draft.offers.slice(0,3)});render()`);
  assert.deepEqual(await page.locator('.potential strong').allTextContents(),['千年奇才','悟性逆天','天命所归']);
  await click('begin');assert.equal(await run('target(12)'),620);
  if(mock){
   await run("for(let j=0;j<6;j++)render();command('place')");
   await page.waitForFunction(()=>document.querySelector('.artViewer .artPane img')?.naturalWidth===88);
   await page.waitForFunction(()=>document.querySelector('.artRetry')?.textContent==='重试原图');
   assert.equal(counts['assets/story/region0.webp'],3);
   assert.equal(counts['assets/map.webp'],2);
   assert(await run('document.documentElement.style.getPropertyValue("--map").includes("blob:")'));
   slow=false;await page.locator('.artRetry').click();
   await page.waitForFunction(()=>document.querySelector('.artViewer img').naturalWidth===ART_SIZE.region0[0]);
   await click('close');await run("p.where=1;render()");
   await page.waitForFunction(()=>document.querySelector('.viewPlace img')?.naturalWidth===ART_SIZE.region1[0]);
   assert.equal(counts['assets/story/region1.webp'],2);
  }else if(live){
   await page.waitForFunction(()=>document.querySelector('.viewPlace img')?.naturalWidth===ART_SIZE.region0[0],null,{timeout:85000});
  }else{
   assert(await run('Object.keys(ART_PREVIEW).length===0&&Object.values(PAINTINGS).every(v=>v.startsWith("data:image/"))'));
  }
  await run("p.traits=[];p.events=[];p.rank=1;p.exp=10;render()");
  await click('hero');await click('shape:0');assert.deepEqual(await run('[p.apt,Potential.left()]'),[103,0]);
  await page.reload({timeout:100000});await click('depart');assert.deepEqual(await run('[p.apt,Potential.left(),p.trained]'),[103,0,1]);
  const invalid=await run(`['trained','apt','luck','wit'].map(k=>{const s=structuredClone(S);s.life[k]=k==='trained'?2:151;try{validate(s);return true}catch{return false}})`);
  assert.deepEqual(invalid,[false,false,false,false]);
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
   await page.setViewportSize({width,height});
   const bad=await page.evaluate(()=>{
    const bad=[];
    function scan(){
     const bar=document.querySelector('.cultivation'),fill=bar.querySelectorAll('rect')[1];
     const actual=fill.getBoundingClientRect().width/bar.getBoundingClientRect().width;
     const ratio=Math.min(1,p.exp/target()),label=bar.previousElementSibling.textContent;
     if(!Number.isFinite(actual)||Math.abs(actual-ratio)>.0002||bar.classList.contains('complete')!==(ratio===1)||
       !label.includes(p.exp.toLocaleString('zh-CN')+' / '+target().toLocaleString('zh-CN'))||
       !label.includes(ratio<1?'还差 '+(target()-p.exp).toLocaleString('zh-CN')+' 点':'修为已足')||
       ratio<1&&getComputedStyle(bar,'::after').width!=='6px')bad.push([p.rank,p.exp,actual,ratio,label]);
    }
    for(const r of [0,1,4,8,12,20,32,35]){
     p.rank=r;
     for(const x of [0,.25,.5,.75,1-1/target(),1,1.1]){
      p.exp=Math.round(x*target());render();scan();
     }
    }
    p.rank=1;p.exp=10;p.money=100;p.age=30;p.where=0;p.limit=120;
    for(let n=0;n<5;n++){p.events=[];p.act=n%2;p.years=1;command('run');scan()}
    p.events=[];panel='hero';render();
    for(const el of document.querySelectorAll('.paceTarget,.hero,.potential,.hero .entry,.hero button,.life .tabs button')){
     if(el.scrollWidth>el.clientWidth+2)bad.push([el.className,el.scrollWidth,el.clientWidth]);
    }
    panel='';render();return bad;
   });
   assert.deepEqual(bad,[],width+' '+JSON.stringify(bad.slice(0,4)));
  }
  await run("p.events=[];p.pet=false;queue('trial',0);render()");await click('choose:0');
  assert.equal(await page.locator('[data-a=xpet],[data-a=xtreasure],[data-a=xblade]').count(),0);
  assert.doesNotMatch(await page.locator('.fight').innerText(),/灵狐|藏锋匣|玄铁盾/);
  assert.deepEqual(errors,[]);
  console.log(input,'OK — qualities, training, reload, battle, images, 244 progress checks');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
