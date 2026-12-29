'use strict';
// 单一存档。只有收取宗门产出时读取现实时间。
function fresh(now=Date.now()){
 return {format:1,at:now,res:[24,20,0],level:[1,0,0,0,0,0,0],carry:[0,0,0],incense:0,
 pictures:[],learned:[],medals:[],book:{roots:[],traits:[],schools:[],blood:[],spells:[],gear:[],skills:[],friends:[],pills:[],cg:[],close:[],ways:[]},
 history:[],count:0,draft:null,life:null,end:null,sound:false};
}
let S=fresh(),p=null;
const indices=a=>a.map((_,i)=>i), pick=a=>a[Math.floor(Math.random()*a.length)],
 chance=x=>Math.random()*100<x, add=(a,x)=>{if(!a.includes(x))a.push(x)},
 cap=(x,n=100)=>Math.min(x,n), knows=(k,i)=>p[k].includes(i), has=i=>knows('traits',i),
 spell=i=>knows('spells',i), legacy=i=>knows('legacy',i), gear=i=>knows('gear',i), skill=i=>knows('skills',i);
function sample(a,n){
 a=a.slice();const out=[];while(a.length&&out.length<n)out.push(...a.splice(Math.floor(Math.random()*a.length),1));return out;
}
function req(k,i){
 if(k==='schools')return D.schoolReq[i];
 if(k==='spells')return i<18?[...D.schoolReq[Math.floor(i/3)],...(i%3===2?[D.spellReq[Math.floor(i/3)]]:[])]:[];
 if(k==='cg')k='friends';
 return ['friends','roots','traits','blood'].includes(k)?D[k][i].slice(k==='friends'?11:3):[];
}
const openItem=(k,i,ach=S.medals)=>req(k,i).every(n=>ach.includes(n)),
 pool=(k,ach)=>indices(D[k]).filter(i=>openItem(k,i,ach));
function draw(k,n){
 const a=pool(k),out=[];
 while(out.length<n&&a.length){
  const weights=Growth.rarities([36,30,20,10,3,1]).map((w,j)=>a.some(i=>D[k][i][1]===j)?w:0);
  let r=Math.random()*weights.reduce((v,x)=>v+x,0);
  let grade=weights.findIndex(x=>(r-=x)<0);
  const i=pick(a.filter(i=>D[k][i][1]===grade));out.push(i);a.splice(a.indexOf(i),1);
 }return out;
}
function medal(n){add(S.medals,n)}
function discover(k,i){add(S.book[k],i)}
function collect(now=Date.now()){
 const delta=cap(Math.max(0,now-S.at),(S.level[0]>1?12:8)*3600000);
 S.at=Math.max(now,S.at);supplyLands(delta);Growth.produce(delta);Paths.produce(delta);
 return rates().map((minutes,j)=>{
  let lv=S.level[j+1];if(!lv)return 0;
  let ms=minutes*60000, t=S.carry[j]+delta, value=Math.floor(t/ms)*outputAt(j);
  S.carry[j]=t%ms;S.res[j]+=value;
  if(j===2){S.incense+=value;if(S.incense>=4)medal(11)}
  return value;
 });
}
const affordable=cost=>cost&&cost.every((n,j)=>S.res[j]>=n),
 costOf=i=>D.buildings[i][3+S.level[i]-(i===0?1:0)];
function pay(cost){if(!affordable(cost))return false;cost.forEach((n,i)=>S.res[i]-=n);return true}
function build(i){
 if(i===7){
  if(S.level.slice(1,4).some(Boolean)||!pay([12,12,0]))return false;
  S.level.splice(1,3,1,1,1);
 }else{
  if(!pay(costOf(i)))return false;S.level[i]++;
 }
 if(S.level.every(Boolean))medal(12);
 timeline(i===7?'修复了林场、采石场和祖师殿。':D.buildings[i][0]+'已修至 '+S.level[i]+' 级。');
 return true;
}
function learn(i){
 if(S.learned.includes(i)||S.level[4+Math.floor(i/2)]<=i%2||!pay([0,0,i%2?5:3]))return false;
 add(S.learned,i);timeline('门人参悟了「'+D.legacy[i][0]+'」。');return true;
}
function roll(){
 const d=S.draft;if(d.rolls.length>=4)return;
 const attr=()=>1+Math.floor(Math.random()*100);
 const earned=!d.rolls.length&&openItem('roots',11)&&(S.unusual||0)>=7;
 d.rolls.push([earned?11:draw('roots',1)[0],attr(),attr(),attr()]);d.choice=d.rolls.length-1;
}
function draft(){
 if(S.life||S.draft||S.end)return;
 const blood=Innate.drawBody();
 S.draft={name:pick(['陆青崖','顾长风','江照月','秦不渡','云知微','许归舟']),face:0,
 rolls:[],choice:0,offers:Fate.offers(),traits:[],legacy:S.learned.filter((x,i,a)=>a.findIndex(y=>(x>>1)===(y>>1))===i).slice(0,S.level[0]),blood};
 roll();
}
function toggle(k,i){
 const d=S.draft,a=d[k];
 if(a.includes(i))a.splice(a.indexOf(i),1);
 else if(k==='traits'?d.offers.includes(i)&&a.length<3:S.learned.includes(i)&&a.length+Number(d.manual!=null)<S.level[0]&&!a.some(x=>(x>>1)===(i>>1)))a.push(i);
}
function begin(){
 const d=S.draft;if(!d||d.traits.length!==3)return;
 const [root,apt,wit,luck]=d.rolls[d.choice];
 p=S.life={name:d.name.trim().slice(0,10)||'无名客',face:d.face,root,apt,wit,luck,calm:false,blood:d.blood,pathway:root===11?d.pathway??0:0,traits:d.traits,legacy:d.legacy,
  age:16,rank:0,exp:0,limit:60,cut:0,bonus:0,fails:0,hurt:0,money:6,herb:1,pills:D.pills.map(()=>0),alchemy:Alchemy.fresh(),
  where:0,act:0,years:3,streak:0,last:-1,boat:0,help:0,bridge:null,job:0,trade:false,pledge:false,
  school:-1,task:0,due:0,trial:0,pet:false,bonds:[-1,-1,-1,-1,-1,-1],spouse:[],wish:[],
  gear:[],skills:[],spells:[],done:[],ach:S.medals.slice(),old:S.medals.slice(),events:[],notes:[],remember:false,
  trips:sample(indices(D.travel).slice(0,5),5).concat(sample(indices(D.travel).slice(5),7))};
 if(openItem('roots',11))S.unusual=d.rolls.some(r=>r[0]===11)?0:(S.unusual||0)+1;
 // 0 表示固定门槛。缺省、8、16、24 都保留在旧角色身上，直到这一世结束。
 p.curve=0;p.newCore=true;p.trainingEra=true;
 S.draft=null;enterSchool(d);
 if(d.gift!=null&&area(d.gift)?.relic>0){
  p.gift=d.gift;
  if(p.gift===0)p.boat=6;
  if(p.gift===7)Potential.addPoint(2,18);
  if(p.gift===10)Potential.addPoint(1,15);
  note('临行前，弟子送来「'+D.maps[p.gift].relic[0]+'」。'+D.gifts[p.gift]);
 }
 Growth.enter();Paths.enter();p.limit+=Innate.longevity();
 if(p.root===1&&p.inherit<3&&once('sword'))Fate.award(3);
 discover('roots',root);discover('blood',p.blood);p.traits.forEach(i=>discover('traits',i));
 note('十六岁那年，你带着 '+p.money+' 两银子和 '+p.herb+' 株灵草下了山。临走前，你答应阿禾，三十岁一定回来帮她守桥。');
}
function income(x,m,h){
 const lines=[];
 if(x)lines.push('修为'+(x>0?'增加':'减少')+'了 '+Math.abs(x)+' 点');
 if(m)lines.push((m>0?'得到了 ':'花了 ')+Math.abs(m)+' 两银子');
 if(h)lines.push((h>0?'收到了 ':'用掉了 ')+Math.abs(h)+' 株灵草');
 return lines.length?lines.join('，')+'。':'';
}
function note(t){p.notes.unshift([p.age,t]);if(p.notes.length>90)p.notes.length=90}
// 因果只跟随当前这一世。已在进行中的旧存档按原有选择补全缺省值。
function ties(){
 return p.ties??={river:p.bridge?1:p.trade?2:0,school:false,extended:[],gifts:[],lamps:false};
}
const lastYear=i=>D.friends[i][10]+(ties().extended.includes(i)?20:0);
function storyYear(a){
 const passage=D.passages.findIndex(x=>a===x[0]);if(passage>=0&&p.age<p.limit)queue('passage',passage);
 if(a===48&&p.spouse.filter(alive).length>0)queue('lanternPair');
 if(a===58&&p.school>=0&&p.task>=3)queue('duty',p.school);
 if(a===180)queue('river',ties().river);
 if(a===122&&ties().gifts.length)queue('oldBox');
}
const costsFor=levels=>Array.from({length:37},(_,r)=>{
 const j=Math.min(8,r>>2),a=levels[j],b=levels[j+1];
 return Math.round(a+(b-a)*Math.min(1,(r-j*4)/(j===8?3:4)));
});
const priorLevels=[9,54,165,470,1560,6800,32000,156000,790000,2100000];
const rankCosts=costsFor(D.cultivation),priorCosts=costsFor(priorLevels),oldCosts=costsFor(priorLevels.map((n,i)=>i===3?430:n));
const once=k=>{if(p.done.includes(k))return false;p.done.push(k);return true},
 queue=(type,...ids)=>p.events.push({type,ids}),
 rankName=r=>r?D.realms[(r-1)>>2][0]+['初期','中期','后期','大圆满'][(r-1)%4]:'凡人',
 target=(r=p.rank)=>p?.curve===0?(p.trainingEra?rankCosts:p.newCore?priorCosts:oldCosts)[r]:Math.round((r>=36?2160:D.realms[r>>2][1+r%4])*(1+(p?.curve||0)*Math.min(4,Math.max(0,(r>>2)-3))/400)),
 nextMajor=()=>p.rank%4===0&&p.rank<36,
 ready=()=>nextMajor()&&p.exp>=target(),
 alive=i=>p.bonds[i]>=0&&p.age<lastYear(i);
function gain(k,i){
 if(knows(k,i))return;
 add(p[k],i);discover(k,i);
 if(k==='spells'&&Growth.level(2)>=15&&p.inherit!==i)Arts.sheet().exp[i]=Math.floor(Growth.level(2)/15);
 note((k==='gear'?'你收下了':'你学会了')+'「'+D[k][i][0]+'」。');
 if(k==='spells'){
  const xp=p.blood===22?3:Number(p.blood===11);
  if(xp){const a=Arts.sheet();a.exp[i]=Math.min(10,a.exp[i]+xp)}
  if(i<3&&p.root===1&&p.roots&&once('sword'))Fate.award(3);
  if(i===8&&p.trade)p.money+=3;
 }
}
function lesson(ids){
 const a=ids.filter(i=>!spell(i)&&openItem('spells',i,p.ach));
 const n=2+Number(p.gift===11||p.root===0&&ids[0]===18||has(11)||chance(Potential.value(p.wit)/3));
 if(a.length)queue('learn',...sample(a,n));
 else{p.exp+=6;note('你把旧招式又练了一遍，修为增加了 6 点。')}
}
function teach(i){lesson([i*3,i*3+1,i*3+2])}
function finish(reason){
 if(!p)return;
 Growth.tally();
 const outstanding=S.rivers?.job;
 if(outstanding?.i===6&&outstanding.board)outstanding.board.pending=-1;
 const climbed=reason==='渡尽天劫';
 const achieved=!!p.trade, kind=climbed?4:achieved?(p.bridge?1:2):p.rank?3:0;
 medal(1);if(!p.rank&&achieved&&reason==='寿元耗尽')medal(14);
 if(achieved&&p.pledge&&p.remember)medal(18);
 const dao=Math.max(S.count===0||p.riverDone?3:1,cap(1+Math.floor((p.rank+3)/4)+Number(p.pledge)+Number(achieved)+Number(p.remember),10));
 S.res[2]+=dao;S.res[0]+=6;S.res[1]+=4;
 const row={name:p.name,face:p.face,age:p.age,rank:p.rank,reason,title:reason==='身死道消'?'劫火余灰':reason==='留在人间'?'人间散仙':D.outcomes[kind],dao,route:p.storm?.ways||[],first:climbed&&!S.first,
  no:++S.count,school:p.school,spouse:p.spouse,river:ties().river,guard:ties().school,gifts:ties().gifts,medals:S.medals.filter(n=>!p.old.includes(n)),notes:p.notes.slice(0,10)};
 Growth.finishLife(row);registerLife(row);
 if(row.first)S.first=row;
 S.history.unshift(row);if(S.history.length>80)S.history.pop();
 S.end=row;S.life=p=null;
}
function checkLife(){
 if(!p||p.events.length||p.duel)return;
 if(p.rank===36){
  if(p.storm?.retired)finish('留在人间');
  else if(p.storm?.through)finish('渡尽天劫');
  else if(p.storm?.ways?.length===3)queue('heaven');
  else{p.storm??={ways:[]};queue('storm')}
 }
 else if(p.age>=p.limit)finish('寿元耗尽');
}

