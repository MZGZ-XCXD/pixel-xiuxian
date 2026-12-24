'use strict';
const assert=require('node:assert/strict');
module.exports=async page=>{
 const before=page.viewportSize(),issues=[];
 const sizes=[[320,568],[360,640],[390,844],[430,932],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1366,768]];
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});
  const result=await page.evaluate(`(()=>{
   const bad=[];
   const check=(key,next=false)=>{
    const tour=document.getElementById('tour');
    if(!tour){bad.push([key,'missing']);return}
    const el=root.querySelector(tour.dataset.target),rect=sel=>tour.querySelector(sel).getBoundingClientRect();
    const b=rect('.tourCard'),q=el.getBoundingClientRect(),s=rect('.spot'),card=tour.querySelector('.tourCard');
    const sc=el.closest('.inside,main.scroll'),m=sc?.getBoundingClientRect();
    const tabs=sc?.querySelector('.growthSwitch');
    const top=tabs&&getComputedStyle(tabs).position==='sticky'?tabs.getBoundingClientRect().bottom:m?.top||0;
    const overlap=b.bottom>s.top&&b.top<s.bottom&&b.left<s.right&&b.right>s.left;
    if(tour.dataset.key!==key||q.top<top-2||q.bottom>(m?.bottom||innerHeight)+2||q.left<0||q.right>innerWidth+2||
       b.left<0||b.right>innerWidth+1||b.top<0||b.bottom>innerHeight+2||overlap||
       s.top>q.top+1||s.bottom<q.bottom-1||s.width<q.width-2||card.scrollWidth>card.clientWidth+2||card.scrollHeight>card.clientHeight+2)
     bad.push([key,tour.dataset.key,Math.round(q.top),Math.round(q.bottom),Math.round(top),Math.round(b.top),Math.round(b.bottom),card.scrollHeight-card.clientHeight,overlap]);
    if(next)tour.querySelector('.primary').click();else guide.skip();
   };
   guide.skip();S=fresh();p=null;gotoMap();Adventure.reset();build(7);S.res=[100,100,15];Growth.get().xp[3]=1;
   S.tips=['depart','draft','life','hill','menutower','menuforge','end','retire'];render(true);
   command('home');check('trainEntry',true);check('trainPath',true);check('trainPay',true);check('trainAuto');
   command('gSelect:0');check('trainFocus');
   S.res[2]=0;command('askGuide');
   if(!document.getElementById('guideText')?.innerText.includes('淬体'))bad.push(['selected path']);
   check('trainPath',true);
   if(!document.getElementById('guideText')?.innerText.includes('还缺 8 点道痕'))bad.push(['shortage']);
   check('trainPay');S.res[2]=15;
   command('gOpen:1');check('trainSite');command('gBuild:0');check('trainGather');
   command('gOpen:2');check('trainEnroll');command('gEnroll:0');check('trainWork',true);check('trainTeach');
   command('gWork:0');command('askGuide');check('trainWork',true);check('trainTeach');
   S.hill.build=[1,1,2,1];command('gOpen:1');command('askGuide');check('trainSite',true);check('trainGather',true);check('trainCrystal',true);check('trainPower');
   command('gOpen:3');check('trainVault');command('gOpen:4');check('trainRecord');command('close');
   command('depart');S.draft.traits=S.draft.offers.slice(0,3);command('begin');p.arts.iron=10;
   command('xforge');check('forgeStart');command('xmake:0');check('forgeGear',true);check('forgeKeep');
   command('xkeep:0');command('askGuide');check('forgeStart',true);check('forgeGear',true);check('forgeKeep');
   command('gOpen:3');check('trainWear');command('close');
   command('xtower');check('towerMode',true);check('towerFloor',true);check('towerSeal',true);check('towerBoss');
   command('xback');p.age=32;command('retire');command('finish');check('trainGain',true);check('trainBack');
   return bad;
  })()`);
  if(result.length)issues.push([width,result]);
 }
 assert.deepEqual(issues,[],JSON.stringify(issues).slice(0,1400));
 await page.setViewportSize({width:390,height:844});
 const run=code=>page.evaluate(code);
 const click=key=>page.locator('[data-a="'+key+'"]').last().click({timeout:4500});
 const next=key=>page.locator('#tour[data-key="'+key+'"] .primary').click({timeout:4500});
 await run("guide.skip();S=fresh();p=null;gotoMap();Adventure.reset();build(7);S.res=[100,100,15];Growth.get().xp[3]=1;S.tips=['hill','menuforge','menutower','depart','draft','life'];save();render(true)");
 await click('gOpen:0');await next('trainPath');await next('trainPay');await next('trainAuto');
 assert.deepEqual(await run('[S.hill.xp[3],S.res[2],S.hill.auto]'),[1,15,false]);
 await click('gInvest:7');assert.deepEqual(await run('[S.hill.xp[3],S.res[2]]'),[8,8]);
 await click('gOpen:1');await page.keyboard.press('Escape');await click('close');
 await page.reload({waitUntil:'load',timeout:100000});
 await click('gOpen:0');assert.equal(await run('guide.active()'),false);
 await click('gOpen:1');assert.equal(await run('guide.active()'),false);await click('close');
 await click('options');await click('quiet');await click('close');await click('gOpen:0');await click('gOpen:4');
 assert.equal(await run('guide.active()||guide.enabled()'),false);await click('askGuide');await next('trainRecord');
 await click('close');await click('depart');await run("S.draft.traits=S.draft.offers.slice(0,3);command('begin')");
 await click('xtower');assert.equal(await run('guide.active()||guide.enabled()'),false);
 await click('askGuide');await next('towerMode');await next('towerFloor');await next('towerSeal');await next('towerBoss');
 assert(await run('!p.duel&&!guide.enabled()&&S.hill.seal===0&&validate(JSON.parse(JSON.stringify(S)))'));
 await page.setViewportSize(before);
 console.log('Growth guide OK. Old tips, optional steps, partial investment, pause, replay and',sizes.length,'layouts.');
};
