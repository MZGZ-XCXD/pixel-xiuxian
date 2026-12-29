'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const code=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function runCase(name,cb){
 test(name,()=>Function('assert',code+'\n'+fixture.toString()+'\n('+cb.toString()+')(fixture())')(assert));
}
function fixture(){
 S=fresh(0);build(7);S.res=[1000,1000,1000];
 const g=Growth.get(),start=()=>{
  draft();Object.assign(S.draft,{rolls:[[0,75,80,60]],choice:0,traits:[2,6,7],blood:0});begin();
 };
 const end=()=>{finish('归隐山林');S.end=null};
 const win=()=>{
  const d=p.duel;
  for(let j=0;j<24&&!d.result;j++)assert(Arts.act(d,Arts.auto(d)));
  assert.equal(d.result,'won');assert(Growth.valid(S)&&Arts.valid(p));assert(Arts.settle());assert(!Arts.settle());
 };
 return {g,start,end,win};
}
runCase('相同根骨连续转世，气血逐世增加，自动修习可停，失败保留试炼进度',({g,start,end})=>{
 start();const h=Arts.stats(),bank=S.res[2];p.tests=8;p.excellent=true;p.riverDone=true;finish('身死道消');
 assert.equal(S.res[2],bank+3);assert.equal(g.xp[3],5);assert.equal(S.end.growth.hp,9);
 const base=S.res[2];finish('身死道消');assert.equal(base,S.res[2]);S.end=null;
 g.auto=true;S.res[2]=100;start();assert.equal(Arts.stats().atk,h.atk+3);finish('渡尽天劫');assert.equal(S.res[2],72);S.end=null;
 let last=h.hp;
 for(let n=0;n<440;n++){
  start();const hp=Arts.stats().hp;assert(hp>last);last=hp;
  assert.equal(p.rank,0);assert.equal(p.age,16);end();assert(Growth.valid(S));
 }
});
runCase('投入不可超支，主修满后溢出到下一门，已下山的属性不会追溯改变',({g,start,end})=>{
 start();const h=Arts.stats();S.res[2]=7;assert(!Growth.train(0,8));assert.equal(S.res[2],7);
 S.res[2]=1000;assert.equal(Growth.train(3,40),40);assert.deepEqual(Arts.stats(),h);end();start();
 assert.equal(Arts.stats().atk,h.atk+14);Arts.start(9);assert.equal(p.duel.sword,1);
 Growth.grant(442);assert.equal(g.xp[3],480);assert.equal(g.xp[4],2);
 const old=g.stores[3];g.xp.fill(480);Growth.grant(7);assert.equal(g.stores[3],old+7);
});
runCase('道痕按按钮标出的数量扣除，零头可以补齐或另投整笔',({g})=>{
 S.res[2]=15;g.xp[3]=1;
 assert.equal(Growth.train(3,7),7);assert.equal(S.res[2],8);assert.equal(g.xp[3],8);
 g.xp[3]=9;assert.equal(Growth.train(3,8),8);assert.equal(g.xp[3],17);assert.equal(S.res[2],0);
 S.res[2]=400;assert.equal(Growth.train(3,243),243);assert.equal(S.res[2],157);
 for(const invalid of [0,-1,1.5,NaN,Infinity,481,undefined,'1'])assert.equal(Growth.train(3,invalid),0);
 assert.equal(Growth.train(3,158),0);assert.equal(g.xp[3],260);assert.equal(S.res[2],157);
 g.xp[3]=477;assert.equal(Growth.train(3,3),3);assert.equal(S.res[2],154);assert.equal(Growth.skill(3),60);
});
runCase('八门修习分别作用于气血、行程、破境、招式、品质、银两与寿元',({g,start})=>{
 g.xp.fill(160);start();const h=Arts.stats();
 assert.equal(h.hp,920);assert.equal(h.mp,252);assert.equal(h.atk,145);assert.equal(h.magic,158);
 assert.equal(p.limit,96);assert.equal(p.money,13);assert.equal(p.herb,5);assert.equal(p.wit,84);
 assert(risk().shield);assert.equal(risk().mod,12.4);assert.equal(risk().pct,98);
 assert(Growth.rarities([1,1,1,1,1,1])[5]>2);assert.equal(Arts.waitTime(8),1);
 const x=p.exp;assert.equal(Growth.current(),122880);Growth.speed(5);assert.equal(p.exp,x+6139);
 p.curve=8;delete p.roots.pace;Growth.speed(5);assert.equal(p.exp,x+6140);
 gain('spells',0);assert.equal(Arts.level(0),1);
 Arts.start(9);p.duel.round=3;assert.equal(Arts.plan(p.duel,0).hits.length,2);
});
runCase('传世库与副本独立，精炼、改铸、同系套装生效，舍弃副本不返还精铁',({g,start,end})=>{
 start();const a=Arts.sheet();a.iron=100;
 for(let j=0;j<2;j++)Arts.forge('make',j);
 for(let i=0;i<2;i++){
  while(a.bag[i].kind%4!==2)assert(Growth.treasure('align',i));
  assert(Growth.treasure('hone',i));assert(Growth.treasure('keep',i));
 }
 assert.equal(Growth.equipInfo(a).pair,2);assert(Arts.stats().crit>=20);
 end();start();const b=Arts.sheet();assert.equal(b.bag.length,2);assert.equal(b.bag[0].refined,1);
 b.bag[0].lv=3;assert.notEqual(g.relics[0].lv,3);b.slots[0]=-1;const iron=b.iron;
 Arts.forge('salvage',0);assert.equal(b.iron,iron);assert.equal(b.bag.length,1);
 assert(Growth.valid(S));g.wear[0]=false;end();start();assert.equal(Arts.sheet().bag.length,1);
});
runCase('扩建链可主动生产，跨岗位只能任一职，离线限时并保留零头',({g,start,end})=>{
 assert(!Growth.expand(1));assert(Growth.expand(0));assert(enroll(0));assign(0,0);
 assert(Growth.assignJob(0,0));assert.equal(member(0).post,-1);
 assert(Growth.mill(0));assert(Growth.expand(1));
 collect(8*3600000+900000);assert.equal(g.stores[1],48*Growth.output(1));assert.equal(g.clock,0);
 collect(S.at+599999);assert.equal(g.clock,599999);collect(S.at+1);assert.equal(g.clock,0);
 assert(assign(0,0));assert.equal(g.work[0],-1);
 for(let i=0;i<5;i++)assert(Growth.mill(1));
 assert(Growth.expand(2));assert(Growth.expand(2));assert(Growth.expand(3));
 assert(Growth.teach(0));assert(Growth.mill(2));assert.equal(g.xp[3],2);
 assert(Growth.valid(S));assert.equal(Growth.school(g),2);
 start();assert.equal(p.money,7);end();
});
runCase('通天塔按层解锁，刷新、重战或换难度不能重复领奖，妖王每世只领一次',({g,start,end,win})=>{
 start();p.rank=35;assert(!Growth.climb(0,2,2));assert(Growth.climb(0,2,1));
 assert(!Growth.climb(0,0,1));const d=p.duel;assert.equal(Growth.reward(d).drop,6);
 p.duel=JSON.parse(JSON.stringify(d));win();assert.equal(g.floor,1);assert.equal(g.stores[3],6);
 assert(Growth.climb(0,0,1));win();assert.equal(g.stores[3],6);
 assert(Growth.temper());assert.equal(g.stores[3],2);assert.equal(Growth.strength(),8);
 assert(Growth.climb(1,0));win();const bank=g.stores[3];
 assert(Growth.climb(1,1));win();assert.equal(g.stores[3],bank);
 assert(Growth.climb(0,2,2));p.duel.result='left';assert(Arts.settle());assert.equal(g.floor,1);
 end();start();p.rank=35;assert(Growth.climb(1,0));win();assert(g.stores[3]>bank);
});
runCase('高阶妖王落败和轮回镜回溯不发奖，试炼和登塔分别记录',({g,start,win})=>{
 start();p.rank=15;Arts.start(0);win();assert.equal(p.tests,1);
 Arts.start(9);win();assert.equal(g.victories,1);
 const a=Arts.sheet();a.owned.push(7);a.charm=7;assert(Growth.climb(3,2));
 assert(p.duel.boss);Arts.act(p.duel,0);p.duel.result='lost';assert(Arts.rewind());
 assert(Growth.valid(S));assert.equal(g.stores[3],0);p.duel.result='lost';assert(Arts.settle());
 assert.equal(p.hurt,0);assert.equal(p.tests,1);assert.equal(g.stores[3],0);
});
runCase('新旧档兼容，拒绝异常传承、越界等级及伪造高层挑战',({g,start})=>{
 start();let clone=structuredClone(S);delete clone.hill;delete clone.life.roots;assert(!Growth.valid(clone));
 clone.life.curve=8;assert(Growth.valid(clone));
 g.xp[1]=481;assert(!Growth.valid(S));g.xp[1]=0;
 g.relics[1]={kind:1,mod:0,lv:0,refined:0,quality:0};assert(!Growth.valid(S));g.relics[1]=null;
 Growth.climb(0,1,1);assert(Growth.valid(S));p.duel.tower.n=99;assert(!Growth.valid(S));
});
runCase('同一开局加攻击后仍能在高防敌人面前破甲，自动出招不会放着可用的保命招不选',({g,start,end})=>{
 const compare=[];
 for(let life=0;life<2;life++){
  start();const a=Arts.sheet();a.iron=3;Arts.forge('cast',0);Arts.forge('equip',0);let wins=0;
  for(let seed=10000;seed<10200;seed++){
   Arts.start(4);const d=p.duel;d.seed=seed;
   while(!d.result)assert(Arts.act(d,Arts.auto(d)));
   if(d.result==='won')wins++;
   p.duel=null;
  }
  compare.push(wins);end();
 }
 assert(compare[0]>0&&compare[1]>=compare[0]);
});