// 先算本次成功率，再对失败样本做一次互斥的后果判定。
function risk(use=false,focus=false){
 const j=Math.min(p.rank>>2,8),row=D.realms[j],major=nextMajor();
 let base=major?row[6]:[0,92,86,80][p.rank%4],retry=cap(p.fails,3)*10;
 let mod=Growth.boon('rate')+Potential.value(p.wit)/10+(p.gift===6&&major&&p.fails?5:0)+(has(13)?3:0)+(gear(3)?3:0)+(!major&&spell(9)?7:0);
 mod+=Affix.total(p.arts,14)+Paths.chanceBonus();
 if(p.blood===22)mod+=8;
 if(!major)mod+=5*Number(p.root===16)+4*Number(p.blood===11);
 if(major)mod+=3*Number(p.blood===13)+Number(use)*(6*Number(p.blood===17)+7*Number(p.blood===19))+(has(57)?j>=4?6:3:0)+3*Wander.skill(1)+Number(use&&has(50))*4;
 else if(has(51))mod+=4;
 mod=+mod.toFixed(2);
 let pct=cap(+(base+mod+retry+(major&&use?Alchemy.breakBonus(j):0)+(major&&(focus||p.calm)?12:0)).toFixed(2),98);
 let shield=has(32)&&!p.done.includes('revive')||has(16)&&!p.done.includes('save')||!!Innate.ward()||Growth.protect()||!!p.alchemy?.ward;
 let death=[1,5,8,10,12,16,20,25,30][j];
 death=+(death*(1-Potential.value(p.luck)/400)).toFixed(2);
 let loss=major?Math.max(1,Math.ceil((target()-target(Math.max(0,p.rank-1)))*.55)):0;
 if(p.rank===0)loss=4;
 return {j,base,mod,retry,pct,death,shield,loss,years:row[7]+Number(focus&&!p.calm),hurt:Math.max(1,2+(j>>1)-Number(p.gift===8)-Number(has(53))-Number(p.blood===17)-Number(has(57))-Math.floor(Growth.level(0)/20)),fatal:shield?0:Number(((100-pct)*death/100).toFixed(2))};
}
function makeCost(j){return Alchemy.cost(j).slice(0,2)}
function brew(j){return Alchemy.make(j)}
function minor(){
 if(nextMajor()||p.rank>=36||p.exp<target())return false;
 let {pct}=risk();
 if(chance(pct)){
  p.rank++;p.fails=0;note('你迈入了'+rankName(p.rank)+'。这次突破的成功率为 '+pct+'%。');
 }else{p.fails++;note('这次冲关未能成功。明年你还可以再试一次。')}
 return true;
}
function attempt(use,focus,path){
 if(!ready()||p.hurt||p.events.length)return;
 const r=risk(use,focus),{j,years,pct}=r;
 if(use&&!p.pills[j]||p.age+years>p.limit)return;
 p.calm=false;p.lastPicture='BR'+(j+1);seeArt(p.lastPicture);const taken=use?Alchemy.name(j,Alchemy.fine(j)):'';if(use)Alchemy.spend(j);
 const ok=chance(pct);let msg='',fatal=false;
 p.last=-1;p.streak=0;
 if(ok){
  Paths.advance(j);p.rank++;p.limit=D.realms[j][5]+Growth.boon('years')+Innate.longevity()+(p.bonusLife||0)+p.alchemy.life-p.cut;p.fails=0;
  if(!j&&legacy(2))p.exp+=3;
  if(j===2&&p.school<0)medal(8);
  if(spell(14)){p.money+=8;Fate.award(4)}
  if(path===0)p.herb+=2;else p.money+=3;
  msg='你已经迈入'+rankName(p.rank)+'。'+(path?'你收到了 3 两银子。':'你收到了 2 株灵草。');
 }else{
  if(p.blood===23)Fate.award(4);
  if(has(27))p.setbacks=Math.min(4,(p.setbacks||0)+1);
  p.fails++;const k=Math.random()*100;
  if(k<r.death){
   if(r.shield)msg=Fate.saveDeath();
   else{fatal=true;msg='冲击'+D.realms[j][0]+'失败，雷火入体，身死道消。'}
  }else if(k<r.death+35){
   let lost=Math.min(p.exp-(p.rank?target(p.rank-1):0),r.loss);
   p.exp-=lost;msg='你的修为从 '+(p.exp+lost)+' 点降到了 '+p.exp+' 点，仍是'+rankName(p.rank)+'。';
  }else{p.hurt=r.hurt;msg='你伤了经脉，需要休养 '+r.hurt+' 年。这段时间也会算进寿命里。'}
 }
 note((use?'服下'+taken+'，':'')+'成功率 '+pct+'% · '+msg);
 if(fatal){p.age+=years;finish('身死道消');return}
 queue('result',ok,msg);
 for(let i=0;i<years&&p.age<p.limit;i++)birthday(false);
 if(ok){
  const sender=Wander.offer(true);
  if(sender>=0)p.events[0].ids[1]+=' '+D.schools[sender][0]+'递来了拜师帖。去「江湖」看信就能答复。';
 }
}
const jobPlace=[2,0,1,1,4,5],jobAct=[0,2,1,2,1,2];
function taskDone(){
 const i=p.school;medal(3);Arts.reputation(i,2);
 if(has(17))p.exp+=5;
 if(has(14)&&p.age<p.due-2)Arts.reputation(i,2);
 if(i===0)gain('gear',1);
 if(i===3)gain('gear',3);
 if(i===4)queue('debt');
 if(i===5){medal(10);gain('skills',0);if(has(22))p.exp+=12}
 note('完成师门三载之约，又获授艺。');teach(i);
 if(p.age>=58)queue('duty',i);
}
function birthday(encounter){
 const a=++p.age;familyYear(a);storyYear(a);
 if(a===18&&S.count&&S.history.length)queue('echo');
 const testAt=[23,38,57,84,138,215,330,500,720].indexOf(a);
 if(testAt>=0&&a<p.limit)queue('trial',testAt);
 if(p.arts?.feud&&a%11===0&&a<p.limit)queue('pursuit',p.arts.enemy);
 if(a===20){if(has(9))p.money+=2;lesson([18,19,20])}
 if(a>=24&&a<=28&&!p.done.includes('lantern')&&p.where===0){once('lantern');queue('lantern')}
 if([30,40,50].includes(a)&&p.school<0){
  queue('exam',...sample(pool('schools',p.ach),2));
 }
 if(a===51&&encounter)Wander.offer();
 if(a===60){
  p.remember=true;medal(6);discover('cg',6);
  ties().river=p.bridge?1:p.trade?2:0;
  queue('return');
 }
 if([19,26,35,45,55,75,110,155,218,315,450,630].includes(a)&&p.trips.length){
  // 见到奇遇时就确定额外选项，查看、存读档都不重掷。
  p.events.push({type:'trip',ids:[p.trips.shift()],blessed:chance(Potential.boon(p.luck))});
 }
 if(a===92&&p.school>=0)teach(p.school);
 if(a===130&&p.school<0)lesson([18,19,20]);
 if(p.school>=0&&p.task<3&&a===p.due+1)note('师门约定的期限已经过了。学过的功法仍然能用。');
 D.friends.forEach((f,i)=>{
  if(p.bonds[i]>=4&&a===f[10]-1&&a<p.limit)queue('late',i);
  if(p.bonds[i]>=0&&a===lastYear(i))note(f[0]+'已经辞世。送信人捎来了最后一封信。');
  if(encounter&&a>=f[3]&&a<=f[4]&&p.where===i&&p.bonds[i]===-1&&openItem('friends',i,p.ach)&&chance(28+Potential.boon(p.luck)+(p.done.includes("letter")?10:0))){
   p.bonds[i]=0;discover('friends',i);queue('meet',i);
  }
 });
}
// 地方见闻沿用本世的记事标记，换地点再回来也只结算一次。
const localFinds=[
 null,null,
 [0,3,'exp',3,'你在崖壁上找到了半招剑谱，照着练了一遍。'],
 [3,1,'exp',2,'潮声歇了，你终于听清了自己的呼吸。'],
 [1,3,'money',4,'你从旧账里查出了一笔重收的利钱。掌柜给了你谢礼。'],
 [2,3,'herb',1,'你替船夫把岸边的灯点亮。他送了你一株夜里才开的灵草。']
];
function localGain(i){
 const [,,key,n]=localFinds[i];
 return {exp:n+' 点修为',money:n+' 两银子',herb:n+' 株灵草'}[key];
}
const tradeYears=()=>legacy(1)||spell(8)||has(19)?3:6;
// 只预演本年度的确定收益。使用临时账本，不推进生日、随机抉择和授艺。
function forecast(act){
 const current=p,state=S;
 try{
  p=JSON.parse(JSON.stringify(current));S={...state,life:p,book:JSON.parse(JSON.stringify(state.book)),medals:state.medals.slice()};
  if(!actOne(act,-1,true))return null;
  return {exp:p.exp-current.exp,silver:p.money-current.money,herbs:p.herb-current.herb,loss:current.limit-p.limit};
 }finally{p=current;S=state}
}
function actOne(act,friend=-1,preview=false){
 const w=p.where,code=act*10+w,startExp=p.exp;
 if(p.hurt&&act!==4||act===4&&!p.hurt||act===5&&p.rank<9||act===7&&!alive(friend))return false;
 const next=p.last===code?p.streak+1:1;
 const practice=act===0?Practices.cost(next):null;
 if(practice&&p.money<practice.price)return false;
 p.streak=next;p.last=code;
 const n=p.streak,rt=p.root;
 if(act===0){
  p.money-=practice.price;p.exp+=practice.exp;
  if(n%3===0&&has(7))p.exp++;
  if(n%3===0){
   p.exp+=({4:1,7:2,12:1,18:3}[rt]||0);
   if(rt===7)p.money++;
  }
  if(rt===21||rt===22&&p.spells.some(i=>i<3))p.exp+=2;
  if(p.blood===20)p.exp++;
  if(n===6&&has(20)&&p.spells.some(i=>i<3)&&once('sharp'))p.exp+=6;
  if(n%6===0&&gear(1))p.exp+=3;
  if(n%6===0&&spell(2))p.exp+=12;
  if(n%3===0&&p.gift===2)p.exp+=2;
  if(n%3===0&&spell(7))p.money+=2;
  if(rt===9&&once('lightning'))p.exp+=5;
  if(practice.loss){
   once('borrow');p.cut+=practice.loss;p.limit-=practice.loss;
   note('你施展借命诀，多得 9 点基础修为，折寿 '+practice.loss+' 年。');
  }
 }else if(act===1){
  p.money+=3+2*Number(p.gift===5)+Number(gear(5))+Number(spell(1))+(spell(13)?4:0)+(skill(1)?3:0)+Number(spell(19));
  p.exp+=(spell(1)?2:0)+Number(spell(19)&&n%3===0)+(p.blood===2?2:0);
  if(n%3===0)p.money+=Innate.coins()+4*Number(has(6));
  if(n%2===0&&has(35))p.money+=2;
  if(has(18)&&p.boat>0)p.money+=2;
  if(n%3===0&&spell(6))p.money+=9;
  if(w===1)gain('skills',4);
  if(w===0){
   gain('gear',5);gain('skills',5);p.boat=Math.max(p.boat,n);
   if(rt===3&&n===3&&once('water'))p.exp+=2;
  }
 }else if(act===2){
  p.exp+=1+Number(gear(2))+(spell(11)?3:0);
  if(spell(3))p.money++;
  if(Practices.active(4)&&p.money){p.money--;p.exp+=2}
  if(spell(16)&&n%3===0){p.exp+=9;if(n%6===0)p.herb++}
  if(spell(20)&&n%3===0)p.exp+=3;
  if(rt===10)p.exp++;if(rt===23)p.exp+=2;
  if(w!==5&&p.blood===3&&n%3===0)p.herb++;
  if(w===5){p.exp+=Number(rt===10)+2*Number(p.blood===3&&n%3===0)+(spell(15)?3:0);if(p.blood===3)p.herb++}
  if(w===0&&n===3)gain('skills',2);
  if(n%3===0&&[2,6].includes(rt)){p.exp++;p.herb++}
  if(n%3===0){
   if(has(34))p.exp+=3;
   if(has(5)&&p.done.includes('lit'))p.exp++;
  }
  if(n===3&&has(12)&&once('doctor'+w)){p.money+=3;if(alive(w))bond(w,1)}
  if(alive(w)&&n%3===0)bond(w,1);
 }else if(act===3){p.calm=true;note('你静下心来理顺了气息。下次突破大境界时，成功率会提高 12 个百分点。')}
 else if(act===4){p.hurt--}
 else if(act===5){if(has(52))once('roam'+w);Wander.travel();p.exp+=2+Wander.skill(0)+Number(spell(10))+2*Number(gear(0))+Number(skill(0))+Number(rt===15)+2*Number(rt===20);if(n===3&&skill(0)&&once('lamp'+w))p.exp+=4;if(n%15===0)p.herb++;if(n%10===0&&p.gift===9)p.exp+=6}
 else if(act===6){if(has(33)&&n%3===0)p.herb+=2;p.herb+=2+Innate.herb()+3*Number(p.blood===4&&n%3===0)+Number(skill(3))+Number(p.pet)+Number(p.gift===3);p.exp++}
 else if(act===7){bond(friend,1+Number(skill(4))+Number(has(8)&&(once('chat'+friend)||p.bonds[friend]===3)));p.exp+=2}
 const find=localFinds[w];
 if(find&&act===find[0]&&n>=find[1]&&once('place'+w)){
  p[find[2]]+=find[3];note(find[4]+'你额外得到了 '+localGain(w)+'。');
 }
 if(rt===11&&(act===0||act===2))p.exp++;
 if(p.money===0&&has(2)&&(once('hungry')||once('hungry2')))p.money+=3;
 if(act===6&&once('pharmacy')&&!gear(4))queue('shop');
 if(p.school>=0&&p.age<p.due&&p.task<3&&w===jobPlace[p.school]&&act===jobAct[p.school]){
  if(has(4)&&p.done.includes('exam30'))p.exp++;
  if(++p.task===3){
   if(!preview)taskDone();
   else p.exp+=5*Number(has(17))+12*Number(p.school===5&&has(22));
  }
 }
 if(p.age>=30&&!p.trade&&w===0&&act===1){
  if(++p.job>=tradeYears()){
   if(has(19)){if(p.bridge)p.money+=9;else p.exp+=9}
   p.trade=true;if(!p.bridge){medal(7);ties().river=2;}gain('gear',2);
   p.exp+=12+(legacy(5)?12:0);note('立业 · '+(p.bridge?'重修长桥':'以舟代桥')+'，后人将永记于心。');
  }
 }else if(!p.trade)p.job=0;
 Growth.speed(p.exp-startExp,Fate.rate(act,n));Alchemy.harvest(act,preview);if(!preview){birthday(true);minor()}return true;
}
// 整段行动在等待抉择、受伤、修满、寿尽时中断，未执行的年份不扣资源。
function run(act,years,friend=-1){
 if(!p||p.events.length||p.duel)return 0;
 if(act===3){if(p.calm)return 0;years=1;}
 let n=0,x=p.exp,m=p.money,h=p.herb;
 while(n<years&&p.age<p.limit){
  const wasReady=ready();
  if(!actOne(act,friend))break;
  n++;
  if(p.events.length||p.hurt&&act!==4||p.rank===36||!wasReady&&ready()||S.rivers?.job&&p.age===deadline(lands().job))break;
 }
 if(n){
  note('你在'+D.regions[p.where]+(D.action[act]||['采药','访友'][act-6])+'，过了 '+n+' 年。'+income(p.exp-x,p.money-m,p.herb-h));
 }
 checkLife();return n;
}

