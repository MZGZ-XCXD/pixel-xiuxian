const {test}=require("node:test"),assert=require("node:assert/strict"),vm=require('node:vm'),fs=require('node:fs');
function game(){
 const ctx=vm.createContext({assert});
 const call=s=>vm.runInContext(s,ctx);
 for(let k of ['content','engine','arts','realms','growth','paths'])call(fs.readFileSync('src/'+k+'.js','utf8'));
 call(require('../tools/expedition.cjs').toString());
 call(require('../tools/tactics.cjs').toString());
 call('draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.traits=[];p.wit=p.luck=0;p.root=0;');
 return call;
}
test('开局九选三、重掷回选、解锁隔世生效',()=>game()(`
 finish('身死道消');assert.equal(S.res[2],3);S.end=null;draft();
 assert.equal(new Set(S.draft.offers).size,9);
 for(let j of S.draft.offers)toggle("traits",j);
 assert.equal(S.draft.traits.length,3);for(let i=0;i<9;i++)roll();
 assert.equal(S.draft.rolls.length,4);S.draft.choice=0;let root=S.draft.rolls[0][0];begin();
 assert.equal(p.root,root);assert.equal(p.rank,0);assert(openItem('schools',3,p.ach));medal(4);
 assert(!openItem('schools',4,p.ach));assert(openItem('schools',4));
`));
test('离线封顶、升级与传承',()=>game()(`
 assert(build(7));collect(S.at+24*3600000);
 assert.equal(S.res.join(), '108,56,4');assert(S.medals.includes(11));
 assert(build(0));assert.equal(S.level[0],2);assert.equal(S.res[2],1);assert(build(4));assert(!learn(0));collect(S.at+2*3600000);assert(!learn(0));collect(S.at+2*3600000);assert(learn(0));assert(!learn(0));
`));
const base='p.rank=4;p.exp=54;p.age=32;p.herb=2;p.money=2;assert(brew(1));assert.equal(risk(true).pct,87);assert.equal(risk(true).fatal,.65);';
test('筑基丹提升、只扣一枚、寿限更新',()=>game()(base+`
 Math.random=()=>.8;attempt(true,false,0);assert.equal(p.pills[1],0);assert.equal(p.limit,90);
 assert.equal(p.rank,5);assert.equal(p.money,0);assert.equal(p.age,33);
`));
for(let [r,what,verify] of [[.6,'受伤','assert.equal(p.hurt,2);decide(0);assert.equal(run(0,1),0);run(4,2);assert.equal(p.hurt,0);'],
 [.2,'倒退','assert.equal(p.exp,47);assert.equal(p.rank,4);assert.equal(risk().retry,10);'],
 [.02,'身死','assert.equal(p,null);assert.equal(S.end.reason,"身死道消");assert.equal(S.count,1);assert.equal(S.res[2],3)']]){
 test('筑基失败 · '+what,()=>game()(base+'let seq=[.99,'+r+'];Math.random=()=>seq.shift()??0;attempt(true,false,0);'+verify));
}
test('向死而生、寿限当年突破与封顶',()=>game()(base+`
 p.traits=[16];p.age=59;assert.equal(risk(true,true).pct,98);
 assert.equal(risk(true).fatal,0);let seq=[.99,0];Math.random=()=>seq.shift()??0;
 attempt(true,false,0);assert.equal(p.hurt,3);decide(0);assert.equal(situation().type,'return');decide(0);
 assert.equal(S.end.reason,'寿元耗尽');
`));
test('两名道侣、心愿、解锁及回看',()=>game()(`
 p.age=26; for(let i of [0,1]){p.bonds[i]=1;bond(i,3);decide(1);marry(i);decide(0)}
 assert.equal(p.spouse.length,2);assert(S.medals.includes(19));assert.equal(S.book.cg.join(),'0,1');
`));
test('在途旧角色仍可完整经历三十六阶段、过关与归山',()=>game()(`
 p.curve=24;delete p.roots.pace;
 Math.random=()=>.01;
 let ranks=new Set(),n=0;
 while(p&&n++<3000){
  ranks.add(p.rank);
  if(p.duel){while(!p.duel.result)Arts.act(p.duel,Arts.auto(p.duel));Arts.settle();continue}
   if(p.events.length){const c=situation().opt;decide(c.findIndex(t=>t.enable));continue}
  if(ready())attempt(false,false,1);
  else if(p.hurt)run(4,p.hurt);
  else if(p.rank>=9)run(5,1);
  else run(p.money?0:1,1);
 }
 assert.equal(S.end?.rank,36);assert.equal(S.end?.dao,10);assert(ranks.size>=36);
`));
test('随机策略，保存恢复每一项待选事件',()=>game()(`
 for(let k=0;k<60;k++){
  let n=0;
  while(p&&n++<1500){
   S=JSON.parse(JSON.stringify(S));p=S.life;
   if(p.duel){while(!p.duel.result)Arts.act(p.duel,Arts.auto(p.duel));Arts.settle();continue}
   if(p.events.length){const choices=situation().opt;decide(pick(indices(choices).filter(i=>choices[i].enable)))}
   else if(p.hurt)run(4,p.hurt);
   else if(ready()&&p.age+risk().years<=p.limit){const j=p.rank>>2;brew(j);attempt(!!p.pills[j],false,0)}
   else {p.where=pick(indices(D.regions));run(p.rank>=9?5:p.money?pick([0,0,0,2,6]):1,6)}
   if(p)assert(p.money>=0&&p.herb>=0&&p.age<=p.limit);
  }
  assert(S.end);S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 }
`));
test('同馆的传承不会重复占用两个起始位置',()=>game()(`
 finish('归山');S.end=null;S.level[0]=3;S.learned=[0,1,4];draft();assert.equal(S.draft.legacy.join(),'0,4');
`));
test('历代成就开放鬼修，未达条件时不进池',()=>game()(`
 assert(!pool('schools').includes(5));medal(5);assert(!pool('schools').includes(5));medal(6);
 assert(pool('schools').includes(5));assert(!pool('schools',p.ach).includes(5));p.ach=S.medals.slice();
 p.age=40;p.rank=4;p.exp=24;join(5);decide(0);p.where=5;
 run(2,3);assert.equal(p.task,3);assert(S.medals.includes(10));assert(skill(0));assert(openItem('friends',5));
`));
test('大境界失败次数、服丹和静心的概率上限',()=>game()(`
 for(let j=0;j<9;j++){
  p.rank=4*j;p.fails=0;const r=risk();assert(r.death>0&&r.fatal>0);
  assert.equal(risk(true).pct,Math.min(98,r.pct+D.pills[j][2]));
  p.fails=10;assert.equal(risk(true,true).retry,30);assert(risk(true,true).pct<=98);
 }
`));
test('大境界失败后仍可再试，不能空服丹药',()=>game()(base+`
 let seq=[.999,.6];Math.random=()=>seq.shift()??0;attempt(true,false,1);decide(0);run(4,2);
 for(let i=0;i<8&&p.events.length;i++)decide(situation().opt.findIndex(a=>a.enable));assert.equal(risk().pct,85);attempt(true,false,0);assert.equal(p.rank,4);
 attempt(false,false,0);assert.equal(p.rank,5);assert.equal(p.fails,0);
`));
test('跨世自动解锁与凡人守桥立业',()=>game()(`
 Math.random=()=>.99;
 let turns=0;
 while(p&&turns++<100){
  if(p.duel){while(!p.duel.result)Arts.act(p.duel,Arts.auto(p.duel));Arts.settle();continue}
   if(p.events.length){const e=situation();decide(e.type==='trial'||e.type==='trip'?1:e.opt.findIndex(a=>a.enable))}
  else run(1,6);
 }
 assert.equal(S.end.rank,0);assert(S.medals.includes(14));assert(S.medals.includes(18));
 assert.equal(S.end.title,'长桥留名');assert.equal(S.end.dao,4);assert(S.book.cg.includes(6));
`));
test('新档采药和奇遇分账，药铺可拿药囊',()=>game()(`
 run(6,3);assert.equal(p.herb,3);assert.equal(p.exp,1);assert.equal(p.money,6);
 assert.equal(situation().type,'shop');decide(0);assert(gear(4));assert.equal(p.herb,2);
 run(6,3);assert.equal(p.age,19);const m=p.money,h=p.herb;decide(1);
 assert((p.money>m)!==(p.herb>h));assert(p.notes[0][1].includes('选择'));
`));
test('静悟与临时静心不可重复叠加',()=>game()(`
 p.rank=4;p.exp=54;p.age=31;
 assert.equal(run(3,6),1);assert.equal(risk().pct,87);assert.equal(risk(false,true).pct,87);assert.equal(risk(false,true).years,1);
 Math.random=()=>.3;attempt(false,true,0);assert.equal(p.age,33);assert(!p.calm);
 assert(S.pictures.includes('BR2'));
`));
test('连续云游十五年得一株灵草',()=>game()(`
 p.rank=9;p.exp=120;p.age=250;p.limit=320;const h=p.herb;
 run(5,6);run(5,6);assert.equal(p.herb,h);run(5,3);assert.equal(p.herb,h+1);
`));

