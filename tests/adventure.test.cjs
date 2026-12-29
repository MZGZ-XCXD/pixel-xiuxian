'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const modules=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function game(title,fn){
 test(title,()=>Function('assert',modules+'\n'+require('../tools/expedition.cjs').toString()+'\n'+require('../tools/tactics.cjs').toString()+'\n'+fixture.toString()+'\n('+fn.toString()+')(fixture())')(assert));
}
function fixture(){
 draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.traits=[];p.apt=p.wit=p.luck=45;p.root=0;p.age=49;
 const scene=(i,j=0,seed=31)=>{
  const q={i,j,part:0,stage:0,tier:0,started:S.count,seed,vote:-1,score:0};
  lands().job=lands().camp=null;lands()[business(j)?'camp':'job']=q;startRound(q);return q;
 };
 const win=()=>{
  for(let n=0;n<25&&!p.duel.result;n++)assert(Arts.act(p.duel,Arts.auto(p.duel)));
  assert.equal(p.duel.result,'won');assert(Arts.valid(p));assert(Arts.settle());assert(!Arts.settle());
 };
 return {scene,win};
}
game('十二域共 3240 场，逐步校验存档，故事、驻地、工程、采运与绝境都有解',({scene})=>{
 assert.equal(new Set(World.mode).size,12);
 for(let i=0;i<12;i++)for(const j of [0,1,6,12,13,14,15,16,17])for(let n=0;n<30;n++){
  const q=scene(i,j,137*n);
  assert(verifyLands(S));assert(!landMove(q,0,1));assert(!landResolve(q,1));
  expedition(q,()=>{assert(World.valid(q));if(p.duel)assert(Arts.valid(p))});
  assert.equal(q.phase,1,i+'/'+j+' '+q.board.log);assert(verifyLands(S));
  assert(roundReward(q,0,2).raw>roundReward(q,0,0).raw);
 }
});
game('同一场白芦渡，空等失败，救人稳胜，改船同载大捷，沉箱与货款不重领',({scene})=>{
 const q=scene(0);const go=(m,k=0)=>assert(World.play(q,m,k));
 for(let n=0;n<8;n++)go('wait');
 assert.equal(q.phase,3);assert.equal(area(0).raw,0);assert(retryRound(q));
 go('row',6);go('row',7);go('rescue');assert(!World.play(q,'box'));assert(!World.play(q,'row',4));
 go('row',6);go('row',3);go('unload');assert.equal(roundReward(q,1).raw,9);
 area(0).jetty=true;const b=scene(0);expedition(b);
 assert.equal(roundReward(b,1).raw,12);assert(landResolve(b,1));assert(!landResolve(b,1));
 assert.equal(area(0).raw,12);assert(Arts.sheet().owned.includes(1));
});
game('旧版场次按旧规则结清，领完和重试都切到新河道',({scene})=>{
 const q=scene(0);legacyRound(q);assert(!q.board);
 while(!q.phase)assert(landMove(q,...chooseTactic(q)));
 const amount=roundReward(q,1).raw;assert(landResolve(q,1));
 assert.equal(area(0).raw,amount);assert(q.board);assert.equal(q.stage,1);
 legacyRound(q);q.phase=3;assert(retryRound(q));assert.equal(q.board.boats[0],3);
});
game('救人、迎战、撤离分支独立，守势和破甲都能取胜，存档不重掷',({win})=>{
 const old=p.money;queue('trial',0);decide(1);assert.equal(p.money,old+3);assert(!p.duel);
 queue('trial',0);decide(0);const d=p.duel;assert.equal(d.charm,-1);assert(!d.loan);assert(!Arts.useTreasure(d));
 assert(Arts.act(d,1));assert(d.armor);
 const restore=JSON.parse(JSON.stringify(d));assert.deepEqual(Arts.plan(d,2),Arts.plan(restore,2));
 assert.equal(run(1,1),0);win();assert.equal(p.exp,6);assert(gear(1));
 const money=p.money;Arts.forge('equip',2);Arts.start(0);assert(Arts.useTreasure(p.duel));assert(!Arts.useTreasure(p.duel));assert(Arts.act(p.duel,4));assert.equal(p.duel.hp,p.duel.hero);win();
 assert.equal(p.money,money+6);Arts.start(0);p.duel.result='left';assert(Arts.settle());assert.equal(p.exp,12);
});
game('六门主修各有两招可配合，六个招式位之外保留基础攻防，满级可传心得',()=>{
 p.spells=indices(D.spells);const a=Arts.sheet();
 for(let f=0;f<6;f++){
  Arts.setManual(3*f+1,true);Arts.setManual(3*f,true);assert.equal(a.main,3*f);
  assert(Arts.start(9));const d=p.duel;
  assert.equal(Arts.actions(d).length,8);d.enemy=10000;
  if(!f)d.sword=2;
  for(let k of [5+2*f,6+2*f]){assert(Arts.actions(d).includes(k));assert(Arts.act(d,k))}
  d.result='left';Arts.settle();assert.equal(a.wins,0);assert.equal(Arts.level(a.main),0);
 }
 Arts.setManual(0,false);Arts.setManual(1,false);assert(!Arts.setManual(2,false));
 for(let n=0;n<14;n++)Arts.improve();
 assert.equal(Arts.level(0),4);assert(S.inscriptions.includes(0));assert(Arts.valid(p));
});
game('行囊装满不能反复打铁获利，穿戴、分解和认主只扣一次',()=>{
 const a=Arts.sheet();a.iron=100;
 for(let i=0;i<18;i++)Arts.forge('make',i%2);
 const n=a.iron;Arts.forge('make',0);assert.equal(a.iron,n);assert.equal(a.bag.length,18);
 Arts.forge('salvage',0);assert.equal(a.iron,n);Arts.forge('wear',2);Arts.forge('salvage',0);
 assert.deepEqual(a.slots,[1,0]);assert(Arts.valid(p));Arts.forge('cast',2);Arts.forge('cast',2);
 assert.equal(a.iron,n-4);Arts.forge('bind',2);assert.equal(a.polish[2],1);assert(S.armory.gear.length);
});
game('轮回镜只许回溯一次，不复制灵草、掉落或随机序列，自动战不消耗灵宝',()=>{
 const a=Arts.sheet();a.owned.push(7);a.charm=7;Arts.start(8);const d=p.duel;const herb=p.herb;
 assert(Arts.aid(d,'pill'));const k=Arts.auto(d);assert(!d.treasure);assert(!a.mirror);assert(k!==13);
 d.hp=1;Arts.act(d,0);assert.equal(d.result,'lost');assert(Arts.rewind());assert.equal(d.seed,p.duel.seed);
 assert(!Arts.aid(p.duel,'pill'));assert.equal(p.herb,herb-1);assert(Arts.valid(p));
 Arts.act(p.duel,0);assert(!Arts.rewind());Arts.settle();assert.equal(a.wins,0);assert.equal(p.hurt,1);
});
game('烬契原的折寿需要确认，取消不扣，签下重试也不返还',({scene})=>{
 const q=scene(6),go=(k,i)=>assert(World.play(q,k,i)),old=p.limit;
 go('contract',0);go('offer',2);go('undo');assert.equal(p.limit,old);assert(!World.play(q,'sign'));
 go('offer',2);go('sign');assert(!World.play(q,'sign'));assert.equal(p.limit,old-1);
 go('abandon');assert(retryRound(q));assert.equal(p.limit,old-1);assert.equal(p.cut,1);
});
game('守山、和解和撤出争地都能结束追杀，同行者每战只协助一次',({win})=>{
 p.money=12;p.rank=12;const a=Arts.sheet();Arts.politics('rival',0);
 assert.equal(a.feud,2);Arts.politics('peace');assert.equal(a.feud,0);
 Arts.politics('rival',1);assert.equal(a.feud,2);Arts.politics('yield');assert.equal(a.feud,0);
 p.ach=indices(D.medals).map(i=>i+1);Arts.politics('rival',4);const n=S.res[2];
 p.spouse=[2];p.bonds[2]=5;p.age=31;Arts.politics('siege');assert(p.duel.boss);assert(Arts.aid(p.duel,'partner'));assert(!Arts.aid(p.duel,'partner'));
 win();assert.equal(a.feud,0);assert.equal(S.res[2],n+3);
});
game('先卸货再折返救人，第八次航行依然可交付，不能重复领木材',({scene})=>{
 const q=scene(0),n=S.res[0],go=(m,k=0)=>assert(World.play(q,m,k));
 for(const action of ['box','rescue']){
  go('row',6);go('row',7);go(action);go('row',6);go('row',3);go('unload');
 }
 assert.equal(q.phase,1);assert.equal(q.board.time,8);assert.equal(roundGrade(q),0);
 assert(landResolve(q,1));assert(!landResolve(q,1));assert.equal(S.res[0],n+2);
});
game('星图、契约、名简和斗法读档拒绝坏数据',({scene})=>{
 let q=scene(10);q.board.spin[0]=19;assert(!verifyLands(S));q=scene(6);q.board.due[1]=-1;assert(!verifyLands(S));
 q=scene(11);q.board.who=7;assert(!verifyLands(S));Arts.start(9);Arts.act(p.duel,2);p.duel.history[0].seed++;assert(!Arts.valid(p));
});