function bond(i,n){
 p.bonds[i]=cap(p.bonds[i]+n,5);
 if(p.bonds[i]>=2){
  discover('close',i);
  if(S.book.close.length>=3)medal(17);
 }
 if(p.bonds[i]>=4&&!knows('wish',i)&&once('quest'+i))queue('wish',i);
}
function marry(i){
 if(!alive(i)||p.bonds[i]<5||!knows('wish',i)||knows('spouse',i))return;
 add(p.spouse,i);medal(16);discover('cg',i);queue('vow',i);
 if(p.spouse.filter(alive).length>=2)medal(19);
 note('你和'+D.friends[i][0]+'结为了道侣。');
}
// 散修经历只属于本世。请帖保存在江湖页，不插队打断破境、师门会试或其他事件。
const Wander=(()=>{
 const paths=['吐纳','定心','拆招'];
 const fresh=()=>({mail:[0,0,0,0,0,0],years:[0,0,0,0,0,0],skill:[0,0,0]});
 const data=()=>p?.wander||fresh();
 const get=()=>p.wander??=fresh();
 const solo=()=>!!p&&p.school===-1;
 const free=()=>solo()&&!p.duel&&!p.events.length&&p.age<p.limit&&p.rank<36;
 const eligible=()=>solo()&&p.rank>=9;
 const skill=i=>eligible()?(p.wander?.skill[i]||0):0;
 const points=w=>w.years.filter(y=>y===3).length-w.skill.reduce((n,x)=>n+x,0);
 const invites=()=>solo()?indices(D.schools).filter(i=>p.wander?.mail[i]===1):[];
 const hostile=i=>!!p.arts?.feud&&p.arts.enemy===i;
 function offer(breakthrough=false){
  if(!eligible()||p.age<31||p.rank>=36||p.age>=p.limit)return -1;
  const w=data(),first=p.age>50&&!w.mail.some(Boolean);
  if(!first&&!breakthrough)return -1;
  const choices=pool('schools',p.ach).filter(i=>!w.mail[i]&&!hostile(i));
  if(!choices.length||!first&&!chance(60))return -1;
  const i=pick(choices);
  get().mail[i]=1;
  note(D.schools[i][0]+'送来了拜师帖。去「江湖」就能看信，不必急着答复。');
  return i;
 }
 function reason(i){
  if(!free()||!Number.isInteger(i)||!D.schools[i]||!openItem('schools',i,p.ach))return '本世无法拜入此派。';
  if(p.age<31)return '满 31 岁后可自行拜师。';
  if(!p.rank||p.exp<18)return '先进入炼气期，攒够 18 点修为。';
  if(hostile(i))return '先和这家门派了结恩怨。';
  if(p.wander?.mail[i]!==1&&(p.arts?.rep[i]||0)<2)return '声望达到 2 点就能拜师。';
  return '';
 }
 function accept(i){
  if(reason(i))return false;
  join(i);return true;
 }
 function decline(i){
  if(!free()||!invites().includes(i))return false;
  get().mail[i]=2;note('你婉拒了'+D.schools[i][0]+'的邀请。今后仍可凭声望拜师。');
  return true;
 }
 function travel(){
  if(!eligible())return;
  const w=get(),i=p.where;
  if(has(1)&&!w.years[i])w.years[i]=1;
  if(w.years[i]<3&&++w.years[i]===3)note('你在'+D.regions[i]+'云游满三年，得了 1 点散修心得。去「江湖」就能参悟。');
 }
 function learn(i){
  if(!free()||!eligible()||!Number.isInteger(i)||!paths[i]||skill(i)>=2||points(data())<1)return false;
  get().skill[i]++;
  note('你花了 1 点散修心得，将「'+paths[i]+'」练到第 '+skill(i)+' 层。');
  return true;
 }
 function valid(l){
  const w=l?.wander;if(w==null)return true;
  const list=(v,k,n)=>Array.isArray(v)&&v.length===k&&v.every(x=>Number.isInteger(x)&&x>=0&&x<=n);
  return l.rank>=9&&list(w.mail,6,2)&&list(w.years,6,3)&&list(w.skill,3,2)&&points(w)>=0&&
   w.mail.every((v,i)=>!v||openItem('schools',i,l.ach));
 }
 return {paths,data,solo,eligible,skill,points,invites,hostile,offer,reason,accept,decline,travel,learn,valid};
})();
function join(i){
 p.school=i;Arts.reputation(i,1);p.due=p.age+(has(14)?8:6);
 discover('schools',i);
 if(p.age===30){p.bridge=false;medal(4);discover('ways',1);if(has(4)){once('exam30');Fate.award(3)}}
 if(S.book.schools.length>=4)medal(15);
 if(S.book.schools.length===6)medal(20);
 note('拜入'+D.schools[i][0]+'，限 '+p.due+' 岁前完成三年任务。');teach(i);
}
function bridgePlan(){
 const free=p.boat>=(has(18)?1:legacy(0)?3:6)||legacy(4)||skill(2)||p.root===8||p.blood===1;
 return free?'free':spell(5)&&p.money>=3?'canal':'fight';
}
function bridge(){
 discover('ways',0);p.pledge=true;
 const plan=bridgePlan();
 const odds=cap(30+p.rank*6+Math.floor(Potential.value(p.luck)/5)+(skill(5)?15:0),95);
 if(plan==='free')p.bridge=true;
 else if(plan==='canal'){p.money-=3;p.bridge=true}
 else p.bridge=chance(odds);
 if(has(15))Fate.award(4);
 if(p.bridge){medal(2);ties().river=1;}
 else if(!has(10))p.hurt=1;
 note(p.bridge?'长桥守住了。阿禾把一根旧桥钉交给了你。':'你救起了最后一个孩子，桥却被冲垮了。');
}
function seeArt(id){if(id&&D.art.some(a=>a[0]===id))add(S.pictures??=[],id)}
function eventArt(type,i){
 return ({pursuit:'duel',trip:'TR'+(i+1),trial:'DU'+(i+1),meet:'ME'+(i+1),wish:'WI'+(i+1),vow:'VO'+(i+1),
  echo:'echo',debt:'debt',lantern:'lantern',learnMore:i>=18?'learn':'TE'+(1+Math.floor(i/3)),learn:i>=18?'learn':'TE'+(1+Math.floor(i/3)),exam:p.age===30?'exam30':'examLater',return:p.bridge?'returnA':'returnB',
  student:'master',ancestor:'lineage',passage:D.passages[i]?.[1],storm:'final',stay:'final',heaven:'ascend',duty:'FR'+(i+1),late:'LY'+(i+1),river:'CU'+([3,1,2][i]),oldBox:'letter',lanternPair:'farewell',shop:'shop',result:p.lastPicture})[type];
}
function situation(){
 const {type,ids}=p.events[0],i=ids[0],f=D.friends[i],opt=[],choice=(label,hint,fn,enable=true)=>opt.push({label,hint,fn,enable});
 let title,body,scene=0,face=-1,cg=-1;
 if(type==='pursuit'){
  const a=Arts.sheet();
  title=D.schools[i][0]+'的战帖';body='弟子带来一支断箭，信上只写了一行字。“旧账未了，今夜在山门前等你。”';
  choice('守住山门','亲自迎敌，门下弟子会来增援。守住山门可得三点道痕。',()=>Arts.start(11));
  choice('当面和解','交还四两银子，对方会撤下追杀令。',()=>{p.money-=4;a.feud=0;a.rep[i]=0},p.money>=4);
  choice('撤出争地','损失至多三点修为，保住弟子，追兵不再来。',()=>{p.exp=Math.max(0,p.exp-3);a.feud=0;a.rep[i]=0});
 }else if(type==='student'){
  const disciple=D.pupils[i],m=member(i);title=disciple[0]+'下山';body=disciple[0]+'从包袱里取出一卷手抄本。山里新收的孩子总练不好开头那几式，托人来请你指点。';
  choice('亲自示范','弟子的学业最多增加 2 点，你也能得到 4 点修为。'+(S.level[3]?'祖师殿还会留下 1 点道痕。':''),()=>{
   m.xp=Math.min(6,m.xp+2);p.exp+=4;
   if(S.level[3]){S.res[2]++;if(++S.incense>=4)medal(11)}
   timeline(p.name+'在山下指点了'+disciple[0]+'。',S.count+1);
  });
  choice('托弟子捎信','门人已替你备好船，三十岁时亲自守桥就能成功。',()=>{p.boat=Math.max(6,p.boat)});
 }else if(type==='ancestor'){
  const ancestor=elder(p.patron);title='祖师灯前';
  body='香案上供着第 '+ancestor.no+' 世的祖师'+ancestor.name.replace(/[<>&]/g,'')+'。'+(['祖师留下的地图上，旧渡旁还空着一段路。','灯座下压着一根锈迹斑斑的桥钉。','灯座是用旧渡船上的木头刻成的。'][ancestor.river])+'你从案头捧起一本旧册。';
  choice('读行船札记','照着札记准备船只，便能在春汛时保住桥。',()=>{p.boat=Math.max(p.boat,6)});
  choice('读修行笔记','你会得到 '+(3+Math.floor(ancestor.rank/4))+' 点修为。',()=>{p.exp+=3+Math.floor(ancestor.rank/4)});
 }else if(type==='passage'){
  let [,,name,story,option,help,cost,herbs,other,detail,growth]=D.passages[i];title=name;body=story;
  choice(option,help+'终劫时可抵一道天雷。',()=>{p.money-=cost;p.herb-=herbs;add(p.insights??=[],i)},p.money>=cost&&p.herb>=herbs);
  choice(other,detail,()=>{if(growth)p.exp+=growth;else if(i===1)p.herb+=3;else p.money+=i===2?6:8});
 }else if(type==='storm'){
  const t=ties(),ways=p.storm.ways,k=ways.length,age=[35,70,120][k];
  title=['第一劫 · 河山','第二劫 · 师承','第三劫 · 本心'][k];
  body=['雷火沿河而下。你得先护住山下的人，才能安心飞升。','山巅的剑阵只剩一处空缺。远处传来熟悉的钟声。','最后一道雷落下之前，你在风里听见有人喊你的名字。'][k];
  if(k===0&&t.river)choice(t.river===1?'请学舍布阵':'让渡船接人',t.river===1?'你当年保住的桥上亮起了一盏盏灯。':'船家已经把山下的孩子接上船了。',()=>ways.push(t.river===1?'长桥':'渡船'));
  if(k===1&&t.school)choice('与同门联手',D.schools[p.school][0]+'的同门赶来替你补上阵眼。',()=>ways.push('同门'));
  if(k===2&&(t.gifts.length||t.lamps||t.extended.length))choice('想起故人','故人留下的牵挂让你稳住了心神。',()=>ways.push('故人'));
  const insights=p.insights||[];
  if(insights.length)choice('用历练所得','回想「'+D.passages[insights[0]][2]+'」中学会的本领，抵下这道天雷。',()=>ways.push(D.passages[p.insights.shift()][2]));
  choice('独自接雷','用 '+age+' 年剩余寿元挡下天雷。你还剩 '+(p.limit-p.age)+' 年寿元。',()=>{p.limit-=age;ways.push('独渡')},p.limit-p.age>age);
  choice('借丹炉引雷','用 '+(k+1)*4+' 株灵草布阵。',()=>{p.herb-=4*(k+1);ways.push('丹炉')},p.herb>=4*(k+1));
  if(Paths.stage(8)===k+1)choice(['布剑阵引雷','借丹火护心','点魂灯定风'][k],'你参悟过这一劫的破法，无须另耗寿元或灵草。',()=>ways.push(['剑阵','丹火','魂灯'][k]));
  choice('留在人间','结束这一世，成为人间散仙。你将照常结算道痕，本次不算飞升。',()=>queue('stay'));
 }else if(type==='stay'){
  title='还要再试吗？';body='只要散去护体真气，天门就会合上。你可以回到刚才那道雷前，再看一遍能用的办法。';
  choice('回到天劫','你还没有作出最后的决定。',()=>{});
  choice('我愿留在人间','你会以散仙的身份度过余生。',()=>{p.storm.retired=true});
 }else if(type==='heaven'){
  title=S.first?'再过天门':'第一次飞升';body=['天门开了。隔着云，你看见断桥边有人种下了两棵小树。','天门开了。最后一眼望下去，学舍的孩子正提着灯，沿着你守住的旧桥回家。','天门开了。有人敲响船头的铜锣，满船的孩子一齐向你挥手。'][ties().river]+' 山门那边，弟子为你点起了一盏长明灯。';
  choice('跨过天门','你的经历将留在前尘录中。下一世仍从十六岁开始。',()=>{p.storm.through=true});
 }else if(type==='duty'){
  const [heading,story,take,info,hurt,money,herb=0]=D.requests[i];title=heading;body=story;
  choice(take,info+'师门会在日后助你渡劫。',()=>{p.hurt+=hurt;p.money-=money;p.herb-=herb;ties().school=true;},p.money>=money&&p.herb>=herb);
  choice('留守山门','你把差事让给同门，留在山中读书，修为增加 12 点。',()=>p.exp+=12);
 }else if(type==='lanternPair'){
  title='两盏天灯';const names=p.spouse.filter(alive).map(x=>D.friends[x][0]).join('、');
  body=names+'和你一起去湖边放灯。小贩送来一张红纸，说今年可以多写一个愿望。';
  choice('愿我们平安','家人替你守夜，下一次破境可以直接获得静心的好处。',()=>{p.calm=true;ties().lamps=true});
  choice('愿家乡丰收','你们把灯钱送给渡口的孩子，收到 4 株灵草作为回礼。',()=>p.herb+=4);
 }else if(type==='late'){
  const m=D.lastWish[i];title=f[0]+' · '+m[0];body=m[1];face=i+2;
  choice(m[2],m[3]+'你会留下一件故人的信物。',()=>{
   add(ties().gifts,i);if(i%3===0)p.herb+=6;if(i%3===1)p.money+=12;if(i%3===2)p.exp+=18;
  });
  choice('陪伴余生','用 4 株灵草和 6 两银子调养身体，你们能多相伴二十年。',()=>{
   p.herb-=4;p.money-=6;add(ties().extended,i);p.calm=true;
  },p.herb>=4&&p.money>=6);
 }else if(type==='oldBox'){
  title='旧匣来书';body='你在旧匣底下摸到一枚玉扣。'+D.friends[ties().gifts[0]][0]+'在信里说，若有一日走累了，记得回去看看。';
  choice('把信交给后人','每件信物能为宗门添 2 单位木材和 2 单位青石。',()=>{for(let j of [0,1])S.res[j]+=2*ties().gifts.length});
  choice('再读一遍','每件信物都能帮你找回 12 点修为。',()=>p.exp+=12*ties().gifts.length);
 }else if(type==='river'){
  title=['重返断桥','桥头的学舍','不收钱的渡船'][i];
  body=['断桥上长出了两棵树。雨一大，孩子们就没法去对岸上学。','你从桥下抬头望去，学舍的弟子正沿着石栏布阵。领头的孩子说，先生教的第一课就是如何守住这座桥。','船家把你的银子推回来。“孩子坐船不用给钱，这是我爷爷的爷爷定的规矩。”他早就不知道第一条船是谁买的了。'][i];
  choice(i?'留下来传授本领':'出资办渡船',i?'你教了孩子们三招，修为增加 18 点。渡口会在天劫时帮你。':'花十二两银子办船。渡口的人会记住这份恩情。',()=>{if(i)p.exp+=18;else{p.money-=12;ties().river=2}},!!i||p.money>=12);
  choice('继续赶路','你收好旧物，带走了岸边的 3 株灵草。',()=>p.herb+=3);
 }else if(type==='shop'){
  title='药铺的旧药囊';body='掌柜刚卸下两筐新药，伙计却告假了。“你肯留下帮我分一分吗？架上那只药囊还结实，拿去装你的药吧。”';
  choice('帮忙分药','留下一株灵草作样本，换取旧药囊。以后每炉丹药能省一两银子。',()=>{p.herb--;gain('gear',4)},p.herb>0);
  choice('带药赶路','你会保留全部灵草。',()=>{});
 }else if(type==='trial'){
  const [name,text,fight,safe,school,relic]=D.trials[i];title=name;body=text;scene=i%2?2:1;
  const v=6+i*3;
  choice(fight,'亲自出招。胜利可得 '+v+' 点修为和'+(gear(relic)?' 6 两银子':'「'+D.gear[relic][0]+'」')+'。'+Alchemy.spoils({result:'won',id:i})+'落败需养伤一年，可中途撤离。',()=>Arts.start(i));
  choice(safe,i%2?'村民会送你 2 株灵草。':'你会收到 '+(3+i)+' 两银子的谢礼。',()=>{if(i%2)p.herb+=2;else p.money+=3+i});
 }else if(type==='echo'){
  title='隔世来信';scene=3;body=D.echo[0]+String(S.history[0].name).replace(/[<>&]/g,'')+D.echo[1];
  choice('循着山下脚印','本世相遇机会提高 10 个百分点',()=>once('letter'));
  choice('回山读碑','宗门每启用一座建筑，你就能多得 1 点修为。',()=>p.exp+=S.level.filter(Boolean).length);
 }else if(type==='learn'){
  const more=has(23)&&ids.length>1&&!p.done.includes('genius');
  title='一卷传心';body=(i>=18?'游师折了根树枝，在泥地上画出几条行气的路线。':'师父让你先挑一招试试。')+'学会后，这一世都能用。'+(more?' 选完后，你可以用「一念通玄」再挑一门，也可以留到下次授艺。':'');scene=1;
  for(const j of ids)choice(D.spells[j][0],D.spells[j][2],()=>{
   Fate.study(j);
   if(more)p.events.unshift({type:'learnMore',ids:ids.filter(x=>x!==j)});
  });
 }else if(type==='learnMore'){
  title='一念通玄';body='你还记得方才那几式。要趁现在多学一门，还是等下一位师父传功？';scene=1;
  for(const j of ids)choice(D.spells[j][0],D.spells[j][2],()=>{if(has(23)&&once('genius'))gain('spells',j)});
  choice('留到下次','这次不多学。以后授艺还有两门以上可选时，你仍能再挑。',()=>{});
 }else if(type==='lantern'){
  title='一盏河灯';body='阿禾把最后一盏莲花灯留给了你。传说它能把未说完的话送到对岸。';scene=3;
  choice('亲手放灯','放灯能得 2 点修为。'+(has(5)?'持灯另奖 2 点基础修为，此后每连续助人三年，再得 1 点基础修为。':''),()=>{medal(5);p.exp+=2;if(has(5)){once('lit');Fate.award(2)}});
  choice('留给岸上的人','船家会送你 3 株灵草。',()=>p.herb+=3);
 }else if(type==='exam'){
  const first=p.age===30;
  title=first?'三十岁 · 一纸旧约':'山门再启';body=first?'阿禾把湿透的绳子塞进你手里。“你先替我拉着，桥那头还有两个孩子。”对岸的船夫已经在催了，错过这班船，你就赶不上今天的会试。':'两枚玉简落在窗前，门中人愿再给散修一次机会。';
  const odds=cap(30+p.rank*6+Math.floor(Potential.value(p.luck)/5)+(skill(5)?15:0),95);
  if(first)choice('践诺守桥',bridgePlan()==='free'?'已有保桥之策 · 必成':bridgePlan()==='canal'?'用分水术花 3 两银子开渠，一定能守住旧桥。':'斗法保桥 '+odds+'% · 失手桥毁，可能受伤一年',bridge);
  ids.forEach(j=>choice('拜入'+D.schools[j][0],D.schools[j][1]+' · '+D.schools[j][2]+'三年。'+(Wander.hostile(j)?'要先和这家门派了结恩怨。':!p.rank||p.exp<18?'须先进入炼气期，修为达到 18 点。':p.rank<9?'拜师后，本世就不能以散修身份结丹了。':'拜师后，散修心得不再生效。'),()=>join(j),!!p.rank&&p.exp>=18&&!Wander.hostile(j)));
  choice('独行问道','以后仍可去「江湖」拜师。'+(first?'放弃守桥与会试 · ':'')+'你会学到辨路的本领，修为增加 '+(legacy(3)?9:6)+' 点。',()=>{p.exp+=6;p.bridge=first?false:p.bridge;if(has(1))p.money+=2;gain('skills',3);if(legacy(3))p.exp+=3});
 }else if(type==='trip'){
  const row=D.travel[i],v=4+(p.rank>>1);title=row[0];body=row[1];scene=i%2;
  choice(row[2],i===1?'花 2 两银子治好小狐。它会跟你到这一世结束，每年采药多找 1 株灵草，每场斗法还能替你拦一次攻击。':'花 2 两银子，修为会增加 '+v+' 点。',()=>{p.money-=2;if(i===1){p.pet=true;note('小狐用脑袋蹭了蹭你的手。从此，采药和斗法都有它相伴。')}else p.exp+=v},p.money>=2);
  choice(row[3],i%2?'你会收到 2 株灵草。':'你会收到 3 两银子。',()=>{if(i%2)p.herb+=2;else p.money+=3});
  const k=i%3;
  if(p.events[0].blessed&&p[Potential.keys[k]]<Potential.limit){
   const to=Math.min(Potential.limit,p[Potential.keys[k]]+2);
   choice(['引灵气淬体','静心参悟','结一份善缘'][k],'这次你另有机缘。'+Potential.names[k]+'可以提高到 '+to+' 点。',()=>Potential.addPoint(k,2));
  }
 }else if(type==='debt'){
  title='焚契留人';body='最后一张契据上按着小小的手印。账房说，花六两银子就能把它赎回来。';
  choice('撕毁旧契','花 6 两银子就能免去这笔债，学会改契。',()=>{p.money-=6;gain('skills',1);medal(9)},p.money>=6);
  choice('交还账本','账房会付你 6 两银子。',()=>p.money+=6);
 }else if(type==='meet'){
  title='初逢 · '+f[0];body=f[6];face=i+2;
  choice('同行一程','结识'+f[1]+' · 可在尘缘中拜访',()=>bond(i,1+Number(has(3))));
  choice('拱手作别','此生不再相见，修为增加 3 点。',()=>{p.bonds[i]=-2;p.exp+=3});
 }else if(type==='wish'){
  title=f[0]+' · '+f[5];body=f[7];face=i+2;
  function wish(cost){p.money-=cost;add(p.wish,i);bond(i,1);if(spell(17))Fate.award(6)}
  choice('倾囊相助','花 4 两银子了却心愿，修为增加 8 点。',()=>{wish(4);p.exp+=8},p.money>=4);
  choice('陪伴左右','了却心愿后，你们可以在尘缘中结为道侣。',()=>wish(0));
 }else if(type==='vow'){
  cg=i;title=f[8];body=f[0]+'说，“'+f[9]+'”';choice('共度此生','这幅画已收入图鉴，随时都能回看。',()=>{});
 }else if(type==='return'){
  scene=3;title='花甲回望';body=(p.bridge?'桥头的桃树比你记得的高了。':'当年长桥的位置，渔火连成了一线。')+(p.trade?'孩子们唱着你的歌谣。':'远处传来了熟悉的船歌。');
  if(!p.bridge&&!p.trade&&p.age<p.limit)choice('置办渡船','拿出 6 两银子，让两岸的孩子能过河上学。',()=>{p.money-=6;ties().river=2;},p.money>=6);
  choice('回首旧时月',p.age>=p.limit?'你在熟悉的水声中度过了最后一天。':'你记下了渡口的新模样，准备再去远方看看。',()=>{});
  if(p.age<p.limit&&p.rank>=9&&!gear(0))choice('下河寻印','花 3 株灵草驱散水雾，捞起归墟印。云游时每年多得 2 点基础修为。',()=>{p.herb-=3;gain('gear',0)},p.herb>=3);
 }else if(type==='result'){
  scene=i?1:2;title=ids[1].startsWith('斗法')?ids[1].split('，')[0]:i?'霞举云升':'破境遇劫';body=ids[1];
  choice('合卷','你现在是'+rankName(p.rank)+'，有 '+p.exp+' 点修为。',()=>{});
 }
 return {type,title,body,scene,face,cg,opt,art:eventArt(type,i)};
}
function decide(i){
 if(p?.duel)return;
 const a=situation(),c=a.opt[i];if(!c||!c.enable)return;
 if(a.type!=='result'){p.lastPicture=a.art||null;seeArt(a.art)}
 p.events.shift();
 const {exp,money,herb}=p;c.fn();
 if(p&&!['result','return'].includes(a.type))note('在「'+a.title+'」中，你选择了「'+c.label+'」。'+income(p.exp-exp,p.money-money,p.herb-herb));
 if(S.book.ways.length===2)medal(13);
 checkLife();
}

