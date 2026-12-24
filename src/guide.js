'use strict';
// 一次只讲当前能操作的地方。关闭后才记入存档，跨世沿用。
const guide=(()=>{
 let frame=0;
 const current=()=>document.getElementById('tour');
 const active=()=>!!current();
 const seen=key=>S.tips?.includes(key);
 const remember=k=>add(S.tips??=[],k);
 const enabled=()=>!seen('*');
 const target=a=>'[data-a="'+a+'"]';
 function choose(a){
  const review=a==='review';
  if(panel){
   switch(panel){
    case 'growth':return ['hill','.growthSwitch .active','宗门修习','道痕可别全花光啦！选好主修，往后飞升、比试赢来的心得就记在这门功课上。下回下山，你试试第一剑有多重！'];
    case 'all':return ['buildings','.modal [data-a="site:0"]','营造','山门每升一级，下山就能多带一项传承。先看看要花多少木材、青石和道痕，别把家底全掏空啦！'];
    case 'supply':return ['income','.supply .line','宗门产出','三坊修好后，木材、青石和道痕自己就会进库。你下线也能攒，山门升到二级最多能攒十二小时。'];
    case 'book':return ['book','.book .tabs .active','图鉴','我把你见过的东西分门别类记下啦。换一栏翻翻，就知道还有哪些没见过了。'];
    case 'medals':return ['medals','.medals .cap','成就','别小看这本册子！有些灵根、门派和故人，要拿到对应成就，往后的日子里才有机会遇见。'];
    case 'history':return ['history','.history .progressRows','前尘录','历代的事都记在这儿啦。头一回飞升后，还能回来看看人间篇有哪些心愿没了。'];
    case 'brew':return ['brew',target('craft'),'炼丹','缺灵草就去采药，缺银子就去谋生。炼好的丹先收着，要闯大境界时再吃。'];
    case 'break':return ['preparation',target('pill'),'破境准备','先看一眼胜算！有丹药就能选服丹，也可以花一年静心。看看还有多少寿元，再决定要不要闯。'];
    case 'social':return ['social','.social .cap','尘缘','想见老朋友，就在这里拜访。情分到了四点，可以陪对方了却心愿。满五点还得办完心愿，才能结为道侣哦。'];
    case 'retire':return ['retire',target('finish'),'归隐','归隐会结束这一世。只想回山看看？点继续修行，再选返回宗门就好。可别手快呀！'];
    case 'end':return ['end',target('return'),'这一世结束了','回来就好！宗门、道痕和已经解开的成就都还在。下回换副灵根，咱们再试一次。'];
    case 'site':if(idx>=4&&idx<=6)return ['school','.site .cap','学馆传承','先修好学馆，再花道痕参悟。下回择命时就能带走啦！同一座学馆一次只能带一项。'];
    return;
    default:return;
   }
  }
  if((page==='life'||page==='river')&&p?.duel){
   const d=p.duel;
   if(d.result)return;
   if(!seen('fight'))return ['fight','.foretell','先看他要干嘛','瞧，他的架势变啦！点一下招式，下面就能看到谁先动、要挨几下。想好了再点金色的按钮。'];
   if([1,7].includes(Arts.intent(d).k))return ['parry','.hotkeys','这一下可重啦','试试固守，挡住还能反击！要是破甲一剑能抢先出手，也能截断他的重击。'];
   return;
  }
  if(page==='life'&&Adventure.view){
   const v=Adventure.view;
   return ['menu'+v,'.barTabs .active',{tower:'通天塔',study:'功法招式',forge:'百宝阁',clans:'江湖',train:'演武场'}[v],
    {tower:'打到哪一层，我都会帮你记着！星髓先拿去强化镇妖印。碰上首领可得自己出招哦。',study:'主修一门，辅修两门。想试试新学的本事？往下挑六招，去演武场试给我瞧瞧！',forge:'先拿两份精铁打一把剑吧！有了趁手的兵器，还能温养、换词缀呢。',clans:'带些银两登门拜访，混个脸熟。真结了仇也能讲和，别把自己逼进死胡同啦！',train:'放心打，石偶摔不坏！这里不花年岁。试招用的灵草也是我带来的，尽管拿去吧！'}[v]];
  }
  if(page==='map'){
   if(a==='boot'&&!review&&(p||S.count||S.draft||S.level.slice(1,4).some(Boolean)))return;
   if(root.querySelector(target('site:7')))return ['welcome',target('site:7'),'修复三坊','山路绕晕了吧？我是小师妹阿铃，钥匙在我这儿！先修好三坊，你下山后也有人砍柴、采石、攒道痕。','site:7','看看三坊'];
   if(a==='build'||review||a==='home'||a==='return')return ['depart',target('depart'),p?'续写此生':'下山入世',p?'回来歇歇脚也好！想接着修行，就点这里。这一世还没结束呢。':'行囊收好啦！从这儿下山，每一世都从十六岁开始。先去挑个喜欢的命格吧。','depart',p?'继续修行':'去择命'];
   return;
  }
  if(page==='hall'){
   if(hallTab===1)return ['pupils','.hall .folio button[data-a]','收徒与派驻','一个人忙不过来吧？收下弟子，点「授课与派驻」，派去三坊帮忙，产出就能多一些。'];
   if(hallTab===0||hallTab===2)return ['manual','.hall .hint','传世功法','每位祖师能留下一卷功法。修好藏经阁再誊录，往后下山就有家传的本事啦！'];
  }
  if(page==='draft'){
   if(!seen('legacy')&&a==='trait'&&S.draft.traits.length===3&&(S.learned.length||lineage().books.length))return ['legacy','.legacyTitle','带上传承','这几项本事是前人留下的，别落在山上啦！功法和学馆传承共用栏位。点一下选中，再点一下就能换。'];
   if(a==='trait'&&S.draft.traits.length===3&&lands().maps.some(z=>z.relic))return ['gift','[data-a^="gift:"]','随行法宝','瞧，工坊送来的宝贝！每世能带一件，不挤占传承的位置。'];
   if(review||['depart','rDepart'].includes(a))return ['draft','.talentTitle','择命入世','九样天赋挑三样，哎，我也想全带走！命格不合心意就重掷，掷过的结果还能选回来。'];
  }
  if(page==='life'){
   if(['run','choose','attempt'].includes(a)&&lands().job&&canPlay(lands().job)&&lands().job.stage>0&&!seen('due'))return ['due','.routeMini','到约好的年岁啦','还记得上次没办完的事吗？时辰刚刚好，点这里就能回来接着办。','rJob','继续历练'];
   if(a==='rLife'&&lands().job&&!seen('returnTrip'))return ['returnTrip','.routeMini','接着办差','回来先修行，到了约好的年岁，再点这里接着办。做到哪儿我都记着呢！'];
   if(review||a==='begin'||a==='depart')return ['life',target('run'),'安排行程','修行要攒修为，闯过九个大境界！先选闭关，再选三年，点金色按钮就出发。没盘缠了就去谋生。'];
   if(ready()&&!seen('break'))return ['break',target('break'),'突破大境界','修为攒够啦！点这里先看胜算。大境界没闯过去会受伤，重了还会丢命，别急着按确认哦。'];
   if(p.rank>=9&&!seen('cloud'))return ['cloud',target('act:5'),'金丹云游','金丹在手，能出远门啦！云游能攒修为，连续十五年还有一株灵草。'];
   if(p.age>=31&&!seen('retireOpen'))return ['retireOpen',target('retire'),'归隐已开放','想换个活法？现在可以归隐，结算道痕再过下一世。只想回宗门，可别点这个呀。'];
   if(p.age>=20&&!lands().job&&lands().last!==S.count+1&&!seen('riverEntry'))return ['riverEntry','.routeMini','山河历练','想听故事吗？点这里进十二域，挑一件事亲自去办。修行照旧，路上还能给宗门捎些材料。','rAtlas','去看看'];
  }
  if(page==='river')return riverTip(a);
 }
 function riverTip(a){
  const c=lands(),q=activeRoad(),i=c.region,z=area(i),m=D.maps[i],occupied=c.last===S.count+1;
  if(roadView==='ledger'){
   const job=c.job;
   return ['ledger',job?'.rResume[data-a="rJob"]':target('rAtlas'),'山河志是游记',job?'这里能翻旧事、看画卷。你还有一件事没办完，点亮着的这一行就能接着走啦。':'这里收着走过的路、看过的画。想出门办事，得回「十二域」挑个地方哦。',job?'rJob':'rAtlas',job?'继续历练':'看地图'];
  }
  if(roadView==='overview'){
   if(!p)return ['needLife',target('rDepart'),'先下山','十二域是地图，山河志是游记。要亲自去历练，先得下山开启这一世。工坊和驻地在山上也能管哦。','rDepart','去择命'];
   if(c.job)return ['resume','.rResume[data-a="rJob"]','继续历练','差事还没办完呢！点这里接着上回走，不用再从头找地方啦。','rJob','继续历练'];
   if(occupied)return ['finished',target('rLife'),'本世已办完','这回故事收好啦！可以回去修行，也能去工坊做东西、安顿驻地。下一世再来接下一回。','rLife','回去修行'];
   const next=c.maps.findIndex((x,k)=>k>0&&openZone(k)&&doneAt(x)===0&&!seen('zone'+k));
   if(next>0){
    const place=D.maps[next];
    return ['zone'+next,target('rRegion:'+next),'新地方开了','我打听到去'+place.name+'的路啦！这里能攒'+place.raw+'、练'+place.skill+'。原来的地方随时都能回去。','rRegion:'+next,'去'+place.name];
   }
   const j=c.maps.findIndex((x,k)=>openZone(k)&&doneAt(x)<30);
   if(j>=0)return ['atlas',target('rRegion:'+j),'十二域是地图','看，这里是'+D.maps[j].name+'！进地图挑一回故事，就算出发啦。山河志是我替你记的游记，回来再翻也不迟。','rRegion:'+j,'去'+D.maps[j].name];
   return ['advanced','.river .roadhero h1','四境工程','每三处地方能合建一项工程。先过三地绝境，再去第三地看看还差多少材料。'];
  }
  if(roadView==='detail'){
   if(routeTab===1)return ['shop',target('rCraft:0'),'地方工坊','把'+m.raw+'做成'+m.crafted+'，才能升技艺、修工坊、造法宝。缺料可以等工坊慢慢攒，也能去下面跑一趟采运。'];
   if(routeTab===2)return ['station','.rTabs','驻地','办完一整条故事，才能安顿那里的居民。经营驻地要忙三季，不占你这一世的历练名额。'];
   if(routeTab===3)return ['trial','.rTabs','绝境','先办完当地三十回故事，安顿六处驻地。技艺到八级、工坊到三级，就能挑战强敌啦。'];
   if(!p)return ['zoneNeed',target('rDepart'),'下山才能接故事','你现在还在宗门呢！先下山择命，再进山河，这些故事就能亲自去办啦。','rDepart','去择命'];
   if(c.job)return ['pending','.rResume[data-a="rJob"]','还有差事没办完','手里的事先办完哦。想接着走，点这里就能回到那一场。','rJob','继续历练'];
   if(z.n.some((v,j)=>v===lengths[j]&&!z.keep.includes(j))&&!seen('stationOpen'))return ['stationOpen',target('rTab:2'),'驻地开放了','一整条故事办完啦！人都接回来了，去驻地看看怎么安置吧。','rTab:2','看驻地'];
   if(z.raw>=8&&!seen('shopOpen'))return ['shopOpen',target('rTab:1'),'材料够了','这一趟没白跑！已经攒够八份'+m.raw+'，去工坊就能加工成'+m.crafted+'啦。','rTab:1','看工坊'];
   if(occupied)return ['finished',target('rLife'),'本世已办完','四场都过啦！这回的进度会留下来。先回去修行吧，下一世还能接着走。','rLife','回去修行'];
   const j=z.n.findIndex((v,n)=>v<lengths[n]);
   if(j>=0)return ['story',target('rTake:'+j),'从这里接故事','六条故事随你挑。点「前往」就接下这一回，分四场办完。每世最多办一回，没做完的能留给下一世。'];
  }
  if(!q||!['job','camp'].includes(roadView))return;
  if(!canPlay(q))return p?['wait','.river [data-a="rLife"].primary','先回去修行','约在 '+deadline(q)+' 岁见面，你现在 '+p.age+' 岁。回去安排行程，等到了年岁，再点修行页上那条差事。','rLife','回去修行']:['newLife',target('rDepart'),'后人接手','上一世留下的差事还在。先下山，再回来接着办，已经做完的部分不会丢。','rDepart','下山'];
  if(q.phase===2)return ['ending','.river h2','落笔前想一想','三个结局只能写一个。拿不定主意的话，先在设置里导出一份存档吧。'];
  if(q.phase===3)return ['retry',target('rRetry'),'再试一次吧','我把前几场的东西都收好啦！这回只重试眼前这一场。'+(q.danger>=5?'险情快到五了，记得用掩护。':'先看清当地的要求，可别只顾着赶路呀。')];
  if(q.phase===1)return q.j<6?['reward',target('rResolve:0'),'这一场过啦','来，看看这一趟能带回些什么！想多拿些修为，还是多带些材料？你拿主意吧！']:['wrap',target('rResolve:0'),'这一场过啦','奖励都在这儿了，快收好吧！'];
  if(q.i===0&&q.board&&root.querySelector('.salvage')&&!seen('cargo'))return ['cargo','.salvage','等一下，先数数空位','这箱子要占两个位置。小船上放了箱子，船工可就坐不下啦！先救人也能交差，等下回改好船再来打捞吧。'];
  if(q.board)return ['field'+q.i,'.river .objective',World.mode[q.i],World.tips[q.i]];
  const s=D.maps[q.i].play;
  if(a==='rTake'&&seen('goals')&&!seen('local'+q.i))return ['local'+q.i,'.trialBox','先看看这里的规矩',s[3]+'记得赶在最后一轮做满 '+q.need+' 次'+D.maps[q.i].task+'哦！'];
  if(q.danger>=3&&!seen('risk'))return ['risk',target('rWay:2'),'当心险情','慢点儿！险情一到五，这场就得从头来。试试掩护，出手前瞧瞧险情会变成多少。'];
  if(combo(q)&&!seen('combo'))return ['combo','.linkHint','连招','看见这行招式了吗？按顺序出两招，第二招换个目标，就能多走三步、少一点险情。'];
  if(a==='rLane'&&!seen('styles')&&!seen('power'))return ['styles',target('rStyle:2'),'再挑招式',q.i===0?'划累了就歇桨，能恢复三点体力。看见「顺势」了吗？在那里快划就能借流。退潮的时候，哪里都行！':s[3]];
  if((a==='rStyle'||a==='rWay')&&!seen('move'))return ['move',target('rMove'),'点这里才出手','稳步照常走，抢进多走两步但会添险情，掩护能降险。选好了，点这个金色按钮才算一轮。'];
  if(q.turn>0&&!seen('styles')&&!seen('power'))return ['power',target('rStyle:2'),'看好余量',s[3]];
  return ['goals','.river .roadchoices','先选一个目标','「'+s.slice(4,7).join('」「')+'」都得办完。'+(q.need?'还要'+D.maps[q.i].task+' '+q.need+' 次。':'')+'先挑一件，再选招式。咱们可得赶在最后一轮办完呀！'];
 }
 function finish(act){
  const el=current();if(!el)return;
  const go=act==='go'?el.dataset.go:'';
  remember(el.dataset.key);
  if(act==='stop')remember('*');
  el.remove();
  for(const n of root.children)n.inert=n.classList.contains('game')&&!!panel;
  save();
  if(act==='stop')toast('已暂停引导。想找阿铃，可以在设置里再叫她。');
  if(go&&!blocked)command(go);
 }
 function draw(a){
  if(blocked||active()||!enabled()||a==='accept')return;
  const tip=choose(a);
  if(!tip||seen(tip[0]))return;
  const [key,selector,title,text,go='',label='知道啦']=tip;
  const node=root.querySelector(selector);
  if(!node?.getClientRects().length)return;
  for(const n of root.children)n.inert=true;
  const el=document.createElement('div');el.id='tour';el.dataset.target=selector;el.dataset.key=key;el.dataset.go=go;
  el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','tourHeading');
  el.setAttribute('aria-describedby','guideText');
  el.innerHTML=`<div class="guideLimits"></div><button class="spot" data-guide="go" tabindex="-1" aria-label="${label}"></button>
   <div class="tourCard">
    ${Gallery.tile('guideArt',0,'小师妹阿铃')}
    <div class="guideDialogue"><div class="guideCap"><b>小师妹 · 阿铃</b><button data-guide="close" aria-label="关闭这条引导">×</button></div>
    <h3 id="tourHeading">${title}</h3><p id="guideText">${text}</p></div>
    <div class="guideActions"><button data-guide="stop">暂停引导</button>
    <button class="primary" data-guide="go">${label} ›</button></div>
   </div>`;
  el.addEventListener('click',e=>{
   const b=e.target.closest('button[data-guide]');
   if(b){e.stopPropagation();finish(b.dataset.guide)}
  });
  root.appendChild(el);position();
  el.querySelector('.primary').focus({preventScroll:true});
 }
 function settings(){
  return '<div class="row wide coachSettings">'+btn('review','重看引导')+btn('quiet',enabled()?'暂停引导':'开启引导')+'</div>';
 }
 function toggle(){
  if(enabled())remember('*');else S.tips=S.tips.filter(k=>k!=='*');
  toast(enabled()?'新功能出现时，阿铃会来帮忙。':'已暂停引导，随时可以再开启。');
 }
 function position(){
  const el=current();if(!el)return;
  let target=Array.from(root.querySelectorAll(el.dataset.target)).find(e=>e.getClientRects().length);
  if(!target){finish('close');return}
  if(target.matches('.regionCard')&&innerHeight<480){target=target.querySelector('b')||target;el.dataset.focus='name'}else el.dataset.focus='whole';
  const card=el.querySelector('.tourCard'),spot=el.querySelector('.spot');
  const limits=el.querySelector('.guideLimits').getBoundingClientRect();
  const scroll=target.closest('main.scroll,.inside');
  if(scroll){
   const m=scroll.getBoundingClientRect(),t=target.getBoundingClientRect();
   const dock=scroll.querySelector('.draftDock,.planDock');
   const top=Math.max(limits.top,m.top,scroll.matches('main')?root.querySelector('.inner header')?.getBoundingClientRect().bottom||0:0);
   const bottom=Math.min(limits.bottom,m.bottom,dock&&!dock.contains(target)?dock.getBoundingClientRect().top:m.bottom);
   if((t.top<top+4||t.bottom>bottom-4||innerHeight<=500||Math.min(t.top-limits.top,limits.bottom-t.bottom)>190)&&!(dock?.contains(target)&&['fixed','sticky'].includes(getComputedStyle(dock).position))){
    const y=innerHeight<=500?top+12:top+Math.max(10,(Math.max(bottom,top+120)-top-t.height)*.34);
    scroll.scrollTop+=t.top-y;
   }
  }
  const t=target.getBoundingClientRect(),pad=4;
  const x=Math.max(2,t.left-pad),y=Math.max(2,t.top-pad),right=Math.min(innerWidth-2,t.right+pad),bottom=Math.min(innerHeight-2,t.bottom+pad);
  Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.max(1,right-x)+'px',height:Math.max(1,bottom-y)+'px'});
  const fit=(v,min,max)=>Math.max(min,Math.min(max,v)),gap=16;
  card.style.width='';card.style.maxHeight='';
  let w=card.offsetWidth,h=card.offsetHeight;
  const above=y-limits.top-gap,below=limits.bottom-bottom-gap;
  const left=x-limits.left-gap,side=limits.right-right-gap;
  let cx=fit((x+right-w)/2,limits.left,limits.right-w);
  let cy;
  if(Math.max(above,below)>=h){
   cy=below>=h&&t.top<innerHeight*.5||above<h?bottom+gap:y-gap-h;
  }else if(Math.max(left,side)>=273){
   card.style.width=Math.min(w,Math.max(left,side))+'px';w=card.offsetWidth;h=card.offsetHeight;
   cx=side>=left?right+gap:x-gap-w;
   cy=fit((y+bottom-h)/2,limits.top,limits.bottom-h);
  }else{
   card.style.maxHeight=Math.max(70,Math.max(above,below))+'px';
   cy=below>=above?bottom+gap:limits.top;
  }
  if(innerWidth>720&&innerHeight>540)cx=fit(cx,limits.left+card.offsetWidth*.108,limits.right-card.offsetWidth);
  cy=fit(cy,limits.top,limits.bottom-card.offsetHeight);
  Object.assign(card.style,{left:cx+'px',top:cy+'px'});
 }
 function resize(){cancelAnimationFrame(frame);frame=requestAnimationFrame(position)}
 // 大图解码时下一帧可能来得较迟，旋转屏幕后先按新尺寸对齐。
 window.addEventListener('resize',()=>{if(active()){position();resize()}});
 document.addEventListener('load',e=>{if(active()&&e.target.tagName==='IMG')resize()},true);
 window.visualViewport?.addEventListener('resize',resize);
 document.fonts?.ready.then(resize);
 return {active,enabled,draw,settings,toggle,skip:()=>finish('close')};
})();
