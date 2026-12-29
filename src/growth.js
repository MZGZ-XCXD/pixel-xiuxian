'use strict';
// 局外账本只在玩家主动投入或结算时写入。入世快照让建设、回溯与旧档续战互不干扰。
const Growth=(()=>{
 const names=['淬体','聚气','悟道','剑道','术法','福缘','聚财','长生'];
 const sites=['灵脉','玄铁矿','聚灵阵','修炼塔'];
 const stones=['灵砂','玄铁','灵晶','星髓'];
 const realms=['凡人','炼气','筑基','金丹','元婴','化神','炼虚'];
 const series=['松风','伏波','奔雷','玄鳞'];
 const sets=['气血增加 100 点，每轮恢复 8 点气血。','法强增加 18 点，开场叠一层水印。','攻击增加 18 点，暴击率提高 6 个百分点。','防御与灵抗各加 16 点，开场获得 80 点护盾。'];
 const zero=n=>Array(n).fill(0);
 const blank=()=>({xp:zero(8),focus:3,auto:false,stores:zero(4),build:zero(4),clock:0,study:zero(6),work:[-1,-1],relics:[null,null],wear:[true,true],
  floor:0,seal:0,bests:{},peak:0,blow:0,victories:0});
 const get=()=>S.hill??=blank();
 const skill=(i,g=get())=>Math.floor(g.xp[i]/8);
 const level=i=>p?.roots?.levels[i]||0;
 const site=i=>p?.roots?.sites[i]||0;
 function bonus(n,g){
  const l=g.xp.map(x=>Math.floor(x/8)),t=i=>Math.floor(l[i]/5),[vein,mine,array,tower]=g.build;
  const strength=Math.floor(Math.sqrt(n)*3);
  return {hp:Math.min(n,10)*6+Math.min(n,50)*2+n+l[0]*10,atk:strength+l[3]*2,magic:strength+l[4]*2,
   def:Math.floor(l[0]/2),mp:l[1]*2,years:l[7]+4*t(7),exp:l[1]+array*2,rate:Math.ceil(l[2]/6),
   cash:Math.ceil(l[6]/3)+school(g)-1,herb:t(6),rare:l[5],blade:Math.min(2,Math.floor((l[3]+15)/20)),
   iron:Math.floor(mine/3),ward:8*t(0)+tower*4};
 }
 const boon=k=>p?.roots?.bonus[k]||0;
 // 宗谱保留超过八十世的记录。归山奖励只读一次，仓库余额、香火和离线产出不算归山所得。
 function pace(g=get(),pending=0){
  let home=pending;
  for(const e of lineage().elders){
   home+=e.dao;
   if(home>=300){home=300;break}
  }
  const study=sumBy(g.xp),built=g.build.reduce((n,lv)=>n+lv*(lv+1),0);
  const points=home+study+built,extra=2**Math.min(10,points/48);
  const base=100+skill(1,g)+2*g.build[2];
  return {home,study,built,points,base,extra,rate:Math.round(base*extra)};
 }
 // 用百分之一倍保存入世时的速度。途中回山投入道痕不改变当世收益。
 const current=()=>p?.curve===0?p.roots.pace:100+boon('exp');
 const formatRate=rate=>Number((rate/100).toFixed(2)).toLocaleString('zh-CN')+' 倍';
 function invest(g,i,amount){
  const n=Math.min(480-g.xp[i],amount);
  if(n<1||!pay([0,0,n]))return 0;
  g.xp[i]+=n;return n;
 }
 function train(i,amount){
  if(!Number.isInteger(i)||!names[i]||!Number.isSafeInteger(amount)||amount<1||amount>480)return 0;
  return invest(get(),i,amount);
 }
 function grant(x){
  const g=get();let i=g.focus;
  for(let k=0;k<8&&x;k++,i=(i+1)%8){
   const add=Math.min(480-g.xp[i],x);if(add){g.xp[i]+=add;x-=add;g.focus=i}
  }
  if(x)g.stores[3]+=x;
 }
 const trials=l=>Math.min(3,Math.floor((l.tests||0)/2));
 function finishLife(row){
  const g=get(),before=bonus(row.no-1,g),old=g.xp.slice(),wins=p.tests||0;
  const achieved=row.reason==='渡尽天劫'?6:0,road=(p.riverDone?1:0)+(p.excellent?1:0);
  const saved=g.stores[3];grant(achieved+trials(p)+road);
  let consumed=0;
  if(g.auto)consumed=invest(g,g.focus,Math.max(0,S.res[2]-72));
  const now=bonus(row.no,g);
  // 本世记录还未写入宗谱，计入本次道痕后再保存下一世的速度。
  const nextRate=pace(g,row.dao).rate;
  row.growth={startRate:current(),nextRate,hp:now.hp-before.hp,atk:now.atk-before.atk,magic:now.magic-before.magic,won:wins,asc:achieved,road,spent:consumed,
   overflow:g.stores[3]-saved,delta:g.xp.map((x,i)=>x-old[i]),to:g.xp.slice(),damage:p.bestStrike||0,power:p.peak||0};
 }
 function enter(){
  const g=get(),b=bonus(S.count,g);
  p.roots={pace:pace(g).rate,levels:g.xp.map(x=>Math.floor(x/8)),sites:g.build.slice(),bonus:b};
  p.limit+=b.years;p.money+=b.cash;p.herb+=b.herb;
  if(level(2)>=5)Potential.addPoint(1,Math.floor(level(2)/5));
  if(level(1)>=5)p.exp+=Math.min(8,Math.floor(level(1)/5));
  if(level(5)>=5)Potential.addPoint(2,Math.floor(level(5)/5));
  wearLegacy(g);
 }
 function speed(base,rate=current()){
  if(base<=0)return;
  const total=(p.extraExp||0)+base*(rate-100);p.exp+=Math.floor(total/100);p.extraExp=(total%100+100)%100;
 }
 function rarities(weights){
  const x=skill(5);return weights.map((w,i)=>i<3?w:w*(1+x*(i-2)/50));
 }
 function protect(){return level(7)>=15&&!p.done.includes('reborn')}
 function levelsDetail(i,l){
  const t=Math.floor(l/5);
  return [
   '气血 +'+l*10+'，双防 +'+Math.floor(l/2)+'，开场护盾 +'+t*8+'。每 20 级少养伤一年，至少一年。',
   '行程修为 +'+l+'%，灵力 +'+l*2+'。每 5 级下山时多得 1 点修为，最多 8 点。',
   '破境率 +'+Math.ceil(l/6)+' 个百分点，悟性 +'+t+'。每 15 级让新学功法多得 1 点心得。',
   '攻击 +'+2*l+'，开局剑意 +'+Math.min(2,Math.floor((l+15)/20))+'。10 级后每第三轮用剑命中可追击，威力随等级提升。',
   '法强 +'+2*l+'，首轮术法伤害 +'+t*4+'%。5 级和 25 级各让术法冷却少一轮。',
   '紫、橙、红品灵根和天赋的抽取权重分别提高 '+l*2+'%、'+l*4+'%、'+l*6+'%。气运 +'+t+'，新装备有 '+Math.floor(l/2)+'% 的机会再升一阶。',
   '下山多带 '+Math.ceil(l/3)+' 两银子和 '+t+' 株灵草。每 10 级增加一份山河原料和一次生产的木材、青石各一份。',
   '寿元 +'+(l+4*t)+' 年。15 级后每世可挡一次破境死劫，改为养伤三年。'
  ][i];
 }
 // 扩建与原山门分开记账，升级不改变旧版通关门槛。
 const school=g=>1+Math.floor(sumBy(g.build)/4);
 const aptitude=i=>[86,82,78,93,88,96][i];
 const realm=(i,g=get())=>Math.min(6,Math.floor(((member(i)?.xp||0)+g.study[i]*2)/5));
 function output(j,g=get()){
  const lv=g.build[j],id=g.work[j];if(!lv)return 0;
  return 2*lv+Math.floor(lv/5)*4+(id<0?0:Math.ceil(aptitude(id)*(1+realm(id,g))/60));
 }
 function produce(dt){
  const g=S.hill;if(!g||!g.build[0])return;
  g.clock+=dt;const n=Math.floor(g.clock/600000);g.clock%=600000;
  for(let j=0;j<2;j++)g.stores[j]+=n*output(j,g);
 }
 const receipt=(i,g=get())=>{
  const n=g.build[i];if(n>=12)return null;
  const m=1+Math.floor(n/4);
  return {base:[6+4*n,4+3*n,2+2*n],mats:[i===1?4*m:i>1?10*m:0,i>=2?6*m:0,n>=4||i===3?m:0,0]};
 };
 const allowed=(i,g=get())=>i===0?S.level[3]>0:i===1?g.build[0]>0:i===2?g.build[1]>0:g.build[2]>=2;
 const canPay=(bill,g=get())=>!!bill&&affordable(bill.base)&&bill.mats.every((n,j)=>g.stores[j]>=n);
 function buy(bill,g=get()){
  if(!canPay(bill,g))return false;
  pay(bill.base);bill.mats.forEach((n,j)=>g.stores[j]-=n);return true;
 }
 function expand(i){
  const g=get();
  if(!sites[i]||!allowed(i,g)||!buy(receipt(i,g),g))return false;
  g.build[i]++;return true;
 }
 function mill(i){
  const g=get();
  if(i===0&&g.build[0]&&pay([4,2,0])){
   for(let j=0;j<2;j++)g.stores[j]+=output(j,g);
  }else if(i===1&&g.build[1]&&g.stores[0]>=6&&g.stores[1]>=4){
   g.stores[0]-=6;g.stores[1]-=4;g.stores[2]+=1+Math.floor(g.build[2]/4);
  }else if(i===2&&g.build[3]&&g.stores[2]>=2){
   g.stores[2]-=2;grant(Math.min(6,2+Math.floor(g.build[3]/3)));
  }else return false;return true;
 }
 function assignJob(id,j){
  const m=member(id),g=get();if(!m||![0,1].includes(j)||!g.build[j])return false;
  if(S.estates)S.estates.jobs[id]=-1;
  if(g.work[j]===id){g.work[j]=-1;return true}
  if(m.post>=0)m.post=-1;
  if(g.work[1-j]===id)g.work[1-j]=-1;
  g.work[j]=id;return true;
 }
 function teach(id){
  const g=get();if(!member(id)||g.study[id]>=15||!g.stores[2])return false;
  g.stores[2]--;g.study[id]++;return true;
 }
 // 传世库保存器物原型，后人带走的是当世副本，拆解不会取回精铁。
 function wearLegacy(g){
  if(!g.relics.some((r,j)=>r&&g.wear[j]))return;
  const a=Arts.sheet();
  g.relics.forEach((item,j)=>{
   if(item&&g.wear[j]){
    a.slots[j]=a.bag.length;a.bag.push({...Affix.copy(item),heir:true});
    note('你带上了宗门传下的「'+Arts.forgeNames[item.kind]+'」。');
   }
  });
 }
 const value=o=>o?9+o.lv*4+o.quality*5+(o.refined||0)*5:0;
 function treasure(op,k){
  if(!p||p.duel||p.events.length)return false;
  const a=Arts.sheet(),o=a.bag[k],g=get();if(!o)return false;
  const j=o.kind>>2;
  if(op==='keep'){
   if(!pay([0,0,3]))return false;
   g.relics[j]={kind:o.kind,quality:o.quality,lv:o.lv,mod:o.mod,lines:Affix.copy(o).lines,...(o.locks?{locks:o.locks.slice()}:{}),refined:o.refined||0};
   g.wear[j]=true;o.heir=true;
  }else if(op==='hone'){
   const n=o.refined||0;if(n>=5||a.iron<2+n)return false;
   a.iron-=2+n;o.refined=n+1;
  }else if(op==='align'){
   if(a.iron<3)return false;
   a.iron-=3;o.kind=4*j+(o.kind+1)%4;Arts.remember(a);
  }else return false;
  return true;
 }
 function equipInfo(a){
  const [w,c]=a.slots.map(i=>a.bag[i]);
  return {pair:w&&c&&w.kind%4===c.kind%4?w.kind%4:-1,weapon:w?.quality??-1,coat:c?.quality??-1};
 }
 // 战力只估算斗法。修炼速度与破境胜算单独展示，避免换装造成虚高。
 const combatWeights=[0,0,0,0,0,0,0,3,5,3,3,1,1,0,0,0,5,2];
 const power=h=>Math.round(h.atk*4+h.magic*4+h.def*3+h.res*3+h.hp+2*h.mp+h.crit*4+h.speed*2+
  h.regen*5+h.dodge*6+Math.max(0,h.force-150)*2+(h.fx?.reduce((s,v,i)=>s+v*combatWeights[i],0)||0));
 function tally(){
  const n=power(Arts.stats()),g=get();
  p.peak=Math.max(p.peak||0,n);g.peak=Math.max(g.peak,n);return n;
 }
 function damage(d,n,crit=false,hits=1){
  d.lastCrit=crit;d.impact=n;
  if(n<1){d.chain=0;return}
  d.dealt=(d.dealt||0)+n;d.crits=(d.crits||0)+Number(crit);d.chain=hits;
  d.high=Math.max(d.high||0,n);d.strikes=(d.strikes||0)+hits;
 }
 function record(d){
  if(d.id===9&&!d.tower)return;
  const g=get();tally();
  g.blow=Math.max(g.blow,d.high||0);p.bestStrike=Math.max(p.bestStrike||0,d.high||0);
  if(d.result==='won'){
   g.victories++;
   if(d.id<9&&!d.tower&&!d.origin)p.tests=(p.tests||0)+1;
  }
 }
 // 通天塔的敌人按层数成长，和玩家当前战力无关。每层只领一次首通奖励。
 const bosses=['噬潮蛟王','焚天朱雀','裂天兽皇'];
 const modes=['寻常','凶险','绝境'],mult=[1,1.5,2];
 function challenge(k,diff=0,floor=get().floor+1){
  const world=k>0,n=world?[0,8,22,40][k]:floor;
  const id=world?[0,1,4,8][k]:n%5===0?[5,7,8][(n/5-1)%3]:[6,1,4][(n-1)%3];
  const boss=world||n%5===0,scale=1+diff*.25;
  const title=world?bosses[k-1]:'通天塔 · 第 '+n+' 层';
  const rank=Math.min(36,Math.floor(n*.95));
  const hp=Math.round((390+n*57)*(boss?1.45:1)*scale);
  const type=world?k:1+(n-1)%3;
  const key=(world?'B'+k:'T'+n)+'_'+diff;
  return {k,diff,id,boss,rank,n,hp,title,key,type};
 }
 const traits=['','潮鳞未破时，受到的伤害减三成。用破甲一剑破开鳞甲。','每三轮蓄势发动一次烈焰。用破甲一剑打断，或固守反击。','每隔两轮化去一半剑伤。施展术法或趁破绽进攻。'];
 function climb(k,diff,floor){
  const g=get();
  if(!p||p.events.length||p.duel||![0,1,2,3].includes(k)||!modes[diff]||!Number.isInteger(diff))return false;
  if(!k&&(!Number.isInteger(floor)||floor<1||floor>g.floor+1))return false;
  const q=challenge(k,diff,floor);
  if(!Arts.start(q.id))return false;
  const d=p.duel;
  Object.assign(d,{tower:{k,diff,n:q.n},boss:q.boss,rank:q.rank,enemy:q.hp,max:q.hp,text:q.title+' · '+traits[q.type]});
  return true;
 }
 function enemy(d){
  const t=d.tower;return challenge(t.k,t.diff,t.n);
 }
 const strength=()=>get().seal*8+site(3)*3;
 function rankFactor(d){
  const q=enemy(d);
  return (1+Math.max(0,q.n-36)*.04)*(1+q.diff*.25)/(1+strength()/100);
 }
 function damageFactor(d,magic,k,weak){
  const q=enemy(d),hit=1+strength()/100;
  if(q.type===1&&!d.armor&&k!==4)return hit*.7;
  if(q.type===3&&d.round%2===0&&!magic&&!weak)return hit*.5;
  return hit;
 }
 function reward(d){
  const g=get(),q=enemy(d),prior=g.bests[q.key],turns=Math.max(1,d.round-1);
  const better=!prior||turns<prior;
  const repeat=q.k?!!p.bossLoot?.includes(q.k):q.n<=g.floor;
  const base=q.k?5+q.k*2:3+Math.floor(q.n/5)+(q.boss?2:0);
  const drop=repeat?0:Math.floor(base*mult[q.diff]);
  return {q,prior,better,turns,drop};
 }
 function settle(d){
  if(p?.duel!==d||!d.result)return false;
  const g=get(),{q,better,turns,drop}=reward(d);
  p.duel=null;
  if(d.result==='won'){
   if(better)g.bests[q.key]=turns;
   const medicine=Alchemy.spoils(d,true)+(q.k&&drop?Paths.reward(8+q.k,d.seed):'');
   if(q.k)add(p.bossLoot??=[],q.k);else g.floor=Math.max(q.n,g.floor);
   g.stores[3]+=drop;
   if(drop)Arts.sheet().iron+=1+q.diff;
   Arts.record(q.title+'，'+turns+' 轮得胜。'+(drop?'带回 '+drop+' 份星髓和 '+(1+q.diff)+' 份精铁。':'本次只记用时。')+medicine);
  }
  return true;
 }
 const sealPrice=(g=get())=>4+Math.floor(g.seal/5);
 function temper(){
  const g=get(),n=sealPrice(g);if(g.stores[3]<n||p?.duel)return false;
  g.stores[3]-=n;g.seal++;return true;
 }
 function valid(s){
  const g=s.hill,l=s.life;
  const nat=(x,max=1e12,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
  const list=(a,n,hi,lo=0)=>Array.isArray(a)&&a.length===n&&a.every(x=>nat(x,hi,lo));
  const optional=(o,keys)=>keys.every(k=>o?.[k]==null||nat(o[k]));
  if(g!=null){
   if(!list(g.xp,8,480)||!nat(g.focus,7)||typeof g.auto!=='boolean'||!list(g.stores,4,1e12)||!list(g.build,4,12)||!nat(g.clock,599999)||
    !list(g.study,6,15)||!list(g.work,2,5,-1)||g.work.some((id,j)=>id!==-1&&(!g.build[j]||!s.line?.members.some(m=>m.id===id&&m.post===-1)||g.work[1-j]===id)))return false;
   if(!Array.isArray(g.relics)||g.relics.length!==2||g.relics.some((o,j)=>o!==null&&(!o||!nat(o.kind,7)||o.kind>>2!==j||!nat(o.quality,5)||!nat(o.lv,3)||!Affix.valid(o)||!nat(o.refined,5)))||
    !Array.isArray(g.wear)||g.wear.length!==2||!g.wear.every(x=>typeof x==='boolean'))return false;
   if(!['floor','seal','blow','peak','victories'].every(k=>nat(g[k],1e12))||!g.bests||typeof g.bests!=='object'||Array.isArray(g.bests)||
     !Object.entries(g.bests).every(([k,v])=>/^(T[1-9]\d*|B[123])_[012]$/.test(k)&&nat(v,24,1)))return false;
  }
  for(const e of [...s.history,s.first,s.end]){
   const x=e?.growth;
   if(x&&[x.startRate,x.nextRate].some(n=>n!=null&&!nat(n,188416,100)))return false;
   if(x!=null&&(!list(x.delta,8,480)||!list(x.to,8,480)||!['hp','atk','magic','won','asc','road','spent','overflow','damage','power'].every(k=>nat(x[k]))))return false;
  }
  if(!l)return true;
  const b=l.roots;
  if(l.curve===0&&!nat(b?.pace,188416,100))return false;
  if(b&&(!g||!list(b.levels,8,60)||!list(b.sites,4,12)||!b.bonus||!Object.keys(bonus(0,g)).every(k=>nat(b.bonus[k]))))return false;
  if(!optional(l,['tests','peak','bestStrike','extraExp'])||l.bossLoot!=null&&(!Array.isArray(l.bossLoot)||!l.bossLoot.every(k=>nat(k,3,1))))return false;
  if(l.arts?.bag.some(o=>o.refined!=null&&!nat(o.refined,5)||o.heir!=null&&typeof o.heir!=='boolean'))return false;
  if(l.duel)for(const d of [l.duel,...l.duel.history]){
   if(!optional(d,['dealt','crits','chain','high','strikes','impact']))return false;
   const t=d.tower;
   if(!t!==!l.duel.tower)return false;
   if(t){
    if(!g||d.origin||!nat(t.k,3)||!nat(t.diff,2)||!nat(t.n,t.k?40:g.floor+1,1))return false;
    const q=enemy(d);
    if(q.n!==t.n||q.id!==d.id||q.hp!==d.max||q.boss!==d.boss||q.key!==enemy(l.duel).key)return false;
   }
  }
  return true;
 }
 return {get,names,skill,level,site,bonus,boon,pace,current,formatRate,invest,train,grant,trials,finishLife,enter,speed,rarities,protect,levelsDetail,
  sites,stones,realms,school,realm,aptitude,output,produce,receipt,allowed,canPay,expand,mill,assignJob,teach,series,sets,value,treasure,equipInfo,power,tally,damage,record,
  bosses,modes,mult,challenge,traits,climb,enemy,strength,rankFactor,damageFactor,reward,settle,sealPrice,temper,valid};
})();