// 传道院的记录与本世状态分开。旧版前尘录没有逐世功法，故只以“旧藏”标注来源。
function ancestorsFrom(row,arts=[]){
 return {no:row.no,name:row.name,face:row.face,rank:row.rank,age:row.age,school:row.school,reason:row.reason,arts,river:row.river??0,dao:row.dao};
}
function lineage(s=S){
 if(!s.line){
  const elders=s.history.map(v=>ancestorsFrom(v));
  if(s.first&&!elders.some(e=>e.no===s.first.no))elders.push(ancestorsFrom(s.first));
  s.line={elders,old:[...s.book.spells],members:[],books:[],patron:elders[0]?.no||0,events:[],visits:0};
  if(s.count)s.line.events.push([s.count,'旧谱重修。现存前尘录中的人物已经入谱，旧版图鉴中见过的功法也已登记。']);
 }
 return s.line;
}
function timeline(text,at=S.count){
 const list=lineage().events;
 list.unshift([at,text]);if(list.length>400)list.length=400;
}
function registerLife(row){
 const tree=lineage(),arts=p.spells.filter(x=>x!==p.inherit);
 tree.elders.unshift(ancestorsFrom(row,arts));
 if(!tree.patron)tree.patron=row.no;
 timeline(row.name+'在'+row.age+'岁时'+(row.reason==='渡尽天劫'?'飞升':row.reason==='身死道消'?'未能渡过死劫':row.reason==='寿元耗尽'?'安然辞世':row.reason==='留在人间'?'选择留在人间':'归隐山林')+'，为宗门留下了 '+row.dao+' 点道痕。');
 for(const m of tree.members)m.xp=Math.min(6,m.xp+1);
}
function elder(no){return lineage().elders.find(e=>e.no===no)}
function member(id){return lineage().members.find(m=>m.id===id)}
function writing(id){return lineage().books.find(b=>b.id===id)}
function honor(no){
 const a=elder(no);if(!a||lineage().patron===no)return false;
 lineage().patron=no;timeline('宗门奉第 '+no+' 世的'+a.name+'为本山祖师。');return true;
}
function tier(m){return m.xp>=6?3:m.xp>=2?2:1}
function clerk(post){return S.line?.members.find(m=>m.post===post)}
function boost(post){
 const m=clerk(post);if(!m)return 0;
 return tier(m)+Number(D.pupils[m.id][2]===post);
}
function rates(){
 return [5,10,(S.level[3]===2?90:120)-boost(2)*5];
}
function outputAt(j){return j===2?1:S.level[j+1]+boost(j)+Math.floor(Growth.skill(6)/10)}
function assign(id,post){
 const m=member(id);if(!m||post<0||post>2||!S.level[post+1])return false;
 if(S.estates)S.estates.jobs[id]=-1;
 const g=Growth.get();g.work=g.work.map(n=>n===id?-1:n);
 const last=clerk(post);if(last)last.post=-1;
 if(last===m){timeline(D.pupils[id][0]+'暂时卸下了差事。');return true}
 m.post=post;timeline(D.pupils[id][0]+'奉命照管'+D.buildings[post+1][0]+'。');return true;
}
function enroll(id){
 const t=lineage();if(!D.pupils[id]||member(id)||t.members.length>=S.count+1)return false;
 t.members.push({id,xp:0,post:-1,teacher:t.patron});
 seeArt('master');timeline(D.pupils[id][0]+'上山拜师，成为本门弟子。');return true;
}
function instruct(id){
 const m=member(id);if(!m||m.xp>=6||!pay([0,0,1]))return false;
 m.xp=Math.min(m.xp+2,6);m.teacher=lineage().patron;
 timeline(D.pupils[id][0]+'修完一课，学业已达'+['入门','亲传','执事'][tier(m)-1]+'。');return true;
}
function publishArt(no,id){
 const t=lineage(),a=elder(no);
 if(writing(id)||!S.level[5]||!(no===0?t.old:a?.arts)?.includes(id))return false;
 if(no&&t.books.some(b=>b.no===no))return false;
 if(!pay([0,0,1]))return false;
 t.books.unshift({id,no,author:-1,chapter:-1});
 timeline((a?a.name+'的遗稿':'旧藏')+'「'+D.spells[id][0]+'」已誊入藏经阁。');
 return true;
}
function annotate(id,scribe,chapter){
 const book=writing(id),m=member(scribe);
 if(!book||book.chapter>=0||!m||tier(m)<2||!D.guides[chapter]||!pay([0,0,2]))return false;
 book.author=scribe;book.chapter=chapter;
 timeline(D.pupils[scribe][0]+'为「'+D.spells[id][0]+'」续写了「'+D.guides[chapter][0]+'」。');return true;
}
function carryArt(id){
 const d=S.draft;if(!d||!writing(id))return false;
 if(d.manual===id){d.manual=null;return true}
 if(d.legacy.length>=S.level[0])return false;
 d.manual=id;return true;
}
function enterSchool(d){
 const t=lineage();p.patron=t.patron;p.pupil=t.members.find(m=>m.post===2)?.id??t.members[0]?.id??-1;
 const b=writing(d.manual);
 if(!b||d.legacy.length>=S.level[0])return;
 p.inherit=b.id;gain('spells',b.id);
 if(b.chapter===0)p.calm=true;
 if(b.chapter===1){p.money+=4;p.herb+=2}
 if(b.chapter===2)Potential.addPoint(1,12);
 note('你带着前人留下的「'+D.spells[b.id][0]+'」下山。'+(b.chapter<0?'':'你还读了「'+D.guides[b.chapter][0]+'」。'));
}
function familyYear(a){
 if(a===21&&p.pupil>=0&&member(p.pupil))queue('student',p.pupil);
 if(a===28&&p.patron&&elder(p.patron))queue('ancestor');
}

