'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function check(title,fn){
 test(title,()=>Function('assert',src+`
 S=fresh(0);build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 Object.assign(p,{age:60,rank:9,exp:165,limit:150,wit:0,apt:0,root:0,traits:[],events:[],money:30});
 Math.random=()=>.95;
 const resolve=()=>{while(p?.events.length){const opts=situation().opt;decide(opts.findIndex(o=>o.enable))}};
 (${fn.toString()})();
 `)(assert));
}
check('散修结丹后可接受邀请，合体入门也须履约，混元从后世起才可抽到',()=>{
 Object.assign(p,{age:55,rank:8,limit:90});
 Math.random=()=>.1;attempt(false,false,0);
 assert.equal(p.rank,9);assert(S.medals.includes(8));assert(!openItem('roots',11));
 assert.equal(Wander.invites().length,1);assert.match(situation().body,/拜师帖/);
 assert(!Wander.accept(0));resolve();const k=Wander.invites()[0];
 assert.equal(k,0);assert.equal(Arts.sheet().rep[k],0);
 Object.assign(p,{age:460,rank:25,limit:780,exp:32000});
 assert(Wander.accept(k));assert.equal(p.school,k);assert.equal(p.task,0);assert.equal(p.due,466);
 assert(!S.medals.includes(3));assert(!S.medals.includes(4));assert(!Wander.accept(1));
 resolve();assert(p.spells.some(i=>i<3));p.where=jobPlace[k];
 for(let i=0;i<3;i++){actOne(jobAct[k]);if(i<2)resolve()}
 assert.equal(p.task,3);assert(p.events.some(e=>e.type==='duty'));resolve();
 assert(S.medals.includes(3)&&S.medals.includes(8));assert(!openItem('roots',11,p.ach));assert(openItem('roots',11));
 finish('归隐山林');S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert(openItem('roots',11,p.ach));assert.equal(Wander.invites().length,0);assert(!p.wander);
});
check('主动拜师检查年龄、修为、声望、解锁和仇怨，不能补拿一纸负约',()=>{
 Object.assign(p,{age:30,rank:1,exp:18,bridge:true});
 const a=Arts.sheet();Arts.politics('visit',1);Arts.politics('visit',1);assert.equal(p.money,26);
 assert(!Wander.accept(1));p.age++;p.exp=17;assert(!Wander.accept(1));p.exp=18;
 assert(!Wander.accept(0));assert(!Wander.accept(3));assert(!Wander.accept(-1));
 a.enemy=1;a.feud=1;assert(!Wander.accept(1));Arts.politics('peace');assert(!Wander.accept(1));
 Arts.politics('visit',1);Arts.politics('visit',1);assert(Wander.accept(1));resolve();
 assert.equal(p.school,1);assert.equal(p.bridge,true);assert(!S.medals.includes(4));assert(!Wander.accept(1));
 p.age=39;birthday(false);assert(!p.events.some(e=>e.type==='exam'));
});
check('首次请帖保底、婉拒不重发、仍可自行申请；邀请遵守门派解锁和敌对关系',()=>{
 p.age=50;assert.equal(Wander.offer(),-1);birthday(true);const [k]=Wander.invites();assert.equal(k,2);
 assert.equal(Wander.offer(),-1);assert(Wander.decline(k));assert(!Wander.decline(k));
 assert.equal(Wander.offer(),-1);assert.equal(Wander.offer(true),-1);
 const a=Arts.sheet();a.feud=1;a.enemy=0;Math.random=()=>0;
 assert.equal(Wander.offer(true),1);assert.equal(Wander.offer(true),-1);
 p.ach=[4];assert.equal(Wander.offer(true),4);
 Arts.politics('visit',k);Arts.politics('visit',k);assert(Wander.accept(k));assert(!Wander.invites().length);
 assert.equal(Wander.offer(true),-1);
});
check('未结丹、普通小境界、破境失败都不会触发突破招揽，保留三次会试',()=>{
 for(const age of [30,40,50]){p.age=age-1;birthday(false);assert(p.events.some(e=>e.type==='exam'));p.events=[]}
 p.age=35;p.rank=8;p.limit=90;p.exp=165;assert.equal(Wander.offer(true),-1);
 attempt(false,false,0);assert.equal(p.rank,8);assert(!Wander.invites().length);
 p.hurt=0;p.events=[];Math.random=()=>.7;p.wit=100;p.calm=true;attempt(false,false,0);
 assert.equal(p.rank,9);assert.equal(Wander.invites().length,0);
 p.exp=target();Math.random=()=>.02;minor();assert(!Wander.invites().length);
});
check('云游分地累计，散修心得不与天劫心得混用，拜师后停止三种增益',()=>{
 Math.random=()=>.99;
 const go=(k,y)=>{p.where=k;for(let i=0;i<y;i++){actOne(5);resolve()}};
 go(0,2);go(1,1);assert(!Wander.learn(1));go(0,1);assert(Wander.learn(0));assert(!Wander.learn(2));
 go(0,5);assert.equal(Wander.points(Wander.data()),0);go(1,2);assert(Wander.learn(0));assert(!Wander.learn(0));
 for(let i=2;i<6;i++)go(i,3);
 assert.equal(Wander.points(Wander.data()),4);assert.equal(p.insights?.length||0,0);
 p.rank=12;p.age=92;p.events=[];const odds=risk().pct;
 assert(Wander.learn(1));assert(Wander.learn(1));assert.equal(risk().pct,odds+6);
 const attack=()=>{Arts.start(9);const d=p.duel;d.seed=124;const n=Arts.plan(d,0).dmg;p.duel=null;return n};
 const normal=attack();assert(Wander.learn(2));assert(Wander.learn(2));assert(attack()>normal);assert(!Wander.learn(2));
 const old=p.exp;go(1,1);assert.equal(p.exp,old+4);
 Arts.politics('visit',0);Arts.politics('visit',0);assert(Wander.accept(0));assert.equal(risk().pct,odds);
 assert.deepEqual([0,1,2].map(i=>Wander.skill(i)),[0,0,0]);assert(!Wander.learn(0));assert(Wander.valid(p));
});
check('在途旧档无须重开，按本世状态补帖一次，校验异常进度及未解锁的请帖',()=>{
 Object.assign(p,{age:465,rank:25,limit:780,exp:34000});assert(Wander.valid(p));Wander.offer();
 const snapshot=JSON.stringify(p);S.life=p=JSON.parse(snapshot);assert(Wander.valid(p));
 assert.equal(Wander.offer(),-1);assert.equal(JSON.stringify(p),snapshot);
 for(const bad of [{skill:[1,0,0]},{years:[3,3,3,3,3,4]},{mail:[0,0,0,1,0,0]},{mail:[0]},{skill:[-1,0,0]}]){
  assert(!Wander.valid({...p,wander:{...p.wander,...bad}}));
 }
});