test('回乡后置船，百年后有人接手',()=>game()(`
 p.age=59;p.limit=300;p.rank=12;p.bridge=false;p.money=10;
 birthday(true);assert.equal(situation().art,'returnB');decide(0);assert.equal(ties().river,2);
 p.age=179;birthday(true);assert.equal(situation().art,'CU2');decide(0);assert(S.pictures.includes('CU2'));
`));
test('六派差事各自独立，资源不足不能接下',()=>game()(`
 for(let i=0;i<6;i++){
  p.money=p.herb=60;p.age=57;p.school=i;p.task=3;ties().school=false;
  birthday(true);assert.equal(situation().art,'FR'+(i+1));decide(0);assert(ties().school)
 }
 p.money=0;p.school=4;p.age=57;birthday(true);assert(!situation().opt[0].enable);decide(1);
`));
test('两位道侣可同行，遗愿和延寿分别生效',()=>game()(`
 p.spouse=[0,1];p.bonds[0]=p.bonds[1]=5;p.age=47;p.limit=180;p.money=p.herb=50;
 birthday(true);assert.equal(situation().type,'lanternPair');decide(0);
 p.age=73;birthday(true);assert.equal(situation().art,'LY1');decide(1);assert.equal(lastYear(0),95);
 p.age=78;birthday(true);decide(0);assert.deepEqual(ties().gifts.join(),'1');p.age=90;assert(alive(0)&&!alive(1));
 p.age=121;birthday(true);assert.equal(situation().type,'oldBox');decide(0);
`));
test('故乡、同门、道侣能分别挡下一道天雷，首通留在前尘',()=>game()(`
 p.rank=36;p.limit=1500;p.age=1200;p.school=2;ties().river=2;ties().school=true;ties().gifts=[0];
 checkLife();for(let i=0;i<3;i++){assert.equal(situation().type,'storm');decide(0)}
 assert.equal(situation().type,'heaven');decide(0);assert.equal(S.first.route.join(),'渡船,同门,故人');
 assert.equal(S.end.reason,'渡尽天劫');assert(S.pictures.includes('ascend')&&S.pictures.includes('final'));
`));
test('留在人间需要确认，不触发首通',()=>game()(`
 p.rank=36;p.age=1499;p.limit=1500;p.herb=0;checkLife();
 decide(situation().opt.length-1);decide(0);assert.equal(situation().type,'storm');
 decide(situation().opt.length-1);decide(1);assert(!S.first);assert.equal(S.end.title,'人间散仙')
`));
test('中晚期六场历练可以供散修渡劫',()=>game()(`
 p.age=80;p.limit=1500;p.rank=29;p.herb=p.money=100;
 for(let i=0;i<6;i++){queue('passage',i);decide(0)}
 assert.equal(p.insights.length,6);p.rank=36;checkLife();decide(0);decide(0);decide(0);decide(0);
 assert(S.first);assert.equal(S.first.route[0],'雪夜借火');
`));
test('传道院限制收徒名额，派驻和换岗都影响离线产出',()=>game()(`
 assert(build(7));assert(enroll(0));assert(!enroll(0));assert(!enroll(1));assert(assign(0,0));
 assert.equal(collect(S.at+300000)[0],3);
 assert(assign(0,1));assert.equal(boost(0),0);assert.equal(boost(1),1);
 assert.equal(collect(S.at+300000).join(),'1,2,0');
 assert(assign(0,1));assert.equal(boost(1),0);assert(!instruct(0));
 finish('归隐山林');assert(enroll(2));assert(assign(2,2));assert.equal(rates()[2],110);
 assert(instruct(2));assert.equal(rates()[2],105);assert.equal(collect(S.at+95*60000)[2],1);
`));
test('祖师传经、弟子续篇与学馆共用栏位，后人不能把继承的经卷当作自己的遗稿',()=>game()(`
 assert(build(7));assert(build(5));assert(enroll(0));
 gain('spells',18);gain('spells',19);finish('归隐山林');S.end=null;
 assert.equal(lineage().patron,1);assert(!publishArt(1,12));assert(publishArt(1,18));assert(!publishArt(1,19));
 assert(!annotate(18,0,1));assert(instruct(0));assert(!annotate(18,0,1));
 S.res[2]++;assert(annotate(18,0,1));assert(!annotate(18,0,0));assert.equal(S.res[2],0);
 S.learned.push(0);draft();assert(!carryArt(18));toggle('legacy',0);assert(carryArt(18));toggle('legacy',0);
 assert.equal(S.draft.legacy.length,0);S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert.equal(p.money,10);assert.equal(p.herb,3);assert(spell(18));assert.equal(p.patron,1);
 assert.equal(p.pupil,0);p.age=20;birthday(false);assert.equal(situation().type,'student');decide(0);
 assert.equal(S.res[2],1);assert.equal(S.incense,1);p.age=27;birthday(false);assert.equal(situation().type,'ancestor');decide(0);
 assert(p.boat>=6);finish('归隐山林');assert(!elder(2).arts.includes(18));assert(honor(2));assert.equal(lineage().patron,2);
`));
test('旧档恢复时保留图鉴里的功法，来源不明的旧藏不挂在祖师名下',()=>game()(`
 gain('spells',18);finish('归隐山林');delete S.line;assert(lineage().old.includes(18));assert.equal(elder(1).arts.length,0);
 assert(build(5));assert(!publishArt(1,18));assert(publishArt(0,18));assert(!publishArt(0,18));assert.equal(writing(18).no,0);
`));
test('混元灵根的保底只在解锁后计数，掷到后归零',()=>game()(`
 finish('归隐山林');S.end=null;S.unusual=7;draft();assert.notEqual(S.draft.rolls[0][0],11);
 S.draft=null;medal(3);medal(8);draft();assert.equal(S.draft.rolls[0][0],11);
 roll();S.draft.traits=S.draft.offers.slice(0,3);begin();assert.equal(S.unusual,0);
`));
test('九十幅事件图均有独立文件，且没有完全相同的图片',()=>{
 const ids=game()('D.art.map(row=>row[0])');assert.equal(ids.length,90);assert.equal(new Set(ids).size,90);
 const images=ids.map(id=>fs.readFileSync('assets/story/'+id+'.webp').toString('base64'));
 assert.equal(new Set(images).size,90);
});

