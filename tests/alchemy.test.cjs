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
 function stock(){
  p.money=p.herb=500;p.rank=29;p.limit=1100;p.alchemy.mat.fill(50);p.ach=indices(D.medals).map(i=>i+1);
 }
 function drink(id,high=false){assert(Alchemy.make(id,high),'make '+id);assert(Alchemy.take(id),'drink '+id)}
 init();stock();(${fn.toString()})();
 `)(assert,Object.create(Math)));
}
check('五十丹依次检查普通与上品、成本、药效、丹谱、存档，战利品不能炼制',()=>{
 const list=D.formulas;
 assert.equal(list.length,50);assert.equal(new Set(list.map(r=>r.name)).size,50);assert.equal(D.pills.length,50);
 assert.equal(list.filter(r=>r.enemy!=null).length,8);assert.equal(collectionGoal('pills'),9);
 for(const r of list)for(const best of [false,true]){
  const id=r.id;init(0,0,[1]);stock();
  if(id<9)p.rank=id*4;
  if(r.enemy!=null){assert(!Alchemy.make(id,best));continue}
  const a=p.alchemy;
  if(best){if(!r.up)continue;assert(!Alchemy.make(id,true));discover('pills',id)}
  assert(Alchemy.make(id,best),'cannot make '+id);
  assert.equal(p.herb,500-r.h);assert.equal(p.money,500-r.m);
  assert.equal(a.mat[4],50-Number(best));if(r.mat>=0)assert.equal(a.mat[r.mat],49);
  assert.equal(p.pills[id],1);assert(S.book.pills.includes(id));assert.equal(Alchemy.fine(id),best);
  const n=r.v+(best?r.up:0);
  if(id<9){
   assert.equal(Alchemy.breakBonus(id),n);
   assert.equal(risk(true).pct,Math.min(98,risk().pct+n));assert(!Alchemy.take(id));
   p.exp=target();Math.random=()=>0;attempt(true,false,0);assert.equal(p.rank,id*4+1);
  }else{
   p.hurt=5;
   const target=id>=40?Alchemy.targets(r)[0]:-1;
   assert(Alchemy.take(id,target),'cannot take '+id);
   if(r.kind==='stat')assert.equal(p[Potential.keys[r.extra]],50+n);
   if(r.kind==='life')assert.equal(p.limit,1100+n);
   if(r.kind==='heal')assert.equal(p.hurt,Math.max(0,5-n));
   if(r.kind==='study')assert.equal(Arts.sheet().exp[1],n);
   if(Alchemy.acts[r.kind]!=null)assert.equal(a.aura.left,r.extra);
   if(Alchemy.combat.includes(r.kind)){
    const d=duel(1);assert.equal(Alchemy.effect(d,r.kind),n);assert(Arts.valid(p));
   }
   if(r.kind==='roots')assert.equal(p.root,target);
   if(r.kind==='blood')assert.equal(p.blood,target);
  }
  assert.equal(a.used[id],1);assert.equal(p.pills[id],0);assert(!a.high[id]);assert(Alchemy.valid(p));
 }
});
check('材料和境界缺一不可，丹霞圣体、旧药囊节省材料，药引和丹砂各扣一次',()=>{
 p.rank=0;assert(!brew(17));p.rank=9;p.blood=19;p.gear=[4];
 assert.deepEqual(makeCost(0),[1,0]);assert.deepEqual(makeCost(17),[1,2]);
 p.alchemy.mat[0]=0;const before=JSON.stringify(p);assert(!brew(17));assert.equal(JSON.stringify(p),before);
 p.alchemy.mat[0]=2;assert(brew(17));p.alchemy.mat[4]=0;assert(!Alchemy.make(17,true));
 p.alchemy.mat[4]=1;assert(Alchemy.make(17,true));assert.equal(p.alchemy.mat[0],0);assert.equal(p.alchemy.mat[4],0);
 assert(Alchemy.take(17));assert.equal(p.apt,53);assert(Alchemy.take(17));assert.equal(p.apt,55);assert(!brew(17));
});
check('属性丹按品种、单项三枚十二点、全类六枚和属性上限分别约束',()=>{
 drink(17);drink(20);drink(23);
 assert.equal(p.apt,62);assert(!brew(17));assert.equal(Alchemy.count('stat',0),3);
 drink(18);drink(18,true);drink(21);assert.equal(Alchemy.count('stat'),6);
 assert(!brew(19));p.pills[19]=1;assert(!Alchemy.take(19));
 init();stock();p.wit=149;drink(24);assert.equal(p.wit,150);assert.equal(p.alchemy.gain[1],1);assert(!brew(18));
 init();stock();for(const id of [17,20,23]){discover('pills',id);drink(id,true)}
 assert.equal(p.apt,62);assert.equal(p.alchemy.gain[0],12);
});
check('延寿补入下一境，合计三枚三十年，归山清零，丹谱跨世保留',()=>{
 drink(26);assert(!brew(26));drink(27);drink(28);assert.equal(p.limit,1116);assert(!brew(29));
 p.rank=12;p.exp=target();Math.random=()=>0;attempt(false,false,0);assert.equal(p.limit,256);
 finish('归隐山林');S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert.equal(p.limit,60+Innate.longevity()+Growth.boon('years'));assert(S.book.pills.includes(26));
 assert.deepEqual(p.alchemy,Alchemy.fresh());assert(p.pills.every(x=>x===0));
 stock();for(const i of [30,29]){discover('pills',i);drink(i,true)}
 assert.equal(p.alchemy.life,30);assert.equal(p.limit,1130);assert(!brew(26));
});
check('只有真实行程累计药引，换地点不中断，预览不扣药效，行程丹不叠加',()=>{
 for(const [i,[,w,act,n]] of D.ingredients.entries()){
  if(act<0)continue;
  init();stock();p.where=Math.max(0,w);
  for(let j=0;j<n-1;j++)years(act,1);
  const before=JSON.stringify(p.alchemy);forecast(act);forecast(act);assert.equal(JSON.stringify(p.alchemy),before);
  if(w>=0){p.where=(w+1)%6;years(act,1);p.where=w}
  assert.equal(p.alchemy.mat[i],50);years(act,1);assert.equal(p.alchemy.mat[i],51);
 }
 init();stock();drink(12);assert(brew(9));assert(!Alchemy.take(9));const h=p.herb;
 assert.equal(forecast(6).herbs,3);assert.equal(p.herb,h);assert.equal(p.alchemy.aura.left,6);
 years(1,1);assert.equal(p.alchemy.aura.left,6);years(6,6);assert.equal(p.alchemy.aura,null);
 p.events=[];const rate=Fate.rate(0,1);assert(Alchemy.take(9));assert.equal(Fate.rate(0,1),rate+15);
 years(0,8);assert.equal(Fate.rate(0,1),rate);
});
check('改换根骨需要已解锁的候选，不能越级、反复服用或失去最后的寿元',()=>{
 assert(brew(40));assert(brew(41));assert(!Alchemy.take(40,11));
 assert(Alchemy.take(40,Alchemy.targets(D.formulas[40])[0]));assert(!Alchemy.take(41,1));
 init(0,14);stock();p.age=1099;assert(!Alchemy.targets(D.formulas[41]).includes(13));
 p.age=29;const alt=Alchemy.targets(D.formulas[41]).find(n=>!Innate.longevity(n));
 assert(brew(41));assert(Alchemy.take(41,alt));assert.equal(p.limit,1092);
});
check('斗法丹只影响下一战，切磋不扣，撤退不返还，改写伤害与护盾',()=>{
 let d=duel(9);p.duel=null;drink(34);const a=p.alchemy;assert(a.combat);
 d=duel(9);assert(!d.medicine);d.result='left';Arts.settle();assert(a.combat);
 d=duel(1);const buff=Arts.plan(d,0).dmg;assert(!a.combat);assert(!Alchemy.take(35));assert(Alchemy.valid(p));
 d.result='left';Arts.settle();d=duel(1);assert(Arts.plan(d,0).dmg<buff);d.result='left';Arts.settle();
 drink(36);d=duel(1);assert.equal(d.extra,Math.ceil(d.hero*.2));assert(Arts.valid(p));
});
check('八种专属丹锁定来源，首胜发奖，切磋、重战、失败、撤出与塔层不发',()=>{
 for(const r of D.formulas.filter(r=>r.enemy!=null)){
  init();stock();const fight=()=>{if(r.enemy>=9)assert(Growth.climb(r.enemy-8,0));else assert(Arts.start(r.enemy));return p.duel};
  for(const how of ['lost','left','won','won']){
   const d=fight();d.result=how;const hint=Alchemy.spoils(d);assert.equal(!!hint,how==='won'&&!p.pills[r.id]);
   assert(Arts.settle());assert(!Arts.settle());
  }
  assert.equal(p.alchemy.mat[6],51);assert.equal(p.pills[r.id],1);assert(S.book.pills.includes(r.id));
  assert(Alchemy.take(r.id));assert(Alchemy.valid(p));
  if(r.id===47)assert.equal(p.alchemy.aura.left,30);
 }
 init();stock();assert(Growth.climb(0,0,1));p.duel.result='won';Arts.settle();assert(Arts.start(9));p.duel.result='won';Arts.settle();assert.equal(p.alchemy.mat[6],50);
});
check('还魂丹在其他保护之后兜底一次，突破和战斗的两种保命效果互不借用',()=>{
 p.traits=[16];p.pills[49]=1;assert(Alchemy.take(49));assert(risk().shield);
 Fate.saveDeath();assert(p.alchemy.ward);assert(risk().shield);
 Fate.saveDeath();assert(!p.alchemy.ward);assert(!risk().shield);assert.equal(p.hurt,1);
 p.pills[48]=1;assert(Alchemy.take(48));const d=duel(8);d.hp=1;d.rank=36;d.round=1;d.extra=0;
 assert(Arts.act(d,0));assert(d.risen&&d.hp>0);assert(!p.alchemy.ward);
});
check('人间篇仍需九种原破境丹，新药不顶替旧丹，额外收集不抬高目标',()=>{
 S.book.pills=indices(D.pills).slice(9);assert.equal(collectionCount('pills'),0);
 for(let i=0;i<9;i++)discover('pills',i);assert.equal(collectionCount('pills'),9);assert.equal(collectionGoal('pills'),9);
});
