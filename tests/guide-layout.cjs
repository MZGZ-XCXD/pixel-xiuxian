'use strict';
const assert=require('node:assert/strict');
module.exports=async page=>{

const issues=[];
const sizes=[[320,568],[390,844],[430,932],[568,320],[667,375],[844,390],[768,1024],[1024,768],[1366,768],
 [320,448],[375,560,44,34],[393,710,59,34],[390,844,47,34],[540,510],[600,560],[740,554],[768,1024,24,20],
 [568,265],[667,285],[720,316],[740,360,0,21,44],[780,320,0,21,44],[844,330,0,21,47],[844,390,0,21,47],[932,430,0,21,59],[480,260],[320,300]];
for(const [w,h,top=0,bottom=0,side=0] of sizes){
 await page.setViewportSize({width:w,height:h});
 await page.evaluate(([t,b,l])=>document.documentElement.style.cssText='--cut-t:'+t+'px;--cut-b:'+b+'px;--cut-l:'+l+'px;--cut-r:'+l+'px',[top,bottom,side]);
 const problems=await page.evaluate(`(()=>{
 const bad=[];const check=(name)=>{
  const t=document.getElementById('tour');if(!t){bad.push([name,'absent']);return}
  const rect=s=>document.querySelector(s).getBoundingClientRect(),a=rect('.guideArt'),b=rect('.tourCard'),q=rect(t.dataset.target+(t.dataset.focus==='name'?' b':'')),s=rect('.spot');
  const card=document.querySelector('.tourCard'),limits=rect('.guideLimits');
  if(b.top<limits.top-10||b.bottom>limits.bottom+10||b.left<limits.left-10||b.right>limits.right+10)bad.push([name,'unsafe']);
  if(t.dataset.key!==name||q.top<-3||q.bottom>innerHeight+3||q.left<-3||q.right>innerWidth+3||
    a.left< -2||b.left<0||b.right>innerWidth||b.top<0||b.bottom>innerHeight+3||
    !(b.bottom<=s.top||b.top>=s.bottom||b.right<=s.left||b.left>=s.right)||
    card.scrollWidth>card.clientWidth+2||card.scrollHeight>card.clientHeight+2)bad.push([name,t.dataset.key,Math.round(q.top),Math.round(q.bottom),Math.round(b.top),Math.round(b.bottom),Math.round(a.left),card.scrollHeight-card.clientHeight,card.scrollWidth-card.clientWidth]);
  guide.skip();
 };
 S=fresh();p=null;gotoMap();render(true);guide.draw('boot');check('welcome');
 command('site:7');command('build:7');check('depart');
 command('book');check('book');command('close');command('medals');check('medals');command('close');
 command('hall:1');check('pupils');command('home');command('depart');check('draft');
 S.draft.traits=S.draft.offers.slice(0,3);command('begin');check('life');
 command('brew');check('brew');command('close');
 command('brew');check('doseTabs');command('doseTab:2');check('doseCaps');command('doseTab:7');check('doseHunt');command('doseTab:9');check('doseSource');command('close');
 command('rAtlas');check('atlas');command('rLog');check('ledger');command('rAtlas');command('rRegion:0');check('story');command('rTab:1');check('shop');command('rTab:2');check('station');command('rTab:3');check('trial');command('rTab:0');command('rTake:0');check('field0');
 const job=lands().job;job.phase=3;job.turn=job.rounds;render();guide.draw('zrow');check('retry');command('rRetry');
 job.phase=1;job.goals.fill(0);job.marks=job.need;render();guide.draw('zrow');check('reward');command('rResolve:1');check('wait');command('rLife');check('returnTrip');
 if(!guide.active()){
  p.age=deadline(lands().job);render();guide.draw('run');check('due');
  p.rank=1;render();guide.draw('choose');check('shape');
  p.rank=9;render();guide.draw('choose');check('cloud');
  p.age=31;render();guide.draw('choose');check('retireOpen');
  lands().job=null;area(0).n=[4,4,4,0,0,0];area(0).lv=4;area(0).shop=2;
  command('rAtlas');check('zone1');command('rAtlas');if(guide.active())bad.push(['zone1','repeated']);
 }
 return bad;
 })()`);if(problems.length)issues.push([w,h,problems]);
}
assert.deepEqual(issues,[]);console.log('Guide layout OK.',sizes.length,'viewports');
};
