'use strict';
// 在内存中用固定角色比较各档和各流派，避免读写玩家存档。
const test=require('node:test'),fs=require('node:fs'),assert=require('node:assert/strict');
const code=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function check(title,fn){
 test(title,()=>Function('assert','Math',code+`
 let seed=19;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
 function init(root=0,blood=0,spells=[],traits=[]){
  S=fresh(0);p=null;build(7);draft();
  Object.assign(S.draft,{blood,rolls:[[root,50,50,50]],choice:0,traits:[1,2,3]});begin();
  Object.assign(p,{spells,traits,age:35,rank:9,limit:150,money:100,herb:10,events:[],where:1});
 }
 function years(act,n){for(let j=0;j<n;j++){p.events=[];assert(actOne(act))}}
 function duel(id=1){
  assert(Arts.start(id));const d=p.duel;d.seed=254;d.enemy=d.max=10000;return d;
 }
 init();(${fn.toString()})();
 `)(assert,Object.create(Math)));
}
check('二十四灵根、二十四体质可解锁，四个旧位置与圆满条件不变',()=>{
 assert.deepEqual(D.blood.slice(0,4).map(x=>x[0]),['凡体','听潮灵体','焚心战体','夜明灵体']);
 assert.deepEqual(['roots','blood','traits'].map(collectionGoal),[12,4,24]);
 assert.equal(pool('blood').length,5);S.medals=indices(D.medals).map(i=>i+1);
 for(const k of ['blood','roots']){
  assert.equal(pool(k).length,24);assert.equal(new Set(D[k].map(x=>x[0])).size,24);
  const drawn=new Set();for(let i=0;i<12000;i++)drawn.add(k==='blood'?Innate.drawBody():draw('roots',1)[0]);
  assert.equal(drawn.size,24);
 }
 assert(D.blood.every(([n])=>n.endsWith('体')));
 p=null;S.life=null;draft();const body=S.draft.blood;roll();roll();roll();assert.equal(S.draft.blood,body);
});
check('所有灵根与体质组合均可修行、出招与读档。六色基础收益严格递增',()=>{
 const bins=new Map();
 for(let r=0;r<24;r++)for(let b=0;b<24;b++){
  init(r,b,[4]);let before=JSON.stringify(S),prev=seed;
  const v=forecast(0);assert.deepEqual(JSON.stringify(S),before);assert.equal(seed,prev);
  years(0,1);assert.equal(v.exp,p.exp);assert.equal(100+v.silver,p.money);
  const d=duel();assert(Arts.act(d,7));assert(Arts.valid(p));assert(Number.isInteger(d.loss)&&d.loss>0);
  if(b===0)bins.set(D.roots[r][1],Innate.power());
 }
 assert.deepEqual([...bins.values()],[0,2,4,7,10,14]);
 for(let i=1;i<6;i++)assert(Innate.grade('spells',[3,1,0,5,2,17][i])>Innate.grade('spells',[3,1,0,5,2,17][i-1]));
});
check('同样的叠浪接霜渡，绿水、蓝水木、紫冰、橙月华、红混元水道伤害逐档提高',()=>{
 let last=0;
 for(const r of [0,3,6,8,19,11]){
  init(r,0,[4]);p.pathway=1;
  const d=duel();const a=Arts.plan(d,7);Arts.act(d,7);
  if(r)assert.equal(d.water,4);
  const sum=a.dmg+Arts.plan(d,8).dmg;
  assert(sum>last,[r,last,sum].join(' '));last=sum;
 }
});
check('升级不丢成色，18 种新词条跨档无重叠，旧装备保留原始固定数值',()=>{
 for(let id=0;id<18;id++){
  for(let q=1;q<6;q++){
   assert(Affix.value(q-1,[id,100])<Affix.value(q,[id,0]),Affix.names[id]);
   for(let n=0;n<=100;n++)assert(Affix.value(q,[id,n])>Affix.value(q-1,[id,n]));
  }
 }
 assert.deepEqual([0,1,2,3,4,5].map(i=>Affix.value(0,[i,-1])),[12,80,30,9,7,8]);
});
check('修炼预览不花银两、不触发随机事件，借命、采霞和花钱功法分别启停',()=>{
 init(0,0,[12,0,18,4]);p.apt=0;
 const before=JSON.stringify(S);assert.equal(forecast(0).exp,8);assert.equal(forecast(2).silver,-1);
 assert.equal(JSON.stringify(S),before);assert(!Practices.active(12));
 Practices.toggle(0);Practices.toggle(4);assert.equal(forecast(0).exp,3);assert.equal(forecast(2).silver,0);
 p.money=0;assert.equal(forecast(0).exp,2);p.money=20;Practices.toggle(18);assert.equal(forecast(0).silver,0);
 Practices.toggle(12);assert.equal(forecast(0).loss,2);years(0,1);assert.equal(p.cut,2);
 assert.equal(forecast(0).loss,0);assert(!Practices.toggle(12));
});
check('白行脚、绿百工、蓝夺运的谋生收益，渡忘川的倍率和分水术的费用',()=>{
 const values=[19,6,13].map(id=>{init(0,0,[id]);years(1,12);return p.money-136});
 assert.deepEqual(values,[12,36,48]);
 for(const rate of [1,16,128,1024]){
  init(0,0,[17]);p.apt=0;p.roots.pace=100*rate;p.bonds[0]=4;queue('wish',0);decide(1);assert.equal(p.exp,6*rate);
 }
 init(0,0,[5]);p.age=30;p.money=3;queue('exam',1,2);assert.match(situation().opt[0].hint,/3 两.*守住/);decide(0);
 assert(p.bridge);assert.equal(p.money,0);
 init(8,0,[5]);bridge();assert(p.bridge);assert.equal(p.money,100);
});
check('磨锋只计直接攻击，破甲增伤不被固守吃掉，万法三层均可达',()=>{
 init(0,0,[2,14,19],[31]);p.inherit=14;assert.equal(Fate.schools(),3);assert.equal(Fate.bonus(),15);
 const a=Arts.sheet();a.sub=[14];const d=duel();Arts.act(d,4);assert.equal(d.nextStrike,30);
 Arts.act(d,1);assert.equal(d.attacks,1);assert.equal(d.nextStrike,30);Arts.act(d,0);
 assert.equal(d.nextStrike,0);assert.equal(d.attacks,2);const boosted=Arts.plan(d,0).dmg;
 d.attacks=1;assert(boosted>Arts.plan(d,0).dmg);
});
check('体质专长分别作用于炼丹、破境、寿元、传功、护盾、挡死劫与战斗复生',()=>{
 init(0,19);assert.deepEqual(makeCost(3),[2,6]);p.rank=12;const alchemy=risk(true).pct;p.blood=0;assert.equal(alchemy-risk(true).pct,7);
 init(0,22);gain('spells',3);assert.equal(Arts.sheet().exp[3],3);assert.equal(Innate.longevity(),16);
 init(0,17);let d=duel();assert(d.extra>=Math.floor(d.hero*.2));
 init(23,21);assert(risk().shield);Fate.saveDeath();assert(risk().shield);Fate.saveDeath();assert(!risk().shield);
 init(0,21);d=duel(7);d.hp=1;d.treasure=true;Arts.act(d,0);assert(d.reborn&&d.hp>0);
 d.hp=1;Arts.act(d,0);assert.equal(d.result,'lost');
});
check('途中角色继续走 430 或 470 点元婴门槛，以后入世改用 620 点',()=>{
 assert.equal(target(12),620);delete p.trainingEra;assert.equal(target(12),470);delete p.newCore;assert.equal(target(12),430);
 assert.equal(target(8),165);assert.equal(target(16),1560);assert.equal(target(35),2100000);
});
check('带小数会心和饮血的所有成色都能保存战力，归山后峰值仍可读',()=>{
 const a=Arts.sheet();a.slots=[0,-1];
 for(let q=0;q<6;q++)for(let r=0;r<=100;r++){
  const lines=[[4,r],[8,r],[13,r],[14,r]].slice(0,[1,2,2,3,4,4][q]);
  a.bag=[{kind:0,lv:0,mod:4,quality:q,lines}];
  assert(Number.isInteger(Growth.tally()));
  assert(Growth.valid(JSON.parse(JSON.stringify(S))));
 }
 finish('归隐山林');assert(Growth.valid(JSON.parse(JSON.stringify(S))));
});
