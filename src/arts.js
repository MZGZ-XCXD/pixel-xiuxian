'use strict';
// 人生里习得的功法不因换装丢失。战斗和探索只读取当前三卷。
const Arts=(()=>{
 const books=[
 '剑招再攒一层剑意','身法提高 12 点','每第三次攻击多打五成',
 '格挡时多回 8 点灵力','水印多叠一层，泛舟可听潮','开场获得一道水盾',
 '每战胜一次多得一份精铁','木甲多挡一击','守城开局多两份补给，开战时多一层甲',
 '能多看一轮敌情','术法威力提高 15%','神识提高 18 点',
 '血刃多吸取一成气血','会心率提高 12 个百分点','破甲后返还 20 点灵力',
 '听见残念，开局有一盏魂灯','招魂时再得一盏魂灯','送魂后额外恢复 30 点气血',
 '每回合恢复 5 点灵力','身法提高 8 点，闪避提高 5 个百分点','护盾多吸收 35 点伤害'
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
 const mods=['锐气','固本','凝神','轻盈','贯甲','回春'];
 const titles=['云门旧友','海堤护法','偃师学徒','观星使','执契者','掌灯人'];
 const fresh=()=>({main:-1,sub:[],exp:Array(21).fill(0),bar:[2,3,4,5,17,18],bag:[],slots:[-1,-1],owned:[0],charm:0,iron:2+Growth.boon('iron'),mirror:false,wins:0,ally:-1,rep:[0,0,0,0,0,0],enemy:-1,feud:0,merit:0,defence:0,lessons:0,polish:Array(8).fill(0),page:0,feed:[]});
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
 const family=i=>i<0?6:Math.floor(i/3);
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
  a.bar=a.bar.filter(i=>skills().includes(i));
  const f=family(id);
  if(main&&f<6){
   const kit=f===0?[5,6]:[5+2*f,6+2*f];
   a.bar=[...new Set([...kit,...a.bar,2,3,4])].slice(0,6);
  }
  return true;
 }
 function improve(){
  const a=sheet();
  for(const k of selected()){
   const old=level(k);a.exp[k]=Math.min(10,a.exp[k]+1);
   if(level(k)>old){
    note('《'+D.spells[k][0]+'》已练到'+levels[level(k)]+'。');
    if(level(k)===4){
     const manuals=S.inscriptions??=[];add(manuals,k);
    }
   }
  }
 }
 function equipment(a,kind,seed){
  const r=Math.min(5,Math.floor(p.rank/8)+Number(seed%4===0)+Number((Math.floor(seed/4)%100)<Math.floor(Growth.level(5)/2)));
  const obj={kind:kind*4+seed%4,quality:r,mod:(seed+3*kind)%6,lv:0};
  if(a.bag.length>=18){a.iron+=3;return '行囊已满，新装备拆成了三份精铁。'}
  a.bag.push(obj);remember(a);if(a.slots[kind]<0)a.slots[kind]=a.bag.length-1;
  return '得到「'+forgeNames[obj.kind]+'」。';
 }
 function stats(){
  const a=sheet(),main=family(a.main),inv=a.slots.map(t=>a.bag[t]).filter(Boolean);
  const wear=k=>inv.filter(x=>x.mod===k).length,boost=i=>Growth.value(a.bag[a.slots[i]]);
  const {pair,weapon,coat}=Growth.equipInfo(a),b=Growth.boon;
  const r=p.rank,body=boost(1),s=selected().reduce((v,i)=>v+level(i),0);
  return {hp:b('hp')+(pair===0?100:0)+600+r*46+p.apt+body*3+wear(1)*80,mp:b('mp')+170+Math.floor(p.wit*.5)+wear(2)*30,
   atk:b('atk')+(pair===2?18:0)+91+r*10+Math.floor(p.apt*.2)+boost(0)+wear(0)*12+s*3,
   magic:b('magic')+(pair===1?18:0)+96+r*10+Math.floor(p.wit*.25)+boost(0)+15*hasBook(10)+s*3,
   def:b('def')+(pair===3?16:0)+24+r*3+body+12*(main===2),res:b('def')+(pair===3?16:0)+20+r*3+body+12*(main===1),
   speed:26+r*2+12*hasBook(1)+8*hasBook(19)+wear(3)*9,
   mind:Math.floor(p.wit*.6)+18*hasBook(11)+s*2,crit:(pair===2?6:0)+8+12*hasBook(13)+Math.floor(p.luck/10)+wear(4)*7,
   force:150+10*(main===0),regen:wear(5)*8+(pair===0?8:0)+(coat===5?12:0),dodge:5*hasBook(19)+wear(3)*3};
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
  if(code==='make'&&[0,1].includes(k)&&a.iron>=2&&a.bag.length<18){a.iron-=2;record(equipment(a,k,Math.floor(Math.random()*1200)))}
  if(code==='smelt'&&p.money>=3){p.money-=3;a.iron++}
  if(code==='wear'&&g)a.slots[Math.floor(g.kind/4)]=k;
  if(code==='salvage'&&g&&!a.slots.includes(k)){
   if(!g.heir)a.iron+=1+g.lv;a.bag.splice(k,1);a.slots=a.slots.map(n=>n>k?n-1:n);
  }
  if(code==='temper'&&g&&g.lv<3&&a.iron>=2){g.lv++;a.iron-=2}
  if(code==='refine'&&g&&a.iron>=1){g.mod=(g.mod+1)%6;a.iron--}
  if(code==='raise'&&g&&g.lv>=2&&a.iron>=4&&g.quality<5){a.iron-=4;g.quality++}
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
  const borrowed=id===0&&a.charm===0;
  p.duel={id,origin,seed:Math.floor(Math.random()*1e6),rank,boss,max:hp,enemy:hp,hero:h.hp,mana:h.mp,
   hp:Math.max(1,h.hp-wound),mp:h.mp,round:1,result:'',intents:0,cool:Array(moves.length).fill(0),
   sword:Number(has(20)),water:0,puppet:0,star:0,debt:0,soul:Number(hasBook(15)),wind:0,armor:0,stun:0,loss:0,
   locked:0,guard:0,last:-1,pet:0,potion:0,friend:0,treasure:false,fast:false,bonus:power,history:[],
   charm:borrowed?2:a.charm,loan:borrowed,ward:0,extra:(hasBook(5)?60:0)+(hasBook(8)?45:0)+a.polish[borrowed?2:a.charm]*25,
   objective:id===0||id===2?2:id===11?3:0,rescued:false,forms:[],ghost:id===3?1:0,text:'先看清对手的动作，再决定怎么出手。'};
  const t=training(),o=Growth.equipInfo(a);
  p.duel.sword+=Growth.boon('blade');p.duel.extra+=Growth.boon('ward')+(o.coat>=4?60:0)+(o.pair===3?80:0);
  if(o.pair===1)p.duel.water++;
  if(t.charge)p.duel[['sword','water','puppet','star','debt','soul','wind'][family(a.main)]]++;
  return true;
 }
 function intent(d,t=0){
  const n=d.intents+t;
  const pattern=[
   [1,4,3,0,4],[2,0,1,3],[2,5,0,5],[6,0,6,1],[2,1,2,3],[7,2,0,1],[0,1,6,3],[2,2,1,3],[7,1,2,0],
   [0,1,3],[1,0,2],[8,2,8,1],[1,3,0,2],[2,1,3],[7,0,1,3]
  ][d.id],k=d.tower&&Growth.enemy(d).type===2&&n%3===2?7:pattern[n%pattern.length],magic=[2,6,7].includes(k);
  const h=stats(),raw=(d.tower?Growth.rankFactor(d):1)*(93+d.rank*10)*[1,2.3,1.7,.25,1.35,1.45,1.45,2.2,1.8][k];
  const defence=magic?h.res:h.def;
  const dmg=Math.floor(raw*100/(100+defence));
  const name=d.id===3&&k===6&&d.last>=0?'摹写「'+moves[d.last][0]+'」':attackNames[k];
  return {k,name,magic,dmg:k===6&&d.last>=0?dmg+Math.min(d.loss>>2,90):dmg,aim:[4,5,8].includes(k),speed:21+d.rank*2+(k===0?13:0)};
 }
 function actions(d){
  const a=sheet();return [...new Set([0,1,...a.bar.filter(i=>skills().includes(i)),...(d.id===14?[2,4]:[])])];
 }
 const roll=(d,s)=>((Math.imul((d.seed+37*d.round+s*113)>>>0,2654435761)>>>0)%100);
 function plan(d,k){
  const a=sheet(),h=stats(),f=family(a.main),m=moves[k],e=intent(d);
  if(!m||d.result||!actions(d).includes(k))return null;
  const reason=d.cool[k]?'还需等 '+d.cool[k]+' 轮':d.mp<m[1]?'灵力不足':k===6&&d.sword<3?'需要三层剑意':
   k===8&&!d.water?'先用叠浪':k===10&&!d.puppet?'先放木甲':k===12&&!d.star?'先占星':k===13&&d.hp<=35?'气血不足':
   k===14&&!d.debt?'先出血刃':k===16&&!d.soul?'先引魂':'';
  const magic=[7,8,10,11,12,14,15,16].includes(k),fast=[1,3,8,9,12,17].includes(k)||h.speed>=e.speed;
  const t=training();
  const ratio=[1,0,1.6,0,1.15,2.1,1.6+d.sword*.78,1.35,1.45+.38*d.water,0,1.5+d.puppet*.74,.78,2.4,2.05,1.9+d.debt*.52,.85,1.8+.65*d.soul,0,d.wind?3.1:1.55][k];
  const def=(magic?20+d.rank*2+(d.id%2?20:0):26+d.rank*2+(d.id===0&&!d.armor&&k!==4?65:0))*(d.armor||k===4?.5:1)*(d.ghost&&k!==4?1.4:1);
  const crit=roll(d,0)<h.crit,weak=e.k===3;
  const mastery=level(a.main);
  const factor=(1+(hasBook(2)&&d.round%3===0?.5:0)+(weak?.42:0)+(d.id===12||d.id===14?d.bonus*.07:0)+(a.main>=0?.04*mastery:0))*
   (crit?h.force/100:1)*(magic&&hasBook(10)?1.15:1)*(magic&&[3,6,8].includes(p.root)?1.12:1);
  const {weapon}=Growth.equipInfo(a),boost=(weapon>=4&&d.round===1?1.18:1)*(weapon===5&&d.armor?1.2:1)*(magic&&d.round===1?1+.04*Math.floor(Growth.level(4)/5):1);
  const raw=boost*(1+.08*Wander.skill(2))*(d.tower?Growth.damageFactor(d,magic,k,weak):1)*(magic?h.magic:h.atk)*ratio*factor*100/(100+def)*(t.n>=3&&t.finisher===k?1.2:1)*([7,8].includes(k)&&d.charm===1?1.2:1);
  const hits=k===5?[0,1,2].map(n=>Math.floor(raw/3*(n&&roll(d,n+1)<h.crit?h.force/100:1)/(n&&crit?h.force/100:1))):[Math.floor(raw)];
  if(Growth.level(3)>=10&&d.round%3===0&&[0,2,4,5,6].includes(k))hits.push(Math.floor(raw*(.18+Growth.level(3)*.004)));
  const dmg=hits.reduce((v,n)=>v+n,0);
  const shield=k===1?Math.round(125+7*p.rank+35*hasBook(20)):k===3?240+p.rank*12:0;
  const stop=k===8||k===12||k===17||k===5&&p.root===9&&[2,7].includes(e.k)||k===4&&[1,7].includes(e.k);
  const parry=shield>0&&[1,4,5,7,8].includes(e.k);
  const blocked=d.stun>0||fast&&stop||d.ward===1||d.ward===2&&e.magic||roll(d,1)<h.dodge||d.charm===0&&!d.treasure||d.puppet>0||k===9;
  const nextSoul=k===15?Math.min(5,d.soul+2+Number(hasBook(16))+Number(f===5)):k===16?0:d.soul;
  const bonus=(parry?Math.floor(h.atk*.55):0)+Math.floor(nextSoul*h.magic*.16)+(d.id===11?Math.min(6,lineage().members.length)*5:0);
  const hit=blocked||fast&&dmg+bonus>=d.enemy?0:Math.max(0,e.dmg-shield-d.extra);
  return {reason,dmg:dmg+bonus,hits,crit,shield,fast,hit,parry,stop,f,failAim:e.aim&&hit>0,mp:m[1]};
 }
 function saveFrame(d){
  const {history,...snapshot}=d;
  history.push(JSON.parse(JSON.stringify(snapshot)));if(history.length>3)history.shift();
 }
 function useTreasure(d,fire=false){
  if(d.result||d.treasure||[0,7].includes(d.charm))return false;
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
  let heal=h.regen,mp=hasBook(18)?5:0,damage=u.dmg;
  const first=!u.fast&&u.hit>=d.hp;
  if(first){d.hp=0;d.text='对手抢先出手，这一击没能挡住。';check(d);return true}
  d.mp-=u.mp;
  d.cool=d.cool.map(v=>Math.max(0,v-1));d.cool[k]=waitTime(k);
  d.armor=Math.max(0,d.armor-1);d.stun=Math.max(0,d.stun-1);
  if([0,2,4,5,6].includes(k))add(d.forms,k);
  if([0,2,4,5].includes(k))d.sword=Math.min(5,d.sword+Number(k===2)+Number(hasBook(0)||u.f===0));
  if(k===0)mp+=12;
  if(k===1)mp+=24+8*hasBook(3);
  if(k===4||u.parry){d.armor=2;d.ghost=0;if(hasBook(14))mp+=20}
  if(k===6)d.sword=0;
  if(k===7)d.water=Math.min(4,d.water+1+Number(hasBook(4))+Number(u.f===1)+Number(p.root===3));
  if(k===8)d.water=0;
  if(k===9)d.puppet=2+Number(hasBook(7))+Number(u.f===2);
  if(k===10)d.puppet=0;else if(d.puppet>0)d.puppet--;
  if(k===11)d.star=1;
  if(k===12)d.star=0;
  if(k===13){d.hp-=35;d.debt=Math.min(3,d.debt+1);if(hasBook(12))heal+=Math.floor(damage*.1)}
  if(k===14){heal+=Math.floor(damage*(u.f===4?.6:.4));d.debt=0}
  if(k===15)d.soul=Math.min(5,d.soul+2+Number(hasBook(16))+Number(u.f===5));
  if(k===16){heal+=d.soul*20+30*hasBook(17);d.soul=0}
  if(k===17)d.wind=1;
  if(k===18)d.wind=0;
  if(d.charm===0&&!d.treasure)d.treasure=true;
  Growth.damage(d,damage,u.crit,u.hits.length);
  d.enemy=Math.max(0,d.enemy-damage);
  d.hp=Math.max(0,Math.min(d.hero,d.hp-u.hit+heal));
  if(u.failAim&&d.enemy>0)d.objective-=1;
  d.mp=Math.min(d.mana,d.mp+mp);
  d.loss=damage;d.extra=d.ward=0;d.last=k;
  d.text='「'+moves[k][0]+'」'+(u.crit&&damage?'会心一击，':'')+'造成 '+damage+' 点伤害。'+(u.hit?'你损失了 '+u.hit+' 点气血。':'你避开了这一击。')+
   (u.parry?'挡下重击，敌人露出了破绽。':'')+(u.failAim&&d.enemy>0?'防线又退了一步。':'');
  if(k!==12)d.intents++;d.round++;
  check(d);return true;
 }
 function aid(d,type){
  if(d.result||d.support===d.round)return false;
  const a=sheet();
  if(type==='partner'&&!d.friend&&a.ally>=0&&alive(a.ally)&&p.spouse.includes(a.ally)){
   d.friend=1;Growth.damage(d,55+p.rank*6);d.extra+=160+p.rank*12;d.enemy=Math.max(0,d.enemy-55-p.rank*6);d.text=D.friends[a.ally][0]+'与你并肩出手，还替你护住了身后。'
  }else if(type==='pet'&&p.pet&&!d.pet){d.pet=1;d.stun=1;d.text='灵狐扑到对手眼前，截住了这次攻击。'}
  else if(type==='pill'&&(d.id===9||p.herb>0)&&!d.potion){d.potion=1;if(d.id!==9)p.herb--;d.hp=Math.min(d.hero,d.hp+Math.ceil(d.hero*.35));d.text='用了一株灵草止血。'}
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
   a.wins++;a.iron+=2+Number(hasBook(6));improve();
   line+='得到 '+(2+Number(hasBook(6)))+' 份精铁。';
   if(id<9){
    const s=D.trials[id][4],item=D.trials[id][5],v=6+id*3;
    p.exp+=v;reputation(s,1);
    line+='修为增加 '+v+' 点。';
    if(gear(item)){p.money+=6;line+='得到六两银子。'}else{gain('gear',item);line+='收下了「'+D.gear[item][0]+'」。'}
   }
   line+=equipment(a,d.seed%2,d.seed);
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
  if(a&&(!int(a.main,20,-1)||a.main>=0&&!l.spells.includes(a.main)||!ids(a.sub,2,20)||a.sub.some(n=>n===a.main||!l.spells.includes(n))||
   !arr(a.exp,21,10)||!ids(a.bar,6,18)||a.bar.some(n=>n<2)||!Array.isArray(a.bag)||a.bag.length>18||
   !a.bag.every(x=>int(x?.kind,7)&&int(x.mod,5)&&int(x.quality,5)&&int(x.lv,3))||
   !Array.isArray(a.slots)||a.slots.length!==2||!a.slots.every((k,i)=>k===-1||int(k,a.bag.length-1)&&Math.floor(a.bag[k].kind/4)===i)||
   !ids(a.owned,8,7)||!a.owned.includes(a.charm)||!arr(a.polish,8,3)||!int(a.ally,5,-1)||!int(a.enemy,5,-1)||
   !Array.isArray(a.rep)||a.rep.length!==6||a.rep.some(v=>!int(v,8,-5))||!Array.isArray(a.feed)||a.feed.some(x=>typeof x!=='string')||
   !['iron','wins','feud','merit','defence','lessons'].every(key=>int(a[key],1e8))))return false;
  const frame=f=>int(f?.id,14)&&int(f.round,25,1)&&int(f.charm,7)&&int(f.rank,50)&&int(f.seed,999999)&&int(f.last,18,-1)&&
    ['','lost','won','left'].includes(f.result)&&['','camp','job'].includes(f.origin)&&typeof f.text==='string'&&arr(f.cool,moves.length,9)&&ids(f.forms,5,6)&&
    ['enemy','hp','mp','hero','max','mana','guard','water','puppet','debt','star','soul','sword','intents','armor','bonus','stun','loss','extra','ward','ghost'].every(k=>int(f[k],1e7));
  if(a&&(a.feud&&a.enemy<0||a.ally>=0&&!l.spouse.includes(a.ally)||a.feed.length>8))return false;
  if(d&&(!a||!['','job'].includes(d.origin)||!!d.origin!==[12,13,14].includes(d.id)||[10,11].includes(d.id)&&a.enemy<0))return false;
  return !d||!!a&&frame(d)&&Array.isArray(d.history)&&d.history.length<=3&&d.history.every(f=>frame(f)&&f.id===d.id&&f.origin===d.origin&&f.seed===d.seed&&f.charm===d.charm);
 }
 return {remember,training,waitTime,books,levels,moves,treasures,schools,foeNames,foeArts,forgeNames,mods,titles,sheet,selected,hasBook,family,level,skills,setManual,improve,stats,record,reputation,politics,forge,start,intent,actions,plan,useTreasure,act,aid,rewind,auto,settle,valid};
})();
