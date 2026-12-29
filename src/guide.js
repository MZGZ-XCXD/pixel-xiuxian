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
 // 每页独立记录。带问号的下一步只移动高亮，不执行高亮处的操作。
 const askButton=()=>btn('askGuide','问阿铃','askGuide');
 function growthTip(a,step){
  const ask=a==='ask',g=Growth.get(),has=s=>!!root.querySelector(s);
  const follow=(k,t)=>['?'+k,t];
  if(panel==='growth'){
   switch(Hill.tab){
    case 0:{
     const select='.growthPaths .active';
     if(step==='auto')return ['trainAuto',target('gAuto'),'给宗门留点家底',(g.auto?'已经开着啦！':'要我帮忙吗？')+'归山时只把超过 72 点的道痕投给主修。主修练满了我就停。'];
     if(step==='pay'||a==='gFocus'){
      const pay='.growUI [data-a^="gInvest:"].primary';
      const need=Number(root.querySelector(pay)?.dataset.a.split(':')[1]);
      const text=!need?'这门功课已经修满啦！换一门看看吧。':
       need>S.res[2]?'攒够 8 点进度就能升一级。咱们还缺 '+(need-S.res[2])+' 点道痕，'+(S.level[3]?'祖师殿会慢慢攒，历练归山也能带回来。':'先去营造里修好祖师殿吧！'):
       '这门功课再投 '+need+' 点道痕就能升一级！每花 1 点添 1 点进度，攒够 8 点就升级。下回入世就能用上啦！';
      return ['trainPay',need?pay:select,'这一门怎么练？',text,...follow('auto','怎么自动投入？')];
     }
     if(a==='gSelect'&&has(target('gFocus')))return ['trainFocus',target('gFocus'),'想换一门主修？','点这里才算换好。以后飞升、试炼和山河历练攒下的进度，就记在新主修上。原来练的还在，放心吧！'];
     if(ask||a==='gOpen'){
      const chosen=root.querySelector(select+' b').textContent,main=Growth.names[g.focus];
      const text=chosen===main?'八门的进度都能帮后人提速。咱们现在主修'+main+'，试炼赢来的进度会记在这一门。想换？点别的功课，再选「改为主修」就行啦！':
       '你挑了'+chosen+'，主修还是'+main+'。道痕能直接投给'+chosen+'。想把试炼进度也算过来？点「改为主修」就好！';
      return ['trainPath',select,'先挑一门功课',text,...follow('pay','道痕怎么花？')];
     }
     return;
    }
    case 1:{
     const [vein,mine,array,tower]=g.build;
     if(step==='power'||(a==='gBuild'&&tower))return ['trainPower',target('gMill:2'),'修炼塔能传功','我替你算过啦，传功一回要 2 份灵晶，能给主修添 '+(2+Math.floor(tower/3))+' 点进度。修炼塔升高了，还能多添几分！'];
     if(step==='crystal'||(a==='gBuild'&&mine))return ['trainCrystal',target('gMill:1'),'攒材料炼灵晶','凑齐 6 份灵砂和 4 份玄铁，就能炼一炉灵晶。留几份给弟子，往后修炼塔传功也用得着。',...(tower?follow('power','怎么传功？'):[])];
     if(step==='gather'||a==='gBuild'&&vein)return ['trainGather',target('gMill:0'),'等不及收成啦？','每十分钟收一轮，离山也照收。赶着用就花 4 份木材和 2 份青石，立刻再采一轮。',...(mine?follow('crystal','怎么炼灵晶？'):[])];
     if(ask||a==='gOpen'){
      const next=!vein?0:!mine?1:array<2?2:!tower?3:-1;
      const tips=['先开灵脉采灵砂。攒够 4 份灵砂，再备好木材、青石和道痕，就能建玄铁矿啦！','灵脉已经出砂啦。建好玄铁矿，拿灵砂和玄铁一起炼灵晶。','把聚灵阵升到二级吧！下次入世修炼更快，还能接着建修炼塔。','聚灵阵已经够用了！建好修炼塔，就能用灵晶给主修传功。','四处都建好啦！看看库里缺什么，先扩建产得慢的那一处。'];
      return ['trainSite',next<0?'.growUI .growthValues':!S.level[3]&&!vein?'.growUI [data-a="all"]':target('gBuild:'+next),'先建哪一处？',!S.level[3]&&!vein?'先到「营造」修好祖师殿，再回来开灵脉。我帮你看着山门！':tips[next<0?4:next],...(vein?follow('gather','怎么采集？'):[])];
     }
     return;
    }
    case 2:{
     const worker='.growUI [data-a^="gWork:"]';
     if(step==='teach')return ['trainTeach',g.work[0]>=0?target('gTeach:'+g.work[0]):'.growUI [data-a^="gTeach:"]','给弟子一份灵晶','一份灵晶能添 2 点学业。每攒够 5 点就能升一境，派出去采集时，带回来的材料也会更多。'];
     if(!ask&&!['gOpen','gEnroll'].includes(a))return;
     if(!has(worker))return ['trainEnroll','.growUI [data-a^="gEnroll:"]','挑个弟子帮忙吧','先收一位弟子，往后每过一世就能多收一位。想让谁去采矿？瞧瞧资质，资质高的能多背些回来！'];
     if(g.work[0]>=0)return ['trainWork',target('gWork:'+(2*g.work[0])),'灵脉有人照看啦','看见「卸任」了吧？这位弟子已经在灵脉帮忙。要换人，直接在另一位弟子名下点「灵脉」就好。',...follow('teach','怎么教弟子？')];
     return ['trainWork',worker,'给弟子安排差事',g.build[0]?'点「灵脉」就能派人采灵砂。每人只能领一份差事，调来这儿，原来的活儿就得换人啦！':'先去「扩建」开一条灵脉，再回来派弟子采灵砂。弟子境界越高，每轮带回来的越多。',...follow('teach','怎么教弟子？')];
    }
    case 3:{
     if(!ask&&a!=='gOpen')return;
     const wear='.growUI [data-a^="gWear:"]';
     if(has(wear))return ['trainWear',wear,'下回带哪件？','点「下次带走」就装好了，想留在山上就点「收起」。带走的是副本，打磨后记得重新传世哦！'];
     return ['trainVault',has(target('gForge'))?target('gForge'):'.growUI .tiles .xcard:first-child','给后人留件宝贝','下山后去百宝阁，花 3 点道痕就能把一件装备留给后人。兵器和防具各能留一件，凑成同一套还有额外好处！'];
    }
    case 4:if(ask||a==='gOpen')return ['trainRecord','.growUI .growthHero .xline','哪一招最厉害？','我记下了你一招打出的最高伤害，演武场切磋不算。登塔后，还能来查每层的最快纪录！'];
   }
   return;
  }
  if(Adventure.view==='forge'){
   const gear=has('[data-a^="xkeep:"]');
   if(step==='keep'||a==='xhone'||a==='xalign')return ['forgeKeep','[data-a^="xkeep:"]','舍不得这件？','花 3 点道痕就能传给后人。兵器和防具各留一件。要是写着「替换传世」，可得看清会换掉哪一件呀！'];
   if(step==='gear'||a==='xmake'&&gear)return ['forgeGear','[data-a^="xhone:"]','再磨一磨吧！','喜欢这件装备，只嫌其中一条不好用？点那条旁边的「更换」，花一份精铁就能换成你挑的那条，别的都留着！「改铸」换的是套系哦。',...follow('keep','怎么传世？')];
   if(ask||a==='xforge')return ['forgeStart',gear?'.inventory [data-a="gOpen:3"]':target('xmake:0'),'百宝阁',gear?'点这里能看传世库。'+(Motion.enabled()?'换上兵器就能看见你拿着它的样子啦！'+(innerWidth<=740||innerHeight<=530?'点上方的小窗还能跳回去哦。':''):'')+'想改词条？点「更换」先看数值，选好再花精铁。':'咱们先打把兵器吧！要用 2 份精铁。手里缺铁，就拿 3 两银子买一份。打好后，还能把它留给后人。',...(gear?follow('gear','怎么改装备？'):[])];
  }
  if(Adventure.view==='tower'){
   if(step==='bosses')return ['towerBoss','.towerBosses','天涯三妖','这三位可得你亲自出招！每只妖每世能领一次奖励。打不过就下回再来，输了不耗年岁，用过的灵草可拿不回来。'];
   if(step==='seal'||a==='xsettle'&&g.stores[3]>=Growth.sealPrice())return ['towerSeal',target('xseal'),'星髓怎么用？','把星髓嵌进镇妖印，登塔和打天涯三妖时，你就能打得更疼，挨打也轻些。这枚印能传给后人哦！',...follow('bosses','天涯三妖呢？')];
   if(step==='floor')return ['towerFloor','.inventory [data-a^="xclimb:-"]','先试这一层','每五层有位首领，得自己出招。每层只有头一回打赢能领奖，换个难度再来，也只能刷新纪录。',...follow('seal','星髓怎么用？')];
   if(ask||a==='xtower')return ['towerMode','.difficulty .active','通天塔怎么闯？','先挑难度吧！「寻常」最稳当，越往右对手越厉害，赢了给的星髓也越多。打到哪一层，转世后还能接着爬。',...follow('floor','看看对手')];
  }
 }
 function choose(a,step){
  const review=a==='review';
  if(panel){
   switch(panel){
    case 'pavilion':return Pavilion.tip(a);
    case 'growth':return growthTip(a,step);
    case 'all':return ['buildings','.modal [data-a="site:0"]','营造','山门每升一级，下山就能多带一项传承。先看看要花多少木材、青石和道痕。'+(Motion.enabled()?'林场升到二级，我带你去看水车呀！':'别把家底全掏空啦！')];
    case 'supply':return ['income','.supply .line','宗门产出','三坊修好后，木材、青石和道痕自己就会进库。你下线也能攒，山门升到二级最多能攒十二小时。'];
    case 'book':return ['book','.book .tabs .active','图鉴','我把你见过的东西分门别类记下啦。换一栏翻翻，就知道还有哪些没见过了。'];
    case 'medals':return ['medals','.medals .cap','成就','别小看这本册子！有些灵根、门派和故人，要拿到对应成就，往后的日子里才有机会遇见。'];
    case 'history':return ['history','.history .progressRows','前尘录','历代的事都记在这儿啦。头一回飞升后，还能回来看看人间篇有哪些心愿没了。'];
    case 'brew':
     if(a==='doseTab'){
      if(furnaceTab===2||furnaceTab===3)return ['doseCaps',target('doseTab:'+furnaceTab),'给以后留个位置吧','属性丹一世六枚，延寿丹三枚。给好丹留个位置吧！'];
      if(furnaceTab===9)return ['doseSource',target('doseTab:9'),'我替你记着呢','不必一趟采齐。瞧，采了几年我都替你记着呢！'];
      if(furnaceTab===7)return ['doseHunt',target('doseTab:7'),'这些丹得靠你出招！','看准对手，每世头一回打赢就能拿到！'];
     }
     if(a!=='brew')return;
     if(!seen('brew'))return ['brew',target('craft'),'炼丹','先拿灵草和银子炼一枚，闯大境界时再吃哦！'];
     return ['doseTabs',target('doseTab:9'),'丹炉添新方啦','缺了哪味药？点「药引」，我带你去找！'];
    case 'event':
     if(p?.events[0]?.type==='storm'&&Motion.enabled())return ['stormWays','.event .inside>.option','三关九雷','雷声再响也别慌！每一关只挑一次应对的办法。先看看要花多少寿元或灵草，咱们可得留些给下一关。'];
     return;
    case 'break':if(p.rank>0&&ready()&&seen('preparation'))return ['meridian','.pPrep','要不要多留一年？','直接破境也行呀。若是寿元还宽裕，多花一年打磨，往后的斗法可就轻松些啦！'];return ['preparation',target('pill'),'破境准备','先看一眼胜算！有丹药就能选服丹，也可以花一年静心。看看还有多少寿元，再决定要不要闯。'];
    case 'social':return ['social','.social .cap','尘缘','想见老朋友，就在这里拜访。情分到了四点，可以陪对方了却心愿。满五点还得办完心愿，才能结为道侣哦。'];
    case 'retire':return ['retire',target('finish'),'归隐','归隐会结束这一世。只想回山看看？点继续修行，再选返回宗门就好。可别手快呀！'];
    case 'end':
     if(S.end?.growth){
      if(step==='returnTrain')return ['trainBack',target('gobackTrain'),'带着道痕回山','点「回山修习」就能去选主修、花道痕。先回宗门也行，东西我都收好啦！','gobackTrain','回山修习'];
      return ['trainGain','.growthResult .growthValues','这趟没白跑！','瞧，箭头右边是下回的加成！历代带回的前 300 点道痕，花了也算。再拿去修习，下回闭关就更划算啦！','?returnTrain','去哪儿修习？'];
     }
     return ['end',target('return'),'这一世结束了','回来就好！宗门、道痕和已经解开的成就都还在。下回换副灵根，咱们再试一次。'];
    case 'site':if(idx>=4&&idx<=6)return ['school','.site .cap','学馆传承','先修好学馆，再花道痕参悟。下回择命时就能带走啦！同一座学馆一次只能带一项。'];
    return;
    default:return;
   }
  }
  if((page==='life'||page==='river')&&p?.duel){
   const d=p.duel;
   if(d.result)return;
   if(!seen('fight'))return ['fight','.foretell','先看他要干嘛','瞧，他要出招啦！先选一招，看看谁先动、要挨几下。想好了再点金色按钮。'+(Motion.enabled()&&(innerWidth<=740||innerHeight<=530)?'画面滑出去了？点上面的小窗就能跳回来！':'')];
   if([1,7].includes(Arts.intent(d).k))return ['parry','.hotkeys','这一下可重啦','试试固守，挡住还能反击！要是破甲一剑能抢先出手，也能截断他的重击。'];
   return;
  }
  if(page==='life'&&Adventure.view){
   const v=Adventure.view;
   if(v==='study'&&root.querySelector('.bookSwitch')&&!seen('bookControl'))return ['bookControl','.bookSwitch','功法也能停一停','盘缠紧了？花银子的功法能先停下，斗法照样能用。借命诀可得想好了，点开再闭关会折寿哦！'];
   if(v==='tower'||v==='forge')return growthTip(a,step);
   if(v==='clans'&&Wander.solo()){
    if(Wander.invites().length&&(a==='ask'||!seen('schoolPost')))return ['schoolPost','.letters .xline','有人送帖子来啦！','有请帖就不用攒声望啦！先看看要去哪里、做什么差事。想再逛逛？点「先收着」，我替你保管。'];
    if(Wander.eligible()&&(a==='ask'||!seen('roamStudy')))return ['roamStudy','.wanderStudy .xline','云游还能悟道呢！','一个地方累积云游三年，就能得 1 点心得。六处都能去！想在路上多攒些修为，就试试吐纳。拜师之后，这些本事就用不上啦。'];
    if(a==='ask'||!seen('schoolOpen'))return ['schoolOpen','.schoolRules .xline','错过会试也别急','满 31 岁后，去拜访心仪的门派。一次花 2 两银子，能攒 1 点声望。攒够 2 点就能申请。还想拿「自证其道」的话，先别拜师，自己结丹！'];
   }
   return ['menu'+v,'.barTabs .active',{study:'功法招式',clans:'江湖',train:'演武场'}[v],
    {study:'主修一门，辅修两门。想试试新学的本事？往下挑六招，去演武场试给我瞧瞧！',clans:'带些银两登门拜访，混个脸熟。真结了仇也能讲和，别把自己逼进死胡同啦！',train:'放心打，石偶摔不坏！这里不花年岁。试招用的灵草也是我带来的，尽管拿去吧！'}[v]];
  }
  if(page==='map'){
   if(a==='boot'&&!review&&(p||S.count||S.draft||S.level.slice(1,4).some(Boolean)))return;
   if(root.querySelector(target('site:7')))return ['welcome',target('site:7'),'修复三坊','山路绕晕了吧？我是小师妹阿铃，钥匙在我这儿！先修好三坊，你下山后也有人砍柴、采石、攒道痕。','site:7','看看三坊'];
   if((a==='home'||a==='return')&&!p?.duel&&seen('depart')&&!seen('trainPath')&&S.res[2]>0)return ['trainEntry','.growthEntry','道痕有用处啦','攒下的道痕能换成下回入世的本事。点这里就能挑一门来练，还能扩建宗门、给弟子安排差事。','gOpen:0','看看修习'];
   if(a==='build'||review||a==='home'||a==='return')return ['depart',target('depart'),p?'续写此生':'下山入世',p?'回来歇歇脚也好！想接着修行，就点这里。这一世还没结束呢。':'行囊收好啦！从这儿下山，每一世都从十六岁开始。先去挑个喜欢的命格吧。','depart',p?'继续修行':'去择命'];
   return;
  }
  if(page==='hall'){
   if(hallTab===1)return ['pupils','.hall .folio button[data-a]','收徒与派驻','一个人忙不过来吧？收下弟子，点「授课与派驻」，派去三坊帮忙，产出就能多一些。'];
   if(hallTab===0||hallTab===2)return ['manual','.hall .hint','传世功法','每位祖师能留下一卷功法。修好藏经阁再誊录，往后下山就有家传的本事啦！'];
  }
  if(page==='draft'){
   if(a==='roll'&&!seen('constitution'))return ['constitution','.constitution','体质一世不变','骰子能换灵根，可换不了这副身子！看看体质擅长什么，再挑几样合拍的天赋吧。'];
   if(!seen('legacy')&&a==='trait'&&S.draft.traits.length===3&&(S.learned.length||lineage().books.length))return ['legacy','.legacyTitle','带上传承','这几项本事是前人留下的，别落在山上啦！功法和学馆传承共用栏位。点一下选中，再点一下就能换。'];
   if(a==='trait'&&S.draft.traits.length===3&&lands().maps.some(z=>z.relic))return ['gift','[data-a^="gift:"]','随行法宝','瞧，工坊送来的宝贝！每世能带一件，不挤占传承的位置。'];
   if(review||['depart','rDepart'].includes(a))return ['draft','.talentTitle','择命入世','九样天赋里挑三样，选好就点「下山入世」吧！没学传承也能走。放心掷骰子，体质和天赋都不会变！'];
  }
  if(page==='life'){
   if(['run','choose','attempt'].includes(a)&&lands().job&&canPlay(lands().job)&&lands().job.stage>0&&!seen('due'))return ['due','.routeMini','到约好的年岁啦','还记得上次没办完的事吗？时辰刚刚好，点这里就能回来接着办。','rJob','继续历练'];
   if(a==='rLife'&&lands().job&&!seen('returnTrip'))return ['returnTrip','.routeMini','接着办差','回来先修行，到了约好的年岁，再点这里接着办。做到哪儿我都记着呢！'];
   if(Wander.invites().length&&!seen('newPost'))return ['newPost',target('xclans'),'山下有人找你！','我替你收了封拜师帖，拆开看看吧！就算已经结了金丹，照样能去拜师。','xclans','去江湖看看'];
   if(Wander.eligible()&&Wander.points(Wander.data())&&!seen('roamPoint'))return ['roamPoint',target('xclans'),'这趟没白走！','你攒下散修心得啦！来江湖看看，想练吐纳、定心还是拆招？','xclans','去参悟'];
   if(review||a==='begin'||a==='depart')return ['life',target('nextYear'),'安排行程','先选件事，再点这里，咱们就过一年啦！想连着闭关几年，就在下方选好年数，点金色按钮。'];
   if(ready()&&!seen('break'))return ['break',target('break'),'突破大境界','修为攒够啦！点这里先看胜算。大境界没闯过去会受伤，重了还会丢命，别急着按确认哦。'];
   if(Potential.left()&&!seen('shape'))return ['shape',target('hero'),'又能长本事啦！','每进一个大境界，就能在行囊里挑一样加五点。想练得快，选资质。想学功法，选悟性。想多碰上好事，就选气运！','hero','去培养'];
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
  if(!go&&panel==='end'&&['trainGain','trainBack'].includes(el.dataset.key))root.querySelector('.end .inside').scrollTop=0;
  if(go.startsWith('?'))draw('ask',go.slice(1));
  else if(go&&!blocked)command(go);
 }
 function draw(a,step=''){
  const manual=a==='ask';
  if(blocked||active()||!manual&&!enabled()||a==='accept')return;
  const tip=choose(a,step);
  if(!tip||!manual&&seen(tip[0]))return;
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
    <div class="guideActions"><button data-guide="${manual||go.startsWith('?')?'close':'stop'}">${manual||go.startsWith('?')?'我自己试试':'暂停引导'}</button>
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
  card.style.width='';card.style.maxHeight='';
  const gap=innerHeight<360?10:16,pad=4;
  const scroll=target.closest('main.scroll,.inside');
  if(scroll){
   const m=scroll.getBoundingClientRect(),t=target.getBoundingClientRect();
   const dock=scroll.querySelector('.draftDock,.planDock');
   const tabs=scroll.querySelector('.growthSwitch');
   const sticky=tabs&&getComputedStyle(tabs).position==='sticky'?tabs.getBoundingClientRect().bottom:0;
   const top=Math.max(limits.top,m.top,sticky,scroll.matches('main')?root.querySelector('.inner header')?.getBoundingClientRect().bottom||0:0);
   const bottom=Math.min(limits.bottom,m.bottom,dock&&!dock.contains(target)?dock.getBoundingClientRect().top:m.bottom);
   if((t.top<top+4||t.bottom>bottom-4||innerHeight<=500||Math.min(t.top-limits.top,limits.bottom-t.bottom)>190)&&!(dock?.contains(target)&&['fixed','sticky'].includes(getComputedStyle(dock).position))){
    const y=innerHeight<=500?top+12:top+Math.max(10,(Math.max(bottom,top+120)-top-t.height)*.34);
    scroll.scrollTop+=t.top-y;
    // 短横屏滑到底时，把目标往下挪，给上方的整张引导卡让出位置。
    const r=target.getBoundingClientRect(),room=card.offsetHeight+gap+pad+1;
    const move=limits.top+room-r.top;
    if(move>0&&move<=scroll.scrollTop&&limits.bottom-r.bottom<room&&r.bottom+move<=bottom-2){
     scroll.scrollTop-=move;
    }
   }
  }
  const t=target.getBoundingClientRect();
  const x=Math.max(2,t.left-pad),y=Math.max(2,t.top-pad),right=Math.min(innerWidth-2,t.right+pad),bottom=Math.min(innerHeight-2,t.bottom+pad);
  Object.assign(spot.style,{left:x+'px',top:y+'px',width:Math.max(1,right-x)+'px',height:Math.max(1,bottom-y)+'px'});
  const fit=(v,min,max)=>Math.max(min,Math.min(max,v));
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
 return {active,enabled,draw,settings,toggle,askButton,skip:()=>finish('close')};
})();