'use strict';
// 天门借名。宗门、工程与本世各自结算。每个图仅存整数与选项编号。
const lengths=[4,4,5,5,6,6],fees=[1,2,3,4,6,8,10,13,16,20],uses=[12,16,20],levels=[2,4,7,10,14,17,20,23,27,30];
const sumBy=a=>a.reduce((x,y)=>x+y,0);
function lands(s=S){
 return s.rivers??={maps:D.maps.map(()=>({n:[0,0,0,0,0,0],keep:[],votes:[0,0,0,0,0,0],lv:0,shop:1,raw:0,parts:0,clock:0,relic:0,win:0,bought:0})),job:null,camp:null,works:0,last:0,end:-1,photos:[],ledger:[],region:0};
}
const area=(i,s=S)=>lands(s).maps[i], doneAt=z=>sumBy(z.n),
 doneAll=()=>lands().maps.reduce((a,z)=>a+doneAt(z),0),
 openZone=i=>i>=0&&i<12&&(i===0||(i%3===0?lands().works>=i/3:doneAt(area(i-1))>=12&&area(i-1).lv>=4&&area(i-1).shop>=2)),
 journeyTotal=()=>lands().maps.reduce((t,z)=>t+doneAt(z)+z.win,0)+lands().works+Number(lands().end>=0),
 firstPrize=()=>S.first&&S.medals.length===20&&S.learned.length===6&&S.level.every((n,i)=>n===(i?2:3))&&lineage().members.length===6&&S.pictures.length>=D.art.length&&['roots','traits','blood','schools','spells','gear','skills','friends','pills','cg'].every(k=>collectionCount(k)>=collectionGoal(k));
