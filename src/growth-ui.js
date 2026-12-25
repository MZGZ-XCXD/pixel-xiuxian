'use strict';
const Hill=(()=>{
 const G=Growth;
 let tabNo=0,choice=3,mode=0,repeat=false;
 const row=t=>'<div class="xrow">'+t+'</div>';
 const line=(a,b)=>'<div class="xline"><b>'+a+'</b><span>'+b+'</span></div>';
 const hint=t=>'<p class="xtip">'+t+'</p>';
 const box=(t,c='')=>'<section class="xcard '+c+'">'+t+'</section>';
 const grid=(n,t,c='')=>'<div class="xgrid '+c+'" style="--cols:'+n+'">'+t+'</div>';
 const pick=(k,t,on)=>btn(k,t,on?'active':'');
 const fields=[['hp','气血'],['atk','攻击'],['magic','法强']];
 const trio=b=>grid(3,fields.map(([k,t])=>'<div><small>'+t+'</small><b>+'+b[k]+'</b></div>').join(''),'growthValues');
 function paceLine(g){
  const v=G.pace(g);
  return '<div class="paceLine">'+line('下次下山的修炼速度',G.formatRate(v.rate))+'</div>';
 }
 function cardStats(n,g){
  const b=G.bonus(n,g),v=G.pace(g);
  const more=v.points>=480?'传承带来的加速已满。':'再攒 '+(48-v.points%48)+' 点，就到下一档。';
  return trio(b)+paceLine(g)+hint('历代归山带回 '+v.home+' / 300 点道痕，八门修习累积 '+v.study+' 点进度，四处扩建投入 '+v.built+' 点道痕。')+
   hint('每一点都能提速。合计每 48 点翻一倍，最多翻十次。'+more+'聚气与聚灵阵另加 '+b.exp+'%，已计入上面的速度。')+
   hint('下山时灵力增加 '+b.mp+' 点，寿元延长 '+b.years+' 年，破境率提高 '+b.rate+' 个百分点。');
 }
 function result(e){
  const r=e.growth;if(!r)return '';
  const gains=r.delta.map((n,i)=>n?G.names[i]+' +'+n+' 点'+(Math.floor(r.to[i]/8)>Math.floor((r.to[i]-n)/8)?'，升至 '+Math.floor(r.to[i]/8)+' 级':''):'').filter(Boolean);
  const total=G.bonus(e.no,{xp:r.to,build:[0,0,0,0]});
  const speeds=r.startRate&&r.nextRate?'<div class="paceLine">'+line('修炼速度',G.formatRate(r.startRate)+' → '+G.formatRate(r.nextRate))+'</div>':'';
  const change=grid(3,fields.map(([k,t])=>'<div><small>'+t+(r[k]?' +'+r[k]:'')+'</small><b>'+(total[k]-r[k])+' → '+total[k]+'</b></div>').join(''),'growthValues');
  return '<div class="xp growthResult">'+box(line('下山加成 · 归山前后','第 '+e.no+' 次归山')+change+speeds+
   (gains.length?'<p class="goldline">'+gains.join('。')+'。</p>':'')+
   hint('试炼胜了 '+r.won+' 场，获得 '+Math.min(3,r.won>>1)+' 点修习进度。'+(r.asc?'飞升再得 6 点。':'')+(r.road?'山河历练再得 '+r.road+' 点。':'')+(r.spent?'自动投入了 '+r.spent+' 点道痕。':'')+(r.overflow?'修习已满，余下进度换成了 '+r.overflow+' 份星髓。':''))+
   line('本世最高战力 '+r.power,'最高伤害 '+r.damage),'growthHero')+'</div>';
 }
 function intro(){
  const g=G.get(),b=G.bonus(S.count,g),items=g.relics.filter((r,i)=>r&&g.wear[i]).map(r=>Arts.forgeNames[r.kind]);
  return '<div class="heritage">'+line('历代传承 · '+S.count+' 世',btn('gOpen:0','查看修习'))+trio(b)+paceLine(g)+
   (items.length?line(items.join('、'),btn('gOpen:3','选传世装备')):'')+'</div>';
 }
 function training(g){
  const i=choice,x=g.xp[i],l=G.skill(i),need=8-x%8,limit=480-x;
  const purchase=n=>btn('gInvest:'+n,'投入 '+n+' 点',n===need?'primary':'',n<=S.res[2]);
  const status=g.focus===i,next=Math.min(60,5*(1+Math.floor(l/5)));
  const options=G.names.map((name,k)=>pick('gSelect:'+k,'<b>'+name+'</b><small>'+G.skill(k)+' 级'+(g.focus===k?' · 主修':'')+'</small>',i===k)).join('');
  const points=[...new Set([need,Math.min(40,limit),Math.min(limit,S.res[2])].filter(n=>n>0))].sort((a,b)=>a-b);
  return box(line('第 '+(S.count+1+(p?1:0))+' 世的额外加成','道痕 '+S.res[2])+cardStats(S.count,g)+
    (p?hint('这次下山的加成已经定好。现在投入道痕，下次转世时生效。'):''),'growthHero')+
   grid(4,options,'growthPaths')+
   box(line(G.names[i]+' · '+l+' 级',limit?(x%8)+' / 8 点':'已修满')+
    '<div class="xbar"><i style="width:'+(limit?(x%8)*12.5:100)+'%"></i></div>'+
    '<p>'+G.levelsDetail(i,l)+'</p>'+
    (limit?hint('练到 '+next+' 级还差 '+(8*next-x)+' 点。'+G.levelsDetail(i,next))+row(points.map(purchase).join('')+(!status?btn('gFocus','改为主修'):'')):'')+
    hint('每点道痕换一点进度。每 8 点升一级，每门可修到 60 级。')+
    line('归山主修 · '+G.names[g.focus],btn('gAuto',g.auto?'停止自动投入':'开启自动投入',g.auto?'active':''))+
    hint('每世飞升得 6 点，九场年龄试炼每胜两场得 1 点，最多 3 点。山河故事每世首次大捷和办完一回各得 1 点。主修满级后顺次转入下一门。开启自动投入后，归山时保留 72 点道痕，多余的用来修主修，修满即停。'))+
   hint('每结束一世都会增加下一世的基础气血，攻击和法强随世数逐渐提高。即使这一世没能飞升，也能留下这份积累。');
 }
 function stock(g){
  return grid(4,G.stones.map((s,i)=>'<div><small>'+s+'</small><b>'+g.stores[i]+'</b></div>').join(''),'growthValues');
 }
 function construction(g){
  const [a,b,c,d]=g.build;
  const titles=['每十分钟可采灵砂 '+G.output(0)+' 份。','每十分钟可采玄铁 '+G.output(1)+' 份。每三级，下山多带一份精铁。','每级多得 2% 行程修为。每四级，凝炼时多得一份灵晶。','每级增加 4 点开场护盾。挑战时每级提高 3% 伤害，并减轻敌人的攻击。'];
  const todo=['先修好祖师殿。','先开辟灵脉。','先开采玄铁矿。','先把聚灵阵升到二级。'];
  return box(line('宗门 '+G.school(g)+' 级','木材 '+S.res[0]+' · 青石 '+S.res[1]+' · 道痕 '+S.res[2])+stock(g)+paceLine(g)+
   hint('用在这四处的道痕也能提高后人的修炼速度。每扩建四级，宗门升一级。下山时每升一级多带 1 两银子。矿场和灵脉按宗门离线时限生产，也可以立刻派人采集。'),'growthHero')+
   row(btn('gMill:0','采集一轮 · 4 木材、2 青石','',a>0&&affordable([4,2,0]))+
   btn('gMill:1','炼 '+(1+Math.floor(c/4))+' 份灵晶','',b>0&&g.stores[0]>=6&&g.stores[1]>=4)+
   btn('gMill:2','修炼塔传功 +'+(2+Math.floor(d/3))+' 点','',d>0&&g.stores[2]>=2))+
   hint('凝炼一次需要 6 份灵砂和 4 份玄铁。传功一次消耗 2 份灵晶，增加主修进度。')+
   grid(2,G.sites.map((s,i)=>{
    const n=g.build[i],bill=G.receipt(i);
    const fee=bill?[...bill.base,...bill.mats].map((v,j)=>v?v+' '+['木材','青石','道痕',...G.stones][j]:'').filter(Boolean).join('、'):'';
    return box(line(s,n?n+' 级 · '+['初建','扩建','大成','圆满'][Math.floor(n/4)]:'待建')+'<p>'+titles[i]+'</p>'+
     (!bill?'已至最高级。':!G.allowed(i)?hint(todo[i])+(i===0?btn('all','前往营造'):''):hint(fee)+btn('gBuild:'+i,n?'升至 '+(n+1)+' 级':'动工','wide',G.canPay(bill))));
   }).join(''),'tiles');
 }
 function disciples(g){
  return stock(g)+hint('每人只能当一份差。调任时会交还原来的差事。资质和境界越高，每轮带回的材料越多。弟子每随你过一世，学业加一点，最多六点。赐一份灵晶相当于两点学业，合计每五点提升一境。')+
   grid(2,D.pupils.map(([name],i)=>{
    const m=member(i),place=g.work.indexOf(i),lv=G.realm(i);
    if(!m)return box(line(name,'资质 '+G.aptitude(i))+btn('gEnroll:'+i,'收入门下','wide',lineage().members.length<S.count+1));
    return box(line(name,G.realms[lv]+' · 资质 '+G.aptitude(i))+
     hint('现任职于'+(place>=0?G.sites[place]:m.post>=0?D.buildings[m.post+1][0]:'山门')+'。派往灵脉或矿场，每轮多得 '+Math.ceil(G.aptitude(i)*(1+lv)/60)+' 份。')+
     row([0,1].map(j=>btn('gWork:'+(i*2+j),place===j?'卸任':G.sites[j],place===j?'active':'',g.build[j]>0)).join('')+
     btn('gTeach:'+i,lv===6?'修为已满':'赐灵晶 · 1','',lv<6&&g.stores[2]>0)));
   }).join(''),'tiles')+btn('academy','去传道院安排其他差事','wide');
 }
 function relics(g){
  return hint('在百宝阁花 3 点道痕，便能把一件装备交给后人。兵器、防具各留一件，每世可带两件下山。后人带走的是副本。改造后要重新传世，才能更新库里的原件。')+
   grid(2,g.relics.map((o,j)=>o?box(line(Arts.forgeNames[o.kind],rr[o.quality]+'品 · '+Affix.lines(o).length+' 条')+
    hint(Affix.lines(o).map(t=>Affix.describe(o,t)).join('<br>'))+
    hint(G.series[o.kind%4]+'套 · 温养 '+o.lv+' 级，精炼 '+o.refined+' 级。')+
    btn('gWear:'+j,g.wear[j]?'下次带走 · 点击收起':'下次带走',g.wear[j]?'active':'')):box(['尚未留下兵器。','尚未留下防具。'][j])).join(''),'tiles')+
    '<h3>两件同系即可成套</h3>'+G.sets.map((s,i)=>line(G.series[i],s)).join('')+
    hint('橙品及以上的兵器首轮增伤 18%，防具开场多 60 点护盾。红品兵器对破甲目标再增伤 20%，红品防具每轮额外恢复 12 点气血。')+
    (p&&!p.duel&&!p.events.length?btn('gForge','前往百宝阁','primary wide'):'');
 }
 function records(g){
  return box(line('最高战力 '+g.peak,'最高伤害 '+g.blow)+line('通天塔 '+g.floor+' 层','斗法胜场 '+g.victories)+
   hint('战力综合估算攻防、气血、灵力、闪避、回复和斗法词条。修炼与破境词条另算。最高伤害记录一次出手的总伤害。演武场切磋不计入。'),'growthHero')+
   (Object.keys(g.bests).length?Object.entries(g.bests).reverse().map(([key,val])=>{
    const [t,m]=key.split('_');return line((t[0]==='B'?G.bosses[+t.slice(1)-1]:'通天塔第 '+t.slice(1)+' 层')+' · '+G.modes[m],val+' 轮');
   }).join(''):hint('下山后去通天塔挑战，打赢后会在这里记下最快回合。'));
 }
 function open(){
  const g=G.get();return ['宗门修习','<div class="xp growUI">'+grid(5,['修习','扩建','弟子','传世','战绩'].map((s,j)=>pick('gOpen:'+j,s,j===tabNo)).join(''),'growthSwitch')+
    [training,construction,disciples,relics,records][tabNo](g)+'</div>'];
 }
 function command(a,i){
  const g=G.get();if(p?.duel){toast('先打完这场，再回来修习吧。');return}if(S.end||panel==='event')return;
  if(a==='gOpen'){
   if(panel!=='growth')choice=g.focus;
   tabNo=i;panel='growth';
  }else if(panel==='growth'){
   if(a==='gForge'){panel='';page='life';commandForge();return}
   if(a==='gSelect')choice=i;
   if(a==='gFocus'){g.focus=choice;toast('往后主修'+G.names[choice]+'。')}
   if(a==='gAuto')g.auto=!g.auto;
   if(a==='gInvest'){
    const n=G.train(choice,i);toast(n?'投入 '+n+' 点道痕，'+G.names[choice]+'已到 '+G.skill(choice)+' 级。':'道痕不够。');
   }
   if(a==='gBuild'&&G.expand(i))toast(G.sites[i]+'已升到 '+g.build[i]+' 级。');
   if(a==='gMill'&&G.mill(i))toast(['材料已入库。','炼好的灵晶已入库。','传功完成，修习进度增加了。'][i]);
   if(a==='gWork')G.assignJob(i>>1,i%2);
   if(a==='gTeach')G.teach(i);
   if(a==='gEnroll')enroll(i);
   if(a==='gWear')g.wear[i]=!g.wear[i];
  }
  save();render();if(a==='gOpen')root.querySelector('.growth .inside').scrollTop=0;
  guide.draw(a);
 }
 function commandForge(){Adventure.reset();Adventure.command('xforge',0)}
 function summary(){
  const g=G.get(),score=G.tally();
  return '<div class="powerRow">'+btn('gOpen:0','宗门修习　·　战力 '+score)+btn('xtower','通天塔　·　第 '+(g.floor+1)+' 层')+'</div>';
 }
 function extras(o,i){
  const g=G.get(),w=g.relics[o.kind>>2],a=Arts.sheet(),n=o.refined||0;
  return line(G.series[o.kind%4]+'套','精炼 '+n+' / 5')+hint(G.sets[o.kind%4])+
   (w?hint('传世库已有「'+Arts.forgeNames[w.kind]+'」。再次传世会替换它。'):'')+
   row(btn('xhone:'+i,'精炼 +5 · '+(2+n)+' 精铁','',n<5&&a.iron>=n+2)+
    btn('xalign:'+i,'改铸'+G.series[(o.kind+1)%4]+' · 3 精铁','',a.iron>=3)+
    btn('xkeep:'+i,(w?'替换传世':'留给后人')+' · 3 道痕','',S.res[2]>=3));
 }
 function feats(d){
  if(!d.strikes)return '';
  return '<div class="blow">'+(d.impact?'<span class="impact">'+(d.lastCrit?'暴击 ':'伤害 ')+d.impact+'</span>':'')+(d.chain>1?'<b>'+d.chain+' 连击</b> ':'')+
   '累计伤害 '+d.dealt+'　最高 '+d.high+'　暴击 '+(d.crits||0)+' 次</div>';
 }
 function tower(){
  const g=G.get(),n=g.floor+1,fee=G.sealPrice(),score=G.tally();
  function fight(k,f=n){
   const q=G.challenge(k,mode,f),past=g.bests[q.key],clear=k?p.bossLoot?.includes(k):f<n;
   const drop=Math.floor((k?5+k*2:3+Math.floor(f/5)+(q.boss?2:0))*G.mult[mode]);
   return box(line(q.title,past?'最快 '+past+' 轮':q.boss?'首领亲自应战':'可以自动出招')+
    '<p>'+Arts.foeNames[q.id]+' · 气血 '+q.hp+' · '+rankName(q.rank)+'</p>'+
    hint(G.traits[q.type]+(k&&!clear?Alchemy.spoils({result:'won',tower:{k}}):''))+btn('xclimb:'+(k||-f),(clear?'重战 · 只记用时':'挑战 · 星髓 '+drop+'、精铁 '+(1+mode)),'wide'+(clear?'':' primary')));
  }
  return box(line('通天塔 · 已过 '+g.floor+' 层','本世战力 '+score)+
   line('星髓 '+g.stores[3]+' 份','镇妖印 '+g.seal+' 级')+
   row(btn('xseal','强化镇妖印 · '+fee+' 星髓','',g.stores[3]>=fee)+btn('gOpen:4','查战绩'))+
   hint('镇妖印和修炼塔让挑战伤害提高 '+G.strength()+'%，受到的伤害降至原来的 '+Math.round(10000/(100+G.strength()))+'%。镇妖印每级再提高 8 个百分点的伤害加成。'),'growthHero')+
   grid(3,G.modes.map((t,k)=>pick('xmode:'+k,t+' · '+G.mult[k]+' 倍',mode===k)).join(''),'difficulty')+
   hint('难度每提高一档，敌人气血与攻击提高 25%。每层首次通关可领星髓，每五层有首领。天涯三妖各自每世可领一次。切换难度不能重复领奖。失败不受伤，不耗年岁，用掉的灵草不会退还。')+
   fight(0)+(n>1?row(btn('xrepeat',repeat?'收起旧层':'重战已过的楼层')):'')+
   (repeat&&n>1?'<div class="oldFloors">'+Array.from({length:n-1},(_,i)=>btn('xclimb:-'+(i+1),'第 '+(i+1)+' 层')).join('')+'</div>':'')+
   '<h3 class="towerBosses">天涯三妖</h3>'+grid(3,G.bosses.map((_,i)=>fight(i+1)).join(''),'tiles');
 }
 function outcome(d){
  const {drop,turns,better,q}=G.reward(d);
  if(d.result!=='won')return '挑战到此为止。没有领到奖励，也不用养伤。';
  return (better?'这一战只用了 '+turns+' 轮，创下了新纪录！':'这一战用了 '+turns+' 轮。')+
   (drop?'获得 '+drop+' 份星髓和 '+(1+q.diff)+' 份精铁。':'这场的奖励已经领过了。');
 }
 function extra(op,i){
  if(op==='mode')mode=i;
  if(op==='repeat')repeat=!repeat;
  if(op==='climb')G.climb(Math.max(0,i),mode,-i);
  if(op==='seal'&&G.temper())toast('镇妖印升到 '+G.get().seal+' 级了。');
  if(['keep','hone','align'].includes(op)&&G.treasure(op,i))toast({keep:'传世装备已入库，下一世可以带走。',hone:'精炼成功。',align:'改铸成功。'}[op]);
 }
 return {result,intro,open,command,summary,extras,feats,tower,outcome,extra,get tab(){return tabNo},reset:()=>{mode=0;repeat=false}};
})();