test('开山旧档过渡、两级工坊与原料上限',()=>game()(`
 delete S.rivers;delete p.curve;p.rank=32;assert.equal(target(),1680);
 assert(verifyLands(S));assert(openZone(0));lands();assert(!openZone(1));collect(S.at+3600000);
 assert.equal(area(0).raw,12);assert.equal(area(1).raw,0);
 collect(S.at+36000000);assert.equal(area(0).raw,36);
 assert(craftLocal(0,1));assert.equal(area(0).parts,1);assert.equal(area(0).raw,30);
 assert(!localBuy(0,0));area(0).n[0]=2;assert(localBuy(0,0));assert.equal(area(0).lv,1);
 area(0).n[0]=3;area(0).parts=6;S.res[2]=2;assert(localBuy(0,1));collect(S.at+36000000);assert.equal(area(0).raw,84);
 let old=JSON.parse(JSON.stringify(S));assert(verifyLands(old));old.rivers.maps[0].n[0]=9;assert(!verifyLands(old));
`));
test('一世一回，提前离世可续办，采运与驻地不占名额',()=>game()(`
 assert(takeQuest(0,0));const q=lands().job;
 assert(!takeQuest(0,1));assert(!landResolve(q,0));assert(takeQuest(0,17));
 let a=lands().camp;expedition(a);
 let expected=roundReward(a,0).raw;
 assert(landResolve(a,0));assert.equal(area(0).raw,expected);assert.equal(lands().job,q);
 expedition(q);
 expected+=roundReward(q,1).raw;
 assert(landResolve(q,1));assert.equal(q.stage,1);assert(!canPlay(q));
 finish('归隐山林');S.end=null;draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert(canPlay(q));assert(verifyLands(S));p.age=60;
 while(lands().job){if(q.phase){expected+=roundReward(q,1).raw;assert(landResolve(q,1))}else expedition(q)}
 assert.equal(area(0).n[0],1);assert.equal(area(0).raw,expected);assert(!takeQuest(0,1));
`));
test('天门需要人间篇与工程，三种写法各自保留且不能重复结算',()=>game()(`
 const c=lands();c.works=4;area(10).n=[4,4,4,4,0,0];area(10).lv=4;area(10).shop=2;assert(!eligible(11,16));
 S.first={no:1};S.learned=indices(D.legacy);S.level=[3,2,2,2,2,2,2];S.medals=indices(D.medals).map(i=>i+1);
 S.pictures=D.art.map(a=>a[0]);lineage().members=indices(D.pupils).map(id=>({id}));
 for(const k in S.book)if(D[k])S.book[k]=indices(D[k]);S.book.cg=[0,1,2,3,4,5,6];
 assert(firstPrize());p.age=1000;assert(takeQuest(11,16));const q=c.job;
 q.seed=812;startRound(q);
 while(q.phase!==2)if(q.phase)assert(landResolve(q,1));else expedition(q);
 for(let j=0;j<3;j++){c.job=q;c.end=-1;c.last=0;assert(writeFate(j));assert(!writeFate((j+1)%3));assert(c.photos.includes('final'+j))}
`));