const knownPic=id=>add(lands().photos,id);
function supplyLands(dt){
 if(!S.rivers)return;
 lands().maps.forEach((z,i)=>{
  if(!openZone(i))return;
  z.clock+=dt;
  const units=Math.floor(z.clock/600000);z.clock%=600000;
  z.raw+=Math.min(Math.max(0,[0,36,84,144][z.shop]-z.raw),units*z.shop*2);
 });
}
function landNote(s){
 const a=lands().ledger;a.unshift([S.count+Number(!!p),s]);if(a.length>140)a.pop();
}
function craftLocal(i,mode){
 if(!openZone(i))return false;
 const z=area(i);
 if(mode===2){
  if(!i||area(i-1).win<1||area(i-1).raw<16||z.raw<2||z.bought>=12)return false;
  area(i-1).raw-=16;z.raw-=2;z.bought++;
 }else if(mode===1){
  if(z.raw<6||!pay([2,1,0]))return false;
  z.raw-=6;
 }else{if(z.raw<8)return false;z.raw-=8}
 z.parts++;return true;
}
function projectCost(z,k){
 if(k===0&&z.lv<10&&doneAt(z)>=levels[z.lv])return [fees[z.lv],0];
 if(k===1&&z.shop<3&&doneAt(z)>=(z.shop===1?3:10))return z.shop===1?[6,2]:[16,6];
 if(k===2&&z.relic<3&&doneAt(z)>=[6,19,30][z.relic])return [uses[z.relic],[3,5,8][z.relic]];
 return null;
}
function localBuy(i,k){
 if(!openZone(i))return false;
 const z=area(i),bill=projectCost(z,k);
 if(!bill||z.parts<bill[0]||!pay([0,0,bill[1]]))return false;
 z.parts-=bill[0];z[['lv','shop','relic'][k]]++;
 const m=D.maps[i];landNote(m.name+'的'+[m.skill+'升到了 '+z.lv+' 级。',m.site+'升到了 '+z.shop+' 级。','工匠制成了「'+m.relic[z.relic-1]+'」。'][k]);return true;
}
const landRole=['问路','寻访','献策','赴险','重逢','交付'];
function questName(q){
 const m=D.maps[q.i],j=q.j;
 if(j<6)return m.stories[j].title+' · 第 '+(q.part+1)+' 回';
 if(j<12)return m.stories[j-6].title+' · 驻地';
 return [m.boss,m.school.split('·')[0]+' · 重访',m.trial.split('。')[0],D.wonders[Math.floor(q.i/3)][0],'借名台',m.name+' · 采运'][j-12];
}
function questPicture(q){
 return q.j===15?'works'+Math.floor(q.i/3):q.j===16?'finalGate':'land'+q.i+'_'+(q.j<12?q.j%6+1:q.j===17?0:7);
}
function eligible(i,j){
 if(!openZone(i)||j<0||j>17)return false;
 const c=lands(),z=area(i);
 if(j<6)return z.n[j]<lengths[j];
 if(j<12)return z.n[j-6]===lengths[j-6]&&!z.keep.includes(j-6);
 if(j===12)return doneAt(z)===30&&z.keep.length===6&&z.lv>=8&&z.shop===3&&z.win===0;
 if(j===13)return z.win===1;
 if(j===14)return z.win===2&&z.lv===10&&z.relic===3;
 if(j===15)return i===c.works*3+2&&[i-2,i-1,i].every(k=>area(k).win===3);
 if(j===16)return i===11&&c.works===4&&c.end<0&&!!firstPrize();
 return true;
}
const business=j=>j>=6&&j<12||j===17;
function feeFor(j){return j<6||j>15?[0,0]:j<12?[0,5]:j===12?[12,0]:j===15?[18,36]:[0,5]}
function feeOK(i,j){
 const [v,d]=feeFor(j);
 return S.res[2]>=d&&area(i).parts>=v&&(j!==15||[i-2,i-1].every(k=>area(k).parts>=v));
}
function takeQuest(i,j){
 const c=lands(),z=area(i),slot=business(j)?'camp':'job';
 if(c[slot]||!eligible(i,j)||!feeOK(i,j))return false;
 if(slot==='job'&&(!p||c.last===S.count+1))return false;
 const [v,dao]=feeFor(j);S.res[2]-=dao;z.parts-=v;
 if(j===15)for(const k of [i-2,i-1])area(k).parts-=v;
 const part=z.n[j]||0,tier=j<6?(i+j+part)%5:j===13?2:j===14?3:4;
 const q=c[slot]={i,j,part,stage:0,tier,started:S.count,seed:Math.floor(Math.random()*1000000),vote:-1,score:0,phase:0};
 knownPic(questPicture(q));startRound(q);return true;
}
function deadline(q){
 if(business(q.j))return 0;
 const a=[45,135,340,590,820][q.tier],base=[16,20,Math.floor((a+20)/2),a][q.stage]||16;
 return Math.max(16,Math.floor(base/[1,2,100][Math.min(2,S.count-q.started)]));
}
function canPlay(q){return business(q.j)||!!p&&p.age>=deadline(q)&&lands().last!==S.count+1&&!p.events.length}
function chapterText(q){
 const m=D.maps[q.i],j=q.j;
 if(j<6)return m.stories[j].story;
 if(j<12)return '这次由弟子接手「'+m.stories[j-6].title+'」的善后。请给三处驻地分配人手，连续办好三季的差事。';
 return [m.boss+'挡住了去路。带着六处驻地送来的消息，找出破局的办法。',m.school,m.trial,D.wonders[Math.floor(q.i/3)][1],'天门下有一本簿子。每当一名修士飞升，山下便有人忘了自己的姓名。阿禾把第一张船票塞给你。“这回，该你写了。”','选好装货、押运和返程的人手。这趟能带回 12 到 28 份'+m.raw+'。'][j-12];
}
function roundCount(q){return q.j===17?1:business(q.j)?3:4}
function startRound(q){
 legacyRound(q);World.setup(q);
}
function legacyRound(q){
 delete q.board;
 const z=area(q.i),special=q.j>=12&&q.j<17;
 q.turn=0;
 const warm=q.i===0&&doneAt(z)<2;
 const extra=linkOpen(q)?Math.floor(q.i/3):0;
 q.rounds=q.j===17?5:business(q.j)?12+extra:warm?7+q.stage:16+(q.seed+q.stage)%4+extra+Number(special);
 q.danger=0;q.token=0;q.lastWay=0;q.focus=(q.seed+q.stage+q.i)%3;
 q.max=4+z.lv+2*Number(p?.gift===1)+Number(z.relic>=1)+Number(q.i===3&&z.win>=3);
 q.power=[1,5].includes(q.i)?0:q.max;
 q.prev=-1;q.prevLane=-1;q.before=-1;q.log='';q.stumble=0;
 q.marks=0;q.need=q.j===17?1:business(q.j)||warm?2:special?4:3;
 q.goals=[0,0,0];
 // 地力轮作和换岛常要回访旧目标，按各地实际推进速度分配总步数。
 const pace=[5.2,5.55,5.4,4.8,5.15,5.95,5.45,5.2,5.05,5.1,5.4,5.25][q.i];
 const points=Math.round(q.rounds*(q.j===17?3.2:warm&&!business(q.j)?3.1:pace)+Number(special)*4);
 const bias=(q.seed+q.i+q.part+q.stage)%3;
 for(let u=0;u<points;u++)q.goals[(u+q.seed+q.stage)%3]++;
 const shift=Math.floor(points/11);
 q.goals[bias]+=shift;q.goals[(bias+1)%3]-=shift;
 q.ally=Number(p?.gift===4)+Number(z.relic>=2)+Number(!!p?.spouse?.length||!!lineage().members.length)+Number(!!p&&p.school===[1,2,0,3,1,4,4,5,0,2,3,5][q.i]);
 q.phase=0;
}
function retryRound(q){
 if(!q||q.phase!==3||!canPlay(q)||lands()[business(q.j)?'camp':'job']!==q)return false;
 startRound(q);
 return true;
}
function weather(q,x=0){
 const t=q.turn+x;
 return (q.seed*(q.stage+3)+t*7+Math.floor(q.seed/7**(t%6))+q.part*11+q.i)%3;
}
function landOmen(q){
 return (q.seed+q.i+q.part+q.turn+q.stage)%6;
}
const linkOpen=q=>q.j!==17&&!(q.i===0&&doneAt(area(0))<2);
function combo(q,ahead=0){
 if(!linkOpen(q))return null;
 const order=(q.seed+q.part+q.stage+q.j+Math.floor(Math.max(0,q.turn+ahead-1)/4))%3;
 return D.maps[q.i].links[order];
}
// 旧档中开始过的场次只需完成原来的三项目标。未完成当地要求时可以回到已完成的目标借势，不重复算步数。
const needsTask=q=>q.need!=null&&q.marks<q.need;
const canTarget=(q,k)=>q.goals[k]>0||needsTask(q);
function movePlan(q,lane,style,aid=false,way=0){
 const z=area(q.i),i=q.i,w=weather(q),high=z.win>=3;
 const [fast,wait,rest]=[style===0,style===1,style===2];
 const workshop=i===1,market=i===5;
 let cost=fast?3:wait?1:-3;
 let step=fast?5:wait?3:1,heat=fast?1:rest?-1:0;
 const match=lane===w;
 if(match)step++;
 if(aid)step+=2;
 const varied=q.prevLane>=0&&q.prevLane!==lane,low=q.turn%3===2;
 let task=false;
 switch(i){
  case 0:task=fast&&(match||low);if(fast&&low)cost-=2;if(fast&&high&&q.turn===2)cost--;break;
  case 1:task=wait&&q.power>=3;cost=fast?-3:wait?2:3;
   if(!q.turn&&high&&wait)step++;break;
  case 2:task=fast&&q.prev===1;if(task){step+=high?3:2;cost--}if(fast&&q.prev===0)cost++;break;
  case 3:task=varied&&fast&&q.before>=0&&q.before!==lane&&q.before!==q.prevLane;
   if(lane===q.prevLane)step--;if(task)cost=-2;break;
  case 4:task=fast&&(q.prev===2||low);if(fast&&q.prev===0)cost+=2;if(rest&&low)cost-=2;if(rest&&high)cost-=2;break;
  case 5:task=wait&&q.power>=2;cost=fast?-3:wait?2:0;
   if(wait&&q.prev===0)step+=high?4:3;if(rest)heat--;break;
  case 6:task=rest&&q.prev===0;if(fast){cost--;step++}if(q.prev===0&&!rest)heat+=2;if(high&&rest)cost-=2;break;
  case 7:task=wait&&q.prev===0&&varied;if(varied&&fast)step++;if(rest&&q.prev===1)cost-=2;if(high&&rest)step++;break;
  case 8:task=fast&&q.turn%2===0;if(q.turn%2){if(rest)cost-=3;if(fast)cost++}if(high&&q.prev===2)step++;break;
  case 9:task=match&&fast;if(task)step+=high?3:2;if(wait&&q.prev===2)cost--;break;
  case 10:task=fast&&(q.prev===1||q.prev===2&&match);if(q.prev===1&&fast)step+=high?3:2;if(rest)cost--;break;
  case 11:task=fast&&q.prev===1&&varied;if(wait&&varied)step+=high?3:2;if(rest)cost--;break;
 }
 if(q.vote===1&&rest)step++;
 let discount=Number(match&&z.relic===3);
 if(q.j<6&&q.part>0&&q.turn===0){if(z.votes[q.j]<=0)step++;else discount++}
 if(q.vote===0&&q.turn===0)step++;
 const hazard=landOmen(q);
 if(hazard===0&&match)step+=2;
 if(hazard===1&&fast)heat+=2;
 if(hazard===2&&wait)discount++;
 if(hazard===3&&rest)step+=2;
 if(hazard===4&&varied)step++;
 if(hazard===5&&lane===q.prevLane)heat+=2;
 if(way===1){step+=2;heat+=2}
 if(way===2){step--;heat-=2;discount++}
 if(workshop||market)step+=discount;
 else if(cost>0)cost=Math.max(0,cost-discount);
 if(q.token&&q.focus===lane)step+=2;
 const pair=combo(q),link=pair&&q.prev===pair[1]&&style===pair[2]&&varied?pair[0]:'';
 if(link){step+=3;heat--}
 if(fast&&q.prev===0)heat+=2;
 if(task)step++;
 const valid=workshop?q.power-cost<=q.max:market&&fast?q.power<q.max:cost<=q.power;
 const next=Math.max(0,Math.min(q.max,q.power-cost));
 const danger=Math.min(5,Math.max(0,q.danger+heat));
 const progress=Math.min(q.goals[lane],Math.max(0,step));
 return {cost,heat,link,task,next,danger,step:progress,ok:valid&&canTarget(q,lane)&&(!aid||q.ally>0)};
}
function landMove(q,lane,style,aid=false,way=0){
 if(!q||q.board||q.phase!==0||!canPlay(q)||![lane,style,way].every(k=>[0,1,2].includes(k)))return false;
 const a=movePlan(q,lane,style,aid,way);if(!a.ok)return false;
 const m=D.maps[q.i],s=m.play,delta=a.next-q.power;
 q.power=a.next;q.goals[lane]-=a.step;
 if(aid)q.ally--;
 q.before=q.prevLane;q.prevLane=lane;q.prev=style;q.turn++;
 const mark=a.task&&needsTask(q);
 if(mark)q.marks++;
 q.log=(a.link?'使出「'+a.link+'」。':'')+s[4+lane]+'推进了 '+a.step+' 步。'+(delta?s[7]+(delta>0?'增加':'减少')+Math.abs(delta)+'。':'')+(mark?m.task+'成功！':'');
 q.lastWay=way;q.danger=a.danger;
 q.token=Number(lane===q.focus);q.focus=(q.focus+1+q.seed%2)%3;
 if(q.danger>=5)q.phase=3;
 else if(!sumBy(q.goals)&&!needsTask(q))q.phase=1;
 else if(q.turn>=q.rounds)q.phase=3;
 return true;
}
const gradeNames=['险胜','稳胜','大捷'];
const earlyTurns=q=>Math.ceil(q.rounds*.22);
function roundGrade(q){
 if(q.board)return q.board.grade;
 if(q.need==null)return 1;
 const spare=q.rounds-q.turn;
 return spare>=earlyTurns(q)&&q.danger<=1?2:spare>0&&q.danger<=3?1:0;
}
function roundReward(q,choice,g=roundGrade(q)){
 const bonus=(q.i===4?q.board?.pearls||0:0)+(business(q.j)?0:Math.floor(Growth.level(6)/10));
 if(q.j<6)return {raw:[5,7,10][g]+choice*2+bonus,exp:choice?0:[1,2,3][g]};
 if(q.j===17)return {raw:q.need==null&&!q.board?24:[12,20,28][g]+bonus,exp:0};
 return {raw:[1,3,5][g]+bonus,exp:0};
}
function localPatron(i,k){return [[1,0],[2,4],[0,5],[3,2],[1,5],[2,4],[0,4],[3,5],[0,4],[2,1],[3,1],[0,5]][i][k]}
function landResolve(q,choice){
 if(!q||!canPlay(q)||q.phase!==1||![0,1].includes(choice)||lands()[business(q.j)?'camp':'job']!==q)return false;
 const c=lands(),z=area(q.i),j=q.j,local=D.maps[q.i];
 if(q.board){
  if(q.i===0&&q.board.prepaid)S.res[0]+=2;
  if(p&&!business(j)){
   Arts.improve();
   const a=Arts.sheet();
   if(q.i===0&&q.board.box===2){
    if(a.owned.includes(1)){a.iron+=2;Arts.record('多出来的分潮珠换得两份精铁。')}
    else{add(a.owned,1);Arts.remember(a);Arts.record('船工从沉箱里取出一枚分潮珠送给你。可在百宝阁佩戴。')}
   }
   if(q.stage===3){
    a.iron+=1+Number(q.board.grade===2);
    if(p.school>=0)Arts.reputation(p.school,1);
    if(q.i===2)a.lessons=1;
    if(j<6){
     Arts.reputation(localPatron(q.i,choice),1);
     if(choice&&q.i===6&&p.school!==0)Arts.reputation(0,-1);
    }
   }
  }
 }
 if(p&&j<6&&roundGrade(q)===2)p.excellent=true;
 const prize=roundReward(q,choice);z.raw+=prize.raw;if(p)p.exp+=prize.exp;
 q.vote=choice;q.score+=choice?1:-1;q.stage++;
 if(q.stage<roundCount(q)){startRound(q);return true}
 if(j===16){q.phase=2;return true}
 if(j<6){
  z.n[j]++;z.votes[j]=choice?1:-1;
  if(z.n[j]===lengths[j])landNote('「'+local.stories[j].title+'」最后的决定是「'+local.stories[j].paths[z.votes[j]>0?1:0]+'」。');
  if(doneAll()<=3)S.res[2]+=3;
  if(p){p.riverDone=true;note('「'+questName(q)+'」已结。归山时至少能带回 3 点道痕。')}
 }else if(j<12){add(z.keep,j-6)}
 else if(j<=14)z.win++;
 else if(j===15)c.works++;
 if(!business(j))c.last=S.count+1;
 c[business(j)?'camp':'job']=null;
 landNote('办完了「'+questName(q)+'」。'+(j===15?D.wonders[c.works-1][2]:j===17?'带回了 '+prize.raw+' 份'+local.raw+'。':j===14?local.boon:''));
 return true;
}
function writeFate(k){
 const c=lands();
 if(!c.job||c.job.j!==16||c.job.phase!==2||!canPlay(c.job)||!D.ends[k]||c.end>=0)return false;
 c.end=k;c.job=null;c.last=S.count+1;knownPic('final'+k);landNote(D.ends[k].join('。'));return true;
}

