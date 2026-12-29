'use strict';
// 词条的编号与投出的成色分开保存。旧版的第一条用 -1 标记，保留当时的精确数值。
const Affix=(()=>{
 // 名称、白品下限、相邻品级间距、旧档固定值。相邻品级的成色区间不相交。
 const table=[
  ['锐气',7,4,12],['固本',48,19,80],['凝神',17,7,30],['轻盈',5,2,9],
  ['会心',3,1,7],['回春',5,3,8],['灵威',7,4],['穿甲',5,3],['饮血',1,.85],
  ['追锋',4,3],['灵韵',4,3],['剑鸣',8,4],['反震',12,5],['聚气',2,1.4],
  ['洞明',1,.55],['暴烈',6,4],['回灵',3,2],['连击',5,3]
 ];
 const names=table.map(t=>t[0]),low=[1,1,2,2,3,4],high=[1,2,2,3,4,5];
 // 用战斗种子建立独立的掉落序列。部位、套系、升品、词条逐项抽取，不复用余数。
 function sequence(seed){
  let v=(seed+0x9e3779b9)>>>0;
  return n=>{
   v=(v+0x6D2B79F5)>>>0;
   let x=Math.imul(v^(v>>>15),1|v);
   x^=x+Math.imul(x^(x>>>7),61|x);
   return Math.floor(((x^(x>>>14))>>>0)*n/4294967296);
  };
 }
 function fill(o,next){
  const q=o.quality,count=low[q]+next(high[q]-low[q]+1);
  while(o.lines.length<count){
   const pool=indices(table).filter(id=>!o.lines.some(([k])=>k===id));
   o.lines.push([pool[next(pool.length)],next(101)]);
  }
  o.mod=o.lines[0][0];
  return o;
 }
 function drop(seed,kind,rank,fortune,personal=0){
  const next=sequence(seed);
  const slot=kind==null?next(2):kind;
  const type=slot*4+next(4),q=Math.min(5,Math.floor(rank/8)+Number(next(100000)<Math.round(Potential.rare(personal)*1000))+Number(next(100)<Math.floor(fortune/2)));
  return fill({kind:type,quality:q,lv:0,lines:[]},next);
 }
 function lines(o){
  if(!o.lines){
   o.lines=[[o.mod,-1]];
   fill(o,sequence(50000+o.kind*100+o.quality*10+o.mod));
  }
  return o.lines;
 }
 function copy(o){return {...o,...(o.locks?{locks:o.locks.slice()}:{}),lines:lines(o).map(line=>line.slice())}}
 function valid(o){
  const id=x=>Number.isInteger(x)&&x>=0&&x<table.length;
  if(o.locks!=null&&(!Array.isArray(o.locks)||!o.locks.every(k=>Number.isInteger(k)&&k>=0&&k<o.lines?.length)))return false;
  if(!id(o.mod))return false;
  const a=o.lines;
  if(a===undefined)return o.mod<6;
  return Array.isArray(a)&&a.length>=low[o.quality]&&a.length<=high[o.quality]&&
   a.every((t,i)=>Array.isArray(t)&&t.length===2&&id(t[0])&&Number.isInteger(t[1])&&
   (t[1]>=0&&t[1]<=100||!i&&t[0]<6&&t[1]===-1))&&a[0][0]===o.mod&&new Set(a.map(t=>t[0])).size===a.length;
 }
 function value(q,[id,r]){
  const [,base,step,old]=table[id];
  if(r<0)return old;
  const unit=[4,8,13,14].includes(id)?10:1;
  const lower=Math.round(unit*(base+q*step)),upper=Math.round(unit*(base+(q+1)*step))-1;
  return (lower+Math.round((upper-lower)*r/100))/unit;
 }
 function sum(a){
  const totals=Array(names.length).fill(0);
  if(a)for(const slot of a.slots){
   const o=a.bag[slot];if(o)for(const t of lines(o))totals[t[0]]+=value(o.quality,t);
  }
  return totals.map(v=>+v.toFixed(1));
 }
 function total(a,id){
  let n=0;
  if(a)for(const slot of a.slots){
   const o=a.bag[slot];if(!o)continue;
   const t=lines(o).find(t=>t[0]===id);if(t)n+=value(o.quality,t);
  }
  return +n.toFixed(1);
 }
 function dodge(a){
  return a.slots.reduce((n,k)=>{
   const o=a.bag[k],t=o&&lines(o).find(t=>t[0]===3);
   return n+(t?Math.ceil(value(o.quality,t)/3):0);
  },0);
 }
 function describe(o,t){
  const v=value(o.quality,t);
  return names[t[0]]+' · '+[
   '攻击 +'+v,'气血 +'+v,'灵力 +'+v,'身法 +'+v+'，闪避 +'+Math.ceil(v/3)+'%',
   '暴击率 +'+v+'%','每轮回复 '+v+' 点气血','法强 +'+v,'出招忽略 '+v+'% 防御与灵抗',
   '吸取直接伤害的 '+v+'% 回复气血','剑招伤害 +'+v+'%','术法伤害 +'+v+'%',
   '每第三次剑招追加 '+v+'% 直接伤害','格挡反击多打出攻击的 '+v+'%',
   '修炼速度 +'+v+'%','突破成功率 +'+v+' 个百分点','暴击伤害 +'+v+' 个百分点',
   '每轮回复 '+v+' 点灵力','出招有 '+v+'% 的机会追加四成直接伤害'
  ][t[0]];
 }
 function replace(a,k,pos,id){
  const o=a.bag[k];if(!o||!Number.isInteger(id)||!names[id]||!Number.isInteger(pos)||a.iron<1)return false;
  const list=lines(o),t=list[pos];
  if(!t||o.locks?.includes(pos)||list.some(v=>v[0]===id))return false;
  list[pos]=[id,t[1]<0?100:t[1]];o.mod=list[0][0];a.iron--;return true;
 }
 function raise(o){
  lines(o);o.quality++;fill(o,n=>Math.floor(Math.random()*n));
 }
 return {names,lines,copy,valid,drop,value,sum,total,dodge,describe,replace,raise};
})();
// 人生里习得的功法不因换装丢失。战斗和探索只读取当前三卷。
const Arts=(()=>{
 const books=[
  '非剑宗主修时，常用剑招多积一层剑意。主修剑宗时改为开场多一层剑意',
  '身法提高 12 点，首轮剑招增伤 10%',
  '每第三次直接攻击额外增加五成伤害系数，固守不占次数',
  '固守多回 8 点灵力',
  '叠浪多一层水印，泛舟可拖带，普通航程多一步',
  '首轮有 60 点护盾，满印霜渡再回 16 点灵力',
  '通常斗法获胜多得 1 份精铁，切磋、修炼塔和地图内战斗除外',
  '木甲多挡一击',
  '守城多两份补给，首轮有 45 点护盾',
  '能预看下一轮敌情，首次移星少耗 8 点灵力',
  '术法增伤 8%',
  '能预看下一轮敌情。敌人准备重击或蓄势时，术法增伤 20%',
  '血刃额外吸取伤害的一成回复气血',
  '暴击率提高 8 个百分点',
  '破甲一剑或成功格挡反击可回 20 点灵力，每战首次破甲后下一次直接攻击增伤 30%',
  '开战多一盏魂灯',
  '每次引魂多一盏魂灯',
  '渡魂额外回复气血上限的 6%，每个已了心愿使渡魂增伤 5%，最多 15%',
  '每轮恢复 5 点灵力',
  '身法提高 8 点，闪避率提高 2 个百分点',
  '固守和护体罡气多吸收 25 点伤害'
 ];
 const levels=['入门','小成','大成','圆满','出神入化'];
 const moves=[
 ['拔剑斩',0,0,'挥剑直击，恢复 12 点灵力。'],['固守',0,0,'先挡住来招，回灵 24 点。挡住重击能反击并破甲。'],
 ['青锋剑诀',15,0,'剑气伤人，积一层剑意。'],['护体罡气',25,3,'在敌人出手前张开厚实的护盾。'],
 ['破甲一剑',35,3,'先削去一半防御，持续两轮。'],['御剑术',30,2,'连击三次，雷灵根可打断聚气。'],
 ['万剑归宗',80,5,'消耗全部剑意，每层增加伤害，至少需要三层。'],
 ['叠浪',16,0,'打出水箭，叠加水印。'],['霜渡',24,2,'消耗水印冻结对手，本轮敌人无法行动。'],
 ['木甲护主',20,1,'立起一具可替你挡两击的傀儡。'],['裂芯',22,1,'引爆木甲，每层存量追加伤害。'],
 ['占星',10,1,'看清下两轮意图，点亮星位。'],['移星',25,2,'消耗星位，重创对手并推迟其招式。'],
 ['血刃',0,0,'以 35 点气血凝刀，留下血契。'],['焚契',12,1,'焚去血契，吸取伤害的四成。'],
 ['引魂',15,0,'召来两盏魂灯，回合末攻敌。'],['渡魂',16,1,'送走所有魂灯，伤敌并治疗自己。'],
 ['踏风',8,1,'轻身避开本轮攻击，下一招借势。'],['回风斩',18,0,'踏风后威力翻倍。']
 ];
 const treasures=[
 ['玄铁盾','自动挡下首击，不能拦下整套连击。'],['分潮珠','水幕挡住本轮火雨或一次物攻，也能在水下辨路。'],
 ['藏锋匣','放出两层剑意，或射出匣中飞剑。'],['照妖镜','照破幻身，破甲三轮并打断当轮招式。'],
 ['招魂幡','召来三盏魂灯，每轮协助进攻。'],['乾坤鼎','吸收当轮法术，返还 55 点灵力。'],
 ['归墟印','封住两轮敌方行动，首领只能封一轮。'],['轮回镜','濒死时可回到最多三轮前。每世只可生效一次。']
 ];
 const schools=['剑宗','沧浪','千机','照夜','烬契','归灯','散修'];
 const foeNames=['青石狮','拦河蛟','火翼鹫','旧日的我','索命船公','无面灯主','问剑客','海上山灵','裂天兽','山中石偶','讨债人','攻山先锋','执剑守卫','黑潭水妖','守墓人'];
 const foeArts=['DU1','DU2','DU3','DU4','DU5','DU6','DU7','DU8','DU9','duel','land6_7','land8_7','land2_1','land0_7','land2_7'];
 const forgeNames=['松纹剑','伏波刀','奔雷剑','乌鳞枪','夜行衣','鱼鳞甲','云纹袍','赤铜铠'];
 const mods=Affix.names;
 const titles=['云门旧友','海堤护法','偃师学徒','观星使','执契者','掌灯人'];
 const fresh=()=>({main:-1,sub:[],exp:Array(D.spells.length).fill(0),bar:[2,3,4,5,17,18],bag:[],slots:[-1,-1],owned:[],charm:-1,iron:2+Growth.boon('iron'),mirror:false,wins:0,ally:-1,rep:[0,0,0,0,0,0],enemy:-1,feud:0,merit:0,defence:0,lessons:0,polish:Array(8).fill(0),page:0,feed:[]});
 function remember(a=p?.arts){
  if(!a)return;
  const shelf=S.armory??={charm:[],gear:[]};
  for(const id of a.owned)add(shelf.charm,id);
  for(const g of a.bag)add(shelf.gear,g.kind);
 }
 function sheet(){
  if(!p.arts){
   p.arts=fresh();
   if(p.inherit!=null&&S.inscriptions?.includes(p.inherit))p.arts.exp[p.inherit]=1;
  }
  const a=p.arts;
  if(!a.bound&&p.spells.length){
   a.main=p.spells[0];a.bound=true;
   const f=family(a.main);
   if(f<6)a.bar=[5+2*f,6+2*f,2,3,4,17];
  }
  for(const [gear,id] of [[0,6],[1,2],[2,1],[3,3]])if(p.gear.includes(gear))add(a.owned,id);
  if(a.ally<0||!alive(a.ally))a.ally=p.spouse.find(alive)??-1;
  if(a.enemy<0&&a.feud===0&&p.school>=0)a.enemy=[4,2,1,5,0,3][p.school];
  remember(a);return a;
 }
 function selected(){const a=sheet();return [a.main,...a.sub].filter(n=>n>=0)}
 const hasBook=i=>!!p&&selected().includes(i);
 const family=i=>i<0?6:i>=21?Paths.family(i):Math.floor(i/3);
 function level(i){return i<0?0:[0,1,3,6,10].filter(n=>sheet().exp[i]>=n).length-1}
 const schoolsKnown=()=>[...new Set([6,...selected().map(family),...(p.school<0?[]:[p.school])])];
 function skills(){
  const a=sheet(),c=schoolsKnown(),list=[2,3,4,5,17,18];
  if(c.includes(0)||p.rank>=5||a.lessons)list.push(6);
  for(const f of c)if(f>0&&f<6)list.push(5+f*2,6+f*2);
  return list;
 }
 function setManual(id,main){
  const a=sheet();if(!p.spells.includes(id)||p.duel)return false;
  if(main){
   if(a.main===id)return false;
   const ix=a.sub.indexOf(id);
   if(ix>=0)a.sub.splice(ix,1,...(a.main>=0?[a.main]:[]));
   a.main=id;a.bound=true;
  }else if(a.main!==id){
   if(a.sub.includes(id))a.sub=a.sub.filter(v=>v!==id);
   else if(a.sub.length<2)a.sub.push(id);else return false;
  }else return false;
  if(p.cult?.passive===id)p.cult.passive=-1;
  a.bar=a.bar.filter(i=>skills().includes(i));
  const f=family(id);
  if(main&&f<6){
   const kit=f===0?[5,6]:[5+2*f,6+2*f];
   a.bar=[...new Set([...kit,...a.bar,2,3,4])].slice(0,6);
  }
  return true;
 }
 function addPractice(a,k,n){
  const old=level(k);
  a.exp[k]=Math.min(10,a.exp[k]+n);
  if(a.exp[k]===10&&a.insight)a.insight[k]=0;
  if(level(k)>old){
   note('《'+D.spells[k][0]+'》已练到'+levels[level(k)]+'。');
   if(level(k)===4)add(S.inscriptions??=[],k);
  }
 }
 function improve(){
  const a=sheet();
  for(const k of selected()){
   if(a.exp[k]>=10)continue;
   const carry=a.insight??=Array(D.spells.length).fill(0);
   const gain=carry[k]+2*Potential.value(p.wit);
   carry[k]=gain%200;addPractice(a,k,1+Math.floor(gain/200));
  }
 }
 function equipment(a,kind,seed){
  const obj=Affix.drop(seed,kind,p.rank,Growth.level(5),p.luck);
  kind=obj.kind>>2;
  if(a.bag.length>=18){a.iron+=3;return '行囊已满，新装备拆成了三份精铁。'}
  a.bag.push(obj);remember(a);if(a.slots[kind]<0)a.slots[kind]=a.bag.length-1;
  return '得到「'+forgeNames[obj.kind]+'」，带有'+obj.lines.map(t=>'「'+mods[t[0]]+'」').join('、')+'。';
 }
 function stats(){
  const a=sheet(),main=family(a.main),fx=Affix.sum(a);
  const boost=i=>Growth.value(a.bag[a.slots[i]]);
  const {pair,weapon,coat}=Growth.equipInfo(a),b=Growth.boon;
  const r=p.rank,body=boost(1),bdy=p.blood,s=selected().reduce((v,i)=>v+level(i),0);
  const apt=Potential.value(p.apt),wit=Potential.value(p.wit);
  const hp=b('hp')+(pair===0?100:0)+600+r*46+body*3+fx[1];
  const atk=b('atk')+(pair===2?18:0)+91+r*10+boost(0)+fx[0]+s*3;
  const magic=b('magic')+(pair===1?18:0)+96+r*10+boost(0)+s*3+fx[6];
  return Paths.stats({fx,hp:Math.floor(hp*(500+apt)/500*(100+12*has(38)+({5:8,10:12,15:24,21:32}[bdy]||0))/100),mp:b('mp')+170+Math.floor(wit*.5)+fx[2]+40*has(54)+20*Number(bdy===6)+60*Number(bdy===20),
   atk:Math.floor(atk*(2000+3*apt)/2000*(has(25)?110:100)/100),magic:Math.floor(magic*(500+wit)/500*(has(37)?110:100)/100),
   def:b('def')+(pair===3?16:0)+24+r*3+body+12*(main===2),res:b('def')+(pair===3?16:0)+20+r*3+body+12*(main===1),
   speed:26+r*2+12*hasBook(1)+8*hasBook(19)+fx[3]+12*has(39)+16*Number(p.root===15)+10*Number(bdy===7),
   mind:Math.floor(wit*.6)+s*2,crit:+((pair===2?6:0)+8+8*hasBook(13)+Potential.value(p.luck)/10+fx[4]+6*has(40)).toFixed(2),
   force:150+10*(main===0)+fx[15],regen:fx[5]+(pair===0?8:0)+(coat===5?12:0),
   dodge:2*hasBook(19)+2*Number(bdy===7)+Affix.dodge(a)+2*has(39)},a);
 }
 function record(text){
  const a=sheet();a.feed.unshift(text);a.feed.length=Math.min(a.feed.length,8);note(text);
 }
 function reputation(k,gain){
  const a=sheet();if(k<0||k>5||!openItem('schools',k,p.ach))return;
  a.rep[k]=Math.max(-5,Math.min(8,a.rep[k]+gain));
  if(gain<0&&a.rep[k]<=-2){a.enemy=k;a.feud=Math.max(a.feud,2)}
 }
 function politics(action,k){
  const a=sheet(),r=a.enemy;
  if(p.duel||p.events.length||(['rival','visit','patron'].includes(action)&&!openItem('schools',k,p.ach)))return;
  if(action==='visit'&&D.schools[k]&&p.money>=2&&a.rep[k]<8){p.money-=2;reputation(k,1);record('带着二两银子登门，'+D.schools[k][0]+'愿意多听你一句。')}
  if(action==='rival'&&!p.done.includes('rival'+k)&&D.schools[k]&&k!==p.school&&a.feud===0){
   p.done.push('rival'+k);a.enemy=k;a.feud=2;reputation(k,-2);record('你替乡民拦下了'+D.schools[k][0]+'的征粮队。对方记住了你的名字。');p.money+=5
  }
  if(action==='peace'&&a.feud&&r>=0&&p.money>=4){p.money-=4;a.rep[r]=0;a.feud=0;record('还清了旧账。对方撤下了追杀令。')}
  if(action==='yield'&&a.feud){a.feud=0;if(r>=0)a.rep[r]=0;record('你撤出争地，失去 '+Math.min(3,p.exp)+' 点修为。追兵没有再来。');p.exp=Math.max(0,p.exp-3)}
  if(action==='hunt'&&a.feud)start(10);
  if(action==='siege'&&a.feud>=2)start(11);
  if(action==='patron'&&a.rep[k]>=3&&!p.done.includes('patron'+k)){
   p.done.push('patron'+k);a.iron+=3;add(a.owned,[2,1,0,3,5,4][k]);record('你获赠了三份精铁与「'+treasures[[2,1,0,3,5,4][k]][0]+'」。')
  }
 }
 function forge(code,k){
  const a=sheet(),g=a.bag[k];if(p.duel||p.events.length)return;
  if(code==='make'&&[0,1].includes(k)&&a.iron>=2&&a.bag.length<18){a.iron-=2;record(equipment(a,k,Math.floor(Math.random()*1000000)))}
  if(code==='smelt'&&p.money>=3){p.money-=3;a.iron++}
  if(code==='wear'&&g)a.slots[Math.floor(g.kind/4)]=k;
  if(code==='salvage'&&g&&!g.locks?.length&&!a.slots.includes(k)){
   if(!g.heir)a.iron+=1+g.lv;a.bag.splice(k,1);a.slots=a.slots.map(n=>n>k?n-1:n);
  }
  if(code==='temper'&&g&&g.lv<3&&a.iron>=2){g.lv++;a.iron-=2}
  if(code==='refine'){
   const pos=Math.floor(k/100)%10,id=k%100,index=Math.floor(k/1000);
   if(Affix.replace(a,index,pos,id))record('「'+forgeNames[a.bag[index].kind]+'」炼出了「'+mods[id]+'」。其余词条保留。');
  }
  if(code==='raise'&&g&&g.lv>=2&&a.iron>=4&&g.quality<5){a.iron-=4;Affix.raise(g)}
  if(code==='equip'&&a.owned.includes(k))a.charm=k;
  if(code==='bind'&&a.owned.includes(k)&&a.polish[k]<3&&a.iron>=2){a.iron-=2;a.polish[k]++}
  if(code==='cast'&&treasures[k]&&!a.owned.includes(k)&&a.iron>=3+k&&a.wins>=Math.max(0,k-2)){
   a.iron-=3+k;add(a.owned,k);record('你炼成了「'+treasures[k][0]+'」。')
  }
 }
 const attackNames=['试探','重击','聚气施法','破绽','扑向孩子','攫断绳索','照影','阵眼蓄势','冲击山门'];
 function training(){
  const a=sheet(),f=family(a.main),n=level(a.main);
  const starter=[5,7,9,11,13,15,17][f],finisher=starter+1;
  return {n,starter,finisher,charge:n>=2?1:0};
 }
 function waitTime(k){
  const t=training();
  const cd=[7,8,10,11,12,14,15,16].includes(k)?Number(Growth.level(4)>=5)+Number(Growth.level(4)>=25):0;
  return Math.max(0,moves[k][2]-Number(k===t.starter&&t.n>=1)-cd);
 }
 function start(id,origin='',power=0,wound=0){
  if(!p||p.duel||!foeNames[id])return false;
  const a=sheet(),h=stats(),rank=id<9?[1,4,7,10,14,18,23,27,32][id]:Math.max(0,p.rank+(id===11?1:id===9?-1:0));
  const boss=[5,7,8,11,14].includes(id), factor=id===9?.82:boss?1.45:id===12?.95:1;
  const hp=Math.round((460+rank*49)*factor);
  const charm=a.owned.includes(a.charm)?a.charm:-1;
  p.duel={id,origin,seed:Math.floor(Math.random()*1e6),rank,boss,max:hp,enemy:hp,hero:h.hp,mana:h.mp,
   hp:Math.max(1,h.hp-wound),mp:h.mp,round:1,result:'',intents:0,cool:Array(moves.length).fill(0),
   sword:Number(has(20)),swordUses:0,water:Number(has(46)),puppet:Number(has(48)),star:Number(has(49)),debt:0,soul:Number(hasBook(15))+Number(has(22)),wind:0,armor:0,stun:0,loss:0,
   locked:0,guard:0,last:-1,pet:0,potion:0,friend:0,treasure:false,fast:false,bonus:power,history:[],
   charm,ward:0,extra:45*has(10)+(hasBook(5)?60:0)+(hasBook(8)?45:0)+(a.polish[charm]||0)*25,
   objective:id===0||id===2?2:id===11?3:0,rescued:false,forms:[],ghost:id===3?1:0,text:'先看清对手的动作，再决定怎么出手。'};
  const t=training(),o=Growth.equipInfo(a);
  p.duel.sword+=Growth.boon('blade');p.duel.extra+=Growth.boon('ward')+(o.coat>=4?60:0)+(o.pair===3?80:0);
  if(o.pair===1)p.duel.water++;
  if(t.charge)p.duel[['sword','water','puppet','star','debt','soul','wind'][family(a.main)]]++;
  if(hasBook(0)&&family(a.main)===0)p.duel.sword++;
  Innate.open(p.duel,h);Alchemy.start(p.duel);Paths.start(p.duel);
  return true;
 }
 function intent(d,t=0){
  const n=d.intents+t;
  const pattern=d.wild?Paths.realms[Paths.cave().id].seq:[
   [1,4,3,0,4],[2,0,1,3],[2,5,0,5],[6,0,6,1],[2,1,2,3],[7,2,0,1],[0,1,6,3],[2,2,1,3],[7,1,2,0],
   [0,1,3],[1,0,2],[8,2,8,1],[1,3,0,2],[2,1,3],[7,0,1,3]
  ][d.id],k=d.tower&&Growth.enemy(d).type===2&&n%3===2?7:pattern[n%pattern.length],magic=[2,6,7].includes(k);
  const h=stats(),raw=(d.tower?Growth.rankFactor(d):d.wild===6?1.38+d.rank/180:d.wild===2?1.1:1)*(93+d.rank*10)*[1,2.3,1.7,.25,1.35,1.45,1.45,2.2,1.8][k];
  const defence=magic?h.res:h.def;
  const dmg=Math.floor(raw*100/(100+defence));
  const name=d.id===3&&k===6&&d.last>=0?'摹写「'+moves[d.last][0]+'」':attackNames[k];
  return {k,name,magic,dmg:k===6&&d.last>=0?dmg+Math.min(d.loss>>2,90):dmg,aim:[4,5,8].includes(k),speed:21+d.rank*2+(k===0?13:0)};
 }
 function actions(d){
  const a=sheet();return [...new Set([0,1,...a.bar.filter(i=>skills().includes(i)),...(d.id===14?[2,4]:[])])];
 }
 const roll=(d,s)=>{
  const v=Math.imul((d.seed+37*d.round+s*113)>>>0,2654435761)>>>0;
  return v%100+(Math.floor(v/100)%10)/10;
 };
 function plan(d,k){
  const a=sheet(),h=stats(),f=family(a.main),m=moves[k],e=intent(d);
  if(!m||d.result||!actions(d).includes(k))return null;
  const mana=m[1]-(k===12&&hasBook(9)&&!d.starUsed?8:0);
  const reason=d.cool[k]?'还需等 '+d.cool[k]+' 轮':d.mp<mana?'灵力不足':k===6&&d.sword<3?'需要三层剑意':
   k===8&&!d.water?'先用叠浪':k===10&&!d.puppet?'先放木甲':k===12&&!d.star?'先占星':k===13&&d.hp<=35?'气血不足':
   k===14&&!d.debt?'先出血刃':k===16&&!d.soul?'先引魂':'';
  const attacking=![1,3,9,17].includes(k),lightStop=k===5&&p.root===9&&[2,7].includes(e.k);
  const magic=[7,8,10,11,12,14,15,16].includes(k),fast=lightStop||[1,3,8,9,12,17].includes(k)||h.speed+Alchemy.effect(d,'fast')+Alchemy.effect(d,'speed')>=e.speed;
  const t=training();
  const ratio=[1,0,1.6,0,1.15,2.1,1.6+d.sword*.78,1.35,1.45+.38*d.water,0,1.5+d.puppet*.74,.78,2.4,2.05,1.9+d.debt*.52,.85,1.8+.65*d.soul,0,d.wind?3.1:1.55][k];
  const def=(magic?20+d.rank*2+(d.id%2?20:0):26+d.rank*2+(d.id===0&&!d.armor&&k!==4?65:0))*(d.armor||k===4?.5:1)*(d.ghost&&k!==4?1.4:1);
  const critRate=h.crit+Alchemy.effect(d,'crit');
  const crit=roll(d,0)<critRate,weak=e.k===3;
  const mastery=level(a.main);
  const factor=(1+(hasBook(2)&&attacking&&((d.attacks||0)+1)%3===0?.5:0)+(weak?.42:0)+(d.id===12||d.id===14?d.bonus*.07:0)+(a.main>=0?.04*mastery:0))*
   (crit?h.force/100:1)*(magic&&hasBook(10)?1.08:1);
  const {weapon}=Growth.equipInfo(a),boost=(weapon>=4&&d.round===1?1.18:1)*(weapon===5&&d.armor?1.2:1)*(magic&&d.round===1?1+.04*Math.floor(Growth.level(4)/5):1);
  const sword=[0,2,4,5,6].includes(k),fx=h.fx;
  const bonusPct=Alchemy.effect(d,magic?'spell':'attack')+Alchemy.effect(d,'speed')+Innate.attack(d,k,sword,magic)+35*Number(lightStop)+
   Number(sword&&d.round===1)*10*hasBook(1)+15*Number(sword&&has(59)&&!d.swordUses)+
   20*Number(magic&&hasBook(11)&&[1,7].includes(e.k))+5*Number(k===16&&hasBook(17))*Math.min(3,p.wish.length)+
   (d.nextStrike||0)+4*Fate.schools()+(sword?fx[9]+12*has(20)+25*Number(has(43)&&d.round===1):0)+(magic?fx[10]:0)+
   12*Number(d.armor>0&&has(44))+25*Number(k===18&&d.wind&&has(45))+20*Number(k===12&&has(49))+
   20*Number(k===13&&has(29))+25*Number(d.hp*2<d.hero&&has(55));
  const raw=(1+bonusPct/100)*boost*(1+.08*Wander.skill(2))*(d.tower?Growth.damageFactor(d,magic,k,weak):1)*(magic?h.magic:h.atk)*ratio*factor*100/(100+def*(1-(fx[7]+16*Number(p.root===20))/100))*(t.n>=3&&t.finisher===k?1.2:1)*([7,8].includes(k)&&d.charm===1?1.2:1);
  const hits=k===5?[0,1,2].map(n=>Math.floor(raw/3*(n&&roll(d,n+1)<critRate?h.force/100:1)/(n&&crit?h.force/100:1))):[Math.floor(raw)];
  if(Growth.level(3)>=10&&d.round%3===0&&[0,2,4,5,6].includes(k))hits.push(Math.floor(raw*(.18+Growth.level(3)*.004)));
  const direct=hits.reduce((v,n)=>v+n,0);
  const lightning=fx[11]+45*has(59)+35*Number(p.root===22);
  const thunder=sword&&lightning&&((d.swordUses||0)+1)%3===0?Math.floor(direct*lightning/100):0;
  const combo=direct&&roll(d,9)<fx[17]?Math.floor(direct*.4):0;
  if(thunder)hits.push(thunder);
  if(combo)hits.push(combo);
  const dmg=hits.reduce((v,n)=>v+n,0);
  const shield=(k===1||k===3)?(k===1?125+7*p.rank:240+p.rank*12)+25*hasBook(20)+40*Number(p.blood===10):0;
  const stop=k===8||k===12||k===17||lightStop||k===4&&[1,7].includes(e.k);
  const parry=shield>0&&[1,4,5,7,8].includes(e.k);
  const blocked=d.stun>0||fast&&stop||d.ward===1||d.ward===2&&e.magic||roll(d,1)<h.dodge||d.charm===0&&!d.treasure||d.puppet>0||k===9;
  const nextSoul=k===15?Math.min(5,d.soul+2+Number(hasBook(16))+Number(f===5)):k===16?0:d.soul;
  const bonus=(parry?Math.floor(h.atk*(55+fx[12]+40*has(41))/100):0)+Math.floor(nextSoul*h.magic*(has(47)?.24:.16))+(d.id===11?Math.min(6,lineage().members.length)*5:0);
  const art=Paths.strike(d,k,h,a,dmg,sword,magic,attacking,nextSoul);
  const hit=blocked||fast&&dmg+bonus+art.damage>=d.enemy?0:Math.max(0,e.dmg-shield-d.extra);
  return {art,reason,attacking,dmg:dmg+bonus+art.damage,leech:Math.floor((dmg+art.damage)*(fx[8]+art.leech+6*has(29)+({15:6,18:8,21:10}[p.blood]||0))/100),sword,combo,thunder,hits,crit,shield,fast,hit,parry,stop,f,failAim:e.aim&&hit>0,mp:mana};
 }
 function saveFrame(d){
  const {history,...snapshot}=d;
  history.push(JSON.parse(JSON.stringify(snapshot)));if(history.length>3)history.shift();
 }
 function useTreasure(d,fire=false){
  if(d.result||d.treasure||!treasures[d.charm]||[0,7].includes(d.charm))return false;
  const e=intent(d);if(d.charm===5&&!e.magic)return false;
  d.treasure=true;
  switch(d.charm){
   case 1:d.ward=1;break;
   case 2:if(fire){Growth.damage(d,stats().atk);d.enemy=Math.max(0,d.enemy-stats().atk)}else d.sword=Math.min(5,d.sword+2);break;
   case 3:d.ghost=0;d.armor=3;d.stun=1;break;
   case 4:d.soul=Math.min(5,d.soul+3);break;
   case 5:d.ward=2;d.mp=Math.min(d.mana,d.mp+55);break;
   case 6:d.stun=d.boss?1:2;break;
  }
  d.text='催动了「'+treasures[d.charm][0]+'」。本轮还能出一招。';
  check(d);return true;
 }
 function check(d){
  if(d.hp<=0||d.objective<0||d.round>24&&(d.enemy>0||d.id===14&&d.forms.length<3))d.result='lost';
  else if(d.enemy<=0){
   if(d.id===14&&d.forms.length<3){d.enemy=1;d.text+='守墓人收剑等候。还须用三种不同的剑招拆阵。'}
   else d.result='won';
  }
  if(d.result)d.fast=false;
 }
 function act(d,k){
  const u=plan(d,k);if(!u||u.reason)return false;
  const h=stats(),e=intent(d);
  saveFrame(d);
  let heal=h.regen+u.leech,mp=(hasBook(18)?5:0)+h.fx[16],damage=u.dmg;
  let extra='';
  const rebirth=()=>{
   if(p.blood!==21||d.reborn){
    const pct=Alchemy.effect(d,'phoenix');if(!pct||d.risen)return false;
    d.risen=true;d.hp=Math.ceil(d.hero*pct/100);extra+='涅槃丹护住了你的心脉。';return true;
   }
   d.reborn=true;d.hp=Math.ceil(d.hero*.3);extra+='不灭神体护住心脉，你恢复了三成气血。';return true;
  };
  const first=!u.fast&&u.hit>=d.hp;
  let avoided=false;
  if(first&&rebirth())avoided=true;
  if(first&&!avoided){d.hp=0;d.text='对手抢先出手，这一击没能挡住。';check(d);return true}
  d.hp-=u.art.cost;d.venom=u.art.venom;d.charge=u.art.charge;mp+=u.art.mp;extra+=u.art.text;
  if(u.sword){d.swordUses=(d.swordUses||0)+1;if(p.root===14)mp+=4}
  if(u.attacking){d.attacks=(d.attacks||0)+1;d.nextStrike=0}
  if(k===12)d.starUsed=true;
  if(p.blood===14)heal+=Math.ceil(d.hero*.02);
  mp+=({6:3,13:8,20:15}[p.blood]||0)+10*Number(p.root===21);
  d.mp-=u.mp;
  if(has(36)&&!d.spring&&d.mp<d.mana*.3){d.spring=true;mp+=60;extra+='灵泉涌动，恢复了 60 点灵力。'}
  if(k===18&&d.wind&&has(45))mp+=12;
  d.cool=d.cool.map(v=>Math.max(0,v-1));d.cool[k]=waitTime(k)+Number(k===9&&d.wild===6);
  d.armor=Math.max(0,d.armor-1);d.stun=Math.max(0,d.stun-1);
  if([0,2,4,5,6].includes(k))add(d.forms,k);
  if([0,2,4,5].includes(k))d.sword=Math.min(5,d.sword+Number(k===2)+Number(hasBook(0)||u.f===0));
  if(k===0)mp+=12;
  if(k===1)mp+=24+8*hasBook(3);
  if(k===4||u.parry){d.armor=2;d.ghost=0;if(hasBook(14))mp+=20;
   if(!d.burst){d.nextStrike=30*(Number(hasBook(14))+Number(p.blood===16));d.burst=true}
  }
  if(k===6)d.sword=0;
  if(k===7)d.water=Math.min(4,d.water+1+Number(hasBook(4))+Number(u.f===1)+Number(Innate.seals())+Number(has(46)));
  if(k===8){
   if(d.water===4){
    mp+=16*hasBook(5)+(p.root===8?12:p.root===19?20:Innate.water()?24:0);
    if(p.root===19)heal+=Math.ceil(d.hero*.08);
   }
   d.water=0;
  }
  if(k===9)d.puppet=2+Number(p.root===17)+Number(has(48))+Number(hasBook(7))+Number(u.f===2);
  if(k===10)d.puppet=0;else if(d.puppet>0)d.puppet--;
  if(k===11)d.star=1;
  if(k===12)d.star=0;
  if(k===13){d.hp-=35;d.debt=Math.min(3,d.debt+1);if(hasBook(12))heal+=Math.floor(damage*.1)}
  if(k===14){heal+=Math.floor(damage*(u.f===4?.6:.4));d.debt=0}
  if(k===15)d.soul=Math.min(5,d.soul+2+Number(hasBook(16))+Number(u.f===5));
  if(k===16){heal+=d.soul*(has(47)?35:20)+Math.ceil(d.hero*.06)*hasBook(17);d.soul=0}
  if(k===17)d.wind=1;
  if(k===18)d.wind=0;
  if(d.charm===0&&!d.treasure)d.treasure=true;
  Growth.damage(d,damage,u.crit,u.hits.length);
  d.enemy=Math.max(0,d.enemy-damage);
  d.hp=Math.max(0,Math.min(d.hero,d.hp-(avoided?0:u.hit)+heal));
  if(!d.hp)rebirth();
  if(has(21)&&!d.fireLife&&d.hp>0&&d.hp*2<d.hero){d.fireLife=true;d.hp+=Math.ceil(.15*d.hero);extra+='命火不熄，气血回升。'}
  if(u.failAim&&d.enemy>0)d.objective-=1;
  d.mp=Math.min(d.mana,d.mp+mp);
  d.loss=damage;d.extra=d.ward=0;d.last=k;
  d.text='「'+moves[k][0]+'」'+(u.crit&&damage?'会心一击，':'')+'造成 '+damage+' 点伤害。'+(u.hit?'你损失了 '+u.hit+' 点气血。':'你避开了这一击。')+
   extra+(u.leech?'吸取了 '+u.leech+' 点气血。':'')+(u.thunder?'剑鸣引雷，追加 '+u.thunder+' 点。':'')+(u.combo?'连击追加 '+u.combo+' 点。':'')+(u.parry?'挡下重击，敌人露出了破绽。':'')+(u.failAim&&d.enemy>0?'防线又退了一步。':'');
  if(k!==12)d.intents++;d.round++;
  check(d);return true;
 }
 function aid(d,type){
  if(d.result||d.support===d.round)return false;
  const a=sheet();
  if(type==='partner'&&!d.friend&&a.ally>=0&&alive(a.ally)&&p.spouse.includes(a.ally)){
   d.friend=1;Growth.damage(d,55+p.rank*6);d.extra+=160+p.rank*12;d.enemy=Math.max(0,d.enemy-55-p.rank*6);d.text=D.friends[a.ally][0]+'与你并肩出手，还替你护住了身后。'
  }else if(type==='pet'&&p.pet&&!d.pet){d.pet=1;d.stun=1;d.text='灵狐扑到对手眼前，截住了这次攻击。'}
  else if(type==='pill'&&(d.id===9&&!d.wild||p.herb>0)&&!d.potion){d.potion=1;if(d.id!==9||d.wild)p.herb--;d.hp=Math.min(d.hero,d.hp+Math.ceil(d.hero*(has(42)?.5:.35)));d.text='用了一株灵草止血。'}
  else return false;
  d.support=d.round;check(d);return true;
 }
 function rewind(){
  const d=p.duel,a=sheet();if(!d||d.charm!==7||a.mirror||d.result!=='lost'||!d.history.length)return false;
  a.mirror=true;p.duel={...d.history[0],history:[],fast:false,potion:d.potion,friend:d.friend,pet:d.pet,text:'镜中旧影消散。这一世不能再回溯了。'};return true;
 }
 function auto(d){
  const e=intent(d);
  let best=-1e5,action=0;
  for(const k of actions(d)){
   const u=plan(d,k);if(!u||u.reason||k===13)continue;
   let score=u.dmg-u.hit*.8+(u.parry?50:0)+(k===4&&!d.armor?45:0)+(k===1&&d.mp<22?60:0)+(k===9&&!d.puppet?60:0);
   if(e.aim&&u.hit===0)score+=150;
   // 开场有护盾时优先为连击破甲，避免少量攻击成长使高防战的首招退化。
   if(k===4&&d.round===1&&!d.armor&&!u.hit&&d.enemy>3*stats().atk)score+=90;
   if(u.dmg>=d.enemy&&(u.fast||u.hit<d.hp))score+=800;
   if(d.id===14&&d.forms.length<3&&[0,2,4,5,6].includes(k)&&!d.forms.includes(k))score+=1500;
   if(u.hit>=d.hp)score-=10000;
   if(score>best){best=score;action=k}
  }
  return action;
 }
 function settle(){
  const d=p?.duel;if(!d?.result)return false;
  if(d.wild)return Paths.resolveFight(d);
  Growth.record(d);
  if(d.tower)return Growth.settle(d);
  const a=sheet(),id=d.id,win=d.result==='won',withdraw=d.result==='left';
  if(d.origin){
   const q=lands()[d.origin];if(!q?.board||!q.board.fighting)return false;
   p.duel=null;World.afterFight(q,d);return true;
  }
  p.duel=null;
  let line=withdraw?'你已撤离，未领取战利品。':win?'你击败了'+foeNames[id]+'。':'你败下阵来。';
  if(win&&id!==9){
   a.wins++;a.iron+=2+Number(hasBook(6))+Number(p.blood===12);improve();
   line+='得到 '+(2+Number(hasBook(6))+Number(p.blood===12))+' 份精铁。';
   if(id<9){
    const s=D.trials[id][4],item=D.trials[id][5],v=6+id*3;
    p.exp+=v;reputation(s,1);
    line+='修为增加 '+v+' 点。'+Paths.reward(id,d.seed);
    if(gear(item)){p.money+=6;line+='得到六两银子。'}else{gain('gear',item);line+='收下了「'+D.gear[item][0]+'」。'+(item<4?'下次斗法前，可以去百宝阁携带这件灵宝。':'')}
   }
   line+=equipment(a,null,d.seed)+Alchemy.spoils(d,true);
   if(id>=10){
    a.feud=0;a.rep[a.enemy]=0;a.merit++;a.defence+=Number(id===11);
    S.res[2]+=id===11?3:1;line+='追兵退去，宗门得到 '+(id===11?3:1)+' 点道痕。';
   }
  }else if(id!==9&&!withdraw){
   p.hurt++;line+='经脉受损，须养伤一年。';
   if(id>=10){a.feud=1;line+='可在江湖页和解，或撤出争地。'}
  }
  if(id===9)return true;
  record(line);checkLife();return true;
 }
 function valid(l){
  const a=l.arts,d=l.duel;
  const int=(v,n,min=0)=>Number.isSafeInteger(v)&&v>=min&&v<=n;
  const arr=(v,n,hi)=>Array.isArray(v)&&v.length===n&&v.every(x=>int(x,hi));
  const ids=(v,n,hi)=>Array.isArray(v)&&v.length<=n&&new Set(v).size===v.length&&v.every(x=>int(x,hi));
  if(a&&(!int(a.main,D.spells.length-1,-1)||a.main>=0&&!l.spells.includes(a.main)||!ids(a.sub,2,D.spells.length-1)||a.sub.some(n=>n===a.main||!l.spells.includes(n))||
   !arr(a.exp,D.spells.length,10)||a.insight!=null&&!arr(a.insight,D.spells.length,199)||!ids(a.bar,6,18)||a.bar.some(n=>n<2)||!Array.isArray(a.bag)||a.bag.length>18||
   !a.bag.every(x=>int(x?.kind,7)&&int(x.quality,5)&&int(x.lv,3)&&int(x.refined??0,5)&&Affix.valid(x))||
   !Array.isArray(a.slots)||a.slots.length!==2||!a.slots.every((k,i)=>k===-1||int(k,a.bag.length-1)&&Math.floor(a.bag[k].kind/4)===i)||
   !ids(a.owned,8,7)||a.charm!==-1&&!a.owned.includes(a.charm)||!arr(a.polish,8,3)||!int(a.ally,5,-1)||!int(a.enemy,5,-1)||
   !Array.isArray(a.rep)||a.rep.length!==6||a.rep.some(v=>!int(v,8,-5))||!Array.isArray(a.feed)||a.feed.some(x=>typeof x!=='string')||
   !['iron','wins','feud','merit','defence','lessons'].every(key=>int(a[key],1e8))))return false;
  const frame=f=>int(f?.id,14)&&int(f.attacks??0,24)&&int(f.nextStrike??0,60)&&[f.reborn,f.burst,f.starUsed].every(v=>v==null||typeof v==='boolean')&&int(f.swordUses??0,24)&&[f.spring,f.fireLife].every(v=>v==null||typeof v==='boolean')&&int(f.round,25,1)&&int(f.charm,7,-1)&&int(f.rank,50)&&int(f.seed,999999)&&int(f.last,18,-1)&&
    ['','lost','won','left'].includes(f.result)&&['','camp','job'].includes(f.origin)&&typeof f.text==='string'&&arr(f.cool,moves.length,9)&&ids(f.forms,5,6)&&
    ['enemy','hp','mp','hero','max','mana','guard','water','puppet','debt','star','soul','sword','intents','armor','bonus','stun','loss','extra','ward','ghost'].every(k=>int(f[k],1e7));
  if(a&&(a.feud&&a.enemy<0||a.ally>=0&&!l.spouse.includes(a.ally)||a.feed.length>8))return false;
  if(d&&(!a||(d.loan?d.id!==0||d.charm!==2:d.charm!==a.charm)||!['','job'].includes(d.origin)||!!d.origin!==[12,13,14].includes(d.id)||[10,11].includes(d.id)&&a.enemy<0))return false;
  return !d||!!a&&frame(d)&&Array.isArray(d.history)&&d.history.length<=3&&d.history.every(f=>frame(f)&&f.id===d.id&&f.origin===d.origin&&f.seed===d.seed&&f.charm===d.charm);
 }
 return {remember,training,waitTime,books,levels,moves,treasures,schools,foeNames,foeArts,forgeNames,mods,titles,sheet,selected,hasBook,family,level,skills,setManual,improve,addPractice,stats,record,reputation,politics,forge,start,intent,actions,plan,useTreasure,act,aid,rewind,auto,settle,valid};
})();
