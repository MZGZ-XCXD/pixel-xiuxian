'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const modules=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function game(name,fn){
 test(name,()=>Function('assert','Math',modules+'\n'+setup.toString()+'\n('+fn.toString()+')(setup())')(assert,Object.create(Math)));
}
function setup(){
 Math.random=()=>.37;
 draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.traits=[];p.root=p.blood=0;p.apt=p.wit=p.luck=50;
 p.rank=5;p.limit=150;p.money=30;p.herb=10;S.res=[200,200,200];
 const P=Paths,x=P.life(),a=Arts.sheet(),e=P.estate();
 return {P,x,a,e};
}
game('六十卷读档、逐境三选一、三卷参战与一卷常驻互斥、人间篇只计原二十一卷',({P,a,x})=>{
 assert.equal(D.spells.length,60);assert.equal(a.exp.length,60);
 const list=P.offers();assert.equal(list.length,3);assert.deepEqual(P.offers(),list);
 assert(P.study(list[0]));assert(!P.study(list[1]));assert.equal(P.offers().length,0);
 for(let i=0;i<60;i++)Fate.study(i);
 assert(Arts.setManual(59,true));assert(Arts.setManual(58,false));assert(P.setPassive(55));
 assert(!P.setPassive(58));assert(Arts.setManual(55,false));assert.equal(x.passive,-1);
 assert(Arts.valid(p)&&P.valid(S));
 assert.equal(collectionGoal('spells'),21);assert.equal(collectionCount('spells'),21);
 S.book.spells.splice(S.book.spells.indexOf(0),1);assert.equal(collectionCount('spells'),20);
 p.spells=[];p.rank=9;assert.equal(P.offers().length,3);
});
game('同流派同条件，逐级核验主修实战伤害和常驻数值，八种战法预览不改存档',({P,a,x})=>{
 for(let j=0;j<8;j++){
  let prior=0,passive=0;
  for(let i=21;i<60;i++)if(P.path[i]===j){
   p.spells=[i];a.bound=true;a.main=i;a.bar=[2,3,4,5,17,18];assert(Arts.start(9));const d=p.duel;
   const before=JSON.stringify(d),u=Arts.plan(d,0);
   assert.equal(JSON.stringify(d),before);assert(u.dmg>prior);prior=u.dmg;
   let n=+P.passText(i).match(/\d+(\.\d+)?/)[0];assert(n>passive);passive=n;
   assert(Arts.act(d,0));assert.equal(d.loss,u.dmg);p.duel=null;
  }
 }
});
game('剑意、冰火、反震、献血、阴兵、叠毒引爆、三雷与灵宠确实改变招式',({P,a,x})=>{
 for(let j=0;j<8;j++){
  a.bound=true;a.main=P.path.lastIndexOf(j);p.spells=[a.main];a.bar=[2,3,4,5,7,18];Arts.start(9);
  const d=p.duel;
  if(!j){d.sword=3;assert.match(Arts.plan(d,0).art.text,/追击/)}
  if(j===1){d.last=0;assert(Arts.plan(d,7).art.mp>=16)}
  if(j===2)assert(Arts.plan(d,1).art.damage>0);
  if(j===3)assert(Arts.plan(d,0).art.cost&&Arts.plan(d,0).art.leech);
  if(j===4)assert(d.soul&&Arts.plan(d,1).dmg>0);
  if(j===5){d.venom=3;assert.equal(Arts.plan(d,4).art.venom,0);assert.match(Arts.plan(d,4).art.text,/余毒/)}
  if(j===6){d.charge=2;assert.match(Arts.plan(d,0).art.text,/三雷/)}
  if(j===7){let n=Arts.plan(d,0).dmg;p.pet=true;assert(Arts.plan(d,0).dmg>n)}
  p.duel=null;
 }
});
game('六部位八套六色强化严格递增，三十件红装可获得，图鉴只收录一次',({P,x,e})=>{
 for(let i=0;i<6;i++)for(let j=0;j<8;j++){
  let prior=0;
  for(let q=0;q<6;q++){
   const g=P.gear(348,i,q,j);x.bag=[];P.give(g);
   const power=Growth.tally();assert(power>prior);prior=power;
   if(q)for(let k=0;k<8;k++)assert(P.affix(q,k)>P.affix(q-1,k));
  }
 }
 for(let i=0;i<18;i++){
  assert(P.source(i));x.used=[];x.bag=[];x.kills=0;
  for(let seed=0;seed<5000&&!e.rare.includes(i>=12?i+12:i);seed++){x.used=[];x.kills=0;P.reward(i,seed);x.bag=[]}
  if(i<12)for(let seed=0;seed<5000&&!e.rare.includes(i+12);seed++){x.used=[];x.kills=0;P.reward(i,seed);x.bag=[]}
  assert.equal(P.reward(i,99),'');
 }
 assert.equal(e.rare.length,30);assert(P.valid(S));
});
game('传世副本分解不返铁，洗炼保留锁定项，不改原件或已锁兵甲',({P,a,x,e})=>{
 a.iron=60;e.lv[4]=1;P.give(P.gear(177,0,5,2));
 assert(P.change('lock',0,1));const g=x.bag[0],prior=g.mods[1];assert(P.change('wash',0));assert.equal(g.mods[1],prior);
 assert(P.change('keep',0));const saved=JSON.stringify(e.vault);
 P.change('up',0);assert.equal(JSON.stringify(e.vault),saved);
 P.give(P.gear(444,2,4,3));assert(!P.change('keep',1));
 x.bag=[];P.enter();assert(x.bag[0].heir&&x.bag[0].on);
 P.change('wear',0);P.change('lock',0,1);const n=a.iron;
 assert(P.change('scrap',0));assert.equal(a.iron,n);
 const o=Affix.drop(7,0,5,0);o.locks=[0];a.bag=[o];assert(!Affix.replace(a,0,0,(o.mod+1)%18));
 assert.deepEqual(Affix.copy(o).locks,[0]);
});
game('后山产出按十分钟结算，离线封顶、原料预留、补给限领、差事互斥',({P,e,x})=>{
 assert(P.expand(6));const t=S.at;collect(t+36e5);assert.equal(e.stock[0],6);
 assert(P.expand(0));assert(enroll(0));assert(P.work(0,0));assert(P.output(e,0)>1);
 S.level[1]=1;assert(assign(0,0));assert.equal(e.jobs[0],-1);assert(P.work(0,8));assert.equal(member(0).post,-1);
 collect(t+88*36e5);assert.equal(e.turn,54);const rep=e.rep;assert(rep>0);
 collect(t+88*36e5);assert.equal(e.turn,54);assert.equal(e.rep,rep);
 assert(P.expand(1));assert(P.expand(2));e.budget=10;e.stock[0]=10;e.stock[1]=10;P.produce(600000);
 assert(e.stock[0]>=10&&e.stock[1]>=10);assert(P.claim());assert(!P.claim());assert(P.valid(S));
});
game('打磨消耗一年，破境失败保留，成功后写入道途，修成法则改变后续成功率',({P,x})=>{
 p.rank=4;p.exp=target();p.age=32;
 assert(P.polish(0));assert.equal(p.age,33);
 Math.random=()=>.999;attempt(false,false,1);assert.equal(p.rank,4);assert.equal(x.polish,1);
 p.events=[];p.hurt=0;Math.random=()=>0;attempt(false,false,1);
 assert.equal(x.stages[1],2);assert.equal(x.polish,0);assert.equal(P.chanceBonus(),.75);
 p.events=[];p.rank=20;p.age=121;p.limit=400;p.exp=target();assert(P.polish(2));assert(!P.polish(1));P.advance(5);
 assert.equal(P.chanceBonus(),3.75);assert(P.valid(S));
});
game('六处秘境可从岔路抵达镇守者，中途存读、祝福、胜利及专属掉落不重复',({P,x})=>{
 const all=new Set();
 for(let id=0;id<6;id++){
  x.seenSites=[];p.age=16;for(x.seed=0;!P.sites().includes(id);x.seed++)assert(x.seed<1000);
  assert(P.visit(id));const c=P.cave();
  for(let i=0;i<4;i++){
   assert.equal(c.step,i);const [fight,other]=P.routes(c);
   assert(P.route(i?other:fight));
   if(p.duel){const d=p.duel;assert(Arts.act(d,0));assert(P.valid(S)&&Arts.valid(p));d.result='won';assert(Arts.settle())}
   if(c.phase===1)assert(P.take(P.boons(c)[0]));else if(c.phase)assert(P.take(0));
  }
  assert(P.route(5));assert(!p.duel);assert(P.take(1));assert(P.valid(S));all.add(P.enemy(p.duel));
  p.duel.result='won';assert(Arts.settle());assert(!Arts.settle());assert(!P.visit(id));assert(x.seen.includes(24+id));
 }
 assert.equal(all.size,6);
});
game('撤离保留一半，普通失败只留四分之一，镇守者败北可耗尽寿元',({P,x})=>{
 let id=P.sites()[0];assert(P.visit(id));x.cave.loot[0]=10;assert(P.take(-1));assert.equal(p.money,35);
 assert(P.visit(P.sites()[1]));x.cave.loot[0]=10;P.route(P.routes(x.cave)[0]);p.duel.result='lost';Arts.settle();
 assert.equal(p.money,37);assert.equal(p.hurt,2);assert.equal(p.limit,148);
 p.age=16;p.hurt=0;p.limit=20;x.seenSites=[];assert(P.visit(id));x.cave.step=4;P.route(5);P.take(1);
 p.duel.result='lost';Arts.settle();assert(!p&&S.end);
});
game('旧档可缺新增字段，坏掉的配饰、秘境与常驻功法拒绝载入',({P,x})=>{
 const snap=()=>JSON.parse(JSON.stringify(S));const old=snap();delete old.estates;delete old.life.cult;assert(P.valid(old));
 x.passive=29;assert(!P.valid(S));x.passive=-1;
 P.give(P.gear(10,1,3,1));assert(P.valid(S));x.bag[0].mods[0]=900;assert(!P.valid(S));x.bag=[];
 assert(P.visit(P.sites()[0]));x.cave.buffs[0]=900;assert(!P.valid(S));
});