function verifyLands(s){
 const c=s.rivers,arr=(a,n)=>Array.isArray(a)&&a.length===n;
 const int=(x,n=1e12,t=0)=>Number.isSafeInteger(x)&&x<=n&&x>=t;
 if(!c)return c==null;
 if(!arr(c.maps,12)||!int(c.works,4)||!int(c.last,s.count+1)||!int(c.end,2,-1)||!int(c.region,11))return false;
 if(!c.maps.every(z=>(z.jetty==null||typeof z.jetty==='boolean')&&arr(z.n,6)&&z.n.every((x,j)=>int(x,lengths[j]))&&arr(z.votes,6)&&z.votes.every(x=>int(x,24,-24))&&Array.isArray(z.keep)&&z.keep.length===new Set(z.keep).size&&z.keep.every(x=>int(x,5))&&int(z.lv,10)&&int(z.shop,3,1)&&int(z.raw)&&int(z.parts)&&int(z.bought,12)&&int(z.clock,599999)&&int(z.win,3)))return false;
 if(!Array.isArray(c.ledger)||c.ledger.length>140||!c.ledger.every(v=>arr(v,2)&&int(v[0])&&typeof v[1]==='string')||!Array.isArray(c.photos)||!c.photos.every(k=>typeof k==='string'&&/^(land(1[01]|[0-9])_[0-7]|final(Gate|[012])|works[0-3]|atlas)$/.test(k)))return false;
 for(let name of ['job','camp']){
  const q=c[name];if(q==null)continue;
  if(!World.valid(q)||q.board?.fighting&&s.life?.duel?.origin!==name)return false;
  if(q.need!=null||q.marks!=null){
   if(!int(q.need,4,1)||!int(q.marks,q.need)||!arr(q.goals,3))return false;
   if(q.phase===1&&(sumBy(q.goals)>0||needsTask(q)))return false;
   if(q.phase===0&&q.turn>=q.rounds)return false;
  }
  if(!int(q.i,11)||!int(q.j,17)||business(q.j)!==(name==='camp')||!int(q.stage,4)||!int(q.tier,4)||!int(q.started,s.count)||!int(q.part,6)||!int(q.vote,1,-1)||!int(q.phase,3)||!int(q.seed,999999)||!int(q.score,4,-4)||!arr(q.goals,3)||!q.goals.every(x=>int(x,90))||!int(q.power,q.max)||!int(q.max,24,1)||!int(q.ally,4)||!int(q.prev,2,-1)||!int(q.before,2,-1)||!int(q.prevLane,2,-1)||!int(q.danger,q.phase===3?5:4)||!int(q.token,1)||!int(q.focus,2)||!int(q.lastWay,2)||!int(q.rounds,160,1)||!int(q.turn,q.rounds)||!int(q.stumble,80)||typeof q.log!=='string'||q.phase===2&&q.j!==16)return false;
 }
 return true;
}

// 天赋的编号须与图鉴中已有记录兼容。倍率只作用于行程与天赋奖励。
const Fate=(()=>{
 const general=new Set([3,6,7,8,10,11,12,13,16,20,24,25,26,27,28,33,34,35,36,37,38,39,40,41,42,43,44,45,50,51,53,54,55,58]);
 function offers(){
  const list=draw('traits',9);
  const free=list.filter(i=>general.has(i)).length;
  if(free<2){
   const reserve=sample([...general].filter(i=>!list.includes(i)&&openItem('traits',i)),2-free);
   for(let j=8;j>=0&&reserve.length;j--)if(!general.has(list[j]))list[j]=reserve.pop();
  }
  return list;
 }
 function schools(){return has(31)?Number(p.spells.some(i=>i>=18))+Number(p.spells.some(i=>i<18))+Number(p.inherit!=null):0}
 function bonus(act=-1,n=0){
  let pct=(has(24)?3:0)+(has(26)&&act===0?3*Math.min(n,6):0)+(has(27)?4+4*(p.setbacks||0):0)
    +(has(28)&&p.school<0?16:0)+(has(30)?p.age<60?5:p.age<100?15:35:0)+5*schools()
    +(has(15)&&p.pledge?10:0)+(has(52)?3*p.done.filter(v=>/^roam[0-5]$/.test(v)).length:0)
    +(has(56)?5*Math.min(3,p.spouse.filter(alive).length):0)+(has(58)&&p.age>=60?12:0);
  return +(Innate.power()+Math.min(75,pct+Affix.total(p.arts,13))).toFixed(1);
 }
 const rate=(act,n)=>Math.round(Growth.current()*(100+bonus(act,n)+Potential.speed()+Alchemy.bonus(act))/100);
 function award(base){p.exp+=base;Growth.speed(base,rate())}
 function study(id){
  gain('spells',id);
  const n=id>=18?Number(has(9))+Number(p.root===0&&has(11)):2*Number(has(17));
  if(n){const a=Arts.sheet();a.exp[id]=Math.min(10,a.exp[id]+n)}
 }
 function saveDeath(){
  if(has(32)&&once('revive')){
   p.bonusLife=16;p.limit+=16;Potential.addPoint(0,15);p.hurt=1;
   return '「逆天改命」替你挡下死劫，延寿十六年，资质升至 '+p.apt+' 点。你还要养伤一年。';
  }
  if(Innate.ward()){
   p.hurt=Innate.ward();const cycle=p.root===23&&!p.done.includes('cycleSave');
   once(cycle?'cycleSave':'bodySave');
   return (cycle?D.roots[p.root]:D.blood[p.blood])[0]+'替你挡下死劫，还需养伤 '+p.hurt+' 年。';
  }
  if(!Growth.protect()&&(!has(16)||p.done.includes('save'))&&p.alchemy.ward){
   p.alchemy.ward=false;p.hurt=1;return '九转还魂丹护住了你的心脉。休养一年后便可再试。';
  }
  const talent=has(16)&&!p.done.includes('save');once(talent?'save':'reborn');p.hurt=3;
  return '你靠'+(talent?'「向死而生」':'长生修习')+'保住了性命，还需要养伤三年。';
 }
 return {offers,general,bonus,rate,award,study,schools,saveDeath};
})();

// 旧档中的 blood 与 root 保持原编号。品级收益与各自的专长分开计算。
const Innate=(()=>{
 const grades=[0,2,4,7,10,14],books=[0,1,3,5,8,12];
 const grade=(k,i)=>(k==='spells'?books:grades)[D[k][i][1]];
 const power=()=>grade('roots',p.root)+grade('blood',p.blood);
 const sword=()=>p.root===11&&(p.pathway??0)===0;
 const water=()=>p.root===11&&p.pathway===1;
 const soul=()=>p.root===11&&p.pathway===2;
 const paths=['剑道 · 剑招增伤 20%，开场多两层剑意。','水道 · 叠浪多一层水印，叠浪和霜渡增伤 24%，满印霜渡回 24 点灵力。','魂道 · 开场多两盏魂灯，引魂和渡魂增伤 24%。'];
 const longevity=(id=p.blood)=>id===14?8:id===22?16:0;
 const ward=()=>p.root===23&&!p.done.includes('cycleSave')?1:[15,21].includes(p.blood)&&!p.done.includes('bodySave')?(p.blood===15?2:1):0;
 function drawBody(){
  const available=pool('blood'),weights=[40,28,16,10,5,1];
  // 未解锁的整档退回凡体。同一档内各体质均分机会。
  let x=Math.random()*100;
  const q=weights.findIndex(w=>(x-=w)<0);
  const items=available.filter(i=>D.blood[i][1]===q);
  return items.length?pick(items):0;
 }
 function open(d,h){
  const b=p.blood,r=p.root;
  d.sword+=Number(r===12)+2*Number(r===22||sword())+Number(b===8)+2*Number(b===16||b===23);
  d.star+=Number(r===16||r===21)+Number(b===13);
  d.water+=Number(b===1)+Number(r===21);
  d.soul+=Number(r===10)+2*Number(r===23||soul())+Number(b===3)+2*Number(b===18);
  d.puppet+=Number(b===12);
  const shield=({5:4,7:6,13:8,17:12}[r]||0)+20*Number(b===17);
  d.extra+=Math.ceil(h.hp*shield/100);
  d.water=Math.min(4,d.water);d.sword=Math.min(5,d.sword);d.soul=Math.min(5,d.soul);
 }
 function attack(d,k,blade,magic){
  const r=p.root,b=p.blood;
  let n=power()+Arts.selected().reduce((v,id)=>v+grade('spells',id),0);
  if(blade)n+=({1:5,12:8,14:8,9:14,22:24}[r]||0)+20*sword()+({8:8,16:18,23:22}[b]||0);
  if(magic)n+=24*Number(b===20)+22*Number(r===21)+15*Number(r===18)+(d.round===1?(r===4?5:r===18?10:0):0);
  if(k===7||k===8)n+=({6:6,8:12,19:18}[r]||0)+24*water();
  if(k===15||k===16)n+=24*soul();
  if(k===16)n+=18*Number(r===10)+28*Number(r===23);
  if(k===12&&r===16)n+=16;
  if(k===18&&d.wind&&r===15)n+=22;
  if(k===10&&b===12)n+=20;
  if(k===13&&b===2)n+=12;
  if((k===13||k===16)&&b===18)n+=20;
  if(b===23)n+=3*Math.min(8,Math.ceil(p.rank/4));
  return n;
 }
 const seals=()=>[3,6,8,14,19].includes(p.root)||water();
 const herb=()=>Number(p.root===13)+Number(p.blood===9)+2*Number(p.blood===19);
 const coins=()=>({5:2,17:5}[p.root]||0)+4*Number(p.blood===1&&p.where===0);
 return {power,grade,paths,longevity,ward,drawBody,open,attack,seals,water,herb,coins};
})();

// 有代价的功法可以独立启停。采霞默认只在付不起食宿时用，借命诀必须亲自开启。
const Practices=(()=>{
 const ids=[0,4,12,18];
 const active=i=>spell(i)&&(p.practice?.[i]??(i===0||i===4));
 function toggle(i){
  if(!p||p.duel||!ids.includes(i)||!spell(i)||i===12&&p.done.includes('borrow'))return false;
  const value=!active(i);(p.practice??={})[i]=value;return true;
 }
 const text=i=>i===12&&p.done.includes('borrow')?'本世已借过寿元':i===18?(active(i)?'采霞已常开 · 改为缺钱时用':'采霞只在缺钱时用 · 改为常开'):
   (active(i)?'停用':'启用')+'《'+D.spells[i][0]+'》'+(i===12&&!active(i)?' · 折寿'+(has(21)?1:2)+'年':'');
 function cost(n){
  const free=has(0)&&n%3===1,cloud=spell(18)&&(active(18)||!p.money&&!free);
  const blade=active(0)&&p.money>=3,loss=active(12)&&p.limit-p.age>=4&&!p.done.includes('borrow')?(has(21)?1:2):0;
  return {price:Number(!cloud&&!free)+2*blade,exp:(cloud?2:3)+5*blade+9*Number(!!loss),loss};
 }
 return {ids,active,toggle,text,cost};
})();
const collectionCount=k=>k==='spells'?S.book.spells.filter(i=>i<21).length:k==='pills'?S.book.pills.filter(id=>id<9).length:S.book[k].length;
const collectionGoal=k=>({roots:12,blood:4,traits:24,cg:7,pills:9,spells:21}[k]??D[k].length);

