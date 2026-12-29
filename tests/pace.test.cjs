'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const code=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function check(name,fn){
 test(name,()=>Function('assert',code+`
  S=fresh(0);build(7);const g=Growth.get();
  const start=()=>{S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin()};
  (${fn.toString()})();
 `)(assert));
}
check('九境三十六阶按固定门槛递增，地图与世数不改变门槛',()=>{
 start();
 const costs=Array.from({length:36},(_,i)=>target(i));
 assert.deepEqual(costs.filter((_,i)=>i%4===0),[9,54,165,620,2150,9500,44800,220000,1120000]);
 assert.equal(costs.at(-1),3000000);assert.equal(target(36),3000000);
 assert(costs.every((x,i)=>i===0||x>costs[i-1]));
 area(0).n=[3,0,1,0,0,0];finish('归隐山林');start();
 assert.deepEqual(costs,costs.map((x,i)=>target(i)));
});
check('首世闭关三年能炼气，原有寿元、服丹、静心和失败惩罚仍生效',()=>{
 start();Object.assign(p,{root:0,blood:0,traits:[],apt:0,wit:0});Math.random=()=>0.6;
 assert.equal(Growth.current(),100);assert.equal(run(0,3),3);assert(ready());
 while(p.events.length)decide(situation().opt.findIndex(o=>o.enable));
 attempt(false,false,0);assert.equal(p.rank,1);assert.equal(p.limit,60);
 Object.assign(p,{age:101,rank:12,exp:620,events:[],limit:150});
 assert.equal(risk(true,true).pct,86);assert.equal(risk().loss,63);
 const old=p.exp;p.exp=target()-1;assert(!ready());p.exp=old;
 Math.random=()=>0.9;attempt(false,false,0);assert(p.hurt);assert.equal(p.fails,1);
});
check('归山只算一次，关掉自动投入也能提速，修习与四处扩建分开累计',()=>{
 start();finish('归隐山林');
 assert.equal(S.end.dao,3);
 assert.equal(S.end.growth.nextRate,104);
 assert.equal(Growth.pace().home,3);
 assert.equal(Growth.pace().rate,104);
 S.res[2]+=100;collect(7200000);assert.equal(Growth.pace().home,3);
 assert.equal(Growth.train(1,3),3);assert.equal(Growth.pace().rate,109);
 assert(Growth.expand(0));assert.equal(Growth.pace().built,2);
 g.build=[1,2,3,4];assert.equal(Growth.pace().built,40);
 assert.equal(Growth.pace().points,46);assert.equal(Growth.train(0,2),2);
 assert.equal(Growth.pace().rate,212);
});
check('八十世外的宗谱仍可折算，归山道痕最多计三百点，倍率封顶后聚气、聚灵阵另算',()=>{
 const tree=lineage();tree.elders=Array.from({length:90},(_,i)=>({dao:3,no:i+1}));
 S.count=90;assert.equal(Growth.pace().home,270);
 tree.elders.push(...Array.from({length:20},(_,i)=>({dao:7,no:i+91})));
 assert.equal(Growth.pace().home,300);
 g.xp.fill(480);g.build.fill(12);start();
 assert.equal(Growth.current(),188416);assert(Growth.valid(S));
 const fake=structuredClone(S);fake.life.roots.pace++;assert(!Growth.valid(fake));
});
check('当世速度固定，小数结转，途中投资与自动投入只在下世生效',()=>{
 g.xp[3]=3;start();assert.equal(Growth.current(),104);
 S.res[2]=106;Growth.train(3,10);assert.equal(Growth.current(),104);
 const exp=p.exp;Growth.speed(24);assert.equal(p.exp,exp);assert.equal(p.extraExp,96);
 Growth.speed(1);assert.equal(p.exp,exp+1);assert.equal(p.extraExp,0);
 g.auto=true;finish('归隐山林');const r=S.end.growth;
 assert.equal(S.res[2],72);assert.equal(r.startRate,104);assert.equal(r.spent,27);
 assert.equal(r.nextRate,Growth.pace().rate);start();assert.equal(Growth.current(),r.nextRate);
});
check('留在旧世的角色保留旧门槛和倍率，归山后换到新规',()=>{
 g.xp[1]=160;start();delete p.roots.pace;
 for(const curve of [undefined,8,16,24]){
  p.curve=curve;assert(Growth.valid(S));assert.equal(target(32),Math.round(1680*(1+(curve||0)/100)));
  assert.equal(Growth.current(),120);assert.equal(target(8),120);
 }
 finish('归隐山林');start();assert.equal(target(8),165);assert(Growth.current()>120);
});
check('成长后能按行动完整经历九境并通过天劫，前尘录不会重复发放加成',()=>{
 g.xp[1]=480;Math.random=()=>0.01;start();
 const ranks=new Set();
 for(let i=0;p&&i<3000;i++){
  ranks.add(p.rank);
  if(p.duel){while(!p.duel.result)Arts.act(p.duel,Arts.auto(p.duel));Arts.settle()}
  else if(p.events.length)decide(situation().opt.findIndex(t=>t.enable));
  else if(ready())attempt(false,false,1);
  else run(p.rank>=9?5:p.money?0:1,1);
 }
 assert.equal(S.end.reason,'渡尽天劫');assert.equal(S.end.rank,36);assert(ranks.size>=36);
 assert.equal(Growth.pace().home,S.end.dao);assert.equal(Growth.pace().home,S.first.dao);
});
