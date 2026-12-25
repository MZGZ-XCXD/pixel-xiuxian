'use strict';
const assert=require('node:assert/strict');
module.exports=async function wander(page,snapshot){
 const run=s=>page.evaluate(s),click=a=>page.locator('[data-a="'+a+'"]').last().click({timeout:7200});
 const initial=page.viewportSize();
 const start=async(age,rank,tips=false)=>run(`(()=>{
 guide.skip();S=fresh();p=null;gotoMap();panel='';Adventure.reset();build(7);draft();
 S.draft.traits=S.draft.offers.slice(0,3);S.draft.name='秦不渡';begin();S.tips=${tips?'["life","shape","retireOpen","cloud","riverEntry","schoolOpen","menuclans"]':'["*"]'};
 Object.assign(p,{age:${age},rank:${rank},limit:${rank>12?780:150},exp:${rank>=25?32100:180},events:[],traits:[],money:45,apt:0,spouse:[]});
 if(p.rank>=9)medal(8);save();render(true)})()`);
 const fit=async label=>{
  const issues=await run(`Array.from(document.querySelectorAll('.inventory,.modal,.inside,.xcard,.xgrid,.roamPlaces,.letters,.xrow,.xline,.schoolRules,.tourCard,.inventory button,.modal button,.lifeGoal,.practice')).filter(e=>e.clientWidth>0&&e.scrollWidth>e.clientWidth+3).map(e=>[e.className,e.dataset.a,e.clientWidth,e.scrollWidth])`);
  assert.deepEqual(issues,[],label+' '+JSON.stringify(issues));
 };
 const screens=[[320,568],[390,844],[568,320],[844,390],[768,1024],[1440,900]];
 await start(460,25,true);await click('depart');
 assert.equal(await run('document.querySelector("#tour")?.dataset.key'),'newPost');
 await page.locator('.guideActions [data-guide=go]').click();
 assert.equal(await run('document.querySelector("#tour")?.dataset.key'),'schoolPost');await run("guide.skip();S.tips=['*'];save()");
 const k=await run("Wander.invites()[0]");assert(k>=0&&k<=2);
 const other=await run("Wander.invites().slice()");
 for(const [width,height] of screens){
  await page.setViewportSize({width,height});await fit('clans '+width);
  await run("command('applySchool:"+k+"')");assert.equal(await run('panel'),'schoolInvite');await fit('invite '+width);
  assert.match(await page.innerText('.modal'),/普通弟子/);
  if(width===1440&&snapshot)await page.screenshot({path:snapshot});
  await run("command('close')");
 }
 await page.reload({waitUntil:'load',timeout:100000});await click('depart');
 assert.deepEqual(await run('Wander.invites()'),other);
 await click('xclans');await page.locator('.letters button').first().click();
 await click('joinSchool:'+k);
 assert.deepEqual(await run('[p.school,p.due,p.task,S.medals.includes(8),p.events[0]?.type]'),[k,466,0,true,'learn']);
 await click('choose:0');
 assert.match(await page.innerText('.life'),/师门之约/);
 await run('p.where=jobPlace[p.school];render()');
 await click('act:'+await run('jobAct[p.school]'));await click('years:3');await click('run');
 assert(await run("p.task===3&&S.medals.includes(3)&&openItem('roots',11)&&!openItem('roots',11,p.ach)"));
 await start(35,5);await click('depart');await click('xclans');
 const apply='applySchool:1';assert(await page.locator('[data-a="'+apply+'"]').isDisabled());
 await click('xvisit:1');await click('xvisit:1');await click(apply);await click('close');assert.equal(await run('p.school'),-1);
 await click(apply);await click('joinSchool:1');assert.equal(await run('p.school'),1);
 await start(63,9);await page.setViewportSize({width:390,height:844});await click('depart');await click('xclans');
 const j=await run('Wander.invites()[0]');await page.locator('.letters button').first().click();await click('declineSchool:'+j);
 assert.equal(await run('Wander.invites().length'),0);await click('xback');await click('act:5');await click('years:3');await click('run');
 assert.equal(await run('Wander.points(Wander.data())'),1);
 await click('xclans');await click('xwild:0');assert.equal(await run('Wander.skill(0)'),1);
 await page.reload({waitUntil:'load',timeout:100000});await click('depart');assert.deepEqual(await run('[Wander.skill(0),Wander.invites().length,p.school]'),[1,0,-1]);
 await page.setViewportSize(initial);
 console.log('Wander OK. Six layouts, first letter, tips, defer, accept, school duty, achievement, visits, decline, travel and reload.');
};