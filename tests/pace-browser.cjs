'use strict';
const assert=require('node:assert/strict');
module.exports=async function pace(page){
 const read=src=>page.evaluate(src);
 const start=await read(`(()=>{
 guide.skip();S=fresh();S.tips=['*'];p=null;gotoMap();Adventure.reset();build(7);draft();
 S.draft.traits=S.draft.offers.slice(0,3);begin();p.age=90;p.rank=12;p.limit=150;p.exp=411;
 finish('寿元耗尽');afterStep();render(true);save();
 return [S.end.growth.startRate,S.end.growth.nextRate,S.end.dao];
 })()`);
 assert.deepEqual(start,[100,106,4]);
 assert.match(await page.innerText('.growthResult .paceLine'),/1 倍.*1.06 倍/s);
 await page.reload({waitUntil:'load',timeout:90000});
 assert.deepEqual(await read('[S.count,Growth.pace().home,Growth.pace().rate]'),[1,4,106]);
 await page.locator('.end [data-a="gobackTrain"]').click();
 await page.locator('[data-a="gSelect:1"]').click();
 await page.locator('[data-a="gInvest:4"]').click();
 assert.match(await page.innerText('.growUI .paceLine'),/1.12 倍/);
 await read(`command('close');command('depart')`);
 assert.match(await page.innerText('.heritage .paceLine'),/1.12 倍/);
 await read(`S.draft.blood=0;S.draft.rolls[S.draft.choice][0]=0;S.draft.rolls[S.draft.choice][1]=50;S.draft.offers=[26,3,5,6,7,9,11,13,15];S.draft.traits=[26,3,5];command('begin');p.events=[];save()`);
 assert.equal(await read('Growth.current()'),112);
 await page.reload({waitUntil:'load',timeout:90000});
 await read("command('depart')");
 assert.equal(await read('Growth.current()'),112);
 assert.match(await page.innerText('.life .paceLine'),/修炼速度\s+1\.43 倍.*宗门 1\.12 倍.*资质 \+25%.*其他加成 \+3%/s);
 await read("command('act:1')");
 assert.match(await page.innerText('.life .paceLine'),/修炼速度\s+1\.4 倍/);
 await read(`const high=Growth.get();high.xp.fill(480);high.build.fill(12);finish('归隐山林');S.end=null;gotoMap();command('depart');
 S.draft.traits=S.draft.offers.slice(0,3);command('begin');
 Object.assign(p,{age:1601,rank:35,limit:1608,exp:2999999,events:[]});render(true);save();`);
 assert.equal(await read('Growth.current()'),188416);
 assert.match(await page.innerText('.paceTarget'),/2,999,999.*3,000,000/);
 const saved=await read('validate(JSON.parse(JSON.stringify(S))).life.age');assert.equal(saved,1601);
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[1280,800]]){
  await page.setViewportSize({width,height});
  const clip=await read(`Array.from(document.querySelectorAll('.paceLine,.paceLine .xline,.paceTarget,.actions button,.life,.life .columns,.life .planDock')).filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.dataset.a,el.clientWidth,el.scrollWidth])`);
  assert.deepEqual(clip,[],width+' '+JSON.stringify(clip));
 }
 await page.reload({waitUntil:'load',timeout:90000});
 assert.equal(await read('p.age'),1601);
 console.log('Pace OK. End, investment, draft, save, five viewports, maximum rate and lifespan.');
};