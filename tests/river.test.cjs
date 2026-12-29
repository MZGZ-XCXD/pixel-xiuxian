const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function run(s){
 const ctx=vm.createContext({assert});
 for(const f of ['content','engine','arts','realms','growth','paths'])vm.runInContext(fs.readFileSync('src/'+f+'.js','utf8'),ctx);
 vm.runInContext(require('../tools/tactics.cjs').toString(),ctx);
 vm.runInContext(`
  // 保留 v0.7 规则的回归样本。跨版本续接另在 adventure.test.cjs 检验。
  startRound=legacyRound;
  draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
  p.age=1000;assert(takeQuest(0,0));const q=lands().job;
  q.seed=4;startRound(q);
 `+s,ctx);
}
test('最后一次行动恰好用尽体力会超时，刷新仍须重试，不能结算或获得补给',()=>run(`
 q.turn=q.rounds-1;q.power=1;
 assert.equal(movePlan(q,0,1).cost,1);
 assert(landMove(q,0,1));assert.equal(q.phase,3);assert.equal(q.rounds,q.turn);assert.equal(q.power,0);
 assert(!landMove(q,0,2));assert(!landResolve(q,1));assert.equal(area(0).raw,0);
 assert(verifyLands(S));const copy=JSON.parse(JSON.stringify(S));
 S=copy;p=S.life;const job=lands().job;
 assert(!retryRound(q));assert(retryRound(job));assert.equal(job.turn,0);assert.equal(job.power,4);
 assert.equal(job.rounds,7);assert.equal(job.stage,0);assert.equal(job.seed,4);assert(!retryRound(job));
 assert(verifyLands(S));
`));
test('退潮只降低快划开销，歇桨能恢复三点体力，耗尽时不自动回满',()=>run(`
 q.seed=0;startRound(q);assert.equal(D.maps[0].play[7],'体力');
 assert(landMove(q,0,0));assert(landMove(q,2,1));assert.equal(q.power,0);
 for(let k=0;k<3;k++){
  assert.equal(movePlan(q,k,0).cost,1);assert(movePlan(q,k,0).task);assert(!movePlan(q,k,0).ok);
  assert.equal(movePlan(q,k,2).next,3);
 }
 assert(landMove(q,1,2));assert.equal(q.power,3);assert.equal(q.turn,3);
`));
test('完成最后一步也不能抵消满五的险情，重试保留之前场次的物资与选择',()=>run(`
 while(!q.phase)assert(landMove(q,...chooseTactic(q)));
 assert(landResolve(q,1));const raw=area(0).raw;
 q.marks=q.need;q.danger=4;q.goals=[1,0,0];q.turn=q.rounds-1;
 assert(landMove(q,0,1,false,1));assert.equal(q.phase,3);assert.equal(q.danger,5);
 assert(verifyLands(S));assert(!landResolve(q,1));assert(retryRound(q));
 assert.equal(q.stage,1);assert.equal(q.vote,1);assert.equal(area(0).raw,raw);assert.equal(q.danger,0);
`));
test('三件事办完仍须达成地方条件，回访不重复计步，最后一轮完成可险胜',()=>run(`
 q.turn=q.rounds-2;q.goals=[0,1,0];q.marks=q.need-1;
 assert(landMove(q,1,2));assert.equal(q.phase,0);assert.equal(sumBy(q.goals),0);
 const b=weather(q);assert.equal(movePlan(q,b,0).step,0);
 assert(landMove(q,b,0,false,2));assert.equal(q.phase,1);assert.equal(roundGrade(q),0);
 assert(landResolve(q,1));assert.equal(area(0).raw,7);assert(!landResolve(q,1));
`));
test('三档实际到账，剧情选择、采运、驻地、挑战、工程与终章均按场计奖',()=>run(`
 for(const j of [0,6,12,13,14,15,16,17])for(const g of [0,1,2]){
  const v=lands()[business(j)?'camp':'job']={...q,j,stage:0};startRound(v);
  v.goals=[0,0,0];v.phase=1;v.marks=v.need;v.turn=v.rounds-[0,1,earlyTurns(v)][g];v.danger=[0,3,1][g];
  assert.equal(roundGrade(v),g);
  const raw=area(0).raw,exp=p.exp;
  assert(landResolve(v,0));assert(!landResolve(v,0));
  assert.equal(area(0).raw-raw,(j===0?[5,7,10]:j===17?[12,20,28]:[1,3,5])[g]);
  assert.equal(p.exp-exp,j===0?[1,2,3][g]:0);
 }
`));
test('旧档中途续办保留本场和旧奖励，后续场次进入新规则，越界计数拒绝导入',()=>run(`
 delete q.marks;delete q.need;q.turn=6;q.rounds=8;q.stumble=1;q.goals=[0,1,0];
 assert(verifyLands(S));assert(landMove(q,1,1));assert.equal(q.phase,1);
 assert(landResolve(q,1));assert.equal(area(0).raw,9);assert.equal(q.need,2);
 assert(verifyLands(S));q.marks=3;assert(!verifyLands(S));q.marks=0;q.need=-1;assert(!verifyLands(S));
`));
test('百机岭先升温再铸件，万市京先有存货才可交货',()=>run(`
 q.i=1;startRound(q);assert.equal(q.power,0);assert(landMove(q,1,0));
 assert.equal(q.power,3);assert(!landMove(q,1,0));assert(landMove(q,2,1));
 assert.equal(q.marks,1);assert.equal(q.power,1);
 q.i=5;startRound(q);assert(!landMove(q,0,1));assert(landMove(q,1,0));
 assert.equal(q.power,3);assert(landMove(q,2,1));assert.equal(q.power,1);
 assert.equal(q.marks,1);assert(!landMove(q,0,1));
`));
test('十二域每种地方要求都有相应操作，不能靠连续休整完成',()=>run(`
 const tasks=new Set();
 for(let i=0;i<12;i++){
  q.i=i;startRound(q);tasks.add(D.maps[i].task);
  while(!q.phase)assert(landMove(q,0,2));
  assert.equal(q.phase,3);assert.equal(q.marks,0);assert(retryRound(q));
  while(!q.phase)assert(landMove(q,...chooseTactic(q)));
  assert.equal(q.phase,1,i+'');assert.equal(q.marks,q.need);assert(verifyLands(S));
 }
 assert.equal(tasks.size,12);
`));
