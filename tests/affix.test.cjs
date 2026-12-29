'use strict';
const fs=require('node:fs'),test=require('node:test'),assert=require('node:assert/strict');
const engine=['content','engine','arts','realms','growth','paths'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
function check(title,fn){
 test(title,()=>Function('assert','Math',engine+`
 let rng=23;
 Math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
 function start(traits=[]){
  S=fresh(0);p=null;build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
  Object.assign(p,{traits,events:[],rank:0,age:16,exp:0,root:0,blood:0,money:50,wit:0,apt:0,luck:0});
 }
 start();
 const years=(act,n)=>{for(let j=0;j<n;j++){p.events=[];assert(actOne(act))}};
 (${fn.toString()})();
 `)(assert,Object.create(Math)));
}
check('九选三有通用选项，成就解锁全部六十项，重掷不换天赋',()=>{
 assert.equal(D.traits.length,60);assert.equal(pool('traits').length,42);
 assert(!openItem('traits',23));assert(!openItem('traits',59));
 S.medals=indices(D.medals).map(i=>i+1);assert.equal(pool('traits').length,60);
 const all=new Set;
 for(let i=0;i<2000;i++){
  const list=Fate.offers();
  assert.equal(new Set(list).size,9);assert(list.filter(id=>Fate.general.has(id)).length>=2);
  list.forEach(t=>all.add(t));
 }
 assert.equal(all.size,60);p=null;S.life=null;draft();const old=S.draft.offers.slice();roll();
 assert.deepEqual(S.draft.offers,old);
});
check('放灯、履约、入门与闭关同吃修炼倍率，行程不重复乘算',()=>{
 for(const rate of [100,12800,102400]){
  start([5]);p.roots.pace=rate;queue('lantern');decide(0);assert.equal(p.exp,2+2*rate/100);
  start([4]);p.roots.pace=rate;p.age=30;join(1);assert.equal(p.exp,3*rate/100);
  start([7]);p.roots.pace=rate;years(0,6);assert.equal(p.exp,20*rate/100);
  start([15]);p.roots.pace=rate;p.age=30;bridge();assert.equal(p.exp,Math.floor(4*Math.round(rate*1.1)/100));
 }
});
check('一念通玄可跳过并留给下次授艺，自选第二门，不自动学采霞',()=>{
 p.traits=[23,11,17];lesson([18,19,20]);let a=p.events[0].ids;assert.equal(a.length,3);
 decide(a.indexOf(19));assert.deepEqual(p.spells,[19]);assert.equal(situation().type,'learnMore');
 decide(2);assert(!p.done.includes('genius'));assert.deepEqual(p.spells,[19]);
 p.ach=[3];teach(0);decide(0);const chosen=p.events[0].ids[1];
 assert.equal(Arts.sheet().exp[p.spells[1]],2);decide(1);
 assert.equal(p.spells[2],chosen);assert(p.done.includes('genius'));
 lesson([18,20]);decide(0);assert(!p.events.length);assert.equal(p.spells.length,4);
});
check('闭关叠层、散修入门、云游心得、百岁前后和速度上限',()=>{
 p.traits=[26,28,1];assert.equal(Fate.rate(0,6),134);assert.equal(Fate.rate(0,1),119);
 p.rank=9;years(5,2);assert.equal(Wander.points(Wander.data()),1);p.school=0;
 assert.equal(Fate.rate(),100);
 start([30]);years(0,5);assert.equal(p.exp,15);assert.equal(p.extraExp,75);
 p.age=60;assert.equal(Fate.rate(),115);
 p.age=100;assert.equal(Fate.rate(),135);p.traits.push(26,28);assert.equal(Fate.rate(0,6),169);
 p.traits=[30,26,27];p.setbacks=4;assert.equal(Fate.rate(0,6),173);
 p.arts=Arts.sheet();p.arts.bag=[{quality:5,lines:[[13,100],[4,0],[6,0],[2,0]]}];p.arts.slots=[0,-1];assert.equal(Fate.rate(0,6),175);
});
check('破境死劫优先逆天改命，延寿带到下一境，保命次数分别消耗',()=>{
 p.traits=[16,27,32];p.exp=1000;p.wit=0;p.apt=98;
 const fail=()=>{let n=0;Math.random=()=>n++===0?.999:0;attempt(false,false,0)};
 fail();assert.equal(p.setbacks,1);assert.equal(p.bonusLife,16);assert.equal(p.apt,113);assert(p.done.includes('revive'));
 p.hurt=0;p.events=[];Math.random=()=>0;attempt(false,false,0);
 assert.equal(p.limit,76);p.rank=4;p.events=[];fail();assert(p.done.includes('save'));assert.equal(p.hurt,3);
 assert.equal(risk().shield,false);
});
check('普通试炼实结算 12000 次，八件装备各自可掉齐十八种词条，四套均能配齐',()=>{
 const a=Arts.sheet(),counts=Array(8).fill(0),seen=counts.map(()=>new Set());
 for(let seed=0;seed<12000;seed++){
  a.bag=[];a.slots=[-1,-1];p.duel={result:'won',id:0,seed};assert(Arts.settle());
  const o=a.bag[0];assert(Affix.valid(o));counts[o.kind]++;
  for(const [id] of o.lines)seen[o.kind].add(id);
 }
 assert(counts.every(n=>n>1250&&n<1750));assert(seen.every(s=>s.size===18));
});
check('六个品级的词条上下限及随机数值，换一条不伤其他词条，升阶不丢词条',()=>{
 const min=[1,1,2,2,3,4],max=[1,2,2,3,4,5],all=min.map(()=>new Set()),a=Arts.sheet();
 for(let i=0;i<3600;i++){
  const t=Affix.drop(i,i%2,Math.floor(i/2)%5*8,0);
  assert(Affix.valid(t));all[t.quality].add(t.lines.length);
  assert.equal(t.kind>>2,i%2);
 }
 all.forEach((s,q)=>{assert.equal(Math.min(...s),min[q]);assert.equal(Math.max(...s),max[q])});
 assert(Affix.value(0,[0,0])<Affix.value(0,[0,100]));
 a.iron=50;Arts.forge('make',0);const o=a.bag[0];o.lv=2;
 while(o.quality<5){const prev=Affix.copy(o);Arts.forge('raise',0);assert.deepEqual(o.lines.slice(0,prev.lines.length),prev.lines);assert(Affix.valid(o))}
 const before=Affix.copy(o),id=indices(Arts.mods).find(j=>!o.lines.some(t=>t[0]===j)),iron=a.iron;
 assert(!Affix.replace(a,0,1,o.mod));assert.equal(a.iron,iron);Arts.forge('refine',100+id);
 assert.equal(a.iron,iron-1);assert.equal(o.lines[1][0],id);assert.equal(o.lines[1][1],before.lines[1][1]);
 assert.deepEqual(o.lines.slice(2),before.lines.slice(2));assert.deepEqual(o.lines[0],before.lines[0]);
 o.lines.push(o.lines[0]);assert(!Affix.valid(o));
});
check('旧装保留原值，传世、读档和改造副本互不影响',()=>{
 const a=Arts.sheet();S.res[2]=5;
 const o={quality:5,mod:0,kind:2,lv:2,refined:1};
 assert(Affix.valid(o));a.bag=[o];a.slots=[0,-1];
 const expected=Affix.copy({...o});const stats=Arts.stats();
 assert.deepEqual(o.lines,expected.lines);assert.equal(Affix.total(a,0),12);
 assert(Growth.treasure('keep',0));assert(Growth.valid(S));
 const g=Growth.get();assert.deepEqual(g.relics[0].lines,o.lines);
 const id=indices(Arts.mods).find(j=>!o.lines.some(t=>t[0]===j));
 assert(Affix.replace(a,0,0,id));assert.deepEqual(g.relics[0].lines,expected.lines);
 S=JSON.parse(JSON.stringify(S));p=S.life;assert(Arts.valid(p)&&Growth.valid(S));
 finish('归隐山林');S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 const worn=Arts.sheet().bag[0];assert.deepEqual(worn.lines,expected.lines);
 worn.lines[1][1]=101;assert(!Arts.valid(p));assert(Growth.valid(S));assert.notEqual(worn.lines[1][1],Growth.get().relics[0].lines[1][1]);
 assert(stats.atk>100);
});
check('剑鸣按剑招次数触发，非剑招不推进，天雷、吸血、回灵和战力结算',()=>{
 p.traits=[59,29,36];const a=Arts.sheet();
 a.bag=[{kind:0,quality:5,mod:11,lines:[[11,80],[8,65],[13,70],[14,70],[16,70]],lv:0}];a.slots=[0,-1];
 assert(Fate.rate()>100);assert(risk().mod>0);Arts.start(9);const d=p.duel;
 d.enemy=d.max=100000;d.hp=450;d.mp=15;d.extra=10000;
 assert(Arts.act(d,2));assert(d.spring);assert(d.mp>=45);assert(d.hp>450);
 assert(Arts.act(d,1));assert.equal(d.swordUses,1);assert(Arts.act(d,0));
 const u=Arts.plan(d,0);assert(u.thunder>0);assert(u.leech>0);
 assert(Arts.act(d,0));assert.equal(d.swordUses,3);assert.match(d.text,/引雷/);
 const h=Arts.stats();assert(Growth.power({...h,regen:h.regen+8})>Growth.power(h));
});
