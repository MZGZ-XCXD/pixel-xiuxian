'use strict';
const Pavilion=(()=>{
 const P=Paths;
 let view=0,slot=0,set=0,student=-1,confirm='';
 const tabs=['功法参悟','随身配饰','寻宝录','宗门后山','弟子差事','秘境','道途'];
 const titles=['选一卷带在身边','随身配饰','寻宝录','宗门后山','弟子差事','寻访秘境','本世道途'];
 const help=[
  '炼气以后，每进一个大境界都能挑一卷。选好再点「设为主修」，出手的招数也会跟着变哦！',
  '选个部位，再挑套装。两件就有用，四件更厉害！有喜欢的词条先锁住，洗炼时它就不会变啦。',
  '想找哪件宝物？看它旁边的名字就知道该去找谁啦。每世打赢同一个对手，只有头一回能拿配饰哦。',
  '先开灵石矿吧！每十分钟收一回。记得给扩建留点灵石，别让炼器阁全拿去生火啦！',
  '弟子一次只能接一份差事。派出去游历也好，每三十分钟就能捎东西回来！',
  '每世能去两处秘境。先看看镇守者手里有什么，再挑路走。打不过就撤，至少能带回一半嘛！',
  '破境时多留一年，往后就能多一项本事。瞧，你这辈子练成的，我全记在这里啦！'
 ];
 const box=(body,cls='')=>'<section class="entry '+cls+'">'+body+'</section>';
 const grid=(s,n=2)=>'<div class="pGrid pCols'+n+'">'+s+'</div>';
 const line=s=>'<p>'+s+'</p>';
 const on=(v)=>v?'active':'';
 function dock(){
  const c=P.cave();
  return grid(btn('vOpen:0',P.offers().length?'功法 · 可参悟':'功法参悟')+
   btn('vOpen:1','配饰 · '+P.life().bag.filter(g=>g.on).length+'/6')+
   btn('vOpen:5',c?'续探 · 第 '+(c.step+1)+' 关':'寻访秘境'),3);
 }
 function show(i){view=i;panel='pavilion';confirm='';student=-1}
 function open(){
  const nav=(p?[0,1,2,3,5,6]:[3,4,2]).map(i=>btn('vOpen:'+i,tabs[i],on(i===view))).join('');
  return [titles[view],'<div class="pWrap">'+grid(nav,3)+[study,bag,atlas,build,pupils,caves,history][view]()+'</div>'];
 }
 function tip(a){
  if(view===5&&P.cave()){
   const c=P.cave();
   if(c.phase===5)return ['wildBoss','.pFocus','小心最后这一关！','输给镇守者可要折寿六年！要是寿元不够，就带着一半收获先回来吧。'];
   if(c.phase===1)return ['wildBoon','.pFocus','选一道祝福吧！','祝福可以叠加，只管这趟秘境。要是怕接不住下一招，挑个金钟护身吧！'];
   return ['wildRoute','.pFocus','先看看岔路','走哪条路，由你来挑！宝箱里的东西得带出去才算到手，打赢妖兽还能挑祝福。'];
  }
  if(view===0&&P.offers().length&&a==='vOpen')return ['pavilion0','.pFocus','挑卷新功法吧！',help[0]];
  if(view===0&&!p.rank&&a==='vOpen')return ['beforeStudy','.pFocus','卷轴还没打开呢','等你迈进炼气期，我就能替你找来三卷功法。记得回来挑一卷哦！'];
  if(a==='vOpen'||a==='ask')return ['pavilion'+view,'.pFocus',titles[view],help[view]];
 }
 function study(){
  const a=Arts.sheet(),x=P.life(),ids=P.offers(),lib=Arts.selected();
  const hints=a.main<0?'还没选定主修。':'主修《'+D.spells[a.main][0]+'》 · '+P.schools[P.path[a.main]]+'。'+(a.main>=21?'灵根、体质、天赋与辅修合计增伤 '+P.resonance(a)+'%。':'');
  const header=box('<h3>'+(ids.length?'可选一卷':'本境参悟')+'</h3>'+line(ids.length?'每个大境界限选一卷。选定后，本境不能改选。' + '越过这一境，未选的旧卷不会保留。':p.rank?p.rank>=33?'本世参悟已结束。':'本境已无新卷，下一境再来。':'进入炼气期，就能在这里挑选功法。')+hints,'pFocus');
  const card=(id,offer)=>{
   const active=a.main===id,sub=a.sub.includes(id),held=x.passive===id;
   return box(item('spells',id)+' · '+P.schools[P.path[id]]+
    line(D.spells[id][2])+line('常驻时，'+P.passText(id)+'。')+
    (offer?btn('vRead:'+id,'参悟此卷','primary wide'):grid(btn('vMain:'+id,active?'主修中':'设为主修',on(active),!active)+
    btn('vSub:'+id,sub?'卸下辅修':'设为辅修',on(sub),!active&&(sub||a.sub.length<2))+
    btn('vPassive:'+id,held?'取消常驻':'设为常驻',on(held),!lib.includes(id)),3)));
  };
  return header+grid(ids.map(i=>card(i,true)).join(''))+'<h3>已学功法 · '+p.spells.length+' 卷</h3>'+
   line('可选一门主修、两门辅修、一门常驻。同一卷不能兼任。主修新卷时，辅修同流派每卷增伤 4%，其他流派每卷增伤 2%。常驻只提供对应的常驻效果。')+
   grid(p.spells.map(i=>card(i,false)).join(''));
 }
 function bag(){
  const x=P.life(),e=P.estate(),a=Arts.sheet(),n=a.iron,counts=P.gearStats().counts;
  const vault=e.vault.find(g=>g.slot===slot);
  const lines=counts.map((v,i)=>v?P.sets[i]+' '+v+' 件'+(v>=2?' · '+P.perks[i]+' '+P.suit(v,i)+'%':''):'').filter(Boolean);
  const list=x.bag.map((g,i)=>{
   if(g.slot!==slot)return '';
   const label=P.gearName(g),k=[2,0,6,5,1,0][slot];
   const canKeep=P.vaultCap()&&(!!vault||e.vault.length<P.vaultCap())&&S.res[2]>=3;
   return box('<b class="q'+g.q+'">'+rr[g.q]+' · '+label+' ＋'+g.lv+'</b>　'+P.sets[g.set]+(g.on?' · 已穿戴':'')+
    line(P.labels[k]+' +'+P.value(g.q,g.lv)*P.scale[k]+(g.red>=0?'。'+P.unique[g.red][1]+'。':''))+
    grid(g.mods.map((id,j)=>btn('vPin:'+(i*10+j),P.labels[id]+' +'+P.affix(g.q,id)+(g.lock.includes(j)?' · 解锁':' · 锁定'),on(g.lock.includes(j)))).join(''))+
    grid(btn('vWear:'+i,g.on?'卸下':'穿戴',on(g.on))+btn('vUp:'+i,g.lv>=5?'强化已满':'强化 · '+(g.lv+1)+' 精铁','',g.lv<5&&n>g.lv)+
     btn('vWash:'+i,'洗炼 · '+(1+g.lock.length)+' 精铁','',g.lock.length<g.mods.length&&n>g.lock.length)+
     btn('vScrap:'+i,confirm==='vScrap'+i?'确认分解':g.heir?'丢弃副本':'分解得 '+(g.lv+1)+' 精铁','',!g.on&&!g.lock.length))+
    btn('vKeep:'+i,confirm==='vKeep'+i?'确认替换「'+P.gearName(vault)+'」':!P.vaultCap()?'建造藏宝楼后可传世':'存入藏宝楼 · 3 道痕','wide',!!canKeep));
  }).join('');
  return box('<b>精铁 '+n+'　道痕 '+S.res[2]+'　战力 '+Growth.tally()+'</b>'+
   line(lines.join('，')||'同套配饰穿两件、四件时各有加成。')+
   grid(P.slots.map((name,i)=>btn('vSlot:'+i,name+' '+x.bag.filter(g=>g.slot===i).length,on(slot===i))).join(''),3),'pFocus')+
   line('藏宝楼已存 '+e.vault.length+'/'+P.vaultCap()+' 件。'+(vault?'下世会带上「'+P.gearName(vault)+'」。':'')+'锁住的词条不会被洗掉。传世副本不能换回精铁。')+
   list+'<h3>打造'+P.slots[slot]+'</h3>'+grid(P.sets.map((name,i)=>btn('vSet:'+i,name,on(set===i))).join(''),4)+
   line(P.perks[set]+'，两件提高 '+P.suit(2,set)+'%，四件提高 '+P.suit(4,set)+'%。品级随境界和气运提高。')+
   btn('vForge:'+slot,'打造'+P.sets[set]+P.slots[slot]+' · 3 精铁','wide primary',n>=3&&x.bag.length<24)+
   line('行囊共有 24 格。装满后，普通配饰自动折成一份精铁，专属红装另行保留。');
 }
 function atlas(){
  const known=P.estate().rare;
  return box('<b>专属红装　'+known.length+' / 30</b>'+line('试炼首胜有 8% 的机会拿到专属红装，金丹后提高到 18%。三大强敌为 40%。秘境镇守者必掉对应红装。每世每个对手只结算一次配饰。'),'pFocus')+
   grid(P.unique.map(([name,effect],i)=>box('<b class="q5">'+name+'</b>'+(known.includes(i)?' · 已收录':'')+line(P.slots[i%6]+' · '+P.sets[i%8]+' · '+P.source(i<24?i%12:i-12))+effect+'。')).join(''));
 }
 function build(){
  const e=P.estate(),s=e.stock;
  const table=P.goods.map((name,i)=>'<span>'+name+' '+s[i]+'/'+P.room(e,i)+'</span>').join('');
  return box('<b>宗门 '+P.level(e)+' 级 · 声望 '+e.rep+'</b>'+line('每建五级或积满一百声望，宗门升一级。声望最多贡献三级。宗门每升三级，灵石矿每轮多产一块灵石。')+
   grid(table)+line('每十分钟结算一次，离线最多积攒 '+(S.level[0]>1?12:8)+' 小时。')+
   grid(btn('vOpen:4','弟子差事与游历')+btn('vAuto',e.auto?'暂停炼丹炼器':'恢复炼丹炼器')+btn('vBudget','各留 '+e.budget+' 份原料')+
   (p?btn('vClaim',P.life().issued?'本世已领':'领取本世补给','primary',!P.life().issued):'')),'pFocus')+
   line('灵石和灵草各留够上面选定的数量才会开炉。每世可领一次，最多两株灵草、一株月露草、一枚聚灵丹、三份精铁和两篇主修心得，每篇增加一点熟练度。兽粮和护盾在下山时结算。')+
   '<h3>木材 '+S.res[0]+' · 青石 '+S.res[1]+' · 道痕 '+S.res[2]+'</h3>'+
   grid([6,0,1,2,3,4,5,7].map(i=>{
    const n=e.lv[i],c=P.price(e,i),o=P.output(e,i);
    return box('<b>'+P.buildings[i]+' · '+n+' 级</b>'+line(P.effects[i])+
     (n?line(['每轮收 '+o+' 株灵草。','每轮最多炼 '+o+' 炉。','每轮最多炼 '+o+' 炉。','每轮存 '+o+' 份兽粮。','可存 '+n+' 件，全库容量为原来的 '+(n+1)+' 倍。','每三轮得 '+Math.ceil(o/3)+' 篇。','每轮收 '+(o+Math.floor(P.level(e)/3))+' 块灵石。','开场护盾增加 '+n*25+' 点。'][i]):'')+
     (n===5?'已升至五级。':line('需木材 '+c[0]+'、青石 '+c[1]+'、道痕 '+c[2]+'、灵石 '+c[3]+'。')+btn('vBuild:'+i,(n?'升级':'建造')+P.buildings[i],'wide',P.buildable(e,i))));
   }).join(''));
 }
 function pupils(){
  const e=P.estate(),members=lineage().members;
  return box('派出去游历的弟子每三十分钟带回灵石或灵草，偶尔带回月露草，还能积攒声望，也会增进学业。安排新差事时，原来的差事会交还宗门。','pFocus')+
   (members.length?members.map(m=>{
    const id=m.id,g=Growth.get(),post=m.post>=0?D.buildings[m.post+1][0]:Growth.sites[g.work.indexOf(id)],job=e.jobs[id];
    const title=job===8?'外出游历':P.buildings[job]||post||'休息';
    return box('<b>'+D.pupils[id][0]+' · '+title+'</b>'+line('资质 '+Growth.aptitude(id)+' · '+Growth.realms[Growth.realm(id)]+' · 擅长照料'+P.buildings[P.specialty[id]]+'。')+
     btn('vStudent:'+id,student===id?'收起':'安排差事','wide')+(student===id?grid([8,0,1,2,3,5,6,-1].map(j=>btn('vJob:'+j,j===-1?'撤回后山差事':j===8?'外出游历':P.buildings[j],on(j===job),j<0?job>=0:j===8||e.lv[j]>0)).join('')):''));
   }).join(''):line('传道院还没有弟子。先去传道院收徒吧。'));
 }

 function prep(j){
  if(!j||!ready())return '';
  const x=P.life(),n=j<=2?x.polish+1:x.choice;
  const effect=j===1?'每升一品，今后破境的胜算提高 0.75 个百分点。':j===2?'每升一品，攻击和法强各提高 3 点。':'可任选一项，选好后本境不能改。也能略过，直接破境。';
  return box('<b>'+P.ranks[j]+' · '+(n?P.options[j][n-1]:'尚未参悟')+'</b>'+line(effect+'每次参悟耗时一年，破境成功后生效。失败重试时保留。')+
   (j<=2?n<P.options[j].length?btn('vPolish:0','打磨一年 · 升至'+P.options[j][n],'wide',P.preparing()):'已是最高品级。':
    n?'':grid(P.options[j].map((s,i)=>btn('vPolish:'+i,s,'',P.preparing())).join(''))),'pPrep');
 }
 function history(){
  const a=P.life().stages;
  return box('筑基开始，修为足够时可在破境前参悟。若这世已经越过某境，来世再试就好。','pFocus')+
   a.map((n,j)=>j?box(n?P.stageName(j,n):P.ranks[j]+' · '+(p.rank>4*j?'未参悟':'尚未修成')):'').join('');
 }
 function outcome(d){
  if(d.result==='left')return '带回一半收获，本世不能重进。';
  if(d.result==='won')return d.wild===6?'战利品全数带回，另得镇守者的专属红装。':'回到秘境可以挑一道祝福。';
  return '保留四分之一收获，折寿 '+(d.wild===6?6:2)+' 年，养伤 '+(d.wild===6?4:2)+' 年。';
 }
 function caves(){
  const x=P.life(),c=P.cave();
  if(!c)return box('每世有两处秘境，各能进去一次。寻路耗时一年。一旦负伤，养好伤再来。','pFocus')+
   (x.last?box(esc(x.last)):'')+P.sites().map((id,i)=>{
    const r=P.realms[id],used=x.seenSites?.includes(id),locked=p.rank<[1,5][i];
    return box('<h3>'+r.name+'</h3>'+Gallery.image(P.art(id),r.name,'wildArt')+line(r.feature)+line(r.boss+'守着「'+P.unique[24+id][0]+'」。')+
     btn('vVisit:'+id,used?'本世已探访':p.hurt?'请先养伤':locked?(i?'筑基':'炼气')+'后可进':p.age+1>=p.limit?'寿元不足':'花一年寻找入口','wide primary',!used&&!p.hurt&&!locked&&p.age+1<p.limit));
   }).join('');
  const r=P.realms[c.id],boss=c.phase===5;
  const status='<h3>'+r.name+' · 第 '+(c.step+1)+' / 5 关</h3>'+line(r.feature);
  let body='';
  if(!c.phase){
   const desc=['打赢可选祝福。','更难打，赢了能多拿银两和精铁。','取走银两与精铁。','用三两银子换护盾或精铁。','采药或用灵草参悟。','查看挑战代价。'];
   body=grid(P.routes(c).map(k=>btn('vRoute:'+k,(k===5?r.boss:P.kinds[k])+'<small>'+desc[k]+'</small>')).join(''));
  }else if(c.phase===1)body='挑一道祝福，离开秘境后消散。'+grid(P.boons(c).map(i=>btn('vPick:'+i,P.blessings[i])).join(''));
  else if(boss)body=line('镇守者能压制木甲，木甲护主的冷却会多一轮。击败'+r.boss+'可带走全部收获和「'+P.unique[24+c.id][0]+'」。落败将折寿六年，另需养伤四年。')+
   btn('vPick:1',p.limit-p.age<=6?'落败会身死，仍要挑战':'挑战'+r.boss,'primary wide');
  else{
   const shop=c.phase===3;
   body=grid(btn('vPick:0',shop?'花三两买金钟祝福':'采三株灵草','',!shop||p.money>=3)+btn('vPick:1',shop?'花三两换三份精铁':'用两株灵草换祝福','',shop?p.money>=3:p.herb>=2)+btn('vPick:2','径直离开这一关'));
  }
  return box(status+(p.hurt?'回去养好伤后再来吧。':body),'pFocus')+
   line('身上有 '+p.money+' 两银子、'+p.herb+' 株灵草。秘境中暂存的收获如下。')+
   grid(c.loot.map((n,i)=>'<span>'+['银两','精铁','灵草','月露草',c.id===4?'星尘':'妖丹'][i]+' × '+n+'</span>').join(''))+
   line(c.buffs.map((n,i)=>n?P.blessings[i]+' × '+n:'').filter(Boolean).join('，')||'暂未获得祝福。')+
   line('撤退带回一半，战败只留四分之一，各项向下取整。'+(boss?'':'普通战败折寿两年，另需养伤两年。')+'若折寿后寿元耗尽，本世就结束了。你还剩 '+(p.limit-p.age)+' 年寿元。')+
   btn('vPick:-1',confirm==='leave'?'确定离开，本世不再进入':'带回一半，退出秘境','wide');
 }
 function command(a,i){
  let reset=false,ok=true;
  const old=confirm;confirm='';
  if(a==='vOpen'){show(i);reset=true}
  else if(a==='vBuild')ok=P.expand(i);
  else if(a==='vAuto')P.estate().auto=!P.estate().auto;
  else if(a==='vBudget'){const e=P.estate();e.budget=e.budget===2?10:e.budget===10?30:e.budget===30?0:2}
  else if(a==='vStudent')student=student===i?-1:i;
  else if(a==='vJob')ok=P.work(student,i);
  else if(p&&!p.duel){
   if(a==='vClaim'){ok=P.claim();toast(ok?p.notes[0][1]:'眼下还没有你能领的物资。');ok=true}
   if(a==='vRead'){ok=P.study(i);reset=true;if(ok)toast('学会了《'+D.spells[i][0]+'》。')}
   if(a==='vMain'||a==='vSub')ok=Arts.setManual(i,a==='vMain');
   if(a==='vPassive')ok=P.setPassive(i);
   if(a==='vSlot'){slot=i;reset=true}
   if(a==='vSet')set=i;
   if(a==='vForge'){const msg=P.forge(slot,set);ok=!!msg;if(msg){toast(msg);reset=true}}
   if(a==='vLock'){
    const o=Arts.sheet().bag[Math.floor(i/10)],k=i%10;
    if(o&&Affix.lines(o)[k]){const t=o.locks??=[];if(t.includes(k))t.splice(t.indexOf(k),1);else t.push(k)}
   }
   if(a==='vPin')ok=P.change('lock',Math.floor(i/10),i%10);
   const op={vWash:'wash',vKeep:'keep',vWear:'wear',vUp:'up',vScrap:'scrap'}[a];
   if(op){
    if((op==='scrap'||op==='keep'&&P.estate().vault.some(g=>g.slot===slot))&&old!==a+i)confirm=a+i;
    else{ok=P.change(op,i);if(ok&&op==='keep')toast('已存入藏宝楼，下世将自动穿戴。')}
   }
   if(a==='vPolish'){ok=P.polish(i);if(!p||p.events.length)afterStep()}
   if(a==='vVisit'||a==='vRoute'||a==='vPick'){
    if(i===-1&&old!=='leave')confirm='leave';
    else{
     ok=a==='vVisit'?P.visit(i):a==='vRoute'?P.route(i):P.take(i);reset=true;
     if(!p||p.duel||p.events.length){Adventure.reset();afterStep()}
    }
   }
  }
  if(!ok)toast('条件还不够，请再看看所需的材料和年岁。');
  sound();save();render(reset);guide.draw(a);
 }
 return {open,show,command,tip,dock,prep,outcome};
})();