// 先天掷点仍为 1～100。过百后每点折半，所有计算和界面共用同一换算。
const Potential=(()=>{
 const keys=['apt','wit','luck'],names=['资质','悟性','气运'],limit=150;
 const grades=[
  ['根骨平庸','资质寻常','根骨尚佳','天资不凡','百年难遇','千年奇才','万古奇才','超凡入圣'],
  ['愚钝','平平','聪慧','悟性过人','一点即通','过目通神','悟性逆天','道心通明'],
  ['命途多舛','时运不济','福缘尚可','福星高照','气运昌隆','天命所归','天道眷顾','气运通天']
 ];
 const grade=(i,n)=>grades[i][[20,40,60,80,95,100,101].filter(v=>v<=n).length];
 const value=n=>Math.min(n,100)+Math.max(0,Math.min(n,limit)-100)/2;
 const speed=()=>value(p.apt)/2;
 const rare=n=>25+value(n)/8;
 const boon=n=>value(n)*.3;
 const total=l=>Math.ceil(l.rank/4);
 const left=(l=p)=>total(l)-(l.trained||0);
 function addPoint(i,n){
  const k=keys[i];p[k]=Math.min(limit,p[k]+n);
 }
 function train(i){
  if(!p||p.duel||p.events.length||!Number.isInteger(i)||!keys[i]||left()<=0||p[keys[i]]>=limit)return false;
  addPoint(i,5);p.trained=(p.trained||0)+1;
  note('你潜心参悟，'+names[i]+'提升到了 '+p[keys[i]]+' 点。');return true;
 }
 return {keys,names,limit,grade,value,speed,rare,boon,total,left,addPoint,train};
})();

// 丹药、药引与服用次数只跟随本世。丹谱随宗门保留。high 是库存中上品的数量。
const Alchemy=(()=>{
 const recipes=D.formulas,acts={retreat:0,trade:1,help:2,roam:5,gather:6};
 const sum=a=>a.reduce((s,x)=>s+x,0);
 const combat=['attack','spell','shield','fast','crit','sword','water','speed','soul','phoenix'];
 const empty=()=>recipes.map(()=>0);
 function fresh(){
  return {mat:D.ingredients.map(()=>0),steps:D.ingredients.map(()=>0),high:empty(),used:empty(),
   gain:[0,0,0],life:0,spoils:[],aura:null,combat:null,ward:false};
 }
 const free=()=>!!p&&!p.duel&&!p.events.length&&p.rank<36&&p.age<p.limit;
 const name=(id,fine=false)=>(fine?'上品':'')+recipes[id].name;
 const value=(r,fine)=>r.v+(fine?r.up:0);
 const count=(kind,k=null,a=p.alchemy)=>recipes.reduce((s,r)=>s+(r.kind===kind&&(k==null||r.extra===k)?a.used[r.id]:0),0);
 const fine=id=>(p?.alchemy?.high[id]||0)>0;
 const breakBonus=j=>value(recipes[j],fine(j));
 const period=r=>r.enemy===9?30:r.extra;
 const source=r=>r.enemy<9?Arts.foeNames[r.enemy]:Growth.bosses[r.enemy-9];
 const targets=r=>pool(r.kind,p.ach).filter(i=>{
  const list=D[r.kind],current=r.kind==='roots'?p.root:p.blood;
  if(r.kind==='blood'&&p.limit+Innate.longevity(i)-Innate.longevity()<=p.age)return false;
  return i!==current&&list[i][1]>=list[current][1]&&list[i][1]<=list[current][1]+1;
 });
 function benefit(r,best){
  const a=p.alchemy,n=value(r,best);
  if(r.kind==='life')return Math.min(n,30-a.life);
  if(r.kind==='stat')return Math.min(n,12-a.gain[r.extra],Potential.limit-p[Potential.keys[r.extra]]);
  if(r.kind==='study'){const b=Arts.sheet();return b.main<0?0:Math.min(n,10-b.exp[b.main])}
  if(r.kind==='heal')return Math.min(n,p.hurt);
  return n;
 }
 function blocked(r,craft=false){
  if(!free())return '请先办完眼前的事。';
  const a=p.alchemy,{kind,id,limit,extra}=r;
  if(craft&&r.enemy!=null)return '只能击败'+source(r)+'后获得。';
  if(kind==='break')return id===(p.rank>>2)?'':'只能炼下一次破境所需的丹药。';
  if(r.rank>p.rank)return '达到'+rankName(r.rank)+'后开放。';
  if(limit&&a.used[id]+(craft?p.pills[id]:0)>=limit)return a.used[id]>=limit?'本世已经服满。':'药囊里已有足够的丹药。';
  if(kind==='stat'){
   if(count(kind)>=6)return '本世已服过六枚属性丹。';
   if(count(kind,extra)>=3||a.gain[extra]>=12)return '这一项已补足。';
   if(!benefit(r,false))return '这项属性已到 150 点。';
  }
  if(kind==='life'&&(count(kind)>=3||a.life>=30))return '本世延寿丹已用足。';
  if(kind==='roots'||kind==='blood'){
   if(count('roots')+count('blood'))return '本世已经改过一次根骨。';
   if(!targets(r).length)return '没有可换的同品或高一品选项，或换后寿元不足。';
  }
  if(craft)return '';
  if(!p.pills[id])return '还没有这枚丹药。';
  if(acts[kind]!=null&&a.aura)return '请先用完行程丹的药效。';
  if(combat.includes(kind)&&a.combat)return '已有一枚斗法丹在身。';
  if(kind==='heal'&&!p.hurt)return '你现在没有受伤。';
  if(kind==='study'&&!benefit(r,false))return '请先选一门尚未练满的主修功法。';
  return '';
 }
 function cost(id,best=false){
  const r=recipes[id];
  return [Math.max(1,r.h-Number(p.blood===9)-2*Number(p.blood===19)),Math.max(0,r.m-Number(gear(4))),
   D.ingredients.map((_,i)=>Number(r.mat===i)+Number(best&&i===4))];
 }
 function cannotMake(id,best=false){
  const r=recipes[id];if(!r)return '没有这张丹方。';
  const no=blocked(r,true);if(no)return no;
  if(best&&(!r.up||!S.book.pills.includes(id)))return '先炼成一枚普通丹药。';
  const [h,m,mats]=cost(id,best);
  const miss=mats.findIndex((v,i)=>p.alchemy.mat[i]<v);
  return miss>=0?'还缺'+D.ingredients[miss][0]+'。':p.herb<h?'灵草不足。':p.money<m?'银两不足。':'';
 }
 function make(id,best=false){
  if(cannotMake(id,best))return false;
  const a=p.alchemy,[h,m,mats]=cost(id,best);
  p.herb-=h;p.money-=m;mats.forEach((n,i)=>a.mat[i]-=n);
  p.pills[id]++;if(best)a.high[id]++;
  discover('pills',id);note('你用 '+h+' 株灵草、'+m+' 两银子'+mats.map((v,i)=>v?'和 '+v+' 份'+D.ingredients[i][0]:'').join('')+'炼成了「'+name(id,best)+'」。');
  return true;
 }
 function spend(id){
  const a=p.alchemy;if(fine(id))a.high[id]--;p.pills[id]--;a.used[id]++;
 }
 function take(id,target=-1){
  const r=recipes[id];if(!r||id<9||blocked(r))return false;
  const {kind,extra}=r,a=p.alchemy,best=fine(id),n=benefit(r,best);
  let result='';
  if(kind==='stat'){
   Potential.addPoint(extra,n);a.gain[extra]+=n;result=Potential.names[extra]+'提高了 '+n+' 点。';
  }else if(kind==='life'){
   a.life+=n;p.limit+=n;result='寿元增加了 '+n+' 年。';
  }else if(kind==='heal'){
   p.hurt-=n;if(!p.hurt&&p.act===4)p.act=0;
   result=p.hurt?'还需休养 '+p.hurt+' 年。':'经脉已复原。';
  }else if(kind==='study'){
   const b=Arts.sheet(),k=b.main;
   Arts.addPractice(b,k,n);result='《'+D.spells[k][0]+'》的熟练度提高了 '+n+' 点。';
  }else if(kind==='roots'||kind==='blood'){
   if(!targets(r).includes(target))return false;
   const before=Innate.longevity();
   if(kind==='roots'){p.root=target;p.pathway=0}else p.blood=target;
   p.limit+=Innate.longevity()-before;discover(kind,target);
   result='如今你身具'+D[kind][target][0]+'。';
  }else if(kind==='ward'){a.ward=true;result='往后破境遇上死劫，能替你保命一次。'}
  else if(combat.includes(kind)){a.combat={id,best};result='下场正式斗法生效。'}
  else if(acts[kind]!=null){a.aura={id,best,left:period(r)};result='药效可用 '+period(r)+' 年。'}
  else return false;
  spend(id);note('你服下了「'+name(id,best)+'」。'+result);return true;
 }
 function bonus(act){
  const b=p.alchemy?.aura;if(!b)return 0;
  const r=recipes[b.id];
  return acts[r.kind]===act&&[0,2,5].includes(act)?value(r,b.best):0;
 }
 function harvest(act,preview){
  const a=p.alchemy;if(!a)return;
  const b=a.aura,r=b&&recipes[b.id];
  if(b&&acts[r.kind]===act){
   if(act===6)p.herb+=value(r,b.best);
   if(act===1)p.money+=value(r,b.best);
   if(--b.left===0){a.aura=null;if(!preview)note('「'+r.name+'」的药效已经用完了。')}
  }
  D.ingredients.forEach(([label,where,action,years],i)=>{
   if(action<0||act!==action||where>=0&&where!==p.where)return;
   if(++a.steps[i]>=years){
    a.steps[i]=0;a.mat[i]++;if(!preview)note('你在'+D.regions[p.where]+'找到了 1 份'+label+'。');
   }
  });
 }
 // 一场战斗只在收下战利品时结算一次。切换难度、回溯和重战均不能重复领。
 function spoils(d,grant=false){
  if(!p?.alchemy||d.result!=='won'||d.origin)return '';
  const id=d.tower?(d.tower.k?8+d.tower.k:-1):d.id<9?d.id:-1;
  const a=p.alchemy;
  if(id<0||a.spoils.includes(id)||id>=9&&p.bossLoot?.includes(id-8))return '';
  const r=recipes.find(x=>x.enemy===id);
  if(grant){
   a.spoils.push(id);a.mat[6]++;
   if(r){p.pills[r.id]++;discover('pills',r.id)}
  }
  return (grant?'你还得到':'本世首胜还可得')+' 1 份妖丹'+(r?'和一枚「'+r.name+'」':'')+'。';
 }
 function start(d){
  const a=p.alchemy,b=a?.combat;if(!b||d.id===9)return;
  d.medicine=b;a.combat=null;
  const r=recipes[b.id],v=value(r,b.best);
  if(r.kind==='shield')d.extra+=Math.ceil(d.hero*v/100);
  if(['sword','water','soul'].includes(r.kind))d[r.kind]=Math.min(5,d[r.kind]+v);
 }
 function effect(d,kind){
  const b=d.medicine;if(!b)return 0;
  const r=recipes[b.id];return r.kind===kind?value(r,b.best):0;
 }
 const safeList=(x,n,hi)=>Array.isArray(x)&&x.length===n&&x.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=hi);
 function valid(l){
  const a=l.alchemy,n=recipes.length;
  if(!a||!safeList(l.pills,n,1e8)||!safeList(a.high,n,1e8)||!safeList(a.used,n,1e8)||
   !safeList(a.gain,3,12)||!safeList(a.mat,D.ingredients.length,1e6)||!safeList(a.steps,D.ingredients.length,12)||
   a.steps.some((x,i)=>x>=D.ingredients[i][3])||!Number.isInteger(a.life)||a.life<0||a.life>30||
   !Array.isArray(a.spoils)||!safeList(a.spoils,a.spoils.length,11)||new Set(a.spoils).size!==a.spoils.length||
   typeof a.ward!=='boolean'||a.ward&&!a.used[49])return false;
  if(recipes.some(r=>a.high[r.id]>l.pills[r.id]||!r.up&&a.high[r.id]||r.limit&&a.used[r.id]>r.limit))return false;
  if(count('life',null,a)>3||count('stat',null,a)>6||a.gain.some((v,i)=>count('stat',i,a)>3)||count('roots',null,a)+count('blood',null,a)>1)return false;
  const buff=(b,field=false)=>{
   if(b==null)return true;
   const r=Number.isInteger(b.id)&&recipes[b.id];
   if(!r||!a.used[b.id]||typeof b.best!=='boolean'||b.best&&!r.up)return false;
   return field?acts[r.kind]!=null&&Number.isInteger(b.left)&&b.left>0&&b.left<=period(r):combat.includes(r.kind);
  };
  return buff(a.aura,true)&&buff(a.combat)&&(!l.duel||[l.duel,...l.duel.history].every(d=>buff(d.medicine)&&
   d.medicine?.id===l.duel.medicine?.id&&d.medicine?.best===l.duel.medicine?.best&&(d.risen==null||typeof d.risen==='boolean')));
 }
 return {recipes,fresh,acts,combat,free,source,targets,fine,breakBonus,name,period,value,count,benefit,blocked,cost,cannotMake,make,spend,take,bonus,harvest,spoils,start,effect,valid};
})();