test('随行法宝可与传承同时携带，下山后按所选法宝生效',()=>game()(`
 finish('归隐山林');S.end=null;area(0).relic=1;
 draft();S.draft.gift=0;S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert.equal(p.boat,6);assert.equal(p.gift,0);finish('归隐山林');S.end=null;
 area(4).relic=1;draft();S.draft.gift=4;S.draft.traits=S.draft.offers.slice(0,3);begin();
 assert.equal(p.boat,0);assert(takeQuest(0,0));assert.equal(lands().job.ally,1);
`));
test('十二域的 72 条故事、地图、工程及结局共 105 张独立画卷',()=>{
 const ids=["land0_0","land0_1","land0_2","land0_3","land0_4","land0_5","land0_6","land0_7","land1_0","land1_1","land1_2","land1_3","land1_4","land1_5","land1_6","land1_7","land2_0","land2_1","land2_2","land2_3","land2_4","land2_5","land2_6","land2_7","land3_0","land3_1","land3_2","land3_3","land3_4","land3_5","land3_6","land3_7","land4_0","land4_1","land4_2","land4_3","land4_4","land4_5","land4_6","land4_7","land5_0","land5_1","land5_2","land5_3","land5_4","land5_5","land5_6","land5_7","land6_0","land6_1","land6_2","land6_3","land6_4","land6_5","land6_6","land6_7","land7_0","land7_1","land7_2","land7_3","land7_4","land7_5","land7_6","land7_7","land8_0","land8_1","land8_2","land8_3","land8_4","land8_5","land8_6","land8_7","land9_0","land9_1","land9_2","land9_3","land9_4","land9_5","land9_6","land9_7","land10_0","land10_1","land10_2","land10_3","land10_4","land10_5","land10_6","land10_7","land11_0","land11_1","land11_2","land11_3","land11_4","land11_5","land11_6","land11_7","works0","works1","works2","works3","finalGate","final0","final1","final2","atlas"];
 const contents=ids.map(id=>fs.readFileSync('assets/story/'+id+'.webp').toString('base64'));
 assert.equal(new Set(contents).size,105);
 const titles=game()('D.maps.flatMap(m=>m.stories.map(s=>s.title))');
 assert.equal(new Set(titles).size,72);
});

