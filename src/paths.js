'use strict';
// 旧功法的编号、师承与传世记录保持不变。新卷使用同一套熟练度、传功和战斗计算。
const Paths=(()=>{
 const schools=['剑修','法修','体修','魔修','鬼修','毒修','雷修','御兽'];
 const branches=[
  ['听风剑谱','秋水剑诀','照夜分光','万壑归锋'],
  ['流泉篇','寒汐诀','太阴凝霜','日月同辉','玄天化象'],
  ['铁布衫','铜骨经','镇岳功','金身不坏','九转玄功'],
  ['燃血术','赤练引','噬心诀','修罗经','天魔解体'],
  ['招魂幡诀','夜行灯','百鬼巡山','黄泉引','六道轮回经'],
  ['辨草篇','青蛇吐信','腐骨散手','五毒真经','万蛊噬天'],
  ['听雷诀','奔霆引','雷池炼气','紫霄正法','九天应雷经'],
  ['御兽笛谱','灵犀诀','白虎同行','万兽朝宗','太古驭荒经']
 ];
 const bonus=[2,4,7,11,16,23];
 const desc=[
  '出剑积攒剑意。满三层再出剑，会追加一击。',
  '剑招和术法交替使用会激起冰火相冲，追加术法伤害并回灵。',
  '气血越高，拳劲越强。固守和护体时可用气血反震对手。',
  '进攻时消耗少量气血，伤势越重，伤害和吸血越高。',
  '每轮魂灯都会唤来阴兵。引魂可以添灯，渡魂能把魂灯化作治疗。',
  '进攻时给对手叠毒，每轮毒发。叠到三层后用破甲一剑引爆。',
  '攻击两次蓄满雷霆，下一击引落三道雷。御剑术能一次蓄满。',
  '每次进攻都有灵兽助阵。携带灵宠时，灵兽伤害翻倍。'
 ];
 const old=[0,0,0,1,1,1,2,7,2,6,1,6,3,5,3,4,4,4,1,7,2],path=old.slice();
 branches.forEach((list,j)=>list.forEach((name,i)=>{
  const q=list.length===4?[1,2,4,5][i]:[[0,1,2,3,5],[0,1,2,4,5],[1,2,3,4,5]][j%3][i];
  D.spells.push([name,q,schools[j]+'。主修时，'+desc[j]+'本门招式威力提高 '+bonus[q]+'%。']);
  Arts.books.push('主修可用'+schools[j]+'的本领，辅修可触发同门或跨派配合');
  path.push(j);
 }));
 const family=id=>[0,1,2,4,5,6,3,2][path[id]];
 const zero=n=>Array(n).fill(0);
 const blank=()=>({lv:zero(8),rep:0,stock:zero(7),jobs:Array(6).fill(-1),clock:0,turn:0,auto:true,budget:2,rare:[],vault:[],seed:0});
 const estate=()=>S.estates??=blank();
 const blankLife=()=>({seed:(S.count*997+p.apt*53+p.luck*31+p.wit*7+p.blood*67+(p.trips[0]||0)*71)%100000,
  passive:-1,read:[],crafted:0,bag:[],seen:[],kills:0,pet:0,issued:false,
  stages:zero(9),choice:0,polish:0,used:[],cave:null,last:'',ward:0});
 const life=()=>p.cult??=blankLife();
 const rand=(x,n)=>{let v=Math.imul(x+173,0x45d9f3b);v=Math.imul((v>>>16)^v,0x45d9f3b);return ((v^(v>>>16))>>>0)%n};
 const tier=()=>Math.floor((p.rank+3)/4);
 const canAct=()=>!!p&&!p.duel&&!p.events.length&&p.age<p.limit&&p.rank<36;
 function enter(){
  const x=life(),e=S.estates;
  if(!e)return;
  x.ward=e.lv[7];x.pet=e.lv[3]?Math.min(e.lv[3],e.stock[5]):0;
  if(x.pet)e.stock[5]-=x.pet;
  for(const g of e.vault)x.bag.push({...copy(g),on:true,heir:true});
  if(x.pet||e.vault.length)note('宗门送来 '+e.vault.length+' 件传世宝物。'+(x.pet?'一只灵兽也随你下了山。':''));
 }
 const learned=()=>life().passive;
 function setPassive(id){
  if(!canAct()||!p.spells.includes(id)||Arts.selected().includes(id))return false;
  const x=life();x.passive=x.passive===id?-1:id;return true;
 }
 const passDesc=['剑招增伤','术法增伤','最大气血提高','攻击吸血','每轮回复灵力','穿甲提高','暴击率提高','开场护盾'];
 function passive(id){
  const j=path[id],q=D.spells[id][1],n=[2,4,6,9,13,18][q];
  return [n,n,n/2,n/4,2+q*2,n,1+q,25+20*q][j];
 }
 function passText(i){const j=path[i];return passDesc[j]+' '+passive(i)+([4,7].includes(j)?' 点':j===6?' 个百分点':'%')}
 const pass=j=>p.cult?.passive>=0&&path[p.cult.passive]===j?passive(p.cult.passive):0;
 function resonance(a){
  const j=path[a.main];if(j==null)return 0;
  const roots=[[1,12,14],[6,8,19],[5,7,17],[2,13],[10,23],[3,15],[9,22],[4,20]];
  const bodies=[[8,16,23],[20,22],[5,10,15],[18,21],[3,17],[4,11],[7,13],[6,12]];
  const traits=[[20,43],[37,46],[38,41],[29,55],[22,47],[33,44],[49,59],[39,48]];
  return 3*Number(roots[j].includes(p.root))+3*Number(bodies[j].includes(p.blood))+2*Number(traits[j].some(has))+
   a.sub.reduce((v,id)=>v+(path[id]===j?4:2),0);
 }
 const slot=()=>Math.min(9,tier());
 function offers(){
  const x=life(),j=slot(),max=Math.min(5,1+Math.floor((j+1)/2)),list=[];
  if(!j||x.read.includes(j))return list;
  const pool=indices(D.spells).filter(i=>i>=21&&!spell(i)&&D.spells[i][1]<=max);
  for(let c=0;c<3&&pool.length;c++){
   const u=pool.filter(i=>!list.some(k=>path[k]===path[i]));
   const available=u.length?u:pool;
   const focus=available.filter(i=>path[i]===(p.root+p.blood)%8);
   const pick=c===0&&focus.length?focus:available,id=pick[rand(x.seed+j*353+c*73,pick.length)];
   list.push(id);pool.splice(pool.indexOf(id),1);
  }
  return list;
 }
 function study(i){
  if(!canAct()||!offers().includes(i))return false;
  life().read.push(slot());Fate.study(i);return true;
 }
 // 额外装备和原兵甲分开存放，防止替换旧版传世栏。每套可以凑两件或四件。
 const slots=['头冠','护腕','战靴','项链','戒指','法器'];
 const sets=['落梅','沧澜','磐石','烬血','冥灯','碧鳞','紫电','乘风'];
 const labels=['攻击','法强','气血','防御','灵抗','灵力','身法','回春'];
 const scale=[1,1,6,1,1,3,1,1];
 const unique=[
  ['狮心冠','首轮伤害提高 18%'],['伏蛟腕','破甲时额外增伤 16%'],
  ['赤羽靴','身法提高 20 点'],['照影链','术法命中时回复 8 点灵力'],
  ['忘川戒','开局多两盏魂灯'],['万魂幡','每击败一名强敌，鬼修增伤 2%，本世最多提高 30%'],
  ['剑心冠','开局多两层剑意'],['定海腕','开局多两层水印'],
  ['逐星靴','闪避率提高 6 个百分点'],['镇潮珠','最大气血提高 10%'],
  ['焚天戒','暴击伤害提高 24%'],['饮血魔剑','每次进攻消耗当前气血的 5%，增伤 15%。气血低于三成时另吸血 12%'],
  ['白骨冠','每轮恢复 22 点气血'],['惊涛腕','触发冰火相冲时追加 25% 法强伤害'],
  ['火云靴','御剑术增伤 30%'],['双生佩','每轮恢复 9 点灵力'],
  ['渡口戒','灵兽助战时额外造成攻击力 25% 的伤害'],['青冥灯','每盏魂灯另加 6% 法强伤害'],
  ['断岳冠','防御提高 20 点'],['伏魔腕','破甲一剑额外造成 55% 攻击伤害'],
  ['裂天靴','暴击率提高 7 个百分点'],['龙鳞链','开局多 150 点护盾'],
  ['南明戒','气血低于一半时，伤害提高 22%'],['碎虚印','每第三轮攻击另加 30% 攻击伤害'],
  ['遗圣冠','任一流派的招式威力提高 12%'],['兽王腕','灵兽园派来的灵兽再添 35% 攻击伤害'],
  ['踏幽靴','灵抗提高 22 点'],['荒神链','格挡时额外反震气血上限的 7%'],
  ['雷泽戒','三道落雷各多造成 12% 法强伤害'],['仙霞鼎','首轮获得 80 点护盾，每轮恢复 12 点气血']
 ];
 const gearName=g=>g.red>=0?unique[g.red][0]:sets[g.set]+slots[g.slot];
 const affixCount=q=>[1,1,2,2,3,4][q];
 const value=(q,lv)=>[2,4,7,11,16,22][q]+2*lv;
 const affix=(q,id)=>scale[id]*(1+q);
 function gear(seed,slot,q,set,red=-1){
  const ids=indices(labels),mods=[];
  for(let i=0;i<affixCount(q);i++)mods.push(ids.splice(rand(seed+i*331,ids.length),1)[0]);
  return {slot,set,q,lv:0,red,mods,lock:[],on:false,heir:false};
 }
 const copy=g=>({...g,mods:[...g.mods],lock:[...g.lock]});
 function give(g){
  const x=life(),a=Arts.sheet();
  if(g.red>=0){add(estate().rare,g.red);add(x.seen,g.red)}
  if(x.bag.length>=24){
   if(g.red<0){a.iron++;return '行囊已满，普通配饰换成了 1 份精铁。'}
   const j=x.bag.findIndex(o=>!o.on&&!o.heir&&!o.lock.length&&o.red<0);
   if(j>=0){x.bag.splice(j,1);a.iron++}
  }
  g.on=!x.bag.some(o=>o.slot===g.slot&&o.on);x.bag.push(g);
  return '得到「'+gearName(g)+'」'+(g.on?'，已穿戴。':'。');
 }
 function rollGear(seed,slot=-1,set=-1){
  const q=Math.min(5,Math.floor(p.rank/8)+Number(rand(seed+19,100)<Math.min(55,12+Math.floor(p.luck/4)))+Number(rand(seed+31,100)<12));
  return gear(seed,slot<0?rand(seed+13,6):slot,q,set<0?rand(seed+47,8):set);
 }
 function forge(slot,set){
  const a=Arts.sheet();
  if(!canAct()||!slots[slot]||!sets[set]||a.iron<3||life().bag.length>=24)return false;
  a.iron-=3;const x=life();return give(rollGear(x.seed+(++x.crafted)*301,slot,set));
 }
 const vaultCap=()=>S.estates?.lv[4]||0;
 function change(op,j,k){
  if(!canAct())return false;
  const x=life(),g=x.bag[j],a=Arts.sheet();if(!g)return false;
  if(op==='wear'){
   const on=!g.on;for(const o of x.bag)if(o.slot===g.slot)o.on=false;g.on=on;
  }else if(op==='lock'&&g.mods[k]!=null){
   if(g.lock.includes(k))g.lock.splice(g.lock.indexOf(k),1);else g.lock.push(k);
  }else if(op==='wash'&&a.iron>=1+g.lock.length&&g.lock.length<g.mods.length){
   a.iron-=1+g.lock.length;
   const ids=indices(labels).filter(i=>!g.mods.includes(i));
   g.mods=g.mods.map((id,i)=>g.lock.includes(i)?id:ids.splice(rand(x.seed+(++x.crafted)*29,ids.length),1)[0]);
  }else if(op==='up'&&g.lv<5&&a.iron>=g.lv+1){a.iron-=++g.lv}
  else if(op==='scrap'&&!g.on&&!g.lock.length){
   if(!g.heir)a.iron+=1+g.lv;x.bag.splice(j,1);
  }else if(op==='keep'&&vaultCap()){
   const v=estate().vault,i=v.findIndex(o=>o.slot===g.slot);
   if(i<0&&v.length>=vaultCap()||!pay([0,0,3]))return false;
   v[i<0?v.length:i]=copy(g);g.heir=true;
  }else return false;
  return true;
 }
 function gearStats(){
  const values=zero(8),counts=zero(8),reds=[];
  for(const g of p.cult?.bag||[])if(g.on){
   const k=[2,0,6,5,1,0][g.slot];values[k]+=value(g.q,g.lv)*scale[k];
   for(const id of g.mods)values[id]+=affix(g.q,id);
   counts[g.set]++;if(g.red>=0)reds.push(g.red);
  }
  const hasRed=i=>Number(reds.includes(i));
  return {values,counts,reds,hasRed};
 }
 const source=i=>i<9?Arts.foeNames[i]:i<12?Growth.bosses[i-9]:realms[i-12].boss;
 function reward(id,seed){
  const x=life();if(x.used.includes(id))return '';
  x.used.push(id);x.kills++;
  const ids=id<12?[id,id+12]:[id+12];
  const e=estate(),count=e.seed++;
  // 试炼原有的兵甲另算。每个目标每世只结算一次，重复装备不挤占首次收录。
  if(id>=12||rand(seed+count*43,100)<(id>=9?40:p.rank>=9?18:8)){
   const pool=ids.filter(i=>!e.rare.includes(i)),a=pool.length?pool:ids;
   const i=a[rand(seed+121,a.length)];
   return give(gear(seed,i%6,5,i%8,i));
  }
  return give(rollGear(seed+7001));
 }

 const buildings=['灵田','炼丹阁','炼器阁','灵兽园','藏宝楼','悟道台','灵石矿','护山大阵'];
 const goods=['灵石','灵草','月露草','聚灵丹','精铁','兽粮','悟道心得'];
 const effects=['收获灵草，每四轮另收月露草。','每炉用两株灵草炼一枚聚灵丹。','每炉用三块灵石炼一份精铁。','储备兽粮。下山时若有兽粮，灵兽会随行助战。','每升一级，可多传一件不同部位的配饰。','每三轮留下一篇心得，供后人研习主修功法。','开采灵石，用于扩建和炼器。','开场获得护盾，每级增加 25 点。'];
 const specialty=[0,6,1,3,2,5];
 const level=e=>1+Math.floor(e.lv.reduce((a,b)=>a+b,0)/5)+Math.min(3,Math.floor(e.rep/100));
 const room=(e,j)=>([80,50,10,8,20,20,12][j])*(1+e.lv[4]);
 const price=(e,j)=>{
  const n=e.lv[j]+1;
  return [n*4,n*3,n*n,j===6&&n===1?0:5*n*n];
 };
 const buildable=(e,j)=>e.lv[j]<5&&price(e,j).every((v,k)=>v<=(k===3?e.stock[0]:S.res[k]));
 function expand(j){
  const e=estate();if(!buildings[j]||!buildable(e,j))return false;
  const c=price(e,j);if(!pay(c.slice(0,3)))return false;
  e.stock[0]-=c[3];e.lv[j]++;e.rep+=5;return true;
 }
 function work(id,j){
  const m=member(id),e=estate();if(!m||!Number.isInteger(j)||j< -1||j>8||j===7||j===4||j>=0&&j<8&&!e.lv[j])return false;
  if(j>=0){m.post=-1;const g=Growth.get();g.work=g.work.map(i=>i===id?-1:i)}
  e.jobs[id]=j;return true;
 }
 const skill=(id,j)=>Math.floor((Growth.aptitude(id)+5*Growth.realm(id))/90)+Number(specialty[id]===j)+1;
 const output=(e,j)=>e.lv[j]+e.jobs.reduce((a,t,i)=>a+(t===j?skill(i,j):0),0);
 function produce(delta){
  const e=S.estates;if(!e||!e.lv.some(Boolean))return;
  e.clock+=delta;const s=e.stock,put=(j,n)=>s[j]=Math.min(room(e,j),s[j]+n);
  while(e.clock>=600000){
   e.clock-=600000;e.turn++;
   const supply=j=>output(e,j);
   put(0,supply(6)+Math.floor(level(e)/3));put(1,supply(0));
   if(e.turn%4===0&&e.lv[0])put(2,Math.ceil(supply(0)/3));
   if(e.turn%3===0&&e.lv[5])put(6,Math.ceil(supply(5)/3));
   put(5,supply(3));
   if(e.auto){
    const n=Math.min(supply(1),Math.floor(Math.max(0,s[1]-e.budget)/2),room(e,3)-s[3]);
    const k=Math.min(supply(2),Math.floor(Math.max(0,s[0]-e.budget)/3),room(e,4)-s[4]);
    s[1]-=2*n;s[0]-=3*k;put(3,n);put(4,k);
   }
   if(e.turn%3===0)e.jobs.forEach((j,i)=>{
    if(j!==8)return;const n=skill(i,specialty[i]);
    e.rep+=n;put(rand(e.turn+i*71,2),n+1);if(rand(e.turn*23+i,5)===0)put(2,1);
    const m=member(i);if(m)m.xp=Math.min(6,m.xp+1);
   });
  }
 }
 function claim(){
  if(!canAct()||life().issued)return false;
  const e=estate(),s=e.stock,a=Arts.sheet();
  const n=[0,Math.min(2,s[1]),Math.min(1,s[2]),Math.min(s[3],1,Math.max(0,4-p.pills[9]-p.alchemy.used[9])),Math.min(3,s[4]),0,a.main<0?0:Math.min(2,s[6],10-a.exp[a.main])];
  if(!n.some(Boolean))return false;
  life().issued=true;n.forEach((v,i)=>s[i]-=v);
  p.herb+=n[1];p.alchemy.mat[0]+=n[2];p.pills[9]+=n[3];a.iron+=n[4];
  if(n[3])discover('pills',9);
  if(n[6])Arts.addPractice(a,a.main,n[6]);
  note('你领了宗门补给。'+n.map((v,i)=>v?goods[i]+' × '+v:'').filter(Boolean).join('，')+'。');return true;
 }
 // 同一世修成的道基不跨世，保留每一层的取舍。
 const ranks=['','道基','金丹','元婴','神通','法则','法相','道果','雷劫'];
 const options=[[],['凡品','灵品','地品','天品','仙品'],indices(zero(9)).map(i=>(i+1)+' 品'),
  ['赤婴 · 攻击 +18','玄婴 · 法强 +18','玉婴 · 气血 +120'],
  ['斩风 · 剑招增伤 8%','引潮 · 术法增伤 8%','金刚 · 防御 +30'],
  ['因果 · 暴击率 +5 个百分点','长生 · 每轮回血 24 点','轮回 · 破境胜算 +3 个百分点'],
  ['修罗 · 攻击 +35','星君 · 法强 +35','玄武 · 开场护盾 +240'],
  ['无相 · 会心伤害 +30%','清净 · 每轮回灵 20 点','不坏 · 气血 +300'],
  ['紫霄雷劫 · 可用剑阵渡第一劫','焚心火劫 · 可用丹火渡第二劫','九幽风劫 · 可用魂灯渡第三劫']];
 const stageName=(j,i)=>ranks[j]+' · '+options[j][i-1];
 const preparing=()=>ready()&&!p.hurt&&canAct()&&p.rank>0&&p.age+1+D.realms[p.rank>>2][7]<=p.limit;
 function polish(i){
  if(!preparing())return false;
  const j=p.rank>>2,x=life();
  if(j<=2){if(x.polish>=options[j].length-1)return false;x.polish++}
  else{if(x.choice||!options[j][i])return false;x.choice=i+1}
  note('你花了一年参悟。破境成功后，将修成'+stageName(j,j<=2?1+x.polish:x.choice)+'。');
  birthday(false);checkLife();return true;
 }
 function advance(j){
  if(!j)return;const x=life();
  x.stages[j]=j<=2?1+x.polish:x.choice;x.choice=x.polish=0;
  if(x.stages[j])note('你修成了'+stageName(j,x.stages[j])+'。');
 }
 const stage=j=>p?.cult?.stages[j]||0;
 const chanceBonus=()=>Math.max(0,stage(1)-1)*.75+3*Number(stage(5)===3);
 const art=(id,boss=false)=>'land'+[1,3,7,8,10,9][id]+'_'+(boss?7:0);
 const realms=[
  {name:'上古遗迹',boss:'守藏铜人',enemy:'石像',feature:'机关兵善用蓄力重击。每打赢一场，就能多得一份精铁。',seq:[3,1,0,1]},
  {name:'万妖山脉',boss:'吞月狼王',enemy:'山魈',feature:'群妖常使快攻。每次获胜都能采到两株灵草。',seq:[0,0,1,0]},
  {name:'幽冥鬼域',boss:'黄泉摆渡人',enemy:'游魂',feature:'鬼修擅长术法。每打赢一场就能收回一枚妖丹。',seq:[2,6,2,7]},
  {name:'远古战场',boss:'断戟将军',enemy:'残兵',feature:'战魂会摹写上一招。斩获的银两翻倍。',seq:[6,1,6,0]},
  {name:'神陨之地',boss:'堕天星君',enemy:'星傀',feature:'天火会接连落下。每次击败强敌可得一份星尘。',seq:[7,3,7,2]},
  {name:'仙人洞府',boss:'白衣剑仙',enemy:'剑侍',feature:'剑仙兼修剑术和术法。开宝箱会多得一枚月露草。',seq:[0,2,3,1,6]}
 ];
 const kinds=['妖兽','精英','宝箱','游商','古碑','镇守者'];
 const blessings=['锋锐 · 伤害 +12%','金钟 · 开场护盾 +90','回春 · 每轮回血 20 点','破法 · 灵抗和防御 +25','灵犀 · 暴击率 +8 个百分点','先发 · 身法 +25'];
 function sites(){
  const x=life(),a=rand(x.seed,6);return [a,(a+1+rand(x.seed+21,5))%6];
 }
 const cave=()=>p?.cult?.cave;
 function visit(id){
  const x=life(),i=sites().indexOf(id);
  if(!canAct()||p.hurt||x.cave||i<0||p.rank<[1,5][i]||x.seenSites?.includes(id)||p.age+1>=p.limit)return false;
  add(x.seenSites??=[],id);
  x.cave={id,step:0,buffs:zero(6),loot:zero(5),phase:0,deep:false,rank:p.rank};x.last='';
  note('你用了整整一年，找到了通往'+realms[id].name+'的路。');birthday(false);checkLife();return true;
 }
 const dice=(c,k,n)=>rand(life().seed+c.id*127+c.step*499+k*349,n);
 function routes(c){
  if(c.step===4)return [5];
  const first=[0,1,0,1][dice(c,12,4)];
  return [first,[2,3,4][(dice({...c,step:0},1,3)+c.step)%3]];
 }
 function boons(c){
  const pool=indices(blessings);return [0,1,2].map(i=>pool.splice(dice(c,31+i,pool.length),1)[0]);
 }
 function route(k){
  const c=cave();if(!c||!canAct()||p.hurt||c.phase||!routes(c).includes(k))return false;
  if(k===3||k===4){c.phase=k;return true}
  if(k===2){c.loot[0]+=c.id===3?8:4;c.loot[1]++;if(c.id===5)c.loot[3]++;c.step++;return true}
  if(k===5&&!c.deep){c.phase=5;return true}
  if(!Arts.start(9))return false;
  const d=p.duel,rank=Math.max(p.rank,c.rank)+Math.floor(c.step/2)+(k===1?2:0),factor=k===5?2.5+Math.max(p.rank,c.rank)/120:k===1?1.55:1;
  d.wild=k+1;d.extra+=90*c.buffs[1];d.rank=rank;d.boss=k!==0;d.max=d.enemy=Math.round((480+rank*60)*factor);
  d.seed=dice(c,40+k,1000000);
  return true;
 }
 function decision(i){
  const c=cave();if(!c||!canAct()||p.hurt||!Number.isInteger(i))return false;
  if(c.phase===1){
   if(!boons(c).includes(i))return false;c.buffs[i]++;c.phase=0;c.step++;return true;
  }
  if(c.phase===5){
   if(i!==1)return false;c.deep=true;c.phase=0;return route(5);
  }
  if(![3,4].includes(c.phase)||![0,1,2].includes(i))return false;
  if(i===2){c.phase=0;c.step++;return true}
  if(c.phase===3){
   if(p.money<3)return false;p.money-=3;
   if(i)c.loot[1]+=3;else c.buffs[1]++;
   c.step++;c.phase=0;
  }else if(!i){c.loot[2]+=3;c.step++;c.phase=0}
  else{if(p.herb<2)return false;p.herb-=2;c.phase=1}
  return true;
 }
 function cash(mode){
  const c=cave();if(!c||!canAct()||mode!=='won'&&mode!=='lost'&&mode!=='left')return false;
  const x=life(),win=mode==='won',lost=mode==='lost';
  if(win&&c.step!==4)return false;
  const [silver,iron,herb,dew,mat]=c.loot.map(v=>Math.floor(v/(win?1:lost?4:2)));
  const a=Arts.sheet();a.iron+=iron;p.money+=silver;p.herb+=herb;p.alchemy.mat[0]+=dew;p.alchemy.mat[c.id===4?7:6]+=mat;
  let msg=(win?'你击败了'+realms[c.id].boss:lost?'你负伤逃出了秘境':'你趁早退了出来')+'，带回 '+silver+' 两银子、'+iron+' 份精铁和 '+herb+' 株灵草。';
  if(dew||mat)msg+='还带回了 '+(dew+mat)+' 份药引。';
  if(win)msg+=reward(12+c.id,dice(c,76,1000000));
  if(lost){
   const years=c.deep?6:2;
   p.hurt=Math.max(p.hurt,c.deep?4:2);p.cut+=years;p.limit=Math.max(0,p.limit-years);
   msg+='你折寿 '+years+' 年，需要养伤 '+p.hurt+' 年。';
  }
  x.last=msg;x.cave=null;note(msg);checkLife();return true;
 }
 function resolveFight(d){
  const c=cave();if(!c||d!==p.duel||!d.result)return false;
  p.duel=null;
  if(d.result!=='won')return cash(d.result);
  const n=d.wild===6?4:d.wild;c.loot[0]+=n*(c.id===3?4:2);c.loot[1]+=n+Number(c.id===0);
  if(c.id===1)c.loot[2]+=2;
  if(c.id===2||c.id===4&&n>1)c.loot[4]++;
  if(d.wild===6)return cash('won');
  c.phase=1;return true;
 }
 function enemy(d){
  const c=cave(),r=realms[c.id];return d.wild===6?r.boss:(d.wild===2?'精英 · ':'')+r.enemy;
 }
 function take(i){const c=cave();if(!c)return false;return i===-1?cash('left'):decision(i)}

 const perks=['剑招增伤','术法增伤','气血上限提高','吸血提高','魂灯增伤','穿甲提高','暴击率提高','灵兽增伤'];
 const suit=(n,j)=>n>=4?[16,16,10,8,40,20,10,50][j]:n>=2?[6,6,4,3,15,8,4,20][j]:0;
 function stats(h,a){
  const {values:v,counts,hasRed:r}=gearStats(),z=p.duel?.wild?cave()?.buffs:null,b=i=>z?.[i]||0;
  const set=counts.map(suit),gold=Math.max(0,stage(2)-1);
  h.atk+=v[0]+gold*3+18*(stage(3)===1)+35*(stage(6)===1);
  h.magic+=v[1]+gold*3+18*(stage(3)===2)+35*(stage(6)===2);
  h.hp=Math.floor((h.hp+v[2]+120*(stage(3)===3)+300*(stage(7)===3))*(100+pass(2)+set[2]+10*r(9))/100);
  h.def+=v[3]+20*r(18)+25*b(3)+30*(stage(4)===3);h.res+=v[4]+22*r(26)+25*b(3);h.mp+=v[5];
  h.speed+=v[6]+20*r(2)+25*b(5);h.regen+=v[7]+22*r(12)+12*r(29)+20*b(2)+24*(stage(5)===2);
  h.crit+=pass(6)+7*r(20)+8*b(4)+set[6]+5*(stage(5)===1);h.dodge+=6*r(8);h.force+=24*r(10)+30*(stage(7)===1);
  h.fx[7]=Math.min(85,h.fx[7]+pass(5)+set[5]);h.fx[8]+=pass(3)+set[3];
  h.fx[9]+=pass(0)+set[0]+8*(stage(4)===1);h.fx[10]+=pass(1)+set[1]+8*(stage(4)===2);
  return h;
 }
 function start(d){
  const r=gearStats().hasRed;
  d.soul=Math.min(5,d.soul+2*r(4)+Number(path[p.arts.main]===4&&p.arts.main>=21));
  d.sword=Math.min(5,d.sword+2*r(6));d.water=Math.min(4,d.water+2*r(7));
  d.extra+=pass(7)+150*r(21)+80*r(29)+25*(p.cult?.ward||0)+240*(stage(6)===3);
 }
 // 预览不改变剑意、毒层、雷霆和血量。只有确认出招时才写回。
 function strike(d,k,h,a,direct,sword,magic,attacking,soul){
  const {counts,hasRed:r}=gearStats(),j=path[a.main],active=a.main>=21;
  const z=d.wild?cave().buffs:null,atk=h.atk,mag=h.magic;
  let pct=(z?.[0]||0)*12+r(24)*12+(d.round===1?18*r(0):0)+(d.armor||k===4?16*r(1):0)+(k===5?30*r(14):0)+(d.hp*2<d.hero?22*r(22):0);
  let mp=pass(4)+9*r(15)+20*(stage(7)===2)+8*magic*r(3),cost=0,leech=0,extra=0,text='';
  let venom=d.venom||0,charge=d.charge||0;
  if(active){
   pct+=bonus[D.spells[a.main][1]]+resonance(a);
   if(j===0&&sword&&d.sword>=3){extra+=atk*.85;text='剑意追击！'}
   if(j===1&&attacking&&(magic&&[0,2,4,5,6].includes(d.last)||sword&&[7,8,10,11,12,14,15,16].includes(d.last))){
    extra+=mag*(.65+.25*r(13));mp+=16;text='冰火相冲，回灵 16 点。';
   }
   if(j===2)extra+=h.hp*([1,3].includes(k)?.085:attacking?.027:0);
   if(j===3&&attacking){
    const low=d.hp*2<d.hero;cost+=Math.floor(d.hp*.04);pct+=low?28:11;leech+=low?18:8;
   }
   if(j===4){extra+=soul*mag*.1;pct+=2*Math.min(15,p.cult?.kills||0)*r(5)}
   if(j===5){
    if(k===4&&venom>=3){extra+=venom*mag*.42;venom=0;text='余毒尽发！'}
    else{if(attacking)venom=Math.min(5,venom+1);extra+=venom*mag*.085}
   }
   if(j===6&&attacking){
    if(charge>=2){extra+=3*mag*(.42+.12*r(28));charge=0;text='三雷齐落！'}
    else charge=Math.min(2,charge+(k===5?2:1));
   }
  }
  const pet=p.cult?.pet||0;
  if(attacking&&(pet||j===7&&active)){
   const ratio=(active&&j===7?((p.pet||pet) ? .44 : .22):0)+pet*.025+.25*r(16)+(pet ? .35*r(25) : 0);
   extra+=atk*ratio*(1+suit(counts[7],7)/100);
  }
  if(attacking&&r(11)){cost+=Math.floor(d.hp*.05);pct+=15;if(d.hp*10<d.hero*3)leech+=12}
  extra+=soul*mag*(.06*r(17)+.16*suit(counts[4],4)/100);
  if(k===4)extra+=atk*.55*r(19);
  if(d.round%3===0&&attacking)extra+=atk*.30*r(23);
  if([1,3].includes(k))extra+=h.hp*.07*r(27);
  cost=Math.max(0,Math.min(cost,d.hp-(k===13?36:1)));
  if(cost)text+='你献出 '+cost+' 点气血。';
  const damage=Math.floor((extra*(1+pct/100))+direct*pct/100);
  return {damage,mp,cost,leech,venom,charge,text};
 }
 function valid(s){
  const num=(x,m=1e12,min=0)=>Number.isSafeInteger(x)&&x>=min&&x<=m;
  const row=(a,n,m,min=0)=>Array.isArray(a)&&a.length===n&&a.every(i=>num(i,m,min));
  const ids=(a,m)=>Array.isArray(a)&&a.every(i=>num(i,m))&&a.length===new Set(a).size;
  const equipment=g=>g&&num(g.q,5)&&num(g.slot,5)&&num(g.set,7)&&num(g.red,29,-1)&&num(g.lv,5)&&
   (g.red<0||g.slot===g.red%6&&g.q===5&&g.set===g.red%8)&&ids(g.mods,7)&&g.mods.length===affixCount(g.q)&&ids(g.lock,g.mods.length-1)&&typeof g.on==='boolean'&&typeof g.heir==='boolean';
  const e=s.estates,l=s.life,x=l?.cult,d=l?.duel;
  if(e&&(!row(e.lv,8,5)||!num(e.rep)||!row(e.stock,7,1000)||!row(e.jobs,6,8,-1)||!num(e.clock,599999)||!num(e.turn)||typeof e.auto!=='boolean'||!num(e.budget,60)||!ids(e.rare,29)||!num(e.seed)||
   !Array.isArray(e.vault)||e.vault.length>e.lv[4]||!e.vault.every(equipment)||!ids(e.vault.map(g=>g.slot),5)))return false;
  if(!x)return !d?.wild;
  const c=x.cave;
  if(!num(x.seed,99999)||!num(x.passive,59,-1)||x.passive>=0&&(!l.spells.includes(x.passive)||l.arts?.main===x.passive||l.arts?.sub.includes(x.passive))||
   !ids(x.read,9)||!num(x.crafted)||!num(x.kills,18)||!num(x.pet,5)||typeof x.issued!=='boolean'||!num(x.ward,5)||!ids(x.seen,29)||!ids(x.used,17)||
   !Array.isArray(x.bag)||x.bag.length>42||!x.bag.every(equipment)||!ids(x.bag.filter(g=>g.on).map(g=>g.slot),5)||
   !row(x.stages,9,9)||!x.stages.every((v,i)=>v<=options[i].length)||!num(x.choice,3)||!num(x.polish,8)||!ids(x.seenSites||[],5)||typeof x.last!=='string')return false;
  if(c&&(!num(c.id,5)||!x.seenSites?.includes(c.id)||!num(c.step,4)||!row(c.buffs,6,4)||!row(c.loot,5,200)||![0,1,3,4,5].includes(c.phase)||typeof c.deep!=='boolean'||!num(c.rank,35)))return false;
  return !d||[d,...d.history].every(f=>num(f.charge??0,2)&&num(f.venom??0,5)&&f.wild===d.wild&&(!f.wild||c&&[1,2,6].includes(f.wild)&&f.id===9&&!f.tower&&!c.phase&&c.deep===(f.wild===6)));
 }
 return {schools,path,desc,bonus,family,life,estate,enter,canAct,study,offers,setPassive,passText,resonance,
  slots,sets,labels,vaultCap,stats,gearStats,gearName,scale,value,affix,gear,give,change,forge,unique,source,reward,perks,suit,
  buildings,goods,effects,specialty,level,room,price,buildable,expand,work,output,produce,claim,
  ranks,options,stageName,stage,preparing,polish,advance,chanceBonus,art,realms,kinds,blessings,sites,cave,visit,routes,boons,route,take,resolveFight,enemy,start,strike,valid};
})();
