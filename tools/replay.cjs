'use strict';
const fs=require('node:fs');
const read=k=>fs.readFileSync('src/'+k+'.js','utf8');
const simulate=Function('Math','N','flags',read('content')+'\n'+read('engine')+'\n'+read('arts')+'\n'+read('realms')+'\n'+read('growth')+'\n'+read('paths')+'\n'+require('./expedition.cjs').toString()+'\n'+require('./tactics.cjs').toString()+'\n'+driver.toString()+'\nreturn driver(N,flags)');
function driver(N,flags){
 if(!/^0\.35\.\d+$/.test(D.version))throw Error('Requires v0.35.x');
 let rng=1;
 Math.random=()=>{rng=(Math.imul(1664525,rng)+1013904223)>>>0;return rng/4294967296};
 function seed(i){rng=(0xa141965d+Math.imul(i,0x9e3779b9))>>>0;S=fresh(0);build(7)}
 function life(cfg){
  draft();const d=S.draft;
  const hist=cfg.all;const miss=(k,i)=>!S.book[k].includes(i);
  const order=[32,16,30,27,13,7,26,24,58,57,50,51,28,0];
  const weight=id=>order.includes(id)?order.indexOf(id):100;
  const prefer=(a,b)=>flags.route==='talents'?weight(a)-weight(b):Number(b===16)-Number(a===16)||Number(b===13)-Number(a===13)||Number(b===7)-Number(a===7);
  if(hist||cfg.roll){
   for(let i=0;i<3;i++)roll();
   const score=(r)=>r[1]+r[2]+(hist&&miss('roots',r[0])?10000+D.roots[r[0]][1]*400:0);
   d.choice=indices(d.rolls).sort((a,b)=>score(d.rolls[b])-score(d.rolls[a]))[0];
   d.traits=d.offers.slice().sort((a,b)=>hist?Number(miss('traits',b))-Number(miss('traits',a))||prefer(a,b):prefer(a,b)).slice(0,3);
  }else d.traits=d.offers.slice(0,3);
  if(area(4).relic)d.gift=4;else if(area(1).relic)d.gift=1;
  const startMap=metrics.turns,startScenes=metrics.scenes;
  begin();lifeNo++;
  const previous=Growth.get().xp.map(n=>Math.floor(n/8));
  if(!lands().job&&todo&&!takeQuest(todo[0],todo[1]))throw Error("cannot start "+todo+" $"+S.res+" #"+S.count);

  const stats={tonics:0,extraYears:0,statGain:0,acts:0,events:0,confirms:0,attempts:0,pills:0,herbYears:0,work:0,training:0,wander:0,herbGain:0,tripMoney:0,trialMoney:0,examExp:0,storyExp:0,successMoney:0,herbSpent:0,gathers:0,actionExp:0,firstHerb:0,firstMoney:0,firstExp:0,married:0,peakHerb:0,herb30:0,money30:0,exp30:0,exp60:0,herb60:0,money60:0,hasGather:0,hasPill:0,schoolDone:0};
  const ages=Array(10).fill(null);
  const steps=Array(9).fill(0);
  let n=0;
  let farmer=hist&&!S.medals.includes(14);
  let hermit=hist&&!farmer&&!S.medals.includes(8)&&S.medals.includes(4);
  let family=hist&&S.medals.includes(19)===false;

  const shortage=(j)=>p.money<makeCost(j)[1]||p.herb<makeCost(j)[0];
  const schoolScore=i=>Number(i===4&&!S.medals.includes(9)||i===5&&!S.medals.includes(10))*250+Number(miss('schools',i))*100+
   (i===0&&miss('gear',1)||i===3&&miss('gear',3)?12:0)+[0,1,2].filter(j=>miss('spells',3*i+j)&&openItem('spells',3*i+j,p.ach)).length*5;
  function chooseEvent(){
   let {ids,type}=p.events[0],info=situation(),j=0;
   if(p.age===30&&type==="exam"){stats.herb30=p.herb;stats.money30=p.money;stats.exp30=p.exp}
   if(type==="return"){stats.herb60=p.herb;stats.money60=p.money;stats.exp60=p.exp}
   if(type==='pursuit')j=2;
   if(type==='result')stats.confirms++;else stats.events++;
   if(hist&&type==='return'){let z=info.opt.findIndex(o=>o.label==='下河寻印'&&o.enable);if(miss('gear',0)&&z>=0)j=z;else if(!S.pictures.includes("CU3"))j=info.opt.findIndex(o=>o.label==='回首旧时月')}
   if(type==='meet')j=hist?0:1;
   if(type==='wish'||type==='debt')j=info.opt[0].enable?0:1;
   if(type==='echo')j=hist&&!S.medals.includes(19)?0:1;
   if(type==='trip')j=cfg.risky&&ids[0]!==1&&info.opt[0].enable?0:1;
   if(type==='trial')j=cfg.risky?0:1;
   if(type==='learn'){
    const prioritise=[19,0,1,4,6,9,10,3,7,18,20];
    const value=i=>(hist&&miss('spells',i)?100:0)+20-(prioritise.includes(i)?prioritise.indexOf(i):19);
    j=indices(ids).sort((a,b)=>value(ids[b])-value(ids[a]))[0];
   }
   if(type==='exam'){
    j=info.opt.length-1;
    if(hist&&p.age===30&&(farmer||!S.medals.includes(2)||!S.medals.includes(18)))j=0;
    if(j&& (cfg.school||hist&&!farmer&&!hermit)&&p.rank>0&&p.exp>=18){
     j=Number(p.age===30)+(hist&&schoolScore(ids[1])>schoolScore(ids[0])?1:0);
    }
   }
   if(hist&&p.age===30&&type==='exam'&&S.count>=4&&!S.pictures.includes('CU1'))j=0;
   if(hist&&p.age===30&&type==='exam'&&S.count>=4&&S.pictures.includes('CU1')&&(!S.pictures.includes('CU2')||!S.pictures.includes('CU3')))j=info.opt.length-1;
   if(!info.opt[j]?.enable)j=info.opt.findIndex(o=>o.enable);if(type==='stay')j=1;
   const m=p.money,x=p.exp;
   decide(j);
   if(p){
    stats.storyExp+=p.exp-x;
    if(type==='exam')stats.examExp+=p.exp-x;
    if(type==='trip')stats.tripMoney+=p.money-m;
    if(type==='trial')stats.trialMoney+=p.money-m;
   }
  }
  function play(a,y,w=0,who=-1){
   stats.acts++;
   p.where=w;
   if((y>6&&p.rank<9)||![1,3,6,24,60].includes(y))throw Error('bad duration');
   const x=p.exp,h=p.herb,m=p.money;
   const years=run(a,y,who);
   if(!years)throw Error('No action '+[a,y,p?.age,p?.money,p?.rank,p?.hurt]);
   if(a===6){stats.herbYears+=years;stats.gathers++}
   if(a===1)stats.work+=years;
   if(a===0)stats.training+=years;
   if(a===5)stats.wander+=years;
   if(p){
    if(a===6)stats.herbGain+=p.herb-h;
    stats.actionExp+=p.exp-x;
    if(!stats.firstExp&&p.age===19){stats.firstExp=p.exp;stats.firstHerb=p.herb;stats.firstMoney=p.money}
   }
  }
  // herb 走正常采集与炼制。ceiling 免除药材和银两成本，用来测试收益上限。
  function tonic(){
   const stress=flags.route==='ceiling';
   if(!Alchemy.free()||(!stress&&flags.route!=='herb'))return false;
   const a=p.alchemy;
   function consume(id){
    if(Alchemy.blocked(D.formulas[id],true))return false;
    const reserve=[p.herb,p.money,a.mat.slice()];
    if(stress){p.herb=p.money=100;a.mat.fill(10)}
    const ok=Alchemy.make(id,stress&&S.book.pills.includes(id));
    if(stress)[p.herb,p.money,a.mat]=reserve;
    if(!ok)return false;
    if(!Alchemy.take(id))throw Error('medicine '+id);
    stats.tonics++;stats.acts+=2;stats.extraYears=a.life;stats.statGain=a.gain.reduce((x,y)=>x+y,0);
    return true;
   }
   if(p.hurt)return consume(33)||consume(32)||consume(31);
   if(stress){
    for(const id of [30,29,28,27,26,23,20,17,24,21,18])if(consume(id))return true;
    if(!a.aura&&!ready())return consume(14)||consume(9);
    return false;
   }
   if(ready()&&p.limit-p.age>=risk().years)return false;
   // 每境首次补益，尽量不占用下一炉破境丹的材料。
   const k=p.rank>>2;
   const id=p.rank>=13&&!a.used[28]?28:p.rank>=9&&!a.used[27]?27:p.rank>=5&&!a.used[26]?26:p.rank>=1&&!a.used[17]?17:-1;
   if(id<0||Alchemy.blocked(D.formulas[id],true)||p.limit-p.age<3)return false;
   const [h,m]=Alchemy.cost(id),[rh,rm]=makeCost(k),mat=D.formulas[id].mat;
   if(!a.mat[mat]){const [,w,act]=D.ingredients[mat];play(act,1,w);return true}
   if(p.herb<h+rh){play(6,1,3);return true}
   if(p.money<m+rm){play(1,1,1);return true}
   return consume(id);
  }
  function nextAction(){
   if(p.duel){while(!p.duel.result){Arts.act(p.duel,Arts.auto(p.duel));stats.acts++}Arts.settle();return}
   if(p.events.length){chooseEvent();return}
   if(Potential.left()>0){
    const i=(p.trained||0)%3===2?1:0;
    if(Potential.train(i)||Potential.train(1-i)||Potential.train(2)){stats.acts++;return}
   }
   if(tonic())return;
   if(p.hurt){play(4,6);return}
   stats.peakHerb=Math.max(stats.peakHerb,p.herb);
   if(p.task>=3)stats.schoolDone=1;
   if(cfg.school&&p.school>=0&&p.task<3&&p.age<p.due){
    const a=jobAct[p.school];if(a===0&&!p.money&&!spell(18)){play(1,1);return}
    play(a,p.task===0?3:1,jobPlace[p.school]);return;
   }
   if(hist){
    if(farmer&&p.age<22){play(1,6);return}
    if(!farmer&&miss('gear',4)&&p.age===16){play(6,1);return}
    if(p.age<=29&&p.age>=20&&family&&p.bonds[0]===-1&&p.age<28){play(2,1,0);return}
    const spouseGoal=indices(D.friends).find(i=>alive(i)&&!p.spouse.includes(i)&&(family||miss('cg',i)||!S.pictures.includes('LY'+(1+i)))&&p.age+1<D.friends[i][10]);
    if(spouseGoal!=null&&!(p.school>=0&&p.task<3&&p.age<p.due)){
      if(p.bonds[spouseGoal]>=5&&p.wish.includes(spouseGoal)){marry(spouseGoal);stats.married++}
      else play(7,1,spouseGoal,spouseGoal);
      return;
    }
    if(farmer){
     if(p.age<20){play(1,3);return}
     if(p.age<30&&p.bonds[1]===-1&&p.age>=21&&p.boat>=6){play(1,1,1);return}
     if(p.age>=30&&!p.trade){play(1,6);return}
     if(p.age>=30&&p.trade&&p.bonds[1]===-1&&p.age<32){play(1,1,1);return}
     play(1,6);return;
    }
    if(p.school>=0&&p.task<3&&p.age<p.due){
     const a=jobAct[p.school];if(a===0&&!p.money&&!spell(18)){play(1,1);return}
     play(a,p.task===0?3:1,jobPlace[p.school]);return;
    }
    if(p.age>=30&&!p.trade&&!S.medals.includes(7)&&!p.bridge){play(1,6);return}
    if(p.age>=30&&!p.trade&&!S.medals.includes(18)&&p.pledge){play(1,6);return}
    if(p.age<30&&(!S.medals.includes(2)||!S.medals.includes(18))&&p.boat<6){
     play(1,6);return;
    }
    const neo=indices(D.friends).find(i=>(family||miss('cg',i)||!S.pictures.includes('LY'+(1+i)))&&openItem('friends',i,p.ach)&&p.bonds[i]===-1&&p.age>=D.friends[i][3]-1&&p.age<D.friends[i][4]);
    if(neo!=null&&!(p.age<30&&p.exp<18)&&p.age+5<p.limit){play(1,1,neo);return}
    if(p.age>36&&p.school<0&&!S.medals.includes(18)&&p.pledge&&!p.trade){play(1,6);return}
    if(miss('gear',0)&&p.age>=54&&p.age<60&&p.herb<3){play(6,1);return}if(miss('skills',2)&&p.age>40){play(2,3);return}
    if(miss('skills',4)&&p.age>40){play(1,1,1);return}
   }
   if(flags.route==='paths'&&!p.hurt){
    const list=Paths.offers().sort((a,b)=>D.spells[b][1]-D.spells[a][1]);
    if(list.length&&Paths.study(list[0]))Arts.setManual(list[0],true);
    const x=Paths.life(),j=p.rank>>2;
    if(Paths.preparing()&&p.age+8<p.limit&&(j<=2?x.polish<2:!x.choice)&&Paths.polish(j===5?2:0))return;
   }
   if(ready()){
    const j=p.rank>>2,r=risk();
    if(p.age+r.years>p.limit){play(1,6);return}
    if(cfg.supply&&shortage(j)&&p.age+r.years+1<p.limit&&r.pct<98){
      if(p.herb<makeCost(j)[0]){play(6,makeCost(j)[0]-p.herb>2&&p.age+r.years+3<p.limit?3:1);return}
      play(1,1);return;
    }
    let use=false;
    if(cfg.pill&&!shortage(j)&&r.pct<98){stats.herbSpent+=makeCost(j)[0];use=brew(j);stats.pills++}
    const focus=cfg.focus&&p.age+r.years+1<=p.limit&&risk(use).pct<98;
    const money=p.money;
    stats.attempts++;steps[j]++;
    attempt(use,focus,1);
    if(p&&p.rank===4*j+1){ages[j]=p.age;stats.successMoney+=p.money-money}
    return;
   }
   if(cfg.cloud&&p.rank>=9){play(5,60);return}
   if(cfg.fixed!=null){play(cfg.fixed,p.rank>=9?60:6);return}
   if(!p.money&&!spell(18)){play(1,1);return}
   play(0,6);
  }
  while(p&&n++<3000){
   if(p.duel||p.events.length){nextAction();continue}
   while(lands().job&&canPlay(lands().job))solve(lands().job);
   if(!lands().job&&p.age>=31&&firstPrize()){finish('归隐山林');break}
   nextAction();
  }
  for(let t of ['events','attempts','acts','confirms','pills'])metrics[t]+=stats[t];
  if(p||!S.end)throw Error('stall '+[p?.age,p?.rank,p?.exp]);
  const e=S.end;S.end=null;stats.hasGather=Number(stats.herbYears>0);stats.hasPill=Number(stats.pills>0);
  if(!e.growth.hp)throw Error('missing growth');
  metrics.invested+=e.growth.spent;
  if(lifeNo>100){
   const levels=Growth.get().xp.map(n=>Math.floor(n/8));
   metrics.gained+=Number(levels.some((n,i)=>n>previous[i]));
   metrics.keySteps+=levels.reduce((sum,n,i)=>sum+Math.floor(n/5)-Math.floor(previous[i]/5),0);
  }
  const subtotal=45+stats.acts*2+stats.attempts*5+stats.events*3+stats.confirms*2+stats.pills*3+(metrics.turns-startMap)*8+(metrics.scenes-startScenes)*30;
  metrics.times[e.reason==='渡尽天劫'?'ascend':e.reason==='归隐山林'?'retire':'other'].push(subtotal);
  if(e.reason==='渡尽天劫')ages[9]=e.age;
  return {...stats,ages,steps,rank:e.rank,end:e.reason,dao:e.dao,age:e.age};
 }
 let lifeNo=0,todo,metrics,retry=0;
 function solve(q){
  if(q.phase===2){if(!writeFate(N%3))throw Error("ending");return}
  if(q.phase===1){metrics.scenes++;retry=0;metrics.grades[roundGrade(q)]++;if(!landResolve(q,q.j<6?1:0))throw Error('decision');return}
  if(q.phase===3){
   if(++retry>2||!retryRound(q))throw Error("retry "+JSON.stringify(q));
   metrics.retries++;return;
  }
  if(q.board){
   expedition(q,()=>{
    metrics[business(q.j)?q.j===17?'delivery':'posts':'turns']++;
    metrics.byArea[q.i]++;if(p?.duel)metrics.battle++;
   });return
  }
  const [b,k,a,w]=chooseTactic(q,retry);
  if(movePlan(q,b,k,a,w).link)metrics.combos++;
  if(!landMove(q,b,k,a,w))throw Error('move');
  metrics[business(q.j)?q.j===17?'delivery':'posts':'turns']++;
  if(q.turn>135)throw Error('turn cap');
 }
 function local(i,j){
  if(!takeQuest(i,j))throw Error('local '+i+'/'+j+' '+S.res);
  if(j===17)metrics.supplies++;
  while(lands().camp)solve(lands().camp);
 }
 function pieces(i,n){
  let z=area(i);
  while(z.parts<n){
   if(S.res[0]>90&&S.res[1]>60&&craftLocal(i,1))continue;
   if(!craftLocal(i,0))local(i,17);
  }
 }
 function development(){
  collect(S.at+Math.floor(1000*flags.minutes*60));
  if(S.count<6){enroll(S.count);if(S.count<3)assign(S.count,S.count)}
  if(S.level[0]<3&&S.res[2]>=10)build(0);
  for(let j=1;j<7;j++)if(S.level[j]<2&&S.res[2]>=10)build(j);
  for(let j=0;j<6;j++)if(S.res[2]>12)learn(j);
  if(!verifyLands(S))throw Error('save '+S.count);
 }
 function trip(i,j){
  const v=feeFor(j)[0];
  if(j===15)for(let b=i-2;b<i;b++)pieces(b,v);
  pieces(i,v);todo=[i,j];let tries=0;
  do{
   life({all:!firstPrize(),focus:true,cloud:true,pill:true,supply:true,roll:true});development();
   if(++tries>4)throw Error('failed to return');
  }while(lands().job);
  todo=null;
 }
 if(flags.route){
  seed(N);
  metrics={times:{ascend:[],retire:[],other:[]},turns:0,scenes:0,acts:0,attempts:0,events:0,confirms:0,pills:0,invested:0};
  const rows=[],mode=flags.route;
  for(let j=0;j<flags.lives;j++){
   const g=Growth.get(),before=Growth.pace();
   const row=life({school:true,focus:true,pill:true,supply:true,roll:true,risky:mode==='risk'});
   const snap=S.history[0].growth;
   if(snap.startRate!==before.rate||snap.nextRate!==Growth.pace().rate)throw Error('归山速度与下一世不符');
   rows.push({tonics:row.tonics,years:row.extraYears,stat:row.statGain,rank:row.rank,asc:row.end==='渡尽天劫',rate:before.rate});
   if(mode==='none')continue;
   if(mode==='build'){
    collect(S.at+900000);
    if(!g.build[0])Growth.expand(0);
    if(!g.build[1])Growth.expand(1);
    if(g.build[2]<4)Growth.expand(2);
   }
   Growth.train(1,mode==='half'?Math.floor(row.dao/2):Math.min(480,S.res[2]));
  }
  return rows;
 }
 seed(N);enroll(0);assign(0,0);
 metrics={times:{ascend:[],retire:[],other:[]},byArea:Array(12).fill(0),battle:0,retries:0,grades:[0,0,0],combos:0,turns:0,posts:0,delivery:0,scenes:0,acts:0,attempts:0,events:0,confirms:0,pills:0,supplies:0};
 const gates=[];
 Object.assign(metrics,{invested:0,gained:0,keySteps:0});
 Growth.get().auto=flags.auto;
 for(let i=0;i<12;i++){
  if(!openZone(i))throw Error('gate '+i);
  gates.push(S.count);
  for(let t=0;t<6;t++)for(let j=0;j<6;j++)if(t<lengths[j]){
   trip(i,j);
   for(let k=0;k<3;k++){
    const b=projectCost(area(i),k);
    if(b){pieces(i,b[0]);if(!localBuy(i,k))throw Error('buy '+i+' '+k+' '+b+' '+S.res)}
   }
   if(t===lengths[j]-1)local(i,6+j);
  }
  for(let j=12;j<=14;j++)trip(i,j);
  if(i%3===2)trip(i,15);
 }
 if(!firstPrize())throw Error('missing collections '+JSON.stringify([S.medals,S.pictures.length,S.level,S.learned,Object.fromEntries(Object.entries(S.book).map(([k,x])=>[k,x.length]))]));
 trip(11,16);
 if(journeyTotal()!==401||lands().end!==N%3)throw Error('missing end');
 const {turns,posts,delivery,scenes,acts,attempts,events,confirms,pills,supplies}=metrics;
 metrics.levels=Growth.get().xp.map(n=>Math.floor(n/8));
 metrics.lateGain=+(metrics.gained*100/(lifeNo-100)).toFixed(2);
 metrics.every=+((lifeNo-100)/Math.max(1,metrics.keySteps)).toFixed(2);
 const classic=lifeNo*45+acts*2+attempts*5+events*3+confirms*2+pills*3;
 const story=scenes*15+401*4*15;
 const active=classic+story+180*supplies;
 for(const [k,v] of Object.entries(metrics.times)){
  const t=v.sort((a,b)=>a-b);metrics.times[k]=[t.length,t[Math.floor(t.length/2)]||0];
 }
 return {lifeNo,gates,...metrics,classic,story,breakEven:(360000-active)/(turns+posts),quick:active+4*(turns+posts),seconds:active+12*(turns+posts),fast:active+8*(turns+posts),slow:active+16*(turns+posts),ending:lands().end,dao:S.res[2],photos:lands().photos.length};
}
module.exports=simulate;
if(require.main===module){
let result=[];
const n=Number(process.argv[2]||1);
for(let seed=1;seed<=n;seed++)result.push(simulate(Object.create(Math),seed,{minutes:+(process.argv[3]??15),auto:process.argv[5]==='auto'}));
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(result,null,2));
console.log(JSON.stringify(result[0]));
for(let k of ['lifeNo','classic','turns','posts','combos','supplies','quick','seconds','fast','slow','breakEven','invested','lateGain','every','dao']){
 const a=result.map(r=>r[k]).sort((a,b)=>a-b);console.log(k,[.1,.5,.9].map(q=>a[Math.ceil(n*q)-1]));
}
}