test('旧存档的三十六种连招按地域轮换，换目标才能接招，前两回和采运不加难度',()=>game()(`
 assert(takeQuest(0,0));const q=lands().job;assert.equal(combo(q),null);
 area(0).n[2]=2;
 const names=new Set;
 for(let i=0;i<12;i++){
  q.i=i;legacyRound(q);q.power=q.max;
  for(let k=0;k<3;k++){
   q.turn=1+4*k;
   const [name,lead,follow]=combo(q);names.add(name);q.prev=lead;q.prevLane=0;
   assert.equal(movePlan(q,1,follow).link,name);
   assert.equal(movePlan(q,0,follow).link,'');
   q.turn+=3;assert.notEqual(combo(q),combo(q,1));
  }
 }
 assert.equal(names.size,36);
  q.j=17;legacyRound(q);assert.equal(q.rounds,5);assert.equal(combo(q),null);
`));
test('六地均有独立的实景，白芦渡和临川城的谋生所得不同',()=>{
 const files=Array.from({length:6},(_,i)=>fs.readFileSync('assets/story/region'+i+'.webp').toString('base64'));
 assert.equal(new Set(files).size,6);
 game()(`
  p.where=1;assert(actOne(1));assert(skill(4));assert(!skill(5));
  p.where=0;assert(actOne(1));assert(skill(5)&&gear(5));
 `);
});
test('四处地方见闻每世各限一次，连续行动换地点后重新计数',()=>game()(`
 p.apt=0;p.blood=0;p.money=80;p.exp=0;p.spells=[];p.gear=[];p.skills=[];
 p.where=2;actOne(0);actOne(0);p.where=0;actOne(0);p.where=2;
 actOne(0);actOne(0);assert(!p.done.includes('place2'));
 for(const [i,act,n,key,base,add] of [[2,0,1,'exp',3,3],[3,3,1,'exp',0,2],[4,1,3,'money',9,4],[5,2,3,'herb',0,1]]){
  p.where=i;
  for(let pass=0;pass<2;pass++){
   const v=p[key];for(let j=0;j<n;j++)assert(actOne(act));
   assert.equal(p[key]-v,base+(pass?0:add));assert(p.done.includes('place'+i));
   p.last=-1;p.calm=false;
  }
 }
`));
test('游戏内更新日志按版本倒序排列，每版标明日期和存档兼容情况',()=>game()(`
 assert.equal(D.news[0][0],D.version);
 let prior=Infinity;
 for(const row of D.news){
  assert.equal(row.length,5);assert(row.every(s=>typeof s==='string'&&s.trim()));
  const [version,date]=row;
  assert(/^\\d+\\.\\d+\\.\\d+$/.test(version));
  const order=version.split('.').reduce((n,s)=>n*1000+Number(s),0);
  assert(order<prior);prior=order;
  assert.equal(new Date(date).toISOString().slice(0,10),date);
 }
`));
