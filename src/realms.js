'use strict';
// 本地关卡只改自己的棋盘。抵达结算页后，才由 landResolve 一次性入库。
const World=(()=>{
 const perks=['多一次航行机会','多转一次管节','入塔多一层剑气，弟子气血加十','多一颗种子','多一口气','仓库多存一箱货','多一枚契印','多一次核对机会','多一份补给','多一点船帆','多一次重看机会','多一次核对机会'];
 const mode=['渡船救援','机轮疏通','剑塔试锋','四季灵田','深海拖救','行商交割','解契赎身','遗物问魂','雪关守夜','浮岛择路','星轨推演','十二地会审'];
 const tips=[
 '点相邻水域划船，到岸接人，再把人送回白芦渡。退潮时浅滩会露出暗礁。',
 '转动管节，让左边的水沿亮起的铜管流到右边。接通后再送车出井。',
 '先挑一式入塔。打过一层，可以带着所得离开，也可以冒险再上一层。',
 '选块空地播种，再点相邻的田挖渠。每季收成会留下种子。得留块空地换茬哦！',
 '选浅路或捷径下潜，接到领航人再去沉钟处。拖着钟上浮得多留几口气。',
 '看好手头的订单。赶在交货前低价备货，缺钱可以赊购，收市前记得还债。',
 '先读清连带条款。把担保改掉再解契，能少花好些代价。落印前会给你看明细。',
 '逐个问话，再查旧物。点一位亡者，选一件旧物和一个去处，最后才送他们上船。',
 '两条路都得有人看着。先布阵，再放妖兽入关。可以暂停移防，别把送玉的人忘了。',
 '下一排岛会换位置。先把想去的岛锚住，航行后就不能回头了。',
 '先看目标星位，再点阵眼调整。试演会把天上的星斗往前推一步，别忘了算进去。',
 '打开证物，听完当地证人怎么说，再把名字还给本人。拿不准时可以回山河志翻一翻。'
 ];
 const artStyles=['ferry','wheel','tower','farm','abyss','bazaar','pact','lantern','fort','clouds','stars','hearing'];
 const dock=['芦花岛','芦湾','破败水寨','白芦渡','河心浅滩','黑水潭','渔村','沉船遗址','龙王庙'];
 const crops=['稻','药','闲','渠'];
 const goods=['灵米','药材','剑胚'];
 const island=['商栈','宝库','雷云','泉眼','剑客','孤舟'];
 const people=['绣娘','船匠','卖茶人','驿卒','药师','戏班琴师'];
 const relics=['半幅鸳鸯绣','断柄刨刀','素白茶盏','烧焦的驿牌','一束干艾草','缺弦的胡琴'];
 const places=['绣坊','河湾','茶摊','驿站','药庐','戏楼'];
 const lines=['“她临走前说，等我把另一只鸟绣完再来接我。”','“昨夜刚给小女儿刨了块船板，毛刺还没磨呢。”','“他喝不了浓的，记得把头一道水倒掉。”','“信没有送到，我怎能独自过河？”','“春天屋后长的那味草，晒干了能熏虫。”','“戏散了，谁还在台下等最后一段弦音？”'];
 const names=['阿蘅','季舟','林七','小禾','苏棠','长庚','无咎','阿灯','石虎','南羽','星回','顾白'];
 const sum=a=>a.reduce((x,y)=>x+y,0);
 const fixed=(value,n)=>Array(n).fill(value);
 const pick=(b,n,m)=>((b.key+n*37+Math.floor(b.key/(n+2)))%m);
 const test=q=>q.j>=12&&q.j<=16,haul=q=>q.j===17;
 const trained=q=>Math.floor(area(q.i).lv/3)+area(q.i).relic+2*Number(p?.gift===1)+Number(p?.gift===4);
 const split=(a,b)=>Math.abs(Math.floor(a/3)-Math.floor(b/3))+Math.abs(a%3-b%3);
 const route=(a,b)=>a>=0&&a<9&&b>=0&&b<9&&split(a,b)===1;
 const mix=(arr,b,offset)=>{const copy=arr.slice();for(let i=arr.length-1;i>0;i--){const j=pick(b,i+offset,i+1);[copy[i],copy[j]]=[copy[j],copy[i]]}return copy};
 const sequence=(b,n,offset=0)=>Array.from({length:n},(_,j)=>(j+offset+pick(b,offset+2,n))%n);
 function setup(q){
  const b=q.board={key:(q.seed+701*q.stage+149*q.j+47*q.part)%1000000,log:'',fighting:false,grade:0,aid:trained(q),hard:test(q),short:haul(q),variant:(q.stage+q.part+q.j)%4};
  const h=b.hard,s=b.short,k=b.key;
  delete q.need;delete q.marks;q.goals=[0,0,0];q.turn=0;q.rounds=150;q.phase=0;q.danger=0;
  const first=q.j===0&&q.stage===0&&q.part===0;
  switch(q.i){
   case 0:{
    const place=first||h?7:[7,1,0,8,2,6][pick(b,1,6)];
    Object.assign(b,{pos:3,place,limit:(h?12:s?7:8)+b.aid+Number(!!p&&Arts.hasBook(4)),time:0,
     haulable:!!p&&(Arts.hasBook(4)||skill(2)||gearOn(2)),size:2+Number(area(0).relic>0||area(0).jetty||p?.gift===0),load:0,box:0,seal:0,net:0,monster:0,boats:h?[3,3,3]:[3],active:0,
     rescued:h?[0,0,0]:[0],aboard:h?[0,0,0]:[0],stops:h?[7,0,2]:[place],ticket:false});
    if(h)b.limit=16+b.aid;
    break;
   }
   case 1:{
    const courses=[[2,10,12,0,6,9,0,3,10],[2,12,0,0,3,12,0,0,3],[2,10,10,0,0,0,0,0,0],[2,12,0,6,9,0,3,10,10]];
    const id=h?3:s?2:(q.stage+q.part+q.j)%4;
    const target=courses[id].slice();target[0]|=8;
    const cells=target.map((x,j)=>x?rotate(x,1+pick(b,j,3)):([3,10,12][pick(b,j,3)]));
    if(cells[0]===10)cells[0]=5;
    Object.assign(b,{cells,target,out:[8,8,2,8][id],limit:27+b.aid,ticks:0,steam:h?3:4,cart:0,drained:false,lever:0,haul:s?1:2});
    break;
   }
   case 2:Object.assign(b,{floor:0,top:s?1:h?3:2,boost:b.aid,wound:0,chosen:-1,deck:sequence(b,3),enemy:120,life:175+b.aid*10,stance:0});break;
   case 3:Object.assign(b,{field:fixed(2,9),crop:0,seeds:5+b.aid,rice:0,herbs:0,season:0,goal:s?2:h?10:7,years:s?2:4,blight:pick(b,4,9),water:2,hybrid:0});break;
   case 4:Object.assign(b,{depth:0,air:(s?14:h?24:22)+b.aid+Number(gearOn(2))*3,rope:0,guide:0,bell:0,gems:0,vent:1,deep:s?3:h?6:5,reef:2+pick(b,3,2)});break;
   case 5:Object.assign(b,{stock:[0,0,0],cash:h?0:15+b.aid,credit:h?24:12,debt:0,day:0,tickets:s?[pick(b,0,3)]:sequence(b,3),sold:0,bid:0,capacity:4+b.aid,last:s?4:10});break;
   case 6:Object.assign(b,{notes:sequence(b,3),due:sequence(b,3,3).map(n=>n+2),active:-1,paid:fixed(0,3),release:fixed(0,3),stake:0,budget:(s?10:h?11:12)+b.aid,spent:0,proof:0,pending:-1});break;
   case 7:{
    const ids=sequence(b,6).slice(0,s?2:3);if(k%2)ids.reverse();
    Object.assign(b,{ids,who:0,asked:0,read:0,item:fixed(-1,ids.length),port:fixed(-1,ids.length),errors:0,order:mix(ids,b,1),dest:mix(ids,b,7)});break;
   }
   case 8:Object.assign(b,{fire:[5,5],wave:0,step:0,running:false,men:fixed(0,6),selected:1,stock:8+b.aid+Math.min(2,lineage().members.length)+(p&&Arts.hasBook(8)?2:0),jade:0,foes:[0,0],end:s?1:3});break;
   case 9:Object.assign(b,{row:0,cloud:sequence(b,6).slice(0,3),pos:1,lock:-1,cash:3,life:6+b.aid,stars:0,trail:[],arrive:s?3:h?7:5,trade:false});break;
   case 10:{
    const goal=Array.from({length:4},(_,j)=>pick(b,j,6));
    Object.assign(b,{goal,spin:goal.map((x,j)=>(x+1+pick(b,j+4,4))%6),eye:-1,show:true,clues:2+b.aid,tests:0,moves:0,period:s?1:h?3:2});
    break;
   }
   case 11:{
    const start=k%12,ids=[start,(start+4)%12,(start+8)%12];
    const order=mix(ids,b,4);
    Object.assign(b,{ids,order,who:0,read:0,asked:0,errors:0,chosen:fixed(-1,3),witness:ids.map(n=>area(n).votes.findIndex(v=>v!==0)),proofs:fixed(-1,3),votes:ids.map(n=>area(n).votes.find(v=>v!==0)??0),final:-1});break;
   }
  }
 }
 function gearOn(id){return !!p&&(gear(id)||id===2&&Arts.sheet().charm===1)}
 function rotate(m,n=1){while(n-->0)m=((m<<1)&15)|(m>>3);return m}
 function current(b){
  const live=new Set(),todo=b.cells[0]&8?[0]:[];
  while(todo.length){
   const i=todo.shift();if(live.has(i))continue;live.add(i);
   for(const [j,r,s] of [[i-3,1,4],[i+1,2,8],[i+3,4,1],[i-1,8,2]])if(route(i,j)&&b.cells[i]&r&&b.cells[j]&s)todo.push(j);
  }
  return {live,open:live.has(b.out)&&!!(b.cells[b.out]&2)};
 }
 const price=(b,j)=>2+((b.key+j*7+b.day*3)%5);
 const airCost=b=>b.depth*(b.bell?2:1)+b.gems;
 const tide=b=>(b.time+1)%3===0;
 const wind=b=>1+((b.key+b.row)%2);
 const forecast=(b,l)=>1+b.wave+(b.key+l*(1+b.variant%2)+b.step)%3;
 function finish(q,g,why){
  const b=q.board;q.phase=g<0?3:1;b.grade=Math.max(0,g);b.log=why;q.log=why;
  if(g>=0&&q.i===8)b.running=false;
 }
 function fight(q,id){
  const b=q.board;if(!p||business(q.j)||p.duel||p.events.length)return false;
  b.fighting=Arts.start(id,'job',b.boost||0,b.wound||0);return b.fighting;
 }
 function afterFight(q,d){
  const b=q.board;b.fighting=false;
  if(d.result!=='won'){finish(q,-1,'这次没能守住阵脚。调整招式后再来。');return}
  if(q.i===2){
   b.wound=Math.max(0,d.hero-d.hp);b.floor++;b.chosen=-1;b.log='守剑人退到一旁，下一层的石门开了。';
   if(b.floor===b.top)finish(q,b.wound<d.hero*.45?2:b.wound<d.hero*.8?1:0,'你拆掉了最后一道剑阵。');
  }else if(q.i===0){b.monster=1;b.seal=1;b.log='水妖潜入江底，露出了货主的腰牌。'}
  else if(q.i===9){b.stars+=2;b.trade=false;b.log='守岛人交出了两枚星砂。';arrive(q)}
 }
 function arrive(q){
  const b=q.board;
  if(b.life<=0)return finish(q,-1,'风暴吹裂了船帆。记得在泉眼停一停。');
  if(b.row===b.arrive&&!b.trade)finish(q,b.stars<2?-1:b.stars>=5&&b.life>=3?2:b.life>=3?1:0,b.stars<2?'星砂不足两枚，云桥没有出现。':'星砂点亮了通往主峰的云桥。');
 }
 function play(q,code,k=0){
  if(!q?.board||q.phase||!canPlay(q)||q.board.fighting||q!==lands()[business(q.j)?'camp':'job']||!Number.isInteger(k)||k<0||k>99)return false;
  const b=q.board,{hard:h,short:s}=b;
  if(code==='abandon'){finish(q,-1,'你收拾好行装，决定换个办法再来。');return true}
  switch(q.i){
   case 0:{
    const n=b.active,x=b.boats[n],limit=b.size+Number(b.haulable&&!!b.net);
    if(code==='lure'&&route(x,5)&&!b.monster&&b.time+2<b.limit){b.time+=2;b.monster=1;b.log='撒下鱼饵，水妖追着鱼群游远了。';return true}
    if(code==='boat'&&k<b.boats.length){b.active=k;return true}
    if(code==='row'&&route(x,k)&&b.time<b.limit){
     if(k===4&&tide(b)&&b.size<3)return false;
     if(b.aboard[n]&&b.box===1&&b.size<3)b.time++;
     if(k===5&&!b.monster&&!b.net)return false;
     if(++b.time>b.limit){finish(q,-1,"拖着沉箱没能赶在涨水前靠岸。");return true}b.pos=k;b.boats[n]=k;
     if(k===4&&b.time%3===0)b.seal=1;
     if(k===6)b.net=1;
     if(k===8){b.ticket=true;b.seal=1}
     b.log='船靠上了'+dock[k]+'。'+(k===6?'船娘借给你一根拖绳。':k===8?'庙祝认得这艘船，交给你一枚腰牌。':'');
    }else if(code==='rescue'&&x===b.stops[n]&&!b.aboard[n]&&!b.rescued[n]&&(h||b.box!==1||limit>=3)){
     b.aboard[n]=1;b.log='人已上船，记得回白芦渡靠岸。'
    }else if(code==='box'&&!h&&x===7&&!b.box&&(!b.aboard[n]||limit>=3)){
     b.box=1;b.log='沉箱绑好了，占两个位置。';
    }else if(code==='unload'&&x===3&&(b.aboard[n]||b.box===1)){
     if(b.box===1){b.box=2;if(!b.aboard[n])b.prepaid=true}
     if(b.aboard[n]){b.aboard[n]=0;b.rescued[n]=1}
     b.log='人和货都已安置妥当。';
     if(!b.rescued.every(Boolean)&&b.time>=b.limit&&!b.boats.some((v,j)=>v===3&&b.aboard[j]))finish(q,-1,'涨水封了渡口。');else if(b.rescued.every(Boolean))finish(q,b.time<=b.limit-2&&(h||b.box===2||b.seal)?2:b.time<b.limit?1:0,'渡口响起了报平安的钟声。'+(b.prepaid?'先运回沉箱，宗门额外得到两份木材。':'')+(b.box===2&&!business(q.j)?'船工送来分潮珠，已有的可以换成精铁。':''));
    }else if(code==='wait'&&b.time<b.limit)b.time++;
    else if(code==='beast'&&route(x,5)&&!b.monster&&!business(q.j))return fight(q,13);
    else return false;
    if(!q.phase&&b.time>=b.limit&&!b.boats.some((v,j)=>v===3&&b.aboard[j]))finish(q,-1,'涨水封了渡口。下次先把人送上岸吧。');
    break;
   }
   case 1:{
    if(code==='spin'&&k<9){b.cells[k]=rotate(b.cells[k]);b.ticks++;b.log=current(b).open?'水已流到出口，可以启动矿车。':'铜管转过了四分之一圈。'}
    else if(code==='drain'&&!b.drained&&current(b).open){b.drained=true;b.steam--;b.log='积水已经排空。井口的人看清了路。'}
    else if(code==='lever'&&k<2){b.lever=k;return true}
    else if(code==='send'&&current(b).open){
     b.steam--;
     if(b.lever===b.cart%2){b.cart++;b.log='矿车顺利出井。记得换到另一条轨道。'}
     else b.log='矿车走错轨道，白白耗了一股蒸汽。';
     if(b.cart>=b.haul)finish(q,b.drained&&b.ticks<=17?2:b.steam>0?1:0,'最后一辆矿车驶出了井口。');
    }else return false;
    if(!q.phase&&(b.steam<=0||b.ticks>b.limit))finish(q,-1,'锅炉熄火了。先接通管路，再切换轨道。');break;
   }
   case 2:{
    if(code==='buff'&&k<3&&b.chosen<0){
     b.chosen=k;if(k===0)b.boost+=2;if(k===1){b.wound=0;b.life=175+b.aid*10}if(k===2)b.boost++;
     b.log=['剑气多穿一层石甲。','伤口愈合了。','入阵时自带剑意。'][k];
    }else if(code==='duel'&&b.chosen>=0&&!business(q.j)){
     if(!fight(q,h&&b.floor===b.top-1?14:12))return false;
     if(b.chosen===2)p.duel.sword=3;
    }else if(code==='leave'&&b.floor)finish(q,0,'你封存了已得的剑谱，平安下塔。');
    else if(code==='spar'&&business(q.j)&&b.chosen>=0&&k<3){
     const counter=(b.key+b.stance)%3;const good=k===(counter+1)%3;
     b.enemy-=(good?70:18)+b.boost*5;b.life-=good?6:53;b.stance++;
     if(b.life<=0)finish(q,-1,'弟子守不住剑阵，先退了回来。');
     else if(b.enemy<=0){b.floor++;b.enemy=120;b.chosen=-1;if(b.floor===b.top)finish(q,b.life>100?2:1,'弟子过了剑阵。')}
    }else return false;
    break;
   }
   case 3:{
    if(code==='crop'&&k<4){b.crop=k;return true}
    if(code==='plant'&&k<9){
     const old=b.field[k];if(old===b.crop)return false;
     if(old===3)b.water++;else if(old<2)b.seeds++;
     if(b.crop===3&&!b.water||b.crop<2&&!b.seeds){if(old===3)b.water--;else if(old<2)b.seeds--;return false}
     if(b.crop===3)b.water--;else if(b.crop<2)b.seeds--;
     b.field[k]=b.crop;
    }else if(code==='season'){
     let rice=0,herbs=0,hybrid=0;
     const vacant=b.field.includes(2);
     for(let j=0;j<9;j++){
      const crop=b.field[j];if(crop>=2||j===b.blight)continue;
      const near=b.field.filter((_,i)=>route(j,i)),wet=near.includes(3);
      if(!wet&&b.season%2===1)continue;
      if(crop===0)rice+=wet?2:1;
      if(crop===1){herbs++;if(wet&&near.includes(0))hybrid++}
     }
     b.rice+=rice;b.herbs+=herbs;b.hybrid+=hybrid;
     b.seeds+=Math.min(6,Math.floor((rice+herbs)/2)+hybrid);
     b.field=b.field.map(v=>v===3?3:2);
     b.season++;b.blight=(b.blight+4)%9;
     b.log='收回 '+rice+' 袋稻米、'+herbs+' 束药草，育成 '+hybrid+' 株异种。';
     if(!b.seeds||b.season>=b.years){
      const ok=b.seeds&&vacant&&b.rice>=b.goal&&b.herbs>=b.years-1;
      finish(q,!ok?-1:b.hybrid>=b.years-1&&b.rice>b.goal?2:b.hybrid?1:0,ok?'你给来年留下了种子和闲田。':'收成、药材、种子和闲田要同时够用。');
     }
    }else return false;
    break;
   }
   case 4:{
    if(code==='sink'&&b.depth<b.deep&&k<2&&(!k||(b.pearls||0)+b.gems<3)){
     b.depth++;b.air-=k?2:1;if(k)b.gems++;
     if(b.depth===b.reef&&!k&&!b.rope)b.air-=2;
     b.log=k?'从洞里带出一枚珍珠。珍珠会让你浮得更慢。':'顺着岩壁下潜了一层。';
    }else if(code==='rope'&&!b.rope&&b.depth<b.reef){b.rope=1;b.air--;b.log='导绳拴好了，过暗礁不会迷路。'}
    else if(code==='vent'&&b.vent&&b.depth===2&&!h){b.vent=0;b.air+=4}
    else if(code==='pilot'&&!b.guide&&b.depth===b.deep-1){b.guide=1;b.log='领航人替你指明了沉钟的位置。'}
    else if(code==='tow'&&b.guide&&b.depth===b.deep&&!b.bell){b.bell=1;b.log='钟已挂上拖索，上浮每层要多一口气。'}
    else if(code==='drop'&&b.gems)b.gems--;
    else if(code==='rise'&&b.depth){
     b.air-=1+b.bell+b.gems;b.pearls=(b.pearls||0)+b.gems;b.gems=0;
     if(!--b.depth&&b.air>=0)finish(q,b.bell?b.air>=5?2:b.air>=2?1:0:-1,b.bell?'沉钟重新露出了水面。'+(b.pearls?'另带回了 '+b.pearls+' 份珠母。':''):'未能拖回沉钟，先回岸休息。');
    }else return false;
    if(b.air<0)finish(q,-1,'余气耗尽，接应的船工把你拉回了水面。');break;
   }
   case 5:{
    const id=b.tickets[b.sold],v=price(b,k);
    if(code==='buy'&&k<3&&b.cash>=v&&sum(b.stock)<b.capacity){b.cash-=v;b.stock[k]++;b.log='买进一箱'+goods[k]+'。'}
    else if(code==='sell'&&k<3&&b.stock[k]){b.cash+=v-1;b.stock[k]--;b.log='扣除一文摊钱，已收货款。'}
    else if(code==='loan'&&b.credit>=6){b.credit-=6;b.cash+=6;b.debt+=7}
    else if(code==='repay'&&b.debt&&b.cash>=b.debt){b.cash-=b.debt;b.debt=0}
    else if(code==='auction'&&b.bid===0&&sum(b.stock)<b.capacity&&k<=8&&k>=2&&b.cash>=k){
     b.bid=1;
     if(k>=2+(b.key+b.day)%4){b.cash-=k;b.stock[id]++;b.log='竞得一箱'+goods[id]+'。'}
     else b.log='行商出价更高。你保留了现钱。';
    }
    else if(code==='deliver'&&b.stock[id]>=2){
     b.stock[id]-=2;b.cash+=14;b.sold++;b.log='两箱货已交付，收了十四文。';
     if(b.sold===b.tickets.length){
      b.cash-=b.debt;b.debt=0;
      finish(q,b.cash<0?-1:b.cash>=(h?14:20)&&b.day<=b.last-2?2:b.day<b.last?1:0,b.cash<0?'货款不够清偿欠债。':'清完欠款，账上还剩 '+b.cash+' 文。');
     }
    }else if(code!=='market')return false;
    if(['buy','sell','deliver','market','auction'].includes(code)){
     b.day++;if(!q.phase&&b.day>b.last)finish(q,-1,'市集散了，余下的订单没能送到。');
    }
    break;
   }
   case 6:{
    if(code==='contract'&&k<3&&!b.paid[k]){b.active=k;b.pending=-1;return true}
    const j=b.active;if(j<0||b.paid[j])return false;
    if(code==='rewrite'&&!b.release[j]&&b.pending<0){b.release[j]=1;b.spent++;b.log='你用一枚契印划去担保。'}
    else if(code==='offer'&&k<4){
     if(!stakeOK(q,k))return false;b.stake=k;b.pending=j;return true
    }else if(code==='undo'){b.pending=-1;return true}
    else if(code==='sign'&&b.pending===j&&stakeOK(q,b.stake)){
     const fee=b.stake?0:b.due[j];
     if(b.stake===1)p.exp-=4;
     if(b.stake===2){p.limit--;p.cut++}
     if(b.stake===3){const a=Arts.sheet();a.bag.pop()}
     b.spent+=fee;b.proof+=Number(b.stake===0);b.paid[j]=1;
     const other=(j+1)%3,penalty=!b.release[j]&&!b.paid[other];
     if(penalty)b.due[other]+=2;
     b.log=penalty?'担保生效，下一份债多了两枚契印。':'这笔债已经结清。';
     b.pending=b.active=-1;
     if(b.spent>b.budget)finish(q,-1,'契印不够。请在落印前解除连带担保。');
     else if(b.paid.every(Boolean))finish(q,b.proof===3&&b.spent<=11?2:b.proof>=2?1:0,'三份契约都已解开。');
    }else return false;
    break;
   }
   case 7:case 11:{
    const mask=2**b.ids.length-1,l=q.i===7;
    if(code==='who'&&k<b.ids.length){b.who=k;b.asked|=1<<k;return true}
    if(code==='inspect'&&k<b.ids.length){b.read|=1<<k;return true}
    if(code==='assign'&&k<b.ids.length&&(b.read&(1<<k))){
     const arr=l?b.item:b.chosen;
     if(arr.includes(k))arr[arr.indexOf(k)]=-1;arr[b.who]=k;
    }else if(l&&code==='port'&&k<b.ids.length){
     if(b.port.includes(k))b.port[b.port.indexOf(k)]=-1;b.port[b.who]=k;
    }else if(!l&&code==='verify'&&k<3&&b.asked&(1<<b.who)){b.proofs[b.who]=k}
    else if(code==='judge'&&b.read===mask&&b.asked===mask){
     const wrong=b.ids.findIndex((v,i)=>l?b.order[b.item[i]]!==v||b.dest[b.port[i]]!==v:b.order[b.chosen[i]]!==v||b.proofs[i]!==Math.sign(b.votes[i])+1);
     if(wrong<0)finish(q,b.errors===0?2:b.errors===1?1:0,l?'船灯渐远，他们终于回到想去的地方。':'卷上的名字各归其主。');
     else{
      b.errors++;b.who=wrong;b.log='第 '+(wrong+1)+' 位的说法还对不上。再核一遍，已经查到的线索会留下。';
      if(b.errors>=3+b.aid)finish(q,-1,'反复核对未果。重新调查以后再落笔。');
     }
    }else return false;break;
   }
   case 8:{
    if(code==='pause'&&b.running){b.running=false;return true}
    if(code==='start'&&!b.running){b.running=true;return true}
    if(code==='unit'&&!b.running&&k<4){b.selected=k;return true}
    if(code==='station'&&!b.running&&k<6){
     const cost=[0,1,2,3],diff=cost[b.selected]-cost[b.men[k]];
     if(b.stock<diff)return false;b.stock-=diff;b.men[k]=b.selected;return true
    }
    if(code==='jade'&&!b.running&&!b.jade&&b.stock>=1){b.stock--;b.jade=1;b.log='送玉的人已经出发，城门还要再守一阵。'}
    else if(code==='tick'&&(b.running||!b.running&&k===1)){
     for(let l=0;l<2;l++){
      const line=b.men.slice(l*3,l*3+3),slow=line.includes(3)?(forecast(b,l)>=4?4:1):0;
      const dmg=line.filter(v=>v===1).length+2*line.filter(v=>v===2).length;
      b.foes[l]=Math.max(0,b.foes[l]+forecast(b,l)-dmg-slow);
      if(b.foes[l]>0){b.fire[l]-=Math.ceil(b.foes[l]/2);b.foes[l]=Math.floor(b.foes[l]/2)}
     }
     b.step++;
     if(b.fire.some(v=>v<=0)){b.running=false;finish(q,-1,'一处烽火已经熄灭。留下人手照看两路。')}
     else if(b.step===3){
      b.wave++;b.step=0;b.running=false;b.stock+=2;b.log='这一波守住了。援军带来两份补给。';
      if(b.wave===b.end)finish(q,!b.jade?-1:Math.min(...b.fire)>=4?2:Math.min(...b.fire)>=2?1:0,b.jade?'暖玉送到了关外。':'暖玉还在城里，没赶上出关的车。');
     }
    }else return false;
    break;
   }
   case 9:{
    if(code==='anchor'&&b.lock<0&&!b.trade&&k<3){b.lock=k;return true}
    if(code==='sail'&&!b.trade&&k<3&&(Math.abs(b.pos-k)<=1||b.lock===k)){
     const line=drift(b),id=line[k];
     b.trail.push(id);b.row++;b.pos=k;
     b.life--;b.lock=-1;b.log='抵达'+island[id]+'。';
     if(id===0){if(b.cash>=2){b.cash-=2;b.stars+=2;b.log+='花两枚铜筹换了两颗星砂。'}else b.cash++}
     if(id===1)b.stars+=2;
     if(id===2){b.life--;b.stars+=3}
     if(id===3)b.life+=3;
     if(id===4)b.trade=true;
     if(id===5){b.life++;b.cash+=2;b.stars++}
     b.cloud=[(b.key+b.row)%6,(b.key+b.row+2)%6,(b.key+b.row+4)%6];
     arrive(q);
    }else if(code==='parley'&&b.trade){
     if(k===1&&b.cash>=1){b.cash--;b.stars++}
     else if(k!==0)return false;
     b.trade=false;arrive(q);
    }else if(code==='isleFight'&&b.trade&&!business(q.j)){return fight(q,12)}
    else return false;
    break;
   }
   case 10:{
    if(code==='hide'&&b.show)b.show=false;
    else if(code==='star'&&k<4&&!b.show){b.spin[k]=(b.spin[k]+1)%6;b.moves++}
    else if(code==='eye'&&k<4&&!b.show)b.eye=k;
    else if(code==='peek'&&b.clues>0&&!b.show){b.clues--;b.show=true}
    else if(code==='launch'&&!b.show&&b.eye>=0){
     const wrong=b.spin.findIndex((_,j)=>future(b,j)!==b.goal[j]);
     if(wrong<0)finish(q,b.tests===0&&b.clues>0?2:b.tests<2?1:0,'四座星台各归其位，天船穿过迷雾。');
     else{
      b.tests++;b.log='第 '+(wrong+1)+' 座星台对不上。试演不改变当前位置。';
      if(b.tests>=3)finish(q,-1,'天船偏离了航道。先布阵眼，再调星位。')
     }
    }else return false;break;
   }
   default:return false;
  }
  q.turn=Math.min(149,q.turn+1);return true;
 }
 function stakeOK(q,n){
  if(n===0)return true;
  if(!p||business(q.j))return false;
  const a=Arts.sheet();
  return n===1?p.exp>=4:n===2?p.limit-p.age>1:!!a.bag.length&&!a.slots.includes(a.bag.length-1);
 }
 function future(b,k){return (b.spin[k]+(b.eye===k?0:b.period*(k%2?2:1)))%6}
 function drift(b){
  const a=b.cloud.slice(),moves=[0,1,2].filter(j=>j!==b.lock);
  for(let j=0;j<moves.length;j++)a[moves[j]]=b.cloud[moves[(j+wind(b))%moves.length]];
  return a;
 }
 function valid(q){
  const b=q.board;if(b==null)return true;
  if(!Number.isInteger(q.i)||q.i<0||q.i>=12||typeof b!=='object'||typeof b.log!=='string'||typeof b.fighting!=='boolean'||![0,1,2].includes(b.grade))return false;
  const num=n=>Number.isSafeInteger(n)&&n>=-100&&n<=1e7;
  if(!Object.entries(b).every(([k,x])=>k==='log'||typeof x==='boolean'||num(x)||Array.isArray(x)&&x.length<=20&&x.every(num)))return false;
  if(!['key','grade','aid','variant'].every(k=>num(b[k]))||b.key<0||typeof b.hard!=='boolean'||typeof b.short!=='boolean')return false;
  const keys=['active pos size time limit place box','out ticks limit steam cart lever','floor top boost wound chosen enemy life stance','crop season rice herbs seeds blight water goal years hybrid','depth air deep reef gems','cash sold day capacity last debt','active spent proof stake budget pending','who errors read asked','wave step end stock selected jade','lock row life stars cash arrive','eye period tests clues','who errors read asked'][q.i];
  if(!keys.split(' ').every(k=>num(b[k])))return false;
  const vec=(key,n,hi,lo=0)=>Array.isArray(b[key])&&b[key].length===n&&b[key].every(v=>v>=lo&&v<=hi);
  const n=b.hard?3:1,peopleCount=b.short?2:3;
  if(q.phase===0&&q.i===5&&b.sold>=(b.short?1:3))return false;
  if(q.i===6&&(b.stake<0||b.stake>3||b.pending!==-1&&b.pending!==b.active))return false;
  if(q.i===2&&(b.top<1||b.top>3||b.floor<0||b.floor>b.top))return false;
  return [
   ()=>b.active>=0&&b.active<n&&vec('boats',n,8)&&vec('aboard',n,1)&&vec('rescued',n,1)&&vec('stops',n,8)&&(!b.prepaid||b.box===2),
   ()=>vec('cells',9,15)&&vec('target',9,15),
   ()=>vec('deck',3,2),
   ()=>vec('field',9,3),
   ()=>b.depth<=b.deep&&b.deep>0&&b.deep<=6&&(!b.pearls||num(b.pearls)&&b.pearls<=3),
   ()=>b.sold>=0&&b.sold<=(b.short?1:3)&&vec('tickets',b.short?1:3,2)&&vec('stock',3,12),
   ()=>vec('notes',3,2)&&vec('paid',3,1)&&vec('due',3,20,2)&&vec('release',3,1)&&b.active>=-1&&b.active<3,
   ()=>b.who>=0&&b.who<peopleCount&&vec('ids',peopleCount,5)&&vec('order',peopleCount,5)&&vec('dest',peopleCount,5)&&vec('item',peopleCount,2,-1)&&vec('port',peopleCount,2,-1),
   ()=>vec('men',6,3)&&vec('foes',2,30)&&vec('fire',2,9,-20),
   ()=>vec('cloud',3,5)&&vec('trail',b.row,5),
   ()=>vec('spin',4,5)&&vec('goal',4,5),
   ()=>b.who>=0&&b.who<3&&vec('proofs',3,2,-1)&&vec('votes',3,24,-24)&&vec('witness',3,5,-1)&&vec('ids',3,11)&&vec('order',3,11)&&vec('chosen',3,2,-1)
  ][q.i]();
 }
 return {perks,mode,tips,artStyles,dock,crops,goods,island,people,relics,places,lines,names,setup,route,current,rotate,price,airCost,tide,wind,forecast,stakeOK,drift,future,play,afterFight,valid};
})();
