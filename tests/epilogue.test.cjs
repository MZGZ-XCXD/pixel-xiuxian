'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=['content','engine','arts','realms','growth','paths','epilogue'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function check(name,fn){
 test(name,()=>Function('assert',src+`
  S=fresh(0);build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
  const g=Growth.get(),plan=k=>Epilogue.plans().find(v=>v[0]===k)?.join(' ')||'';
  (${fn.toString()})();
 `)(assert));
}
check('五类结局均有独立旁白，回看使用结算时的经历',()=>{
 const base={age:173,rank:12,spouse:[2],school:0,river:1,no:1};
 const text=['归隐山林','寿元耗尽','身死道消','留在人间','渡尽天劫'].map(reason=>Epilogue.story({...base,reason}).join(''));
 assert.equal(new Set(text).size,5);
 assert.match(text[2],/元婴.*祝惊弦.*守桥.*金丹大圆满/);assert.match(text[4],/天门.*桥/);
 assert.doesNotMatch(text[3],/飞升/);
 const old={...base,age:19,rank:0,reason:'身死道消',school:-1,river:0,spouse:[]};
 assert.match(Epilogue.story(old).join(''),/炼气.*凡人/);
 for(const school of [-1,0,1,2,3,4,5]){
  const note=Epilogue.story({...old,age:69,school}).join('');
  if(school>=0)assert(note.includes(D.schools[school][0]));
 }
 for(const [i,f] of D.friends.entries())assert(Epilogue.story({...base,spouse:[i],reason:'归隐山林'}).join('').includes(f[0]));
 const row={...base,spouse:[2,0],reason:'归隐山林'},history=Epilogue.story(row);
 assert.match(history.join(''),/祝惊弦、温照棠/);S.count=99;g.xp.fill(480);
 assert.deepEqual(Epilogue.story(JSON.parse(JSON.stringify(row))),history);
});
check('结算先算主修与自动投入，再预告下一个五级目标，满级时跳过',()=>{
 g.xp[3]=72;g.auto=true;S.res[2]=73;p.rank=0;finish('归隐山林');
 assert.equal(S.res[2],72);assert.match(plan('jade'),/剑道.*10 级.*4 点进度.*追击/);
 g.xp[3]=480;assert.match(plan('jade'),/术法/);g.xp.fill(480);assert.equal(plan('jade'),'');
});
check('机缘从真实成就条件筛选。差多项和已解锁的不再推荐，后世只承诺机会',()=>{
 S.medals=[1,4];assert.match(plan('cup'),/雷灵根.*师门三载.*有机会/);
 S.medals.push(3);assert.doesNotMatch(plan('cup'),/雷灵根/);
 S.medals=[];assert.doesNotMatch(plan('cup'),/幽冥灵根|混元灵根|雷灵根/);
 S.medals=indices(D.medals).map(i=>i+1);assert.equal(plan('cup'),'');
});
check('区分传世库已选和收起的两件装备，塔层、首领和未完山河按存档显示',()=>{
 g.floor=4;g.relics=[{kind:2},{kind:7}];g.wear=[true,false];
 assert.match(plan('sword'),/自动带上「奔雷剑」.*「赤铜铠」还在库里/);
 assert.match(plan('peak'),/第 5 层.*首领/);g.floor=5;assert.doesNotMatch(plan('peak'),/首领/);
 takeQuest(0,0);lands().job.stage=3;finish('归隐山林');const data=JSON.stringify(S);
 assert.match(plan('scroll'),/白芦水乡.*22 岁/);Epilogue.plans();assert.equal(JSON.stringify(S),data);
});
check('白芦渡连续助人三年，所有灵根可得引流，水木双灵根反复积累额外修为和灵草',()=>{
 const results=[];
 const snap=JSON.stringify(S);
 for(const root of [0,6]){
  S=JSON.parse(snap);p=S.life;Object.assign(p,{root,blood:0,apt:0,where:0,traits:[]});
  const steps=n=>{for(let i=0;i<n;i++){assert(actOne(2));p.events=[]}};
  steps(2);assert(!skill(2));steps(1);assert(skill(2));
  const extra=[p.exp,p.herb];actOne(1);p.events=[];steps(3);
  results.push([...extra,p.exp,p.herb]);
 }
 assert.deepEqual(results[1].map((v,i)=>v-results[0][i]),[1,1,2,2]);
});
