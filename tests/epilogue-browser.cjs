'use strict';
const assert=require('node:assert/strict');
module.exports=async function ending(page){
 const read=s=>page.evaluate(s),tap=code=>page.locator('.end [data-a="'+code+'"]').click({timeout:4500});
 const screens=[[320,568],[390,844],[430,932],[568,320],[844,390],[768,1024],[1280,720],[1440,900]];
 await read(`guide.skip();S=fresh();p=null;S.tips=['*'];gotoMap();Adventure.reset();build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 p.rank=12;p.age=173;p.school=0;p.spouse=[2];ties().river=1;S.medals=[4];
 Object.assign(Growth.get(),{floor:4,relics:[{kind:2,quality:4,mod:0,lv:1,refined:1},null]});
 S.hill.xp[3]=76;finish("身死道消");render(true);save()`);
 const words=await page.innerText('.lastWords');
 assert.match(words.replace(/\s+/g,''),/元婴.*祝惊弦.*金丹大圆满/);
 for(const [width,height] of screens){
  await page.setViewportSize({width,height});
  await read('document.querySelector(".end .inside").scrollTop=0');
  if(width<800)await tap('plans');
  const view=await read(`(()=>{
   const body=root.querySelector('.end .inside').getBoundingClientRect(),foot=root.querySelector('.leaveLife').getBoundingClientRect();
   const title=document.getElementById('nextHead').getBoundingClientRect();
   const clip=Array.from(root.querySelectorAll('.end,.end .inside,.lifeRecap,.nextPlans,.planLine,.leaveLife,.end button')).filter(n=>n.clientWidth>0&&n.scrollWidth>n.clientWidth+2).map(n=>n.className);
   return [clip,body.bottom<=foot.top+1&&foot.bottom<=innerHeight+1&&foot.left>=0&&foot.right<=innerWidth+1,title.top>=body.top-2&&title.bottom<=body.bottom+2];
  })()`);
  assert.deepEqual(view,[[],true,true],width+' '+JSON.stringify(view));
 }
 const goals=await page.innerText('.nextPlans');
 for(const part of ['下一世目标','剑道','4 点进度','奔雷剑','雷灵根','师门三载','第 5 层'])assert(goals.includes(part),part);
 const save=await read('JSON.stringify([S.count,S.res,S.hill.xp,S.end])');
 await page.reload({waitUntil:'load',timeout:100000});assert.equal(await page.innerText('.lastWords'),words);
 assert.equal(await page.innerText('.nextPlans'),goals);assert.equal(await read('JSON.stringify([S.count,S.res,S.hill.xp,S.end])'),save);
 await tap('return');await read("command('history');command('record:0')");
 assert.equal(await page.innerText('.lastWords'),words);assert.equal(await page.locator('.nextPlans').count(),0);
 await read(`command('close');command('depart');S.draft.traits=S.draft.offers.slice(0,3);command('begin');p.rank=36;p.age=998;p.limit=1500;p.storm={ways:['长桥','同门','故人']};finish('渡尽天劫');afterStep();render(true);save()`);
 await page.setViewportSize({width:320,height:568});
 await tap('plans');await read("root.querySelector('.end .inside').scrollTop=0");
 assert((await page.innerText('.lastWords')).includes('跨过天门'));
 await page.locator('.end .artFrame').click();assert(await read('Gallery.active()'));
 await page.keyboard.press('Escape');await page.waitForFunction('!Gallery.active()');
 await tap('gobackTrain');assert(await read('!S.end&&panel==="growth"&&S.count===2&&validate(JSON.parse(JSON.stringify(S)))'));
 await read("command('close');S.end=S.history[1];delete S.end.growth;delete S.hill;render(true);save()");
 assert(await page.locator('.lastWords').isVisible());assert(await page.locator('.nextPlans').isVisible());
 await tap('return');
 console.log('Epilogue OK. Eight viewports, skip, goals, reload, legacy, archive, ascension, art, settlement.');
};
