'use strict';
const Adventure=(()=>{
 let editing=-1;
 let view='',selected=0,automatic=false,lastTick=0,confirmExit=false;
 const A=Arts,W=World;
 const tag=(s,c='')=>'<span class="token '+c+'">'+s+'</span>';
 const line=(l,r)=>'<div class="xline"><b>'+l+'</b><span>'+r+'</span></div>';
 const card=(s,c='')=>'<section class="xcard '+c+'">'+s+'</section>';
 const row=(s,c='')=>'<div class="xrow '+c+'">'+s+'</div>';
 const grid=(s,n=3,c='')=>'<div class="xgrid '+c+'" style="--cols:'+n+'">'+s+'</div>';
 const tip=s=>'<p class="xtip">'+s+'</p>';
 const small=(t,s)=>'<b>'+t+'</b><small>'+s+'</small>';
 const bar=(n,m,c)=>'<div class="xbar '+c+'"><i style="width:'+Math.max(0,Math.min(100,n/m*100))+'%"></i></div>';
 function picture(id,body,c=''){
  const title=id==='duel'?'演武场':D.art.find(a=>a[0]===id)?.[1]||picName(id);
  return '<section class="arenaArt artSpread '+c+'">'+Gallery.image(id,title,'',id==='duel'?'arenaView':'')+'<div>'+body+'</div></section>';
 }
 const wrap=(body,c='')=>'<main class="scroll"><section class="frame xp '+c+'">'+body+'</section></main>';
 const action=(code,title,ok=true,c='')=>btn('x'+code,title,c,ok);
 const main=(code,title,ok=true)=>action(code,title,ok,'primary');
 const board=(code,k,title,ok=true,c='')=>btn('z'+code+':'+k,title,c,ok);
 const hot=(code,k,title,ok=true)=>board(code,k,title,ok,'primary');
 const active=x=>x?'active':'';
 const num=(x)=>x>0?'+'+x:String(x);

 const statList=h=>grid([['气血',h.hp],['灵力',h.mp],['攻击',h.atk],['法强',h.magic],['防御',h.def],['灵抗',h.res],['身法',h.speed],['神识',h.mind],['暴击',h.crit+'%'],['暴击伤害',h.force+'%'],['闪避',h.dodge+'%'],['回春',h.regen]].map(([name,v])=>'<div><small>'+name+'</small><b>'+v+'</b></div>').join(''),5,'attributes');
 function inscribe(g,j,iron){
  const lines=Affix.lines(g);
  return '<div class="inscriptions">'+lines.map((t,n)=>{
   const code=j*10+n,open=editing===code;
   const locked=g.locks?.includes(n);
   const change=btn('vLock:'+code,locked?'解锁':'锁定')+action('inscribe:'+code,open?'收起':'更换',!locked,active(open));
   let html='<div class="insLine"><span>'+Affix.describe(g,t)+'</span>'+change+'</div>';
   if(open&&!locked){
    const list=indices(A.mods).filter(id=>!lines.some(row=>row[0]===id));
    html+='<div class="insChoices">'+tip('将替换「'+A.mods[t[0]]+'」。选中下方一项就会花 1 份精铁，其余词条和成色不变。')+
     grid(list.map(id=>action('refine:'+(code*100+id),Affix.describe(g,[id,t[1]<0?100:t[1]]),iron>0)).join(''),2)+
     (iron?'':tip('精铁不足。可用 3 两银子买一份精铁。'))+'</div>';
   }
   return html;
  }).join('')+'</div>';
 }
 function clanHint(a){
  if(a.feud)return '追兵已至';
  if(!Wander.solo())return '门派声望';
  const n=Wander.invites().length,h=Wander.points(Wander.data());
  return n?n+' 封拜师帖':h?h+' 点心得':p.rank>=9?'拜师 · 悟道':p.age>=31?'登门拜师':'门派声望';
 }
 function invitationList(){
  const letters=Wander.invites();
  if(!letters.length)return '';
  return card(line('送到手中的拜师帖',letters.length+' 封')+
   letters.map(k=>line(D.schools[k][0],Wander.hostile(k)?'先了结恩怨':btn('applySchool:'+k,'查看请帖','primary'))).join('')+
   tip('收到请帖就能免去声望要求。只要还没拜师，信就留在这里。'),'letters active');
 }
 function roaming(){
  const w=Wander.data(),left=Wander.points(w);
  const bonus=['云游每年多得 1 点基础修为。','突破大境界的胜算提高 3 个百分点。','斗法时招式伤害提高 8%。'];
  return card(line('散修悟道','可用心得 '+left+' 点')+
   tip('在一地累计云游三年可得 1 点心得，每地一次。每花 1 点练一层，每门最多两层。拜师后这些本事就不再生效。')+
   grid(D.regions.map((name,k)=>'<span class="'+(w.years[k]===3?'travelled':'')+'">'+name+' '+(w.years[k]===3?'✓':w.years[k]+'/3')+'</span>').join(''),3,'roamPlaces')+
   grid(Wander.paths.map((name,k)=>action('wild:'+k,small(name+' '+w.skill[k]+'/2',bonus[k]),left>0&&w.skill[k]<2)).join(''),3,'roamSkills'),'wanderStudy');
 }
 function schoolButton(k){
  if(!Wander.solo())return '';
  const reason=Wander.reason(k),invited=Wander.invites().includes(k);
  return (reason?tip(reason):tip('师门差事是在'+D.schools[k][2]+'三年。'))+
   btn('applySchool:'+k,invited?'查看拜师帖':'申请拜师','wide'+(reason?'':' primary'),!reason);
 }
 function dock(){
  const a=A.sheet();
  return grid([['study','功法招式','配招 · '+a.bar.length+'/6'],['forge','百宝阁','精铁 '+a.iron],['clans','江湖',clanHint(a)],['train','演武场','试招切磋']].map(([k,t,l])=>action(k,small(t,l))).join(''),4,'practice');
 }
 function menu(){
  const a=A.sheet(),stats=A.stats(),lib=A.selected(),f=A.family(a.main);
  let body=grid(['study','forge','clans','train','tower'].map((t,i)=>action(t,['功法招式','百宝阁','江湖','演武场','通天塔'][i],true,active(view===t))).join(''),5,'barTabs')+
   row(action('back','‹ 回去修行')+(['tower','forge','clans'].includes(view)?guide.askButton():'')+tag('银两 '+p.money)+tag('精铁 '+a.iron)+tag('本世胜场 '+a.wins));
  if(view==='tower'){body+=Hill.tower()}
  else if(view==='study'){
   body+=btn('vOpen:0','参悟新卷 · 常驻心法','wide')+picture('TE'+(1+Math.min(5,f)),tag(A.schools[f])+'<h2>'+(a.main<0?'散修 · 自学成才':D.spells[a.main][0])+'</h2>主修一门，辅修两门。随时可以改。')+statList(stats);
   const list=p.spells.map(i=>{
    const n=A.level(i),on=lib.includes(i),progress=(a.exp[i]*200+(a.insight?.[i]||0))/200;
    return card(line(item('spells',i),tag(A.levels[n])+' '+progress+'/10')+'<p>'+D.spells[i][2]+'</p>'+tip(spellLine(i))+(Practices.ids.includes(i)?row(action('toggleBook:'+i,Practices.text(i),i!==12||!p.done.includes('borrow'),Practices.active(i)?'active':''),'bookSwitch'):'')+row(action('main:'+i,a.main===i?'当前主修':'设为主修',a.main!==i,active(a.main===i))+action('sub:'+i,a.sub.includes(i)?'卸下辅修':'设为辅修',a.main!==i&&(on||a.sub.length<2),active(a.sub.includes(i)))));
   }).join('');
   body+='<h3>修行中的功法</h3>'+tip('本世学到的功法照常影响修炼。参战的三卷还会提供额外本领。斗法得胜或办妥山河差事，主修和辅修的熟练度各增加 '+(1+Potential.value(p.wit)/100)+' 点。不足一点的部分会留到下次。熟练度达到 1、3、6、10 时进阶，每阶各加三点攻击和法强。主修小成后，本门第一招的冷却少一轮。大成时开场多一层本门蓄力，圆满时第二招伤害提高两成。出神入化后若留下传承，后人带它下山便从小成练起。')+
    (list?grid(list,2,'tiles'):card('还没有学过功法。二十岁有游师传艺，此后还能拜入门派。先用下方的基础招式就能对敌。'));
   body+='<h3>随身招式　'+a.bar.length+'/6</h3>'+tip('基础的拔剑斩和固守一直可用。更换主修时会带上本门招式，失去师承的招式暂时收起。')+
    grid(A.skills().map(k=>{const [name,cost,,text]=A.moves[k],cd=A.waitTime(k),on=a.bar.includes(k);return action('slot:'+k,small((on?'✓ ':'')+name+' · '+cost+' 灵力',text+(cd?' 冷却 '+cd+' 轮。':'')),on||a.bar.length<6,active(on))}).join(''),2,'tiles');
   body+='<h3>门派绝学</h3>'+grid(A.schools.slice(0,6).map((s,f)=>card('<b>'+D.schools[f][0]+'</b><p>'+(f?[A.moves[5+f*2][0],A.moves[6+f*2][0]].join(' · '):'御剑术 · 万剑归宗')+'</p><small>拜入本派或装入该派功法即可习得。</small>')).join(''),2,'tiles');
  }else if(view==='forge'){
   body+=btn('vOpen:1','配饰、套装与传世宝物','wide')+picture('land1_0',tag('工坊')+'<h2>百宝阁</h2>铁匠说：“刃口卷了，带回来我再替你磨。”')+statList(stats)+
   row(main('make:0','锻打兵器 · 2 精铁',a.iron>=2&&a.bag.length<18)+main('make:1','缝制防具 · 2 精铁',a.iron>=2&&a.bag.length<18)+action('smelt','买精铁 · 3 两',p.money>=3));
   body+=line('战力 '+Growth.tally(),btn('gOpen:3','传世库 · 道痕 '+S.res[2]))+tip((Growth.equipInfo(a).pair>=0?'已穿齐'+Growth.series[Growth.equipInfo(a).pair]+'套装。':'同系兵器与防具一起穿戴即可激活套装。')+'锁定词条可防止误换或拆解。点「更换」先看数值。同一件装备不会出现重复词条。白、绿、蓝、紫、橙、红品依次有 1、1～2、2、2～3、3～4、4～5 条。温养两次后可升阶。行囊最多放十八件。')+
    grid(a.bag.map((g,j)=>{
     const kind=Math.floor(g.kind/4),on=a.slots[kind]===j,prev=a.bag[a.slots[kind]],val=Growth.value;
     return card(line('<b class="q'+g.quality+'">'+rr[g.quality]+' · '+A.forgeNames[g.kind]+'</b>',Affix.lines(g).length+' 条 · 温养 '+g.lv)+
      (g.quality>=4?tip(kind?'开场护盾 +60。'+(g.quality===5?'每轮额外恢复 12 点气血。':''):'首轮增伤 18%。'+(g.quality===5?'对已破甲的目标再增伤 20%。':'')):'')+
      '<p>'+['基础攻击与法强','基础防御与灵抗'][kind]+' +'+val(g)+(on?'　已穿戴':'　基础值变化 '+num(val(g)-val(prev)))+'。</p>'+
      inscribe(g,j,a.iron)+
      row(action('wear:'+j,on?'已穿戴':'换上',!on)+action('temper:'+j,'温养 · 2 铁',g.lv<3&&a.iron>=2)+action('raise:'+j,'升阶 · 4 铁',g.lv>=2&&g.quality<5&&a.iron>=4)+action('salvage:'+j,g.locks?.length?'请先解锁':g.heir?'舍弃副本':'拆解得 '+(1+g.lv)+' 精铁',!on&&!g.locks?.length))+Hill.extras(g,j));
    }).join(''),2,'tiles');
   body+='<h3>灵宝 · 每战一件</h3>'+tip('炼成或获赠灵宝后，点「携带」才能在斗法中使用。认主后每级多带 25 点开场护盾。原有装备仍保留生活效果。')+grid(A.treasures.map(([t,info],k)=>{
    const have=a.owned.includes(k),now=a.charm===k;
    return card(line(t,now?'正在携带':have?'认主 '+a.polish[k]+'/3':'未炼成')+'<p>'+info+'</p>'+
     row(have?action('equip:'+k,now?'已装备':'携带',!now)+action('bind:'+k,'认主 · 2 铁',a.polish[k]<3&&a.iron>=2):action('cast:'+k,'炼制 · '+(3+k)+' 铁 · 需胜 '+Math.max(0,k-2)+' 场',a.iron>=3+k&&a.wins>=k-2)),active(now))
   }).join(''),2,'tiles');
  }else if(view==='clans'){
   body+=picture('land6_0',tag('宗门战功 '+a.merit)+'<h2>'+(a.feud?'追杀令 · '+D.schools[a.enemy][0]:'江湖往来')+'</h2>声望只在本世有效。下一世可以另择师门。');
   if(a.feud)body+=card('追兵会在你满 '+(Math.floor(p.age/11)*11+11)+' 岁时上门。反击得一点道痕，守山得三点，落败只需养伤一年。'+row(main('hunt','截住追兵')+action('siege','守卫山门',a.feud>=2)+action('peace','和解 · 4 两',p.money>=4)+action('yield','撤出争地 · 最多损失 3 修为')),'riskBox');
   if(Wander.solo()){
    body+=invitationList();
    if(Wander.eligible())body+=roaming();
    body+=card(line('登门拜师',p.age<31?'满 31 岁可申请':'本世可拜一派')+
     tip('进入炼气期，修为达到 18 点后，凭 2 点声望或一封拜师帖就能入门。结丹以后再突破大境界，还有机会收到请帖。')+
     (!S.medals.includes(8)?tip('想拿「自证其道」？先以散修身份结丹，再决定是否拜师。'):!S.medals.includes(3)?tip('你已达成「自证其道」。再完成「师门三载」，往后转世就有机会抽到混元灵根。'):''),'schoolRules');
   }
   body+=tip('登门拜访可增加一点声望。声望到三点后能领一次门派谢礼。拦下征粮队可救下村民并得五两银子，但会招来追兵。每派限一次。');
   body+=grid(D.schools.map(([name,type],k)=>!openItem('schools',k,p.ach)?card('尚未结识 · '+condition('schools',k)):card(line(name,type+' · 声望 '+num(a.rep[k]))+
    '<p>'+(a.rep[k]>=3?A.titles[k]:a.rep[k]<0?'门人见你时总会按住刀柄。':'尚能登门拜访。')+'</p>'+
    row(action('visit:'+k,'拜访 · 2 两',p.money>=2&&a.rep[k]<8)+action('patron:'+k,p.done.includes('patron'+k)?'已领谢礼':'收下谢礼',a.rep[k]>=3&&!p.done.includes('patron'+k))+action('rival:'+k,'拦粮结仇',p.school!==k&&!a.feud&&!p.done.includes('rival'+k)))+schoolButton(k))).join(''),2,'tiles');
   body+='<h3>携手同行</h3>'+row(p.spouse.filter(alive).map(k=>action('ally:'+k,D.friends[k][0],true,active(k===a.ally))).join('')||'结为道侣后可选一人参战，独行也能过关。');
  }else{
   body+=picture('duel',tag('演武场')+'<h2>木人试剑</h2>切磋不耗年岁，不会受伤，也不发放奖励。')+statList(stats)+
    card('试试固守反击和破甲压制。正式试炼会在二十三岁遇到，届时也可以选择先救人。'+row(main('practice','与石偶切磋')+action('study','调整招式')));
  }
  if(a.feed.length)body+=tip(esc(a.feed[0]));
  return wrap(body,'inventory');
 }
 function duel(){
  const d=p.duel,a=A.sheet(),h=A.stats(),e=A.intent(d);
  const art=d.wild?Paths.art(Paths.cave().id,d.wild===6):A.foeArts[d.id];
  const name=d.wild?Paths.enemy(d):d.tower?Growth.enemy(d).title:A.foeNames[d.id],charm=A.treasures[d.charm],obj=['孩子','守护','绳索'][d.id]||'山门';
  if(d.result){
   const won=d.result==='won';
   const item=d.id<9?D.trials[d.id][5]:-1;
   const loot=d.id<9?'修为增加 '+(6+3*d.id)+' 点，另得'+(gear(item)?'六两银子':'「'+D.gear[item][0]+'」')+'。':d.id===11?'守住山门，宗门可得三点道痕。':'追兵已退，宗门可得一点道痕。';
   return wrap(picture(art,tag('第 '+Math.max(1,d.round-1)+' 轮')+'<h2>'+(won?'胜负已分':d.result==='left'?'暂避锋芒':'负伤退下')+'</h2>'+name)+
    card(Hill.feats(d)+'<p>'+esc(d.text)+'</p>'+tip(d.wild?Pavilion.outcome(d):d.tower?Hill.outcome(d):d.origin?(won?'回到地图后接着走。':'本场失手，可以回到地图重试。'):d.id===9?'这是切磋，胜负不影响本世进度。':won?loot+'还有 '+(2+Number(A.hasBook(6))+Number(p.blood===12))+' 份精铁和一件装备。':d.result==='left'?'撤离不会得到战利品。':'本世需要多养伤一年。')+(won&&Alchemy.spoils(d)?tip(Alchemy.spoils(d)):'')+
    row(d.result==='lost'&&d.charm===7&&!a.mirror&&d.history.length?main('rewind','催动轮回镜 · 每世一次'):'')+
    row(main('settle',d.wild?'返回秘境':d.origin?'回到历练':won&&d.id!==9?'收下战利品':'结束斗法'))),'fight');
  }
  if(!A.actions(d).includes(selected))selected=0;
  const u=A.plan(d,selected),m=A.moves[selected];
  let intent=(d.stun?'对手被制住了。':e.name+' · '+(e.magic?'术法':'兵器')+' · 预计 '+e.dmg+' 点伤害');
  if(d.star||A.hasBook(9)||A.hasBook(11)||h.mind>=70)intent+='　下轮将用「'+A.intent(d,1).name+'」。'+(d.star?'再下一轮是「'+A.intent(d,2).name+'」。':'');
  if(d.id===0&&!d.armor)intent+='　石甲尚在，挡住重击或用破甲一剑。';
  if(d.id===3&&d.ghost)intent+='　照妖镜或破甲可破除幻身。';
  const statuses=(d.medicine?tag(Alchemy.name(d.medicine.id,d.medicine.best)):'')+[['磨锋',A.hasBook(2)?((d.attacks||0)%3)+'/3':0],['下次攻击',d.nextStrike?'+'+d.nextStrike+'%':0],['引雷进度',(has(59)||p.root===22||h.fx[11])?((d.swordUses||0)%3)+'/3':0],['余毒',d.venom],['雷霆',d.charge],['剑意',d.sword],['水印',d.water],['木甲',d.puppet],['魂灯',d.soul],['血契',d.debt],['星位',d.star],['踏风',d.wind],['幻身',d.ghost],['破甲',d.armor],['护盾',d.extra]].filter(x=>x[1]).map(x=>tag(x.join(' '))).join('');
  const title=d.wild?Paths.realms[Paths.cave().id].name:d.tower?Growth.modes[d.tower.diff]+' · '+A.foeNames[d.id]:d.id<9?D.trials[d.id][0]:d.origin?'山河遭遇':'演武与纷争';
  const tool=charm&&!d.treasure&&![0,7].includes(d.charm)?action('treasure','催动'+charm[0],d.charm!==5||e.magic)+(d.charm===2?action('blade','匣中飞剑'):''):'';
  return wrap(picture(art,line(tag(title),tag('第 '+d.round+' 轮'))+
    '<h2>'+name+'</h2>'+line(rankName(Math.min(36,d.rank)),d.enemy+' / '+d.max)+bar(d.enemy,d.max,'enemyBar'),'enemy')+
   (d.tower?tip(Growth.traits[Growth.enemy(d).type]):'')+card('<b>敌方意图</b>　'+intent+(d.id===0||d.id===2||d.id===11?'<br>'+obj+'还能承受 '+Math.max(0,d.objective)+' 次袭击。再多一次就会失手。':'')+
   (d.id===14?'<br>用三种不同剑招拆阵，已使出 '+d.forms.length+' 种。':''),'foretell')+
   line(esc(p.name)+' · '+rankName(p.rank),'气血 '+d.hp+'/'+d.hero+'　灵力 '+d.mp+'/'+d.mana)+
   grid(bar(d.hp,d.hero,'lifeBar')+bar(d.mp,d.mana,'manaBar'),2)+row(statuses)+
   '<div class="duelLog" role="status">'+esc(d.text)+'</div>'+Hill.feats(d)+
   grid(A.actions(d).map(k=>{
    const v=A.plan(d,k),[name]=A.moves[k],cost=v.mp;
    return action('select:'+k,small(name,v.reason|| (cost?'灵力 −'+cost:'不耗灵力')),true,active(k===selected)+(v.reason?' dormant':''));
   }).join(''),4,'hotkeys')+
   card('<b>'+m[0]+'</b>　'+m[3]+'<br>'+(u.reason||((u.fast?'我方先手':'敌方先手')+' · 招式伤害 '+u.dmg+(u.hits.length>1?'（分段 '+u.hits.join('、')+'）':'')+(u.leech?' · 吸血 '+u.leech:'')+(u.thunder?' · 引雷 '+u.thunder:'')+(u.combo?' · 连击 '+u.combo:'')+(u.art.cost?' · 献出气血 '+u.art.cost:'')+' · 预计受击 '+u.hit+(u.fast&&u.stop?' · 打断来招':'')+(u.failAim?' · 有失守风险':'')))+
   row(main('strike','施展'+m[0],!u.reason&&!automatic)+action('auto',automatic?'停止自动':'自动出招',!d.boss||automatic)+action('escape','撤离')),'preview')+
   (confirmExit?card((d.wild?'撤出秘境只能带回一半收获，本世不能再来。':'撤离会放弃本场奖赏。')+row(main('quit','确认撤离')+action('cancel','再战一轮')),'riskBox'):'')+
   row(tool+(p.pet?action('pet','灵狐截击',!d.pet&&d.support!==d.round):'')+(a.ally>=0&&alive(a.ally)?action('partner',D.friends[a.ally][0]+'协战',!d.friend&&d.support!==d.round):'')+action('pill',d.id===9&&!d.wild?'试用灵草':'止血 · 1 株灵草',(d.id===9&&!d.wild||p.herb>0)&&!d.potion&&d.support!==d.round))+
   '<details><summary>斗法规则</summary>'+(charm?'<p>'+charm[0]+' · '+charm[1]+(d.loan?' 这是剑宗借给你的，打完这一场就要归还。':'')+'</p>':'')+'<p>每轮选一招。'+(charm?'灵宝每战至多用一次。':'')+(p.pet?'灵狐每战能拦下一次攻击。':'')+(a.ally>=0&&alive(a.ally)?'道侣每战能协助一次。':'')+'每战能止血一次。同一轮只能选一种援助。首领战要亲自指挥，二十四轮仍未取胜就要撤退。</p>'+statList(h)+'</details>','fight');
 }
 function field(q){
  const b=q.board,i=q.i,m=D.maps[i],h=b.hard;
  const cmd=(op,t,ok=true,c='')=>board(op,0,t,ok,c);
  const many=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
  const buttons=(ls,op,selected=-1,n=3)=>grid(ls.map((t,k)=>board(op,k,t,true,active(k===selected))).join(''),n);
  let body='',task='',title=W.mode[i],footer='';
  switch(i){
   case 0:{
    const n=b.active,x=b.boats[n],target=b.stops[n],room=b.size+Number(b.haulable&&!!b.net)-b.aboard[n]-(b.box===1?2:0);
    task=(h?'三条船各接一处居民。':'请把'+W.dock[target]+'的船工送回白芦渡。')+'点相邻水域航行，到岸记得接人、交付。';
    body=line('航行 '+b.time+' / '+b.limit,tag(W.tide(b)?'退潮 · 浅滩露礁':'水深可行')+tag('空位 '+room))+
     (h?buttons(b.boats.map((v,j)=>['甲','乙','丙'][j]+'舟 · '+(b.rescued[j]?'已回港':b.aboard[j]?'回白芦渡':'去'+W.dock[b.stops[j]])),'boat',n):'')+
     grid(W.dock.map((t,j)=>{
      const closed=j===4&&W.tide(b)&&b.size<3||j===5&&!b.net&&!b.monster;
      const label=j===x?'船在这里':j===target&&!b.aboard[n]&&!b.rescued[n]?'等候救援':j===3?'归港':closed?'水道受阻':j===6?'借拖绳':j===7?'沉箱':j===8?'找腰牌':'';
      return board('row',j,small(t,label),W.route(x,j)&&!closed&&b.time<b.limit,'water '+active(x===j)+(j===target?' goal':''));
     }).join(''),3,'mapNet')+
     row((x===target&&!b.rescued[n]&&!b.aboard[n]?hot('rescue',0,'接人上船',room>=1):'')+
      (x===7&&!h&&!b.box?cmd('box','捞沉箱 · 占两位',room>=2,'salvage'):'')+
      (x===3&&!!(b.aboard[n]||b.box===1)?hot('unload',0,'上岸交付'):'')+
      (W.route(x,5)&&!b.monster&&!business(q.j)?cmd('beast','斗法驱赶水妖'):'')+(W.route(x,5)&&!b.monster?cmd('lure','撒饵引开 · 两次行动',b.time+2<b.limit):'')+cmd('wait','等一轮',b.time<b.limit));
    footer='每三次行动退潮一次。去工坊改船，退潮时也能过浅滩。'+(b.haulable?'你懂水法，借绳后能拖着沉箱走，超载时每段要花两次行动。':'渔村借来的绳网能绕过水妖。')+'提前两次行动到港，并'+(h?'救齐三船居民':'带回沉箱或腰牌')+'可得大捷。';break;
   }
   case 1:{
    const r=W.current(b);
    task='点管节转动九十度，把水从左上入口引到标有「出」的右侧出口。接通后，按轨道次序送出矿车。';
    body=line('蒸汽 '+b.steam+' 股 · 矿车 '+b.cart+'/'+b.haul,'转动 '+b.ticks+'/'+b.limit)+
     grid(b.cells.map((v,k)=>board('spin',k,'<span class="pipe">'+[1,2,4,8].map((m,j)=>v&m?'<i class="arm arm'+j+'"></i>':'').join('')+'<b>⚙</b></span>'+(k===0?'<small>入</small>':k===b.out?'<small>出</small>':''),true,r.live.has(k)?'lit':'')).join(''),3,'wheels')+
     line(r.open?'水已经通了。':'亮起的管节已通水。','下一辆走'+(b.cart%2?'乙':'甲')+'轨')+buttons(['甲轨','乙轨'],'lever',b.lever,2)+
     row(cmd('drain',b.drained?'已排水':'先排水 · 一股蒸汽',!b.drained&&r.open)+hot('send',0,'矿车出井',r.open));
    footer='排过水、转动不超过十七次且送出全部矿车，可得大捷。选错轨道会浪费一股蒸汽。';break;
   }
   case 2:{
    task='每过一层选一式。胜利后可以带着所得离开，或带伤继续上楼。'+(h?'顶层须用三种剑式拆阵。':'');
    body=grid(many(b.top,j=>'<div class="floor '+(j<b.floor?'lit':'')+'">'+(j<b.floor?'已过':j===b.floor?'当前':'未登')+' · '+(j+1)+' 层</div>'),b.top)+
     line('剑气 '+b.boost,business(q.j)?'弟子气血 '+b.life:'伤势 '+b.wound)+
     (b.chosen<0?grid(['锋芒','归元','蓄意'].map((t,k)=>hot('buff',k,small(t,['增两层剑气','治好伤势','积三层剑意'][k]))).join('')):
     business(q.j)?card(line('守剑人 · '+b.enemy,'将用「'+['刺','架','扫'][(b.key+b.stance)%3]+'」')+buttons(['刺','架','扫'],'spar')+tip('架能挡刺，扫能破架，刺能截扫。')):row(hot('duel',0,'迎战守剑人')))+
     (b.floor>0&&!h?row(cmd('leave','封存所得 · 险胜')):'');
    footer='登顶时伤势不到气血上限的四成半，可得大捷。';break;
   }
   case 3:{
    task='最后一季留一块空田和至少一颗种子。稻米要收 '+b.goal+' 袋，药草要收 '+(b.years-1)+' 束。';
    body=line(['春耕','夏长','秋收','冬藏'][b.season],tag('种子 '+b.seeds)+tag('水渠 '+b.water))+
     row(tag('稻米 '+b.rice)+tag('药草 '+b.herbs)+tag('异种 '+b.hybrid))+
     buttons(['播稻','种药','留空','挖渠'],'crop',b.crop,4)+
     grid(b.field.map((v,k)=>board('plant',k,small(['稻穗','药圃','闲田','水渠'][v],k===b.blight?'虫灾':b.field.some((a,j)=>a===3&&W.route(k,j))?'临水':'旱地'),true,'soil s'+v+(k===b.blight?' bugs':''))).join(''),3,'garden')+
     row(hot('season',0,b.season===b.years-1?'收成并留种':'收获 · 进下一季'));
    footer='上下左右临水的稻田收两袋。药旁有渠又有稻，会育出异种。虫灾地不收成，第二、四季旱地也不收。收成可留种。异种不少于 '+(b.years-1)+' 株且稻米超过目标，可得大捷。';break;
   }
   case 4:{
    task='在第 '+(b.deep-1)+' 层接领航人，到第 '+b.deep+' 层挂沉钟，再浮回海面。';
    body=line('余气 '+b.air+' 口',tag('立即返航需 '+W.airCost(b)+' 口'))+
     '<div class="deep">'+many(b.deep+1,j=>'<div class="'+active(j===b.depth)+'"><b>'+(j===0?'海面':j+' 层')+'</b><i></i><span>'+(j===b.deep?'沉钟':j===b.deep-1?'领航人':j===b.reef?'暗礁':j===2&&!h?'气泉':'深水')+(j===b.depth?' ◀ 你在这里':'')+'</span></div>')+'</div>'+
     row(tag('珍珠 '+b.gems+' · 已送回 '+(b.pearls||0))+tag(b.guide?'已救人':'待救人')+tag(b.bell?'已挂钟':'空索'))+
     row(hot('sink',0,'贴壁下潜 · '+(b.depth+1===b.reef&&!b.rope?3:1)+' 口',b.depth<b.deep)+board('sink',1,'采珠下潜 · 2 口',b.depth<b.deep&&b.gems+(b.pearls||0)<3)+
     cmd('rope','系导绳 · 1 口',!b.rope&&b.depth<b.reef)+(b.depth===2&&!h&&b.vent?cmd('vent','补四口气'):'')+
     (b.depth===b.deep-1&&!b.guide?hot('pilot',0,'救领航人'):'')+(b.depth===b.deep&&!b.bell?hot('tow',0,'挂上沉钟',!!b.guide):'')+
     (b.gems?cmd('drop','丢一颗珠'):'')+cmd('rise','上浮一层',b.depth>0));
    footer='系绳可免暗礁额外耗气。拖钟后每层多耗一口气，携珠时首次上浮每颗多耗一口。每颗珍珠换一份珠母，最多三颗。上岸至少留五口气可得大捷。';break;
   }
   case 5:{
    const n=b.tickets[b.sold],name=W.goods[n];
    task='每张订单收两箱货，交货得十四文。买卖、竞价、交货、等市各过一天。收摊时自动还债。';
    body=line('第 '+(b.day+1)+' 天 · 共 '+(b.last+1)+' 天',tag('现钱 '+b.cash)+tag('欠款 '+b.debt))+
     row(b.tickets.map((v,j)=>tag((j<b.sold?'✓ ':j===b.sold?'本单 · ':'稍后 · ')+W.goods[v])).join(''))+
     W.goods.map((t,j)=>{const v=W.price(b,j);return line(t+' × '+b.stock[j],row(board('buy',j,'买 '+v+' 文',b.cash>=v&&sumBy(b.stock)<b.capacity)+board('sell',j,'卖 '+(v-1)+' 文',b.stock[j]>0)))}).join('')+
     row(hot('deliver',0,'交两箱'+name,b.stock[n]>=2)+cmd('loan','借六还七',b.credit>=6)+cmd('repay','清偿欠款',b.debt>0&&b.cash>=b.debt)+cmd('market','等下个集日'))+
     (b.bid?'':card('本场拍卖 · 一箱'+name+'。出价不足不扣钱。'+row([2,3,4,5].map(v=>board('auction',v,'出 '+v+' 文',v<=b.cash&&sumBy(b.stock)<b.capacity)).join(''))));
    footer='仓容量 '+b.capacity+' 箱。提前两天结清且手里有 '+(h?14:20)+' 文，可得大捷。赶集的钱只在这场流通。';break;
   }
   case 6:{
    const j=b.active,who=k=>['樵夫','船主','药商'][b.notes[k]],fees=['契印','四点本世修为','一年寿元',(!business(q.j)&&p?.arts?.bag.length?'「'+A.forgeNames[p.arts.bag.at(-1).kind]+'」':'行囊末件装备')];
    task='三份债互相担保。先选一纸契约，再决定改约还是偿付。只用契印也能过关。';
    body=line('余下契印 '+(b.budget-b.spent)+' 枚','结清 '+sumBy(b.paid)+'/3')+
     grid(many(3,k=>board('contract',k,small(who(k),b.paid[k]?'债清':b.due[k]+' 枚 · '+(b.release[k]?'已解绑':'担保'+who((k+1)%3))),!b.paid[k]&&b.pending<0,active(k===j))),3,'scrolls');
    if(j>=0){
     const effect=b.release[j]||b.paid[(j+1)%3]?'不会牵连别人。':who((j+1)%3)+'的债会多出两枚契印。';
     body+=card('<b>'+who(j)+'的借据</b><p>'+effect+'</p>'+
      (b.pending<0?row(cmd('rewrite','解除担保 · 1 枚',!b.release[j])+fees.map((t,k)=>board('offer',k,'用'+(k?t:b.due[j]+' 枚契印'),W.stakeOK(q,k))).join('')):
      tip('落印会立即失去'+(b.stake?fees[b.stake]:b.due[j]+' 枚契印')+'。'+effect+(b.stake?'即使本场失败、转世或重试，已经交出的代价也不会返还。':b.spent+b.due[j]>b.budget?'契印不足，签下会失败！':''))+
      row(hot('sign',0,'确认落印')+cmd('undo','不签了'))));
    }
    footer='只用契印偿还三笔债、总共不超过十一枚，可得大捷。';break;
   }
   case 7:case 11:{
    const l=i===7,t=b.who,person=b.ids[t],side=l?b.item:b.chosen;
    task=l?'三更开船。问清每个人的遗愿，再把旧物与去处分给他们。':'把三份异地证词与原主相认。先确认旧案的决定，再查验名简并交还本人。';
    const witness=k=>{
     const place=D.maps[b.ids[k]],proof=b.witness[k];
     return '证人说：“我靠'+place.skill+'谋生。”'+(proof<0?'此地没有留存证词。请找工坊补证。':'卷宗上写着「'+place.stories[proof].title+'」。请对照当地旧事，选出你当时的决定。');
    };
    body=line(l?'候船人':'证人席','核对失误 '+b.errors+'/'+(3+b.aid))+
     grid(b.ids.map((v,k)=>board('who',k,small(l?'第'+(k+1)+'盏灯':'证人'+(k+1),(side[k]>=0?(l?W.relics[b.order[side[k]]]:W.names[b.order[side[k]]]):'待查')+(l&&b.port[k]>=0?' · '+W.places[b.dest[b.port[k]]]:'') ),true,active(t===k))).join(''))+
     card(b.asked&(1<<t)?l?W.lines[person]:witness(t):'点上面的人，听听当年的事。')+
     (!l&&b.asked&(1<<t)?card((b.witness[t]<0?'工坊上次送来的货是「'+D.maps[person].crafted+'」。':'旧档记着「'+D.maps[person].stories[b.witness[t]].paths[Number(b.votes[t]>0)]+'」。')+
       grid([b.witness[t]>=0?D.maps[person].stories[b.witness[t]].paths[0]:'第一份口供','由工坊补证',b.witness[t]>=0?D.maps[person].stories[b.witness[t]].paths[1]:'第二份口供'].map((text,j)=>board('verify',j,text,b.witness[t]>=0||j===1,active(b.proofs[t]===j))).join(''))):'')+
     '<h3>'+(l?'查看旧物':'翻阅名简')+'</h3>'+b.order.map((v,k)=>{
      const seen=b.read&(1<<k),m=D.maps[v];
      return row(board('inspect',k,seen?(l?W.relics[v]:W.names[v]+' · '+m.name+' · '+m.crafted):'查验第 '+(k+1)+' 件')+
       board('assign',k,side[t]===k?'已交给此人':'交给此人',!!seen&&!!(b.asked&(1<<t)),active(side[t]===k)));
     }).join('')+(l?'<h3>把这位送到哪里？</h3>'+buttons(b.dest.map(n=>W.places[n]),'port',b.port[t]):'')+
     row(hot('judge',0,l?'核对船票':'核对名字',!side.includes(-1)&&(l?!b.port.includes(-1):!b.proofs.includes(-1))&&b.asked===2**b.ids.length-1));
    footer=l?'旧物和去处都要对上，第一次就认对可得大捷。':'结合证人的手艺、旧选择和工坊出产判断。首次核对全对可得大捷。';break;
   }
   case 8:{
    task='守住两处烽火，再花一份补给送出暖玉。每路三格，每波三次冲锋。';
    body=line('第 '+(b.wave+1)+' / '+b.end+' 波 · 第 '+(b.step+1)+' 阵',tag('补给 '+b.stock)+tag(b.jade?'玉已送出':'尚未送玉'))+
     buttons(['撤回','弓手 · 1','弩阵 · 2','冰阵 · 3'],'unit',b.selected,4)+
     many(2,l=>card(line((l?'东':'西')+'路 · 烽火 '+b.fire[l]+'/5','敌兵 '+(b.foes[l]+W.forecast(b,l)))+
     grid(many(3,j=>board('station',j+l*3,['空地','弓手','弩阵','冰阵'][b.men[l*3+j]],!b.running,b.men[l*3+j]?'active':'')))))+
     row(cmd('jade','送暖玉',!b.running&&!b.jade&&b.stock>0)+(b.running?hot('pause',0,'暂停换防'):hot('start',0,'放行这一波')+board('tick',1,'手动迎一阵')));
    footer='先点兵种，再点要驻守的格子。弓手挡一人，弩阵挡两人。冰阵遇四人以上冻住四人，否则冻住一人。漏过两人损失一点烽火，不足两人也算一点。两路都剩四点可得大捷。';break;
   }
   case 9:{
    task='航路随风偏转。只能直行或斜行一步，落锚的岛例外。抵达时至少要有两枚星砂。';
    const preview=W.drift(b);
    body=line('航段 '+b.row+'/'+b.arrive,tag('船帆 '+b.life)+tag('星砂 '+b.stars)+tag('铜筹 '+b.cash))+
     tip('来路　'+(b.trail.map(n=>W.island[n]).join(' → ')||'还在起点'))+
     (b.trade?card('剑客守在渡口。'+row(cmd('parley','绕开他')+board('parley',1,'买一枚星砂 · 1 铜筹',b.cash>0)+(!business(q.j)?cmd('isleFight','斗法取两枚') :''))):
     grid(b.cloud.map((v,j)=>board('anchor',j,small(W.island[v],b.lock===j?'云锚已落':'固定这座岛'),b.lock<0,active(b.lock===j))).join(''))+
     line('风向偏移 '+W.wind(b)+' 位','你在'+['左','中','右'][b.pos]+'路，选下面的岛落脚')+
     grid(preview.map((v,j)=>hot('sail',j,small(W.island[v],['花二得二砂','得二砂','多损一帆，得三砂','补三帆','交涉或斗法','补一帆，得砂和铜筹'][v]),Math.abs(b.pos-j)<=1||b.lock===j)).join('')));
    footer='每段损失一点船帆。船帆耗尽会失败。带着至少五枚星砂和三点船帆抵达即可大捷。';break;
   }
   case 10:{
    task='把一座星台设为阵眼。试演时阵眼不动，其余星台会沿各自轨迹前进。';
    body=line('六个星位循环往复',tag('重看 '+b.clues+' 次')+tag('失误 '+b.tests+'/3'))+
     grid(b.goal.map((v,k)=>card('<b>'+['东青龙','南朱雀','西白虎','北玄武'][k]+'</b>'+tip('目标 '+(b.show||k%2===0?v+1:'已遮住'))+
      '<div class="orbit" style="--turn:'+b.spin[k]*60+'deg"><b>'+(b.spin[k]+1)+'</b></div>'+
      tip('推演后在第 '+(W.future(b,k)+1)+' 位。')+row(board('eye',k,b.eye===k?'阵眼':'定阵眼',!b.show,active(b.eye===k))+board('star',k,'转一格',!b.show)))).join(''),2,'orbits')+
      row(b.show?hot('hide',0,'记住了，开始布阵'):cmd('peek','重看星图',b.clues>0)+hot('launch',0,'试演引船',b.eye>=0));
    footer='星图可以抄在纸上，没有倒计时。留一次重看机会并首次试演成功，可得大捷。';break;
   }
  }
  return picture(questPicture(q),tag(m.name+' · '+(q.stage+1)+'/'+roundCount(q))+'<h2>'+title+'</h2>'+questName(q),'landScene')+
   '<details class="roadDetails"><summary>此行缘由</summary><p>'+chapterText(q)+'</p></details>'+
   '<section class="xp field '+W.artStyles[i]+'">'+card(task,'objective')+'<div class="boardBody">'+body+'</div>'+
   (b.log?tip(esc(b.log)):'')+tip(footer)+'<details><summary>要换个办法吗？</summary>'+tip('重新开始本场，不会重领前面的奖励。已经签下的契约代价不会退回。')+cmd('abandon','放弃本场进度')+'</details></section>';
 }
 function reset(){
  selected=0;automatic=confirmExit=false;view='';editing=-1;
 }
 function command(a,i){
  const op=a.slice(1),d=p?.duel;
  let top=false;
  if(a[0]==='z'){
   if(d||page!=='river'||!['job','camp'].includes(roadView))return;
   const q=activeRoad();
   if(!W.play(q,op,i)){toast(q?.i===3?'再看看手里的种子、水渠和这块田。':q?.i===8?'剩下的补给不够调兵了。':'眼下不能这么做，换个办法吧。');return}
   top=!!(q.phase||p?.duel);
   if(p?.duel)reset();
   if(op==='start')lastTick=Date.now();
  }else if(!p)return;
  else if(d){
   if(op==='settle'){
    if(!A.settle())return;
    reset();top=true;
    if(d.origin){page='river';roadView=d.origin;resetHand(activeRoad())}
    else{page='life';if(d.tower)view='tower';afterStep();if(d.wild&&p)Pavilion.show(5)}
   }else if(op==='rewind'){if(A.rewind()){reset();top=true}}
   else if(!d.result){
    switch(op){
     case 'select':if(A.actions(d).includes(i))selected=i;automatic=false;break;
     case 'strike':if(!automatic)Motion.play(d,selected);confirmExit=false;break;
     case 'auto':if(!d.boss)automatic=!automatic;lastTick=Date.now();confirmExit=false;break;
     case 'escape':automatic=false;confirmExit=true;break;
     case 'cancel':confirmExit=false;break;
     case 'quit':if(confirmExit){d.text='你收起兵器，撤出了战局。';d.result='left'}break;
     case 'treasure':case 'blade':Motion.help(d,op);break;
     case 'pet':case 'partner':case 'pill':Motion.help(d,op);break;
    }
    if(d.result){reset();top=true}
   }
  }else if(!p.events.length&&page==='life'){
   const t=A.sheet();
   if(op!=='inscribe')editing=-1;
   if(op==='inscribe'&&view==='forge')editing=editing===i?-1:i;
   else if(['study','forge','clans','train','tower','back'].includes(op)){reset();if(op!=='back')view=op;if(op==='clans')Wander.offer();top=true}
   else if(op==='wild'&&view==='clans'){
    if(Wander.learn(i))toast('「'+Wander.paths[i]+'」已练到第 '+Wander.skill(i)+' 层。');
   }
   else if(['keep','hone','align','mode','climb','repeat','seal'].includes(op))Hill.extra(op,i);
   else if(op==='toggleBook'&&view==='study')Practices.toggle(i);
   else if(op==='practice')A.start(9);
   else if(['main','sub'].includes(op))A.setManual(i,op==='main');
   else if(op==='slot'){
    if(t.bar.includes(i))t.bar=t.bar.filter(v=>v!==i);
    else if(A.skills().includes(i)&&t.bar.length<6)t.bar.push(i);
   }else if(op==='ally'){if(p.spouse.includes(i)&&alive(i))t.ally=i}
   else if(['visit','rival','patron','hunt','siege','peace','yield'].includes(op))A.politics(op,i);
   else{
    const iron=t.iron;A.forge(op,i);
    if(op==='refine'&&iron>t.iron)toast(t.feed[0]);
   }
   Growth.tally();
   if(p.duel){reset();top=true}
  }
  save();render(top);guide.draw(a);
  if(confirmExit)root.querySelector('.riskBox')?.scrollIntoView({block:'nearest'});
 }
 function tick(){
  if(blocked||document.hidden||panel||Gallery.active()||guide.active()||!['life','river'].includes(page)||Date.now()-lastTick<820)return;
  const d=p?.duel;
  if(d){
   if(!automatic||d.result||d.boss)return;
   selected=A.auto(d);
   if(!Motion.play(d,selected)){automatic=false;return}
   if(d.result)reset();
  }else{
   if(page!=='river'||!['job','camp'].includes(roadView))return;
   const q=activeRoad();if(q?.i!==8||!q.board?.running||!W.play(q,'tick'))return;
  }
  lastTick=Date.now();save();render(d?!!d.result:!!activeRoad()?.phase);guide.draw('tick');
 }
 return {dock,menu,duel,field,command,reset,tick,get view(){return view}};
})();
