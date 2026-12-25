'use strict';
// 旁白只读当世记录，回看不会串入后来的经历。打算则读取归山结算后的宗门。
const Epilogue=(()=>{
 const memories=[
  '还记得和温照棠抄药方的那一晚吗？她把伞往你这边挪了挪，纸上没落一滴雨。',
  '闻人砚当年折的那只纸鹤，后来一直搁在学舍的窗台上。孩子们都想知道它能飞多远。',
  '你和祝惊弦赴剑约那天，瀑声很响。她收剑时说的话，你倒是一字都没忘。',
  '每逢朔月，你总会想起裴渡川把铜环贴到你耳边，教你听潮声里的第二声。',
  '虞照雪寻回那纸生契时，天已经亮了。那天你们绕了远路，去看早市开张。',
  '沈问津说过，他总在岸上等人。后来，岸上也有了等他的人。'
 ];
 const sects=[
  '云岫剑宗的晨课照旧。头一排的小弟子练到第三剑，腕子一偏，和你当年一模一样。',
  '沧浪坞的船又靠了岸。船家收起缆绳，哼的是你初入师门时常听的调子。',
  '千机谷的水车停了一宿。天一亮，谷里又响起你熟悉的木齿咬合声。',
  '照夜观又添了一张星图。你当年站过的檐角，今夜也有人守着。',
  '烬契楼的账房换了人。旧账翻到你入门那年，纸页间还夹着一片焦黄的叶子。',
  '归灯渡的夜船要开了。船头那盏灯一晃，水里便多出一条路。'
 ];
 function story(e){
  const {no,age,rank,reason,river,spouse,school}=e;
  const pick=xs=>xs[(no-1+xs.length)%xs.length];
  const years=age+' 岁那年，',realm=rankName(rank);
  const place=river===1?'桥头':river===2?'渡船上':'白芦渡';
  let opening,ending;
  switch(reason){
   case '身死道消':{
    const goal=rank<36?D.realms[rank>>2][0]:'渡劫';
    opening=years+'你最后一次冲击'+goal+'境。'+pick(['雷火穿过石门，案上的半盏茶还没有凉。','山下人听见一声闷雷。等到雨停，洞府里那盏灯也灭了。','闭关前，你把出关的日子圈在了历书上。那一天，石门始终没有打开。']);
    ending=rank?'宗门把你的名字写进了山志。境界一栏，停在了'+realm+'。':'你没能迈入炼气期。山志上，凡人这一页也有了你的名字。';
    break;
   }
   case '留在人间':
    opening=years+(e.route?.length?'你接下了'+(['零','一','两'][e.route.length]||e.route.length)+'道天雷。':'第一道雷还没落下，')+'你散去护体真气，看着天门缓缓合上。';
    ending=pick(['从此，'+place+'多了一位散仙。小孩围着你，非要问问云海上头是什么样子。','下山的路比记忆中短了些。你拐进茶棚，要了一壶热茶，慢慢等日头落下去。','第二天清早，门外有人问仙人住在哪儿。你放下扫帚，笑着应了一声。']);
    break;
   case '渡尽天劫':
    opening=years+(e.route?.includes('同门')?'同门替你补上了那处空缺的阵眼。':'')+'第三道天雷散尽，你跨过天门，回头望了一眼白芦渡。';
    ending=river===1?'孩子们提着灯，从你守住的那座桥上走过。灯火一点点移到了河的对岸。':river===2?'有人在渡船上敲响了铜锣。满船的孩子朝天上挥手，直到云缝合拢。':'山门外的灯一夜未灭。许多年后，仍有人在山道上讲你飞升的故事。';
    break;
   case '归隐山林':
    opening=years+pick(['你把行囊里的东西一件件取出来。明年春天，不必再赶路了。','你在山里挑了间朝南的屋子，窗外正好看得见来时的路。','你最后一次翻开行程簿，把余下的白纸裁成了信笺。']);
    ending=rank?'有人上山求教，问练到'+realm+'要多少年。你给他倒了杯茶，从十六岁那年讲起。':'日子久了，山下人都认得你。每次上山，总有人托你捎些新茶。';
    break;
   case '寿元耗尽':
    opening=years+pick(['你听着远处的水声，走完了这一生。','窗外落了整夜的雨。天亮时，你在睡梦中安然离世。','最后一缕晚霞落到窗台上。你合上眼，又听见了十六岁那年的船歌。']);
    ending=!rank&&river===2?'许多年后，渡船依旧准时离岸。船上换了几代人，船名一直没改。':pick(['收拾遗物时，人们找到一张发黄的路引。上头写着白芦渡，墨迹还很清楚。','那年新修的山志里，你的生平占了两页。第一页从十六岁写起。','清明那天，山路上有人放了一束新折的桃花。']);
    break;
   default:return [years+'山志记下了你的名字。这一世的故事，到这里便告一段落。'];
  }
  const echoes=[];
  if(spouse.length)echoes.push(spouse.length===1?memories[spouse[0]]:'你留下的家书按年岁装了几匣。信封上写着'+spouse.map(i=>D.friends[i][0]).join('、')+'的名字。');
  if(reason!=='渡尽天劫'&&!(reason==='寿元耗尽'&&!rank&&river===2)){
   if(river===1)echoes.push('每逢春汛，白芦渡总有人提起你守桥的那一年。');
   if(river===2)echoes.push('白芦渡的孩子们背着书袋上了船。船开得稳，孩子们在船头也能写字。');
  }
  if(school>=0)echoes.push(sects[school]);
  if(!echoes.length&&e.growth?.road)echoes.push('那册山河志被翻得卷了边。你走过的路，后来有人照着又走了一遍。');
  if(!echoes.length&&age<30)echoes.push('你曾答应阿禾，三十岁回来守桥。可惜你没能等到那场春汛。');
  return [opening,...echoes.slice(0,2),ending];
 }
 // 只预告尚缺一项成就的机缘。解锁只是加入候选，不能承诺下次一定出现。
 function opportunity(s){
  const options=[];
  for(const k of ['roots','schools','blood','friends','traits']){
   D[k].forEach(([name],i)=>{
    const missing=req(k,i).filter(n=>!s.medals.includes(n));
    if(missing.length!==1)return;
    const n=missing[0];
    if(n===9&&!openItem('schools',4,s.medals)||n===10&&!openItem('schools',5,s.medals))return;
    options.push({k,name,n,partial:req(k,i).length>1});
   });
  }
  if(!options.length)return;
  const near=options.filter(v=>v.partial&&['roots','blood'].includes(v.k));
  const pick=near.length?near:options;
  const {k,name,n}=pick[Math.max(0,s.count-1)%pick.length],medal=D.medals[n-1];
  const verb={roots:'抽到',traits:'抽到',blood:'获得',schools:'拜入',friends:'遇见'}[k];
  const action={
   2:'三十岁时，去白芦渡守住旧桥。',3:'拜师后，在期限内完成三年的师门差事。',
   4:'三十岁时，放下守桥之约，赴会试并拜入门派。',5:'在 24～28 岁时去白芦渡，亲手放一盏河灯。',
   6:'活到六十岁，回白芦渡看看。',7:'桥毁后，到白芦渡经营渡船立业。',
   8:'以散修身份结成金丹，此前别拜入门派。',9:'完成烬契楼的差事，再花 6 两银子替人免债。',
   10:'完成归灯渡的差事，把最后一封家书送到。'
  }[n]||medal[1];
  return ['cup',name+' · 还差「'+medal[0]+'」',action+'达成后，往后的新一世才有机会'+verb+name+'。'];
 }
 function plans(){
  const s=S;
  const g=s.hill||{focus:3,xp:Array(8).fill(0),relics:[],wear:[]},items=[],q=s.rivers?.job;
  {
   const i=indices(g.xp).map(n=>(n+g.focus)%8).find(n=>g.xp[n]<480);
   if(i!=null){
    const xp=g.xp[i],lv=Math.floor(xp/8),next=5*(Math.floor(lv/5)+1),need=next*8-xp;
    const pay=s.res[2]>=need?'现有道痕够了，回山修习时就能补齐。':'回山后，每投 1 点道痕就能添 1 点进度。';
    const bonus=i===3&&next===10?'练成后，每逢第三轮用剑命中，还能追击一次。':i===7&&next===15?'练成后，每世可挡一次破境死劫。':'';
    items.push(['jade',Growth.names[i]+' · '+lv+' 级 → '+next+' 级','还差 '+need+' 点进度。'+(bonus||pay)]);
   }
   const named=on=>g.relics.filter((o,i)=>o&&g.wear[i]===on).map(o=>'「'+Arts.forgeNames[o.kind]+'」').join('和');
   const wear=named(true),stored=named(false);
   if(wear||stored)items.push(['sword','传世装备',(wear?'下回入世会自动带上'+wear+'。':'')+(stored?stored+'还在库里。想带走，到「宗门修习」的「传世」里选上它。':'')]);
  }
  if(q){
   const age=deadline(q);
   items.push(['scroll',D.maps[q.i].name+' · '+questName(q),age>16?'下次入世，到了 '+age+' 岁，就能在修行页接着办。':'下山后点修行页的历练入口，就能从上次停下的地方继续。']);
  }
  const unlock=opportunity(s);if(unlock)items.push(unlock);
  const floor=(g.floor||0)+1;
  const foe=Growth.challenge(0,0,floor);
  items.push(['peak','通天塔 · 第 '+floor+' 层',foe.boss?'守关首领是'+Arts.foeNames[foe.id]+'。这一战得亲自出招。':'下山后可挑战'+Arts.foeNames[foe.id]+'。首次过关能拿到星髓和精铁。']);
  return items;
 }
 return {story,plans};
})();
