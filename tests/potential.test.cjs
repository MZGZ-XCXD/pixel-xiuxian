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
check('先天九个临界值分档，破百后每点折半，三项收益单调不减',()=>{
 for(let i=0;i<3;i++){
  const labels=[1,20,40,60,80,95,100,101].map(x=>Potential.grade(i,x));
  assert.equal(new Set(labels).size,8);assert.equal(Potential.grade(i,150),labels.at(-1));
 }
 assert.equal(Potential.grade(2,99),'天命所归');assert.equal(Potential.grade(0,100),'万古奇才');
 let old;
 for(let n=0;n<=150;n++){
  p.apt=p.wit=p.luck=n;
  const h=Arts.stats(),r=risk(),vec=[h.atk,h.hp,h.magic,h.crit,Fate.rate(),r.mod,-r.death,Potential.rare(n)];
  if(old)assert(vec.every((v,i)=>v>=old[i]));
  old=vec;
 }
 assert.equal(Potential.value(150),125);assert.equal(Potential.speed(),62.5);
});
check('100 点分别兑现修炼、攻击、气血、破境、法强、暴击与死劫减免',()=>{
 p.rank=12;p.apt=p.wit=p.luck=0;const base=Arts.stats(),before=risk();
 p.apt=100;assert.equal(Fate.rate(),150);assert.equal(Arts.stats().hp,Math.floor(base.hp*1.2));assert.equal(Arts.stats().atk,Math.floor(base.atk*1.15));
 p.wit=100;assert.equal(risk().pct,before.pct+10);assert.equal(Arts.stats().magic,Math.floor(base.magic*1.2));
 p.luck=100;assert.equal(Arts.stats().crit,base.crit+10);assert.equal(risk().death,before.death*.75);
 assert.equal(Potential.boon(100),30);assert.equal(Potential.rare(100),37.5);
 p.exp=0;p.extraExp=0;Fate.award(100);assert.equal(p.exp,150);
});
check('每个大境界只给一次培养，跨境、满值、存档与新一世互不串用',()=>{
 p.rank=0;assert(!Potential.train(0));
 p.rank=1;p.apt=99;const age=p.age;assert(Potential.train(0));assert.equal(p.apt,104);
 p.rank=4;assert(!Potential.train(2));p.rank=5;assert.equal(Potential.left(),1);
 p.luck=149;assert(Potential.train(2));assert.equal(p.luck,150);p.rank=36;
 assert.equal(Potential.left(),7);assert(!Potential.train(2));assert(!Potential.train(3));
 assert.equal(Potential.left(JSON.parse(JSON.stringify(p))),7);
 queue('trip',2);assert(!Potential.train(0));decide(1);duel();assert(!Potential.train(0));p.duel=null;
 assert.equal(p.age,age);finish('归隐山林');S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert.equal(Potential.left(),0);assert(!p.trained);assert(!p.pet);
});
check('功法分卷保留零头，换卷不会转移收益，满熟练度才入传承',()=>{
 init(0,0,[1,2]);const a=Arts.sheet();p.wit=50;
 Arts.improve();assert.equal(a.exp[1],1);assert.equal(a.insight[1],100);
 Arts.setManual(2,true);Arts.improve();assert.equal(a.exp[2],1);assert.equal(a.insight[1],100);
 Arts.setManual(1,true);Arts.improve();assert.equal(a.exp[1],3);assert.equal(a.insight[1],0);
 p.wit=100;Arts.improve();assert.equal(a.exp[1],5);p.wit=150;
 for(let i=0;i<3;i++)Arts.improve();assert.equal(a.exp[1],10);assert.equal(a.insight[1],0);assert(S.inscriptions.includes(1));
 assert(Arts.valid(p));a.insight[1]=200;assert(!Arts.valid(p));
});
check('同一批三万枚掉落种子，个人气运与宗门福缘独立升品，最高红品',()=>{
 let low=0,high=0,extra=0;
 for(let seed=0;seed<30000;seed++){
  const a=Affix.drop(seed,null,0,0,0),b=Affix.drop(seed,null,0,0,100),c=Affix.drop(seed,null,0,60,100);
  assert.equal(a.kind,b.kind);assert(a.quality<=b.quality&&b.quality<=c.quality);
  low+=a.quality;high+=b.quality;extra+=c.quality-b.quality;
  assert(Affix.drop(seed,null,36,60,150).quality<=5);
 }
 assert(Math.abs(low/30000-.25)<.01);assert(Math.abs(high/30000-.375)<.01);assert(Math.abs(extra/30000-.3)<.01);
});
check('奇遇生成后不再掷点，领取一次后不可重复，气运决定额外选项',()=>{
 for(const luck of [10,100]){
  init();p.age=18;p.luck=luck;p.trips=[0];Math.random=()=>.29;birthday(true);
  const opt=luck===10?2:3;assert.equal(situation().opt.length,opt);
  Math.random=()=>.99;assert.equal(situation().opt.length,opt);if(opt===3){decide(2);assert.equal(p.apt,52);assert(!p.events.length)}
 }
});
check('首战空手，取胜领宝后须携带，未救狐狸不能助战，救下后每战一次',()=>{
 p.age=23;p.rank=1;p.pet=false;const a=Arts.sheet();assert.deepEqual(a.owned,[]);
 Arts.forge('equip',2);queue('trial',0);decide(0);const d=p.duel;
 assert.equal(d.charm,-1);assert(!Arts.useTreasure(d));assert(!Arts.aid(d,'pet'));assert(Arts.valid(p));
 d.result='won';assert(Arts.settle());assert(Arts.sheet().owned.includes(2));assert.equal(a.charm,-1);
 Arts.forge('equip',2);queue('trip',1);const money=p.money;decide(0);assert(p.pet);assert.equal(p.money,money-2);
 Arts.start(1);assert.equal(p.duel.charm,2);assert(Arts.aid(p.duel,'pet'));assert(!Arts.aid(p.duel,'pet'));assert(Arts.useTreasure(p.duel));assert(!Arts.useTreasure(p.duel));
});
