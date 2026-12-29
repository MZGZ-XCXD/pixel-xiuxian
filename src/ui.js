'use strict';
const $=id=>document.getElementById(id),KEY='ysbs.save.1',root=$('root'),labels={pictures:'行旅',roots:'灵根',traits:'天赋',blood:'体质',schools:'门派',spells:'功法',gear:'装备',skills:'技能',friends:'故人',pills:'丹药',cg:'画卷'};
let roadView='overview',routeTab=0,roadWay=0,roadAid=false,routeIndex=0,routeStyle=1,roadPhoto='',routeMark='',roadFlash='';
let page='map',panel='',idx=0,tab='roots',focusYear=false,usePill=false,pathway=0,toastId,storageOK=true,stamp='',blocked=false,staged=null,audioCtx;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,cls='',ok=true,title='')=>`<button data-a="${id}" class="${cls}" ${ok?'':'disabled'} ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${label}</button>`;
const bicon=(id,k,title)=>btn(id,icon(k),'square',true,title);
const face=i=>Gallery.tile('face',i,i>=2?D.friends[i-2][0]:'人物立绘');
const scene=i=>Gallery.tile('scene',i,i===3?'花甲回望':'旧时风物');
const painting=i=>i===6?scene(3):Gallery.tile('cg',i,D.friends[i][8]);
const heading=(title,sub='')=>`<div class="title"><h2>${title}</h2><span>${sub}</span></div>`;
const noteBox=t=>`<div class="hint">${t}</div>`;
const rr=['白','绿','蓝','紫','橙','红'];
function item(k,i){
 const [name,g]=D[k][i];
 return `<b class="q${g}"><small>${rr[g]}</small>${name}</b>`;
}
function toast(s){
 $('toast').textContent=s;$('toast').classList.add('up');clearTimeout(toastId);toastId=setTimeout(()=>$('toast').classList.remove('up'),3200);
}
function sound(){
 if(!S.sound||!window.AudioContext)return;
 audioCtx??=new AudioContext();
 const t=audioCtx.currentTime;
 [392,587.33].forEach((n,i)=>{
  const a=audioCtx.createOscillator(),v=audioCtx.createGain();a.frequency.value=n;
  a.connect(v);v.connect(audioCtx.destination);v.gain.setValueAtTime(.045,t+i*.06);
  v.gain.exponentialRampToValueAtTime(.0001,t+.52+i*.06);a.start(t+i*.06);a.stop(t+.6+i*.06);
 });
}
function topBar(){
 return `<header><button data-a="home" class="brand" title="返回宗门">${icon('peak')}<span>一山百世</span><em>修仙</em></button>
 <button data-a="supply" class="stock" title="查看宗门产出">${S.res.map((v,i)=>`<span>${icon(['wood','rock','jade'][i])}<small>${['木材','青石','道痕'][i]}</small><b id="rs${i}">${v}</b></span>`).join('')}</button>
 <div class="row">${bicon('sound',S.sound?'sound':'mute',S.sound?'关闭音效':'开启音效')}${bicon('help','help','修行指引')}${bicon('options','settings','设置与存档')}</div></header>`;
}
const coords=[[49.5,88],[13.8,62.4],[86.4,64],[50,37.4],[31.8,78.8],[23.7,38.8],[69.3,78.4]];
function mapPage(){
 const links=[['all','gate','营造'],['book','book','图鉴'],['medals','cup','成就'],['history','scroll','前尘']];
 const init=S.level.slice(1,4).every(l=>!l);
 return `<div class="land"><div class="world">
 <button class="building academy built" data-a="hall:1" style="--x:78.6%;--y:40.8%"><span class="mark">${icon('book')}传道院</span></button>
 ${coords.map(([x,y],i)=>{
  const lv=S.level[i],cost=costOf(i),can=affordable(cost);
  return btn('site:'+i,`<span class="mark">${D.buildings[i][0]}${lv?'<small>'+lv+'级</small>':''}${can?'<i>'+icon('plus')+'</i>':''}</span>`,'building '+(lv?'built':'')+' b'+i,true,D.buildings[i][0]+(lv?' '+lv+'级':' 待修复')).replace('<button','<button style="--x:'+x+'%;--y:'+y+'%"');
 }).join('')}</div></div>
 ${Gallery.tile('mapPeek',0,'宗门全景')}
 <div class="pan-arrows">${btn("pan:0","‹","",true,"查看西山")}${btn("pan:1","›","",true,"查看东山")}</div>
 <div class="petals" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="left:${i*17%100}%;animation-delay:-${i*1.19}s;animation-duration:${8+i%9}s"></i>`).join('')}</div>
 <footer><nav>${btn('rAtlas','<span>'+icon('peak')+'</span>山河','navbtn riverLink')}${btn('academy','<span>'+icon('book')+'</span>传道','navbtn pocket')}${links.map(([a,k,l])=>btn(a,'<span>'+icon(k)+'</span>'+l,'navbtn')).join('')}</nav>
 ${init?btn('site:7',icon('gate')+'修复三坊 <b>›</b>','restoreSites'):btn('gOpen:0',icon('jade')+'宗门修习','restoreSites growthEntry')}
 <div class="journey"><small>${p?esc(p.name)+' · '+p.age+' 岁 · '+rankName(p.rank):'第 '+(S.count+1)+' 世　·　'+(S.draft?'命格未定':'山下春正好')}</small>
 ${btn('depart',icon('sword')+(p?'续写此生':S.draft?'继续择命':'下山入世')+'<b>›</b>','go')}</div></footer>`;
}
function costText(cost){
 return `<span class="price">${cost.map((v,i)=>v?`<span class="${S.res[i]<v?'red':''}">${icon(['wood','rock','jade'][i])}${v}</span>`:'').join('')}</span>`;
}
function siteInfo(){
 if(idx===7)return ['修复三坊',`<p>山门久无人烟。先修好林场、采石场和祖师殿，离开时也能积累木材、青石和道痕。</p>
 ${production()}<div class="line">${costText([12,12,0])}${btn('build:7','一并修复','primary',!!affordable([12,12,0]))}</div>`];
 const [name,feature,desc]=D.buildings[idx],level=S.level[idx],c=costOf(idx);
 const info=idx===0?'当前可带 '+level+' 项传承 · 离线累计上限 '+(level>=2?12:8)+' 小时':idx<4?production():'同一建筑的传承每世只可携带一项。';
 return [name+' · '+(level?level+' 级':'待修复'),`<h3>${feature}</h3><p>${desc}</p>${noteBox(info)}
 ${c?`<div class="line">${costText(c)}${btn('build:'+idx,level?'升到 '+(level+1)+' 级':'修复建筑','primary',!!affordable(c))}</div>`:'<h3>已至最高级</h3>'}
 ${idx>=4?[0,1].map(j=>{
 const n=(idx-4)*2+j,learned=S.learned.includes(n);
 return `<div class="line"><div><b>${D.legacy[n][0]}</b><p>${D.legacy[n][1]}</p></div>${btn('learn:'+n,learned?'已参悟':level<=j?(j+1)+' 级开放':'悟道 · '+(j?5:3)+' 道痕','',!learned&&level>j&&S.res[2]>=(j?5:3))}</div>`;
 }).join(''):''}
 ${btn('gOpen:1','扩建宗门','wide')}${btn('all','全部建筑','wide')}`];
}
function production(){
 return rates().map((m,j)=>`<div class="line">${icon(['wood','rock','jade'][j])}${D.buildings[j+1][0]}<span>每 ${m} 分钟 +${outputAt(j)||1}</span><b>${S.level[j+1]?'运作中':'待修复'}</b></div>`).join('');
}
function natureLine(k,i){
 const n=Innate.grade(k,i);
 return (n?'修炼和出招伤害各提高 '+n+'%。':'')+D[k][i][2];
}
function spellLine(i){
 const n=Innate.grade('spells',i);
 return '上阵后，'+(n?'出招伤害提高 '+n+'%，':'')+Arts.books[i]+'。';
}
function potentialInfo(i,n){
 const v=Potential.value(n),fmt=x=>+x.toFixed(3);
 if(!i)return '修炼速度提高 '+v/2+'%，气血上限提高 '+fmt(v/5)+'%，攻击提高 '+fmt(v*.15)+'%。';
 if(i===1)return '破境成功率提高 '+v/10+' 个百分点，功法熟练度多得 '+v+'%，法强提高 '+fmt(v/5)+'%。悟性越高，授艺时越容易多看一门功法。';
 return '新装备有 '+Potential.rare(n)+'% 的机会升一品。旅途奇遇有 '+fmt(Potential.boon(n))+'% 的机会多出一个选择。暴击率提高 '+v/10+' 个百分点，破境失败后遭遇死劫的几率降低 '+v/4+'%。气运也会增加你结识道侣和守桥成功的机会。';
}
function potentialRow(i,n,training){
 const left=training?Potential.left():0,max=Potential.limit,name=Potential.names[i],to=Math.min(max,n+5);
 const bar='<div class="stat potential"><b>'+name+'</b><meter max="'+(training?max:100)+'" value="'+n+'"></meter><b>'+n+'</b><strong>'+Potential.grade(i,n)+'</strong></div>';
 const detail='<p>'+potentialInfo(i,n)+'</p>';
 if(!training)return '<details class="originStat"><summary>'+bar+'</summary>'+detail+'</details>';
 return '<div class="entry">'+bar+detail+(left?btn('shape:'+i,n>=max?'已达上限':'提升'+name+'至 '+to+' 点 · 用 1 次机会','wide',n<max):'')+'</div>';
}
function potentialPanel(){
 return '<h3>本世培养 · 还可提升 '+Potential.left()+' 次</h3><p>每迈入一个大境界，就能挑一项属性提高 5 点。可以攒着以后再用，归山时清零。超过 100 点后，超出的部分效果减半，最多升到 150 点。</p>'+
 Potential.keys.map((key,i)=>potentialRow(i,p[key],true)).join('')+
 '<p>破境成功率最高为 98%。装备升品的基础几率为 25%，最高能升到红品。宗门福缘还会另外判定一次。</p>'+
 (p.pet?noteBox('灵狐正跟着你。每年采药多得 1 株灵草，斗法时每场可以请它拦一次攻击。'):'');
}
function draftPage(){
 const d=S.draft,[r,a,w,l]=d.rolls[d.choice],ready=d.traits.length===3;
 const entry=icon('sword')+'下山入世';
 return `<main class="scroll"><section class="frame destiny">
 <div class="line title"><h1>择命入世</h1><span>第 ${S.count+1} 世</span>${btn('home','返回宗门')}</div>
 <div class="draftbody"><aside><div class="person">${face(d.face)}<div><input aria-label="姓名" maxlength="10" id="name" enterkeyhint="done" value="${esc(d.name)}">
 <div class="row">${[0,1].map(i=>btn('face:'+i,i?'女':'男',d.face===i?'active':'')).join('')}</div>先天体质　${item('blood',d.blood)}</div></div><p class="constitution">${natureLine('blood',d.blood)}</p>
 <div class="line"><h3>先天命格</h3>${btn('roll',icon('dice')+'重掷 '+(4-d.rolls.length)+'/3','roll',d.rolls.length<4)}</div>
 <div class="line">${item('roots',r)}<span class="muted">灵根</span></div><p>${natureLine('roots',r)}</p>
 ${r===11?'<div class="innatePaths">'+Innate.paths.map((name,i)=>btn('pathway:'+i,name,(d.pathway??0)===i?'active':'')).join('')+'</div>':''}
 ${[a,w,l].map((v,i)=>potentialRow(i,v,false)).join('')}
 <div class="row rolls">${d.rolls.map((_,i)=>btn('choice:'+i,i?'第 '+i+' 掷':'初始',d.choice===i?'active':'')).join('')}</div>
 <p>点开属性可以查看加成。先天最高 100 点，下山后还能培养。重掷后也能选回原来的结果。</p>${openItem('roots',11)?'<p>混元灵根已开放。若连续七世未曾掷出，下一世初掷必定出现。当前已连续 '+(S.unusual||0)+' 世未出现。</p>':''}
 </aside><article>
 <div class="talentTitle">${heading('天赋九选三',d.traits.length+' / 3')}</div><p class="muted">基础修为会随修炼速度增加。重掷只换灵根、资质、悟性和气运。体质与天赋不变。</p>
 <div class="talents">${d.offers.map(i=>btn('trait:'+i,item('traits',i)+'<p>'+D.traits[i][2]+'</p>','card '+(d.traits.includes(i)?'active':''))).join('')}
 ${ready?btn('enterLife',entry,'pocket entryShortcut'):''}</div>
 ${Hill.intro()}<div class="line legacyTitle"><h3>宗门传承 · 可选</h3><span>${d.legacy.length+Number(d.manual!=null)} / ${S.level[0]}</span></div>
 ${S.learned.length?'<div class="row wrap manuals">'+S.learned.map(i=>btn('legacy:'+i,D.legacy[i].join(' · '),d.legacy.includes(i)?'active':'')).join('')+'</div>':lineage().books.length?'':'<p>选好三项天赋就能下山。攒够道痕后，再回山参悟传承吧。</p>'}
 ${lineage().books.length?'<p>传世功法限带一卷，和学馆传承共用栏位。点选已带的传承即可卸下。</p><div class="folio">'+lineage().books.map(legacyCard).join('')+'</div>':''}
 ${lands().maps.some(z=>z.relic)?'<h3>随行法宝 · 至多一件</h3><p>随行法宝另有位置，点选已带的法宝即可卸下。</p>'+lands().maps.map((z,i)=>z.relic?btn('gift:'+i,'<b>'+D.maps[i].relic[0]+'</b><span>'+D.gifts[i]+'</span>','option '+(d.gift===i?'active':'')):'').join(''):''}
 <p class="pocket">你十六岁下山，带着${(writing(d.manual)?.chapter===1?10:6)+Growth.bonus(S.count,Growth.get()).cash} 两银子和 ${(writing(d.manual)?.chapter===1?3:1)+Growth.bonus(S.count,Growth.get()).herb} 株灵草。</p>
 <div class="line draftDock"><div class="pocket">${btn('jump:0','天赋 '+d.traits.length+'/3')}${btn('jump:1','传承 '+(d.legacy.length+Number(d.manual!=null))+'/'+S.level[0])}</div><span>你十六岁下山，带着${writing(d.manual)?.chapter===1?'十两银子和三株灵草':'六两银子和一株灵草'}。</span>${btn('begin',entry,'primary',ready)}</div>
 </article></div></section></main>`;
}
function log(entries){return entries.map(([a,t])=>`<div class="log"><b>${a} 岁</b><span>${esc(t)}</span></div>`).join('')}
function lifeGoal(){
 if(p.calm&&ready()&&!p.hurt)return '你已经静悟过了，破境时会自动计入这次准备。';
 if(p.hurt)return '经脉受伤，需休养 '+p.hurt+' 年。也可以点「炼丹」，用疗伤丹缩短养伤时间。';
 if(p.age>=p.limit-3)return '寿元将尽。点「炼丹」看看还能不能延寿，破境前记得核对耗时。';
 if(p.school>=0&&p.task<3&&p.age<p.due)return '师门之约 · '+p.due+' 岁前，在'+D.regions[jobPlace[p.school]]+D.action[jobAct[p.school]]+'三年（'+p.task+'/3）';
 if(Wander.solo()&&Wander.invites().length)return '有门派送来了拜师帖。打开「江湖」就能看信，想独自修行也可以先收着。';
 if(Wander.eligible()&&Wander.points(Wander.data()))return '你有 '+Wander.points(Wander.data())+' 点散修心得。去「江湖」参悟，可以提升云游、破境或斗法的本事。';
 if(p.rank>=17)return '渡劫大圆满后要接下三道天雷。你已积累 '+(p.insights?.length||0)+' 次历练心得。每次心得都能挡下一道天雷。';
 if(p.age<30)return p.exp<18?'想参加三十岁的会试，先要进入炼气期，修为达到 18 点。闭关能提升修为，盘缠不够时可以谋生。':'三十岁时，你可以赴试，也可以守桥。在白芦渡连续助人三年就能学会引流。24～28 岁时别忘了来放灯。';
 if(!p.trade)return '在白芦渡连续谋生可立业，已完成 '+p.job+' / '+tradeYears()+' 年。';
 return '功成可归山，也可继续问道。每世结算都将留下道痕。';
}

function cultivationBar(exp,goal){
 const full=exp>=goal,missing=goal-exp;
 // 差一点时，百分比会在手机上舍入为满格。达标前始终留出能看清的缺口。
 const units=full?10000:Math.floor(exp*10000/goal);
 const label=full?'修为已足':'还差 '+missing.toLocaleString('zh-CN')+' 点修为';
 return '<div class="bar cultivation'+(full?' complete':'')+'" role="progressbar" aria-label="修为" aria-valuemin="0" aria-valuemax="'+goal+'" aria-valuenow="'+Math.min(exp,goal)+'" aria-valuetext="'+label+'"><svg aria-hidden="true" viewBox="0 0 10000 10" preserveAspectRatio="none"><rect width="10000" height="10" fill="#07161e"/><rect width="'+units+'" height="10" fill="'+(full?'#ffda87':'#72d8b9')+'"/><path d="M2500 0v10M5000 0v10M7500 0v10" stroke="#213b42" stroke-width="40"/></svg></div>';
}
function lifePage(){
 const r=risk(),major=nextMajor(),t=target(),years=p.rank>=9?[1,3,6,24,60]:[1,3,6];
 const actions=['闭关','谋生','助人','静悟','养伤','云游','采药'];
 const next=p.last===10*p.act+p.where?p.streak+1:1,rate=Fate.rate(p.act,next),extra=+(Fate.bonus(p.act,next)+Alchemy.bonus(p.act)).toFixed(1);
 const yields=actions.map((_,i)=>{
  if(i===3)return '破境胜算提高';if(i===4)return '养伤一年';
  const v=forecast(i);
  if(!v)return p.hurt?'先养伤':i===5?'金丹后可用':'银两不足';
  const show=(n,unit)=>n?(n>0?'+':'−')+Math.abs(n).toLocaleString('zh-CN')+unit:'';
  return [v.exp?'修为 '+show(v.exp,''):'',show(v.silver,' 两'),show(v.herbs,' 株灵草'),v.loss?'折寿 '+v.loss+' 年':''].filter(Boolean).join('，')||'积攒中';
 });
 return `<main class="scroll"><section class="frame life">
 <div class="bio">${face(p.face)}<div><h2>${esc(p.name)}</h2><p>${p.school===-1?'山野散人':D.schools[p.school][0]} · ${D.regions[p.where]}</p>
 ${item('roots',p.root)}　${item('blood',p.blood)}</div><div class="wealth">
 ${[['年岁',p.age+' / '+p.limit],['银两',p.money+' 两'],['灵草',p.herb+' 株']].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')}</div>
 ${btn('home','返回宗门')}</div>
 ${roadEntry()}
 ${Adventure.dock()}${Pavilion.dock()}${Hill.summary()}
 <div class="columns"><article>
 <div class="panorama">${Gallery.image('region'+p.where,D.regions[p.where],'viewPlace','place')}<div><small>第 ${S.count+1} 世 · ${D.regions[p.where]}</small><h1>${rankName(p.rank)}</h1></div>
 </div>
 <div class="line paceTarget"><b>修为　${p.exp.toLocaleString('zh-CN')} / ${t.toLocaleString('zh-CN')}（${Math.min(100,Math.floor(p.exp*1000/t)/10)}%）</b><span>${p.rank===36?'渡劫大圆满':'下一境 · '+rankName(p.rank+1)}　${p.exp<t?'还差 '+(t-p.exp).toLocaleString('zh-CN')+' 点':'修为已足'}</span></div>
 ${cultivationBar(p.exp,t)}
 <div class="paceLine"><div class="xline"><b>修炼速度　${Growth.formatRate(rate)}</b><span>剩余寿元 ${Math.max(0,p.limit-p.age)} 年</span></div>${extra||Potential.speed()?`<small>宗门 ${Growth.formatRate(Growth.current())} · 资质 +${Potential.speed()}% · 其他加成 +${extra}%</small>`:''}</div>
 ${medicineStatus()?'<small class="activeDose">'+medicineStatus()+'</small>':''}
 <p>${major?'破境的基础成功率是 '+r.base+'%。服用'+Alchemy.name(r.j,Alchemy.fine(r.j))+'后，本次胜算从 '+r.pct+'% 变为 '+risk(true).pct+'%。':'修为足够时，每年都会自动尝试突破小境界。当前成功率为 '+r.pct+'%。'}</p>
 <div class="row wide">${btn('break',ready()?'突破 '+D.realms[r.j][0]:'破境详情',ready()?'primary':'',major)}${btn('brew','炼丹 · 破境丹 '+p.pills[r.j])}</div>
 <div class="row tabs">${btn('hero',Potential.left()?'<span>行囊<br>培养 ×'+Potential.left()+'</span>':'行囊')+btn('social','尘缘 '+p.spouse.length)+btn('journal','生平')+btn('retire','归隐','',p.age>=31)}</div>
 </article><article>
 <div class="line"><h2>安排行程</h2><select id="region" aria-label="选择地点">${D.regions.map((w,i)=>`<option value="${i}" ${i===p.where?'selected':''}>${w}</option>`).join('')}</select></div>
 ${noteBox(lifeGoal())}
 ${p.age>=30?'<div class="ties">白芦渡 · '+['旧桥已毁','长桥仍在','有船往来'][ties().river]+(ties().school?'　师门护法':'')+(ties().gifts.length?'　故人信物 × '+ties().gifts.length:'')+'</div>':''}
 <div class="line yearPreview"><span class="muted">下方显示一年的收支，不含途中奇遇。</span>
 ${btn('nextYear',actions[p.act]+' · 下一年 ›','oneYear')}</div>
 ${Practices.ids.some(i=>spell(i))?'<div class="practiceBar">'+Practices.ids.filter(i=>spell(i)).map(i=>btn('switchArt:'+i,Practices.text(i),Practices.active(i)?'active':'',i!==12||!p.done.includes('borrow'))).join('')+'</div>':''}
 <div class="actions">${[0,1,2,6,p.hurt?4:3,5].map(a=>btn('act:'+a,actions[a]+'<small>'+yields[a]+'</small>',p.act===a?'active':'',(!p.hurt||a===4)&&(a!==5||p.rank>=9),a===5?'金丹起可云游':actions[a])).join('')}</div>
 <div class="line planDock"><div class="row years">${years.map(y=>btn('years:'+y,y+'年',y===p.years?'active':'',p.act!==3||y===1)).join('')}</div>
 ${btn('run',actions[p.act]+' '+p.years+' 年 ›','primary')}</div>
 <div class="ledger">${log(p.notes.slice(0,5))}</div>
 </article></div></section></main>`;
}

let furnaceTab=0,changeId=-1,changeTo=-1;
const sections=['破境','修行','属性','延寿','疗伤','斗法','改命','战利品','药囊','药引'];
function medicineText(r,best=false){
 const n=Alchemy.value(r,best),years=Alchemy.period(r);
 switch(r.kind){
  case 'break':return '突破'+D.realms[r.id][0]+'时，成功率提高 '+n+' 个百分点。';
  case 'stat':return '本世'+Potential.names[r.extra]+'提高 '+n+' 点。';
  case 'life':return '寿元增加 '+n+' 年，突破后依然有效。';
  case 'heal':return n===99?'经脉完全复原。':'少养伤 '+n+' 年。';
  case 'retreat':case 'help':case 'roam':return '接下来 '+years+' 年'+({retreat:'闭关',help:'助人',roam:'云游'})[r.kind]+'的修炼速度加成提高 '+n+' 个百分点。';
  case 'trade':return '接下来谋生 '+years+' 年，每年多赚 '+n+' 两银子。';
  case 'gather':return '接下来采药 '+years+' 年，每年多得 '+n+' 株灵草。';
  case 'study':return '当前主修功法的熟练度增加 '+n+' 点，最高 10 点。';
  case 'roots':case 'blood':return '重选已解锁的同品或高一品'+(r.kind==='roots'?'灵根':'体质')+'。本世易根和换骨只能选一次。';
  case 'ward':return '其他保命手段用完后，替你挡一次破境死劫，改为养伤一年。';
  case 'attack':case 'spell':return (r.kind==='attack'?'物理招式':'法术')+'伤害加成提高 '+n+' 个百分点。';
  case 'shield':return '第一轮获得气血上限 '+n+'% 的护盾。';
  case 'crit':return '暴击率提高 '+n+' 个百分点。';
  case 'fast':return '身法提高 '+n+' 点。';
  case 'speed':return '身法提高 '+n+' 点，招式伤害加成提高 '+n+' 个百分点。';
  case 'sword':case 'water':case 'soul':return '开场增加 '+n+' 层'+({sword:'剑意',water:'水印',soul:'魂灯'})[r.kind]+'，最多五层。';
  case 'phoenix':return '气血耗尽时复生一次，恢复 '+n+'% 气血。不灭神体优先生效。';
 }
}
const medicineEffect=(r,best=false)=>(Alchemy.combat.includes(r.kind)?'下场正式斗法中，':'')+medicineText(r,best);
function medicineSource(r){
 if(r.enemy!=null)return '每世首次击败'+Alchemy.source(r)+'可得一枚，无法炼制。';
 if(r.kind==='break')return '准备冲击'+D.realms[r.id][0]+'时可炼。';
 return (r.rank?rankName(r.rank)+'起可炼。':'下山后就能炼。')+(r.mat<0?'':'药引为'+D.ingredients[r.mat][0]+'。');
}
function medicineStatus(){
 const a=p.alchemy,b=a.aura,c=a.combat;
 return [b?Alchemy.name(b.id,b.best)+' · 还可'+({0:'闭关',1:'谋生',2:'助人',5:'云游',6:'采药'})[Alchemy.acts[D.formulas[b.id].kind]]+' '+b.left+' 年':'',
 c?Alchemy.name(c.id,c.best)+' · 下场正式斗法生效':'',a.ward?'九转还魂丹正在护体':''].filter(Boolean).join('　');
}
function ingredientsPanel(){
 return '<p>药引和炼好的丹药只在本世保留。采集年数可以分开累计。丹砂用来精炼，其余药引随丹方而定。</p><div class="doseGrid">'+
 D.ingredients.map(([title,w,act,years],i)=>{
  const site=w<0?'各地':D.regions[w],task={1:'谋生',2:'助人',6:'采药',5:'云游'}[act];
  return '<section class="entry"><div class="line"><b>'+title+'</b><span>'+p.alchemy.mat[i]+' 份</span></div><p>'+
   (act<0?'每世首次击败九场人生试炼的对手或天涯三妖，各得一份。切磋和通天塔不出妖丹。':
    site+task+'，每满 '+years+' 年得一份。已累计 '+p.alchemy.steps[i]+' 年。')+'</p>'+
    (act<0?'':btn('seek:'+i,act===5&&p.rank<9?'金丹后可云游':'去'+(w<0?'':site)+task,'wide',!p.hurt&&(act!==5||p.rank>=9)))+'</section>';
 }).join('')+'</div>';
}
function doseCard(r){
 const {id,kind,limit}=r,a=p.alchemy,held=p.pills[id],fine=Alchemy.fine(id),isBreak=kind==='break',drop=r.enemy!=null;
 const modify=kind==='blood'||kind==='roots',off=Alchemy.blocked(r),good=S.book.pills.includes(id);
 const tag=held?'存有 '+held+' 枚'+(fine?'，上品 '+a.high[id]+' 枚':''):good?'已收录':'未收录';
 let text='<section class="entry doseCard"><div class="line">'+item('pills',id)+'<small>'+tag+'</small></div><p>'+medicineEffect(r)+'</p>';
 if(limit)text+='<small>本世已服 '+a.used[id]+' / '+limit+' 枚</small>';
 if(drop)text+='<p class="dosePath">'+medicineSource(r)+'</p>';
 else{
  const [h,m,mats]=Alchemy.cost(id),need=Alchemy.cannotMake(id),premium=good&&r.up;
  const cost=h+' 株灵草、'+m+' 两银子'+mats.map((n,i)=>n?'、'+D.ingredients[i][0]+' '+a.mat[i]+'/1 份':'').join('');
  text+='<p class="dosePath">'+cost+'。</p>';
  if(premium)text+='<p>上品 · '+medicineEffect(r,true)+'</p>';
  text+='<div class="doseBtns">'+btn(isBreak?'craft':'mix:'+id,'炼一枚',isBreak?'primary':'',!need)+
   (premium?btn('refire:'+id,'炼上品 · 另用 1 份丹砂','',!Alchemy.cannotMake(id,true)):'')+'</div>';
  if(need)text+='<small class="doseWarn">'+need+'</small>';
 }
 if(!isBreak&&held){
  const n=Alchemy.benefit(r,fine),delta=kind==='life'?'延寿 '+n+' 年':kind==='stat'?Potential.names[r.extra]+' +'+n:kind==='heal'?'少养伤 '+n+' 年':'';
  text+=btn('takeDose:'+id,modify?'挑选'+(kind==='roots'?'灵根':'体质'):'服用'+(fine?'上品':'一枚')+(delta?' · '+delta:''),'wide primary',!off)+(off?'<small>'+off+'</small>':'');
 }
 if(isBreak&&nextMajor())text+=btn('break','查看破境','wide');
 return text+'</section>';
}
function alteration(){
 const r=D.formulas[changeId],k=r.kind,roots=k==='roots',v=roots?p.root:p.blood,t=Alchemy.targets(r);
 return ['选取'+(roots?'灵根':'体质'),'<p>当前为'+item(k,v)+'。只能重选一次，服下后本世不能再用易根丹或换骨丹。已拿过的入世奖励不再补发，已消耗的保命次数不会恢复。换体质时，寿元随之调整。</p>'+
 t.map(i=>btn('chooseDose:'+i,item(k,i)+'<p>'+natureLine(k,i)+(roots?(i===11?'本世按剑道修行。':''):'换后寿元为 '+(p.limit+Innate.longevity(i)-Innate.longevity())+' 年。')+'</p>','card wide alterPick '+(changeTo===i?'active':''))).join('')+
 '<div class="doseBtns">'+btn('backDose','返回丹炉')+btn('confirmDose',t.includes(changeTo)?'服丹换成'+D[k][changeTo][0]:'先选一项','primary',t.includes(changeTo))+'</div>'];
}
function furnace(){
 const a=p.alchemy,j=p.rank>>2,now=medicineStatus(),n=furnaceTab;
 const nav='<div class="doseNav">'+sections.map((s,i)=>btn('doseTab:'+i,s,i===n?'active':'')).join('')+'</div>';
 let intro='',body='';
 if(n===9)body=ingredientsPanel();
 else{
  const which=r=>n===8?p.pills[r.id]&&r.id>=9:n===0?r.id===j:r.id>=[0,9,17,26,31,34,40,42][n]&&r.id<[9,17,26,31,34,40,42,50][n];
  const items=D.formulas.filter(which);
  if(n===0)intro='破境时可服一枚，成功率最高为 98%。不论成败都会消耗。';
  if(n===1)intro='只在做对应的事时消耗药效。一次只能有一种行程丹生效。明心丹可以另服。';
  if(n===2)intro='本世已服 '+Alchemy.count('stat')+' / 6 枚。每项最多服三枚、加 12 点，属性最高 150 点。<div class="doseLimits">'+Potential.names.map((t,k)=>'<span>'+t+' '+p[Potential.keys[k]]+'<br>已服 '+Alchemy.count('stat',k)+'/3 · +'+a.gain[k]+'</span>').join('')+'</div>';
  if(n===3)intro='本世已服 '+Alchemy.count('life')+' / 3 枚，已延寿 '+a.life+' / 30 年。每种限一枚，超过上限的部分无效。';
  if(n===4)intro=p.hurt?'经脉还要养 '+p.hurt+' 年。服药不会消耗年岁。':'你没有受伤。可以先炼好，留待受伤时再用。';
  if(n===5)intro='每战只能提前服一枚。演武场切磋不消耗药效，正式开战就会生效，撤离不退还。';
  if(n===6)intro='易根丹和换骨丹每世只能二选一。可以先看能换成什么，再决定是否服下。';
  if(n===7)intro='这些丹药只能靠斗法获得。每位对手每世只给一次，换难度也不能重复领。';
  if(n===8)intro='破境丹在「破境」里单独保管。'+(items.length?'':'药囊里还没有别的丹药。');
  body=(intro?'<div class="doseIntro">'+intro+'</div>':'')+'<div class="doseGrid">'+items.map(doseCard).join('')+'</div>';
 }
 return ['丹炉 · 已收录 '+S.book.pills.length+' / 50',nav+'<div class="doseStock">灵草 '+p.herb+' 株　银两 '+p.money+' 两　丹砂 '+a.mat[4]+' 份</div>'+
  (now?noteBox(now):'')+body+(n<=5?'<p class="muted">首次炼成后，有些丹方可用丹砂炼出上品。普通和上品共用次数，有上品时先用上品。药引的来处可在「药引」里查到。</p>':'')];
}
function breakthrough(){
 const r=risk(usePill,focusYear),j=r.j,story=D.big[j];
 const why=p.hurt?'请先养伤':!ready()?'还差 '+(target()-p.exp).toLocaleString('zh-CN')+' 点修为':p.age+r.years>p.limit?'寿元不足':'';
 return ['突破 · '+D.realms[j][0],`${illustration('BR'+(j+1),'compact')}<div class="risk"><div><h3>${story[0]}</h3><p>${story[1]}</p></div><strong>${r.pct}%<small>成功率</small></strong></div>
 <div class="row wide">${story.slice(2).map((t,i)=>btn('path:'+i,t+'<small>成功后 +'+(i?'3 两银子':'2 株灵草')+'</small>',pathway===i?'active':'')).join('')}</div>
 <p>基础成功率为 ${r.base}%。悟性、天赋和装备等加成提高 ${r.mod} 个百分点，重试提高 ${r.retry} 个百分点。服用${Alchemy.name(j,Alchemy.fine(j))}时，胜算从 ${risk(false,focusYear).pct}% 变为 ${risk(true,focusYear).pct}%，最高 98%。</p>
 <div class="line">${btn('pill',(usePill?'已选 · ':'服用 ')+Alchemy.name(j,Alchemy.fine(j))+'（余 '+p.pills[j]+' 枚）',usePill?'active':'',p.pills[j]>0)}${btn('brew','去炼丹')}</div>
 <div class="line">${btn('focus',p.calm?'已静悟，胜算提高 12 个百分点':(focusYear?'已选 · ':'')+'静心一年，提高 12 个百分点',p.calm||focusYear?'active':'',!p.calm)}<span>共耗时 ${r.years} 年</span></div>
 ${Pavilion.prep(j)}
 <div class="warning"><b>本次身死风险 ${r.fatal}%</b><p>若破境失败，将随机承受一项后果。</p>
 <div>经脉受伤 ${r.hurt} 年　${+(65-r.death).toFixed(2)}%</div><div>损失 ${r.loss.toLocaleString('zh-CN')} 点修为　35%</div>
 <div>${r.shield?'可挡一次死劫，改为养伤 '+(has(32)&&!p.done.includes('revive')?1:Innate.ward()||((has(16)&&!p.done.includes('save')||Growth.protect())?3:1))+' 年':'身死道消 · 本世结束'}　${r.death}%</div></div>
 <p>失败再试 +10 个百分点，最多叠加三次。寿元耗尽仍会离世。</p>
 ${btn('attempt',why||('确认破境 · '+r.pct+'%'+(usePill?' · 服丹':'')),'primary wide',!why)}`];
}
function social(){
 return ['尘缘 · '+p.spouse.filter(alive).length+' 位同行',`<p>在相遇之地度过一年便有机会相识。情分满四共赴心愿，满五可结为道侣。同性、异性均可结缘，也可与多人同行。</p>
 ${D.friends.map((f,i)=>{
 if(!openItem('friends',i,p.ach))return noteBox('缘分未至 · '+condition('friends',i));
 if(p.bonds[i]<0)return noteBox(f[1]+' · '+f[2]+'，'+f[3]+'～'+f[4]+' 岁'+(p.bonds[i]===-2||p.age>f[4]?' · 已错过':''));
 return `<div class="line friend">${face(i+2)}<div><h3>${f[0]} · ${!alive(i)?'已故':knows('spouse',i)?'道侣':p.bonds[i]>=2?'知交':'初识'}</h3><p>${f[5]} · 情分 ${p.bonds[i]} / 5</p>
 <p>${ties().gifts.includes(i)?'你收下了故人的信物。':ties().extended.includes(i)?'你为故人续了二十年寿命。':alive(i)?'若无变故，你们可以相伴到你 '+lastYear(i)+' 岁。':'你们的往事留在了生平里。'}</p>
 ${alive(i)&&!knows('spouse',i)?p.bonds[i]===5&&knows('wish',i)?btn('marry:'+i,'结为道侣','primary'):btn('visit:'+i,'拜访一年','',!p.hurt):''}</div></div>`;
 }).join('')}`];
}
function condition(k,i){return req(k,i).map(n=>'「'+D.medals[n-1][0]+'」').join('＋')}
function illustration(id,kind=''){
 const entry=D.art.find(a=>a[0]===id);
 if(!entry)return '';
 return Gallery.image(id,entry[1],kind,'',kind==='thumb');
}
const artCard=(art,action,title)=>'<div class="art">'+art+btn(action,title,'artLabel')+'</div>';
function codex(){
 if(tab==='armory'){
  const a=S.armory||{charm:[],gear:[]};
  return ['兵器与灵宝 · '+(a.gear.length+a.charm.length)+' / 16',
   '<div class="row tabs wrap">'+[...Object.keys(labels),'armory'].map(k=>btn('tab:'+k,labels[k]||'兵谱',k===tab?'active':'')).join('')+'</div>'+
   noteBox('这里只记你用过的兵器、防具和灵宝。没收齐也能完成百世圆满。')+
   '<h3>灵宝</h3><div class="grid">'+Arts.treasures.map(([t,b],i)=>a.charm.includes(i)?'<div class="entry"><b>'+t+'</b><p>'+b+'</p></div>':noteBox('尚未取得 · 可在百宝阁炼制')).join('')+
   '</div><h3>兵器与防具</h3><div class="grid">'+Arts.forgeNames.map((t,i)=>noteBox(a.gear.includes(i)?t:i<4?'未收录的兵器':'未收录的防具')).join('')+'</div>'];
 }
 if(tab==='pictures'){
  const seen=D.art.filter(([k])=>S.pictures.includes(k));
  return ['行旅画卷 · '+seen.length+' / '+D.art.length,
  '<div class="row tabs wrap">'+[...Object.keys(labels),'armory'].map(k=>btn('tab:'+k,labels[k]||'兵谱',k===tab?'active':'')).join('')+'</div>'+
  (seen.length?'<div class="grid">'+seen.map(([k,t])=>artCard(illustration(k,'thumb'),'see:'+k,t)).join('')+'</div>':noteBox('完成一段旅途或尝试突破后，相应画面才会在这里出现。'))];
 }
 const list=tab==='cg'?[...indices(D.friends),6]:indices(D[tab]);
 return ['万象图鉴',`<div class="row tabs wrap">${[...Object.keys(labels),'armory'].map(k=>btn('tab:'+k,labels[k]||'兵谱',k===tab?'active':'')).join('')}</div>
 <p>已收录 ${S.book[tab].length} / ${list.length}　·　品质从低到高 ${rr.map((t,i)=>'<b class="q'+i+'">'+t+'</b>').join('　')}</p>
 <div class="grid">${list.map(i=>{
 const seen=S.book[tab].includes(i);
 if(tab==='cg')return seen?artCard(painting(i),'paint:'+i,i===6?'花甲回望':D.friends[i][8]):noteBox('未收录 · '+(i===6?'六十岁回望':'结为道侣'));
 if(tab==='pills'){
  const r=D.formulas[i];return '<div class="entry">'+item('pills',i)+'<p>'+(seen?'已收录':'尚未收录')+' · '+medicineSource(r)+'</p><p>'+medicineEffect(r)+'</p></div>';
 }
 const d=D[tab][i],locked=!openItem(tab,i);
 if(locked)return noteBox('尚未解锁 · '+condition(tab,i));
 if(!seen&&tab==='spells'&&i>=21)return noteBox(Paths.schools[Paths.path[i]]+' · 到「功法参悟」挑选新卷。');
 if(!seen&&tab!=='friends'&&tab!=='schools')return noteBox('可遇见 · 尚未收录');
 return `<div class="entry">${tab==='friends'?((seen?face(i+2):'')+'<b>'+(seen?d[0]:d[1])+'</b><p>'+d[2]+' '+d[3]+'～'+d[4]+' 岁</p>'):tab==='schools'?'<b>'+d[0]+' · '+d[1]+'</b><p>'+d[2]+(seen?' · 已拜师':' · 尚未拜入')+'</p>':item(tab,i)+'<p>'+(['roots','blood'].includes(tab)?natureLine(tab,i):d[2]+(tab==='spells'?spellLine(i):''))+'</p>'}</div>`;
 }).join('')}</div>`];
}
function nextLifePlans(){
 return '<section class="nextPlans" aria-labelledby="nextHead"><h3 id="nextHead" tabindex="-1">下一世目标</h3>'+
  Epilogue.plans().map(([key,title,text])=>'<div class="planLine">'+icon(key)+'<div><b>'+esc(title)+'</b><p>'+esc(text)+'</p></div></div>').join('')+'</section>';
}
function historyInfo(e){
 const end=panel==='end',sky=e.reason==='渡尽天劫';
 const river=e.age<30?'还没到守桥之约。':['断桥','长桥','渡船'][e.river]||'白芦渡';
 const account='<section class="lastPage">'+
  '<div class="bio">'+face(e.face)+'<div><h2>'+esc(e.name)+' · '+esc(e.title)+'</h2><p>第 '+e.no+' 世 · '+e.age+' 岁 · '+rankName(e.rank)+' · '+esc(e.reason)+'</p></div></div>'+
  (sky?illustration('ascend','compact'):'')+
  '<div class="lastWords">'+Epilogue.story(e).map(line=>'<p>'+esc(line)+'</p>').join('')+'</div>'+
  (e.route?.length?noteBox('渡劫经过 · '+e.route.map(esc).join(' → ')+'。'):'')+'</section>';
 return `<div class="lifeRecap">${account}
 <div class="lifeGain">${Hill.result(e)}${noteBox('带回宗门　道痕 +'+e.dao+'　木材 +6　青石 +4')}</div>
 ${end?nextLifePlans():''}</div>
 <div class="lifeNotes"><h3>本世行记</h3>
 <p>${e.school<0?'散修':D.schools[e.school][0]} · 道侣　${e.spouse.map(i=>D.friends[i][0]).join('、')||'无'}</p>
 ${e.medals.length?'<h3>新成就</h3><p>'+e.medals.map(n=>D.medals[n-1][0]).join(' · ')+'</p>':''}
 ${e.river!=null?noteBox('故乡 · '+river+(e.guard?'　师门已答应护法。':'')+(e.gifts?.length?'　你保留了 '+e.gifts.length+' 件信物。':'')):''}
 ${log(e.notes.slice(0,end?4:10))}</div>`;
}
function schoolInvite(k){
 const name=D.schools[k][0],invited=Wander.invites().includes(k),years=has(14)?8:6;
 const greeting=[
  '山门晨钟响过三遍，我们就去崖顶练剑。你若肯来，我给你留一柄木剑。',
  '坞里不考剑法。渡口水急，先来跟我学撑船，等你能独自接人过河，再谈别的。',
  '谷里缺个肯动手的人。你来，我分你半间工坊。第一件活儿，修好城南那架水车。',
  '城中夜里点不起灯的人家还很多。若肯随我走这一程，今夜便来观中领灯。',
  '楼里讲究白纸黑字。先把这三年的账看清楚，想好了，再来落印。',
  '夜渡口的船快开了。你愿来，就带一身干衣裳。头一趟我陪你走。'
 ];
 const warning=p.rank<9?'现在拜师，本世就不能以散修身份结丹了。':(S.medals.includes(8)?'你已达成的「自证其道」会保留。':'')+'拜师后，本世的散修心得将不再生效，也不能再参悟。';
 return [name+(invited?'的拜师帖':' · 拜师'),(invited?'<p class="story">“'+greeting[k]+'”</p>':'')+
  '<h3>入门后要做什么？</h3><p>你会拜入'+name+'，从普通弟子做起。请在 '+years+' 年内到'+D.schools[k][2]+'三年。完成后，师门还会传授功法。</p>'+
  (p.limit-p.age<3?noteBox('你剩下的寿元不足三年，想履约得先设法延寿。'):'')+
  noteBox(warning+'本世不能再改投别派。')+
  '<div class="row wide">'+btn('close',invited?'先收着':'再想想')+(invited?btn('declineSchool:'+k,'婉拒此帖'):'')+btn('joinSchool:'+k,'拜入'+name,'primary')+'</div>'+
  (invited?'<p>婉拒后，此派本世不再寄帖。以后仍可凭声望申请。</p>':'')];
}
function eventInfo(){
 const s=situation(),art=illustration(s.art);
 return [s.title,`${art+(s.face>=0?'<div class="meet">'+face(s.face)+'<p>'+s.body+'</p></div>':(art?'':s.cg>=0?painting(s.cg):scene(s.scene))+'<p class="story">'+s.body+'</p>')}
 ${s.opt.map((o,i)=>btn('choose:'+i,'<b>'+((s.type==='learn'||s.type==='learnMore'&&i<p.events[0].ids.length)?item('spells',p.events[0].ids[i]):o.label)+'</b><span>'+o.hint+((s.type==='learn'||s.type==='learnMore'&&i<p.events[0].ids.length)?'<br>'+spellLine(p.events[0].ids[i]):'')+'</span>','option',o.enable)).join('')}
 <p>${p.age} 岁　·　银两 ${p.money} 两　·　修为 ${p.exp} 点</p>`];
}
async function copyGroup(){
 const number=$('groupNumber');
 try{
  await navigator.clipboard.writeText(number.textContent);
  toast('群号已复制。');
 }catch{
  if(!number.isConnected)return;
  const selection=window.getSelection(),range=document.createRange();
  range.selectNodeContents(number);selection.removeAllRanges();selection.addRange(range);
  toast('请手动复制选中的群号。');
 }
}
function overlay(){
 switch(panel){
 case 'pavilion':return Pavilion.open();
 case 'schoolInvite':return schoolInvite(idx);
 case 'growth':return Hill.open();
 case 'all':return ['宗门营造',btn('vOpen:3','宗门后山 · 八座建筑与弟子差事','wide')+btn('gOpen:1','宗门扩建 · 灵脉与修炼塔','wide')+btn('gOpen:0','宗门修习 · 投入道痕','wide')+btn('hall:1','传道院 · 祖师与弟子','wide')+D.buildings.map(([name,t],i)=>btn('site:'+i,'<b>'+name+'</b><span>'+t+'</span><small>'+(S.level[i]?S.level[i]+' 级':'待修复')+' ›</small>','option')).join('')];
 case 'supply':return ['宗门产出',production()+noteBox('自动入库，离线累计上限 '+(S.level[0]===1?8:12)+' 小时。每世结算时会带回 6 单位木材、4 单位青石和 1～10 点道痕。')+btn('all','前往营造','wide')];
 case 'pupil':return pupilInfo();
 case 'archive':return archiveInfo(sourceNo);
 case 'annotate':return annotateInfo();
 case 'site':return siteInfo();
 case 'book':return codex();
 case 'see':return [D.art[idx][1],illustration(D.art[idx][0])+btn('tab:pictures','回到行旅画卷','wide')];
 case 'paint':return [idx===6?'花甲回望':D.friends[idx][8],painting(idx)+'<p>'+(idx===6?'流水依旧，旧人可还在？':D.friends[idx][9])+'</p>'+btn('tab:cg','回到画卷')];
 case 'medals':return ['成就 · '+S.medals.length+' / '+D.medals.length,btn('rLog','山河功业 · '+lands().maps.filter(z=>z.win===3).length+' / 12 域','wide')+'<p>达成后，关联内容会从下一世起加入随机池。</p>'+D.medals.map(([name,t],i)=>{
 const unlock=['schools','friends','roots','blood','traits','spells'].flatMap(k=>indices(D[k]).filter(j=>req(k,j).includes(i+1)).map(j=>D[k][j][0]));
 return `<div class="entry"><b class="${S.medals.includes(i+1)?'gold':''}">${S.medals.includes(i+1)?'已达成':'未达成'} · ${name}</b><p>${t}</p>${unlock.length?'<small>关联　'+unlock.join('、')+'</small>':''}</div>`;
 }).join('')];
 case 'first':return ['首次飞升',historyInfo(S.first)+btn('history','返回前尘录')];
 case 'history':return ['前尘录 · '+S.count+' 世',journeyProgress()+btn('rAtlas','山河纪事 · '+journeyTotal()+' / 401','wide')+(S.history.length?(S.first?btn('first','首次飞升 · 第 '+S.first.no+' 世','primary wide'):noteBox('达到渡劫大圆满后，再渡过三道天雷，就能在这里留下首通记录。'))+S.history.map((e,i)=>btn('record:'+i,'<b>第 '+e.no+' 世</b><span>'+esc(e.name)+' · '+rankName(e.rank)+'</span>'+e.age+' 岁','option')).join(''):'<p>尚未留下前尘。每次归山，生平与结局会留在这里，至多保存最近八十世。</p>')];
 case 'record':return ['前尘录',historyInfo(S.history[idx])+btn('history','返回前尘录')];
 case 'end':return [S.end.first?'初登仙途 · 已通关':'一世落幕',historyInfo(S.end)];
 case 'event':return eventInfo();
 case 'hero':return ['修行行囊',`${p.gift!=null?noteBox(D.maps[p.gift].relic[0]+' · '+D.gifts[p.gift]):''}${medicineStatus()?noteBox(medicineStatus()):''}${potentialPanel()}
 <p>灵根与体质使修炼和出招伤害各提高 ${Innate.power()}%。天赋和装备另使当前修炼速度提高 ${+(Fate.bonus(p.act,p.act===0&&p.last===p.where?p.streak+1:1)-Innate.power()).toFixed(1)}%，上限 75%。${p.root===11?Innate.paths[p.pathway??0]:''}${has(31)?'万法归一已点亮 '+Fate.schools()+' / 3 层。':''}</p>
 ${['roots','blood','traits','spells','gear','skills'].map(k=>{
 const ids=k==='roots'?[p.root]:k==='blood'?[p.blood]:p[k];
 return '<h3>'+labels[k]+'</h3>'+ (ids.map(i=>'<div class="entry">'+item(k,i)+'<p>'+D[k][i][2]+(k==='spells'?spellLine(i):'')+'</p></div>').join('')||'<p>暂无</p>');
 }).join('')}<h3>传承</h3><p>${[...p.legacy.map(i=>D.legacy[i].join(' · ')),...(p.inherit!=null?['传世功法 · '+D.spells[p.inherit][0]]:[])].join('<br>')||'未携带'}</p>`];
 case 'journal':return ['本世生平',log(p.notes)];
 case 'brew':return furnace();
 case 'alter':return alteration();
 case 'break':return breakthrough();
 case 'social':return social();
 case 'retire':return ['归隐山林',`<p>现在结束本世并结算道痕。宗门、成就与图鉴保留，转世从凡人重新开始。</p>${btn('close','继续修行')} ${btn('finish','确认归隐','primary')}`];
 case 'help':return ['修行指引',`<h3>一山传百世</h3><p>先在宗门修复三坊，木材、青石和道痕会自动入库。也可直接下山。山门 1～3 级可带 1～3 项传承，每座学馆限一项。</p>
 <h3>下一世能留下什么？</h3><p>一世落幕时，先看看这一生的结局和下一世能做的事。想直接离开，点下方的「携道痕归山」即可。往后打开「前尘录」，还能重读这一世的故事。</p><p>每过一世，下次下山的气血就会增加。归山时看看前后两栏，再点「回山修习」。八门功课里选一门主修，试炼取胜、飞升和山河历练都能帮你攒进度。每点道痕可以换一点进度，攒够八点升一级。开启自动投入后，归山时只会用掉超过 72 点的那部分道痕。</p>
 <p>在「宗门修习」里点「扩建」，先开灵脉，再建玄铁矿。把弟子派去帮忙，就能多采些灵砂和玄铁。用这两样炼出灵晶，可以培养弟子，也能在修炼塔传功。</p>
 <p>下山后到百宝阁，花 3 点道痕把一件装备留给后人。兵器和防具各能留一件。在「宗门修习」里点「传世」，就能选下回要带的装备。</p>
 <h3>通天塔能反复领奖吗？</h3><p>每层只在第一次打赢时发奖。塔外的天涯三妖每世各能领一次奖励。星髓用来强化镇妖印，只在这两种挑战里生效。打开「宗门修习」里的「战绩」，能看各层和各档难度的最快纪录。</p>
 <p>在宗门修习、百宝阁和通天塔里点「问阿铃」，她就会指给你看。即使暂停了引导，也能单独问她。</p>
 <h3>天门借名</h3><p>下山后点「山河」，进入白芦水乡。每一世可以亲历一回。在河道上点相邻的地方，先到渔村，再去沉船遗址接人。回到白芦渡记得点「上岸交付」。每座地图都有自己的规矩。失败只需重试这一场，办得好能多拿奖励。做完四场算一回。无法按时赴约也没关系，下一世可以接手。</p><p>在工坊加工原料、升级技艺、铸造法宝。每地完成六条故事和六处驻地后进入绝境。三地合建一项工程。人间篇百世圆满并建成四项工程以后，去无名天都决定最终结局。</p><p>游玩时长只存在本机，按前台相邻操作的间隔累计，每段最多计入 30 秒。计时不影响结局。</p><h3>传道院</h3><p>金色银杏树下的传道院可以收徒。弟子能管理林场、采石场或祖师殿。修复藏经阁后，每世可从新学的功法里挑一门传给后人。传世功法和学馆传承共用栏位。</p>
 <h3>天赋与装备</h3><p>每世从九项天赋中挑三项。骰子只重掷先天命格。天赋奖励的基础修为会随修炼速度增加。额外速度加成相加，最高 75%。在百宝阁点词条旁的「更换」可预览新数值，选定后花 1 份精铁。改过传世副本，记得重新传世。</p>
 <h3>十六岁下山</h3><p>选好三项天赋下山后，先选「闭关」，再点「下一年」就能修炼一年。想连着修炼几年，选好年数再点金色按钮。修为达到 9 点就可以尝试进入炼气期。静悟用一年为下次破境做准备，不能与破境时的静心重复使用。行程卡片显示下一年的收支，已计入修炼速度和功法。未满一点的修为会攒到下一年。改变地点或行动会中断连续修行。</p>
 <h3>错过会试还能拜师吗？</h3><p>可以。满 31 岁后，进入「江湖」拜访已解锁的门派。进入炼气期、修为达到 18 点，声望攒到 2 点或收到请帖就能申请。若正被该派追杀，先了结恩怨。拜入一派后，本世不能再改投别派。</p>
 <p>年满 31 岁的散修结丹或突破更高的大境界时，有六成机会收到一封拜师帖。每派本世只寄一封。过了五十岁，仍未收过帖的金丹及以上散修会收到首封。散修还可以在六地各云游三年，去「江湖」参悟心得。拜师后心得失效，成就保留。</p>
 <h3>寿元不够怎么办？</h3><p>归山带回的前 300 点道痕，花掉了也算。把道痕用来修习，或是扩建灵脉、玄铁矿、聚灵阵和修炼塔，下次出发还能练得更快。到「宗门修习」就能查看加成。修炼速度影响行程和天赋奖励的基础修为，普通奇遇和试炼的奖励照原数领取。</p>
 <h3>来日有约</h3><p>打开「尘缘」，可以查看你几岁时有机会遇见故人。相识后，多去拜访就能加深情分。24～28 岁可以回白芦渡放灯。三十岁时，你要决定守桥还是拜师。若还没入门，四十岁、五十岁仍有机会。三十一岁起可以归隐。</p>
 <h3>学招与斗法</h3><p>修行时点「功法招式」挑选主修和辅修，再配上六招。没有师承也能去演武场练手。对方蓄力时，固守能反击，抢先施展破甲一剑也能打断。去百宝阁换装备或炼制灵宝。点「江湖」可请道侣同行，也能和仇家讲和。</p>
 <h3>九境问道</h3><p>${D.realms.map(d=>d[0]).join(' → ')}。小境界每年自动尝试，大境界可服丹、静心后手动突破。金丹开启长程云游，渡劫大圆满后，还要接下三道天雷才能飞升。你可以借助故人、师门与渡口的力量，也能动用历练所得、剩余寿元或灵草。归山后还可以转世，继续收集图鉴、成就和传承。</p>
 <p>随时返回宗门不会消耗寿元。离开前可在设置中导出备份。</p>`];
 case 'options':return ['设置与存档',`<section class="playerGroup">
 <div class="groupHead"><div>玩家 QQ 群<strong id="groupNumber">1126911018</strong></div>${btn('copyGroup','复制群号')}</div>
 <p>群里有游戏攻略，也有玩家分享的存档。我是《一山百世》的作者，会在群里答疑，也负责更新游戏。</p></section>
 <div class="line versionRow"><span>当前版本 <b>v${D.version}</b></span>${btn('updates','更新日志')}</div>
 <div class="line"><b>像素动画</b>${btn('motion',Motion.enabled()?'关闭动画':'开启动画')}</div>
 <p>默认跟随设备的减少动态效果设置。点斗法、修行或渡劫画面可以查看原画。动画随时能关，出招和渡劫都不用等它播完。</p>
 <h3>小师妹引路</h3>${guide.settings()}
 ${btn('help','修行指引','wide')}
 <h3>访问统计与隐私</h3>
 <p>我用 Git游戏统计正式在线版的访问次数和页面可见时长，了解大家玩了多久。切到后台的时间不算在内。</p>
 <p>Git游戏会收到页面地址、标题、访问来源、设备信息、访客和会话标识，也会记录游戏页面的打开、离开和全屏切换。如果从 Git游戏带来了账号标识，也会用于统计。</p>
 <p>游戏不会把存档、存档码或你填写的内容发给统计服务。下载的单文件版不接入统计。</p>
 <h3>我的存档</h3><p>${storageOK?'进度会自动保存在当前浏览器里。换设备或切换到其他版本前，请先导出存档。':'浏览器无法自动保存。请在离开前导出备份，下次打开游戏时再导入。'}</p>
 <div class="row wide">${btn('export','导出存档')+btn('import','导入存档')}</div>
 <div class="eraseArea">${btn('erase','清空存档','wide eraseBtn')}</div>`];
 case 'updates':return ['更新日志',`${D.news.map(([version,date,title,body,compat])=>`<section class="releaseNote">
 <h3>v${version} · ${title}</h3><time datetime="${date}">${date}</time><p>${body}</p><p class="saveNote">${compat}</p></section>`).join('')}
 ${btn('options','返回设置','wide')}`];


 case 'erase':return ['清空存档',`<div class="warning"><b>清空后无法撤销。</b>
 <p>本浏览器里《一山百世》的当前存档将被清空，包括本世修行、宗门、传承、山河、图鉴、成就和历世记录。</p></div>
 <p>音效、动画设置和已导出的文件都会保留。想找回原来的进度，需要重新导入备份。</p>
 ${btn('export','导出存档','wide')}
 <label class="eraseCheck"><input id="eraseCheck" type="checkbox">我知道清空后无法撤销。</label>
 <div class="row wide">${btn('options','取消')+btn('eraseNow','确认清空','eraseBtn',false)}</div>`];
 case 'confirm':return ['载入存档',`<p>这份存档已经历了 ${staged.count} 世。载入后会替换你现在的进度。</p><div class="row wide">${btn('export','先导出备份')+btn('accept','覆盖当前存档','primary')}</div>`];
 }
}

function validate(s){
 const arr=(a,n)=>Array.isArray(a)&&a.length===n;
 const num=(i,max=1e12,min=0)=>Number.isSafeInteger(i)&&i>=min&&i<=max;
 const valid=(a,max,min=0)=>Array.isArray(a)&&a.every(i=>num(i,max,min));
 const assert=t=>{if(!t)throw Error('invalid save')};
 const notes=a=>Array.isArray(a)&&a.every(row=>arr(row,2)&&num(row[0],1700)&&typeof row[1]==='string');
 const record=e=>(!e.route||Array.isArray(e.route)&&e.route.every(w=>typeof w==='string'))&&num(e.age,1700)&&num(e.rank,36)&&num(e.no)&&num(e.face,1)&&num(e.dao,10)&&num(e.school,5,-1)&&valid(e.spouse,5)&&valid(e.medals,20,1)&&notes(e.notes);
 for(const x of [s.life,s.draft])if(x?.gift!=null)assert(num(x.gift,11)&&s.rivers?.maps?.[x.gift]?.relic>0);
 assert((s.playSeconds==null||num(s.playSeconds,1e10))&&verifyLands(s)&&(!s.life||s.life.curve==null||[0,8,16,24].includes(s.life.curve)));
 assert(s.tips==null||Array.isArray(s.tips)&&s.tips.length<=180&&s.tips.every(k=>typeof k==='string'&&/^(?:[A-Za-z0-9]{1,32}|[*])$/.test(k)));
 assert((s.motion==null||typeof s.motion==='boolean')&&s.format===1&&num(s.at,1e14)&&num(s.count)&&num(s.incense)&&typeof s.sound==='boolean');
 assert(arr(s.res,3)&&valid(s.res)&&arr(s.carry,3)&&valid(s.carry)&&arr(s.level,7)&&num(s.level[0],3,1)&&valid(s.level.slice(1),2));
 assert(valid(s.learned,5)&&valid(s.medals,20,1)&&Array.isArray(s.history)&&s.history.every(record)&&(!s.end||record(s.end)));
 assert(Paths.valid(s)&&Growth.valid(s)&&Wander.valid(s.life));
 for(const k of Object.keys(fresh().book))assert(valid(s.book[k],(D[k]?.length??7)-1));
 s.pictures??=[];
 assert(Array.isArray(s.pictures)&&s.pictures.every(id=>D.art.some(a=>a[0]===id)));
 if(s.first)assert(record(s.first)&&s.first.reason==='渡尽天劫');
 else s.first=s.history.slice().reverse().find(e=>e.reason==='渡尽天劫')||null;
 if(s.first)add(s.pictures,'ascend');
 for(const i of s.book.cg)if(i<6)add(s.pictures,'VO'+(i+1));
 assert(s.unusual==null||num(s.unusual,7));
 const tree=lineage(s);
 const distinct=(arr,key)=>Array.isArray(arr)&&new Set(arr.map(a=>a[key])).size===arr.length;
 assert(valid(tree.old,D.spells.length-1)&&Array.isArray(tree.events)&&tree.events.every(r=>arr(r,2)&&num(r[0])&&typeof r[1]==='string'));
 assert(distinct(tree.elders,'no')&&tree.elders.every(a=>num(a.no,s.count,1)&&num(a.rank,36)&&num(a.school,5,-1)&&num(a.face,1)&&num(a.age,1700)&&num(a.dao,10)&&valid(a.arts,D.spells.length-1)&&num(a.river,2)&&typeof a.name==='string'&&typeof a.reason==='string'));
 assert(num(tree.patron,s.count)&&(!tree.patron||tree.elders.some(a=>a.no===tree.patron)));
 assert(distinct(tree.members,'id')&&tree.members.every(m=>num(m.id,5)&&num(m.post,2,-1)&&num(m.teacher,s.count)&&num(m.xp,6))&&distinct(tree.members.filter(m=>m.post>=0),'post'));
 assert(distinct(tree.books,'id')&&tree.books.every(b=>num(b.id,D.spells.length-1)&&num(b.no,s.count)&&num(b.chapter,2,-1)&&num(b.author,5,-1)&&(b.chapter<0||b.author>=0)));
 const d=s.draft,l=s.life;
 if(s.activity!=null)assert(arr(s.activity,15)&&valid(s.activity,1e10));
 if(s.armory!=null)assert(valid(s.armory.gear,7)&&valid(s.armory.charm,7));
 if(s.inscriptions!=null)assert(valid(s.inscriptions,D.spells.length-1));
 assert(Number(!!d)+Number(!!l)+Number(!!s.end)<=1);
 if(d){
  assert(typeof d.name==='string'&&num(d.face,1)&&num(d.blood,D.blood.length-1)&&num(d.pathway??0,2)&&arr(d.offers,9)&&valid(d.offers,D.traits.length-1)&&new Set(d.offers).size===9&&valid(d.traits,D.traits.length-1)&&d.traits.length<=3&&new Set(d.traits).size===d.traits.length&&d.traits.every(t=>d.offers.includes(t))&&valid(d.legacy,5));
  assert(d.manual==null||tree.books.some(b=>b.id===d.manual));
  assert(num(d.choice,d.rolls.length-1)&&d.rolls.length<=4&&d.rolls.every(r=>arr(r,4)&&num(r[0],D.roots.length-1)&&valid(r.slice(1),100)));
 }
 if(l){
  for(let k of 'apt wit luck exp limit cut bonus fails hurt money herb streak boat help job task due trial'.split(' '))assert(num(l[k]));
  assert(num(l.age,1700,16)&&typeof l.name==='string'&&num(l.rank,36)&&num(l.school,5,-1)&&num(l.where,5)&&num(l.act,6)&&num(l.years,60,1));
  assert(num(l.face,1)&&num(l.root,D.roots.length-1)&&num(l.blood,D.blood.length-1)&&num(l.pathway??0,2)&&num(l.last,80,-1)&&arr(l.bonds,6)&&valid(l.bonds,5,-2)&&notes(l.notes)&&valid(l.pills));
  for(const [k,v] of Object.entries({trips:11,gear:5,spells:D.spells.length-1,skills:5,spouse:5,wish:5,ach:20,old:20,legacy:5,traits:D.traits.length-1}))assert(valid(l[k],v));
  assert(l.traits.length<=3&&new Set(l.traits).size===l.traits.length&&num(l.setbacks??0,4)&&[0,16].includes(l.bonusLife??0));
  assert(Array.isArray(l.done)&&Array.isArray(l.events));
  if(l.trainingEra!=null)assert(l.trainingEra===true);
  assert(Potential.keys.every(k=>num(l[k],Potential.limit))&&num(l.trained??0,Potential.total(l)));
  if(l.newCore!=null)assert(l.newCore===true);
  if(l.practice!=null)assert(typeof l.practice==='object'&&!Array.isArray(l.practice)&&Object.entries(l.practice).every(([k,v])=>Practices.ids.map(String).includes(k)&&l.spells.includes(Number(k))&&typeof v==='boolean'));
  if(l.inherit!=null)assert(num(l.inherit,D.spells.length-1));
  if(l.insights)assert(valid(l.insights,5));
  if(l.storm)assert(Array.isArray(l.storm.ways)&&l.storm.ways.length<=3&&l.storm.ways.every(w=>typeof w==='string'));
  if(l.ties)assert(num(l.ties.river,2)&&valid(l.ties.extended,5)&&valid(l.ties.gifts,5));
  if(l.lastPicture!=null)assert(typeof l.lastPicture==='string');
  if(arr(l.pills,9)&&l.alchemy==null){
   l.pills.push(...Array(D.pills.length-9).fill(0));l.alchemy=Alchemy.fresh();
  }
  for(const list of [l.arts?.exp,l.arts?.insight])if(Array.isArray(list)&&list.length===21)while(list.length<D.spells.length)list.push(0);
  assert(Arts.valid(l)&&Alchemy.valid(l));
  if(l.duel?.origin)assert(s.rivers?.[l.duel.origin]?.board?.fighting);
  for(let e of l.events){
   const max={ancestor:-1,student:5,storm:-1,stay:-1,heaven:-1,passage:5,late:5,duty:5,river:2,oldBox:-1,lanternPair:-1,shop:-1,echo:-1,trial:8,pursuit:5,trip:11,exam:5,meet:5,wish:5,vow:5,learn:D.spells.length-1,learnMore:D.spells.length-1,lantern:-1,debt:-1,return:-1}[e.type];
   if(e.blessed!=null)assert(e.type==='trip'&&typeof e.blessed==='boolean');
   if(e.type==='learnMore')assert(l.traits.includes(23)&&!l.done.includes('genius')&&e.ids.length<=2&&e.ids.every(i=>!l.spells.includes(i)));
   if(e.type==='result')assert(typeof e.ids[0]==='boolean'&&typeof e.ids[1]==='string'&&!/[<>]/.test(e.ids[1]));
   else assert(Number.isInteger(max)&&valid(e.ids,max)&&(max===-1||e.ids.length>0));
   if(['storm','heaven','stay'].includes(e.type))assert(l.rank===36&&l.storm&&(e.type==='heaven'?l.storm.ways.length===3:l.storm.ways.length<3));
   if(e.type==='ancestor')assert(tree.elders.some(a=>a.no===l.patron));
   if(e.type==='student')assert(tree.members.some(m=>m.id===e.ids[0]));
   if(e.type==='oldBox')assert(l.ties?.gifts.length>0);
  }
 }
 return s;
}
function writeSave(state){
 if(blocked)return false;
 const next=JSON.stringify(state);
 if(stamp!==(localStorage.getItem(KEY)||'')){block();return false}
 localStorage.setItem(KEY,next);stamp=next;
 return true;
}
function save(){
 if(!storageOK)return;
 try{writeSave(S)}catch{storageOK=false;toast('本地保存受限，请在设置中导出进度')}
}
function eraseSave(){
 if(panel!=='erase'||!$('eraseCheck')?.checked)return;
 const next=fresh();next.sound=S.sound;if(S.motion!=null)next.motion=S.motion;
 // 写入成功后再替换内存中的进度，其他窗口仍按原有的存档冲突规则处理。
 try{if(!writeSave(next))return}
 catch{toast('浏览器无法保存新进度，原存档已保留。');return}
 S=next;p=null;staged=null;storageOK=true;Hill.reset();lastInput=0;
 idx=pathway=selectedBook=chapterId=sourceNo=0;hallTab=1;scribeId=-1;tab='roots';
 focusYear=usePill=roadAid=false;
 roadView='overview';routeTab=roadWay=routeIndex=0;routeStyle=1;
 roadPhoto=routeMark=roadFlash='';
 gotoMap();render(true);toast('存档已清空，可以重新开山了。');
}
function block(){Gallery.close();blocked=true;root.innerHTML='<main class="scroll"><section class="frame"><h2>另一窗口已更新存档</h2><p>为避免覆盖，本页已暂停。刷新后继续。</p>'+btn('reload','刷新读取')+'</section></main>'}
function render(reset=false){
 if(blocked)return;
 if(S.end)panel='end';
 if((page==='life'||page==='river')&&p?.events.length&&!p.duel)panel='event';
 let forced=['end','event'].includes(panel),modal='';
 if(panel){
  const [title,body]=overlay();
  modal=`<div class="shade"><section role="dialog" aria-modal="true" aria-label="${title}" class="frame modal ${panel}"><div class="cap"><h2>${title}</h2>${['growth','pavilion'].includes(panel)?guide.askButton():panel==='end'?btn('plans','看下世目标','jumpPlans'):''}${forced?'':bicon('close','close','关闭')}</div><div class="inside">${body}</div>${panel==='end'?'<div class="leaveLife">'+btn('gobackTrain','回山修习')+btn('return','携道痕归山','primary')+'</div>':''}</section></div>`;
 }
 const prev=root.querySelector('.land'),pan=prev&&prev.scrollWidth>prev.clientWidth?prev.scrollLeft:null;
 const samePanel=panel&&root.querySelector('.modal')?.classList.contains(panel);
 const innerY=samePanel&&!(reset&&['brew','pavilion'].includes(panel))&&panel!=='event'&&panel!=='book'?root.querySelector('.inside')?.scrollTop:0;
 let offset=reset?0:root.querySelector('main.scroll')?.scrollTop||0;
 root.innerHTML=`<div class="game ${page==='map'?'':'inner'} screen-${page}" ${panel?'inert':''}>${topBar()}${page==='map'?mapPage():page==='hall'?hallPage():page==='draft'?draftPage():p?.duel?Adventure.duel():page==='river'?riverPage():Adventure.view?Adventure.menu():lifePage()}</div>`+modal;
 Gallery.hydrate();
 const land=root.querySelector('.land');
 if(land)land.scrollLeft=pan??(land.scrollWidth-land.clientWidth)/2;
 const main=root.querySelector('main.scroll');if(main)main.scrollTop=offset;
 if(innerY)root.querySelector('.inside').scrollTop=innerY;
 Motion.mount();
}
// 设备转向时重新居中。仅改变可视高度时保留玩家在山上的位置。
let mapWidth=innerWidth;
window.addEventListener('resize',()=>{
 if(mapWidth===innerWidth)return;
 mapWidth=innerWidth;
 const land=root.querySelector('.land');
 if(land)land.scrollLeft=(land.scrollWidth-land.clientWidth)/2;
});
function gotoMap(){page='map';panel=''}
function afterStep(){
 panel='';
 if(!p){gotoMap();return}
 if(p.hurt){p.act=4;p.years=1}
 else if(p.act===4)p.act=0;
}
function startBreak(){
 panel='break';pathway=0;focusYear=false;usePill=!!p.pills[p.rank>>2];
}
function command(code){
 const singleYear=code==='nextYear';
 if(singleYear)code='run';
 if(code==='enterLife')code='begin';
 if(code==='arenaView'||code==='place'){Gallery.open(root.querySelector('[data-a="'+code+'"]'));return}
 if(Gallery.active()){if(code==='close')Gallery.close();return}
 $('toast').classList.remove('up');
 let [a,v]=code.split(':'),i=Number(v),reset=false;
 collect();
 if(a==='plans'&&panel==='end'){
  const head=$('nextHead');head.focus({preventScroll:true});head.parentElement.scrollIntoView({block:'start'});return;
 }
 if(a==='askGuide'){guide.draw('ask');return}
 if(/^v[A-Z]/.test(a)){Pavilion.command(a,i);return}
 if(/^g[A-Z]/.test(a)){Hill.command(a,i);return}
 if(/^[xz]/.test(a)){Adventure.command(a,i);return}
 if(['home','accept','depart','erase','return','hall'].includes(a)||/^r[A-Z]/.test(a))Adventure.reset();
 if(p?.duel&&/^r[A-Z]/.test(a)){panel='';page='life';render(true);guide.draw(a);return}
 if(/^r[A-Z]/.test(a)){riverCommand(a,i,v);return}
 switch(a){
 case 'pan':root.querySelector('.land').scrollBy({left:(i?1:-1)*innerWidth*.5,behavior:'smooth'});return;
 case 'reload':location.reload();return;
 case 'home':gotoMap();break;
 case 'academy':command('hall:1');return;
 case 'jump':{
  const anchor=root.querySelector(i?'.legacyTitle':'.talentTitle');
  anchor?.scrollIntoView({block:'start'});return;
 }
 case 'hall':panel='';page='hall';hallTab=i;reset=true;seeArt('lineage');break;
 case 'enroll':if(enroll(i))toast(D.pupils[i][0]+'拜入山门。可以安排差事了。');break;
 case 'pupil':idx=i;panel='pupil';break;
 case 'train':if(instruct(i))toast('授课完成，弟子学业已有长进。');break;
 case 'post':if(assign(idx,i)){panel='';toast('差事已重新安排。')}break;
 case 'honor':if(honor(i))toast('祖师已经入祠。下次出发可读到这位祖师的笔记。');break;
 case 'archive':sourceNo=i;panel='archive';break;
 case 'copy':if(publishArt(sourceNo,i)){panel='';hallTab=2;reset=true;toast('功法已入藏，下一世可在择命时选用。')}break;
 case 'annotate':selectedBook=i;scribeId=lineage().members.find(m=>tier(m)>1)?.id??-1;chapterId=0;panel='annotate';break;
 case 'scribe':scribeId=i;break;
 case 'chapter':chapterId=i;break;
 case 'write':if(annotate(selectedBook,scribeId,chapterId)){panel='';toast('弟子已经把心得写进功法。')}break;
 case 'gift':if(S.draft&&area(i)?.relic)S.draft.gift=S.draft.gift===i?null:i;break;
 case 'manual':if(!carryArt(i))toast('传承位已满，先点选一项已带的传承把它卸下。');break;
 case 'close':if(panel==='event'||panel==='end')return;panel=panel==='updates'?'options':'';break;
 case 'review':S.tips=[];panel='';a='review';break;
 case 'shape':if(panel==='hero'&&Potential.train(i))toast(Potential.names[i]+'提高到了 '+p[Potential.keys[i]]+' 点。');break;
 case 'quiet':guide.toggle();break;
 case 'copyGroup':copyGroup();return;
 case 'motion':Motion.toggle();break;
 case 'sound':S.sound=!S.sound;toast(S.sound?'音效已开启':'音效已关闭');break;
 case 'site':case 'paint':case 'record':panel=a;idx=i;break;
 case 'build':if(build(i)){Motion.burst('build',{i});toast(i===7?'三坊已修复，开始自动产出':'营造完成');panel=''}break;
 case 'learn':if(learn(i))toast('可在下次入世携带「'+D.legacy[i][0]+'」');break;
 case 'depart':draft();page=p?'life':'draft';if(p)Wander.offer();reset=true;break;
 case 'applySchool':
  if(page!=='life'||panel||Adventure.view!=='clans'||Wander.reason(i))return;
  idx=i;panel='schoolInvite';break;
 case 'declineSchool':
  if(panel!=='schoolInvite'||idx!==i||!Wander.decline(i))return;
  panel='';toast('已婉拒。日后还可凭声望登门。');break;
 case 'joinSchool':
  if(panel!=='schoolInvite'||idx!==i||!Wander.accept(i))return;
  Adventure.reset();afterStep();reset=true;break;
 case 'roll':roll();break;
 case 'choice':S.draft.choice=i;break;
 case 'face':S.draft.face=i;break;
 case 'pathway':if(S.draft&&Innate.paths[i])S.draft.pathway=i;break;
 case 'trait':toggle('traits',i);if(!S.draft.traits.includes(i)&&S.draft.traits.length===3)toast('已选满三项，点击已选项可取消');break;
 case 'legacy':{const had=S.draft.legacy.includes(i);toggle('legacy',i);if(!had&&!S.draft.legacy.includes(i))toast('请先卸下同一学馆的传承，或腾出一个传承位。');break}
 case 'begin':if(S.draft?.traits.length!==3)return;begin();page='life';reset=true;break;
 case 'act':p.act=i;if(i===3)p.years=1;break;
 case 'years':p.years=i;break;
 case 'switchArt':Practices.toggle(i);break;
 case 'run':if(p.act===3&&p.calm){toast('你已静悟过一次。可以闭关修炼，或在修为足够时突破。');break}{
   const person=p,exp=p.exp;
   if(!run(p.act,singleYear?1:p.years))toast('盘缠不足，先谋生或改用静悟');
   else if(p===person)Motion.burst('year',{person,gain:p.exp-exp});
   afterStep();break;
 }
 case 'choose':decide(i);afterStep();if(p?.duel)reset=true;break;
 case 'brew':if(Alchemy.free()){furnaceTab=0;panel='brew'}break;
 case 'doseTab':if(panel==='brew'&&sections[i]){furnaceTab=i;reset=true}break;
 case 'seek':if(panel==='brew'&&Alchemy.free()&&!p.hurt&&D.ingredients[i]){
  const [,w,act]=D.ingredients[i];if(act<0||act===5&&p.rank<9)return;
  if(w>=0)p.where=w;p.act=act;p.years=1;panel='';toast('行程已选好。确认出发才会消耗年岁。');
 }break;
 case 'craft':case 'mix':case 'refire':{
  if(panel!=='brew')return;
  const key=a==='craft'?p.rank>>2:i,best=a==='refire';
  if(Alchemy.make(key,best)){Motion.burst('pill');toast('你炼成了一枚'+Alchemy.name(key,best)+'。'+(key<9?'破境时可以服下。':''));}
  break;
 }
 case 'takeDose':if(panel==='brew'&&i>=9&&D.formulas[i]&&!Alchemy.blocked(D.formulas[i])){
  if(i===40||i===41){panel='alter';changeId=i;changeTo=-1}
  else if(Alchemy.take(i))toast(p.notes[0][1]);
 }break;
 case 'chooseDose':if(panel==='alter'&&Alchemy.targets(D.formulas[changeId]).includes(i))changeTo=i;break;
 case 'backDose':if(panel==='alter')panel='brew';break;
 case 'confirmDose':if(panel==='alter'&&Alchemy.take(changeId,changeTo)){panel='brew';toast(p.notes[0][1])}break;
 case 'break':startBreak();break;
 case 'pill':usePill=!usePill;break;
 case 'focus':focusYear=!focusYear;break;
 case 'path':pathway=i;break;
 case 'attempt':Motion.burst('break');attempt(usePill,focusYear,pathway);afterStep();break;
 case 'visit':run(7,1,i);afterStep();if(p&&!p.events.length)panel='social';break;
 case 'marry':marry(i);afterStep();break;
 case 'finish':finish('归隐山林');afterStep();break;
 case 'gobackTrain':S.end=null;gotoMap();Hill.command('gOpen',0);return;
 case 'return':S.end=null;gotoMap();break;
 case 'see':idx=D.art.findIndex(a=>a[0]===v);if(idx>=0&&S.pictures.includes(v))panel='see';break;
 case 'tab':tab=v;panel='book';break;
 case 'export':{
  const a=document.createElement('a');a.download='一山百世-'+Date.now()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return;
 }
 case 'import':$('import').click();return;
 case 'eraseNow':eraseSave();return;
 case 'accept':S=staged;p=S.life;staged=null;collect();gotoMap();storageOK=true;toast('已载入存档');break;
 default:panel=a;
 }
 sound();save();render(reset);guide.draw(a);
}
root.addEventListener('click',e=>{
 const pic=e.target.closest('[data-art]');if(pic){Gallery.open(pic);return}
 if(e.target.classList.contains('world')){Gallery.open(root.querySelector('.mapPeek'));return}
 const b=e.target.closest('button[data-a]');if(b&&!b.disabled)command(b.dataset.a);
 else if(e.target.classList.contains('shade'))command('close');
});
root.addEventListener('keydown',e=>{
 if(e.target.id==='name'&&e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)e.target.blur();
});
root.addEventListener('input',e=>{if(e.target.id==='name'){S.draft.name=e.target.value;save()}});
root.addEventListener('change',e=>{
 if(e.target.id==='eraseCheck')root.querySelector('[data-a="eraseNow"]').disabled=!e.target.checked;
 if(e.target.id==='region'){p.where=Number(e.target.value);save();render()}
});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!Gallery.active()){if(guide.active())guide.skip();else if(panel)command('close')}});
window.addEventListener('storage',e=>{if(e.key===KEY&&localStorage.getItem(KEY)!==stamp)block()});
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(f.size>4e6)throw Error();staged=validate(JSON.parse(await f.text()));panel='confirm';render()}
 catch{toast('这份存档没能读出来。原进度还在，请换一份备份试试。')}
};
try{stamp=localStorage.getItem(KEY)||'';if(stamp){S=validate(JSON.parse(stamp));p=S.life}}
catch{storageOK=false;toast('旧档无法读取，已暂停自动保存。可在设置中导入备份。')}
const gained=collect();
if(gained.some(Boolean))toast('离山所得　木材 +'+gained[0]+'　青石 +'+gained[1]+'　道痕 +'+gained[2]);
save();render();
// 只累计前台相邻操作的时间，每段上限 30 秒。未保留任何输入内容。
let lastInput=0;
function activity(){
 if(p?.duel&&page!=='map')return 0;
 if(page==='river'&&!panel&&['job','camp'].includes(roadView)){
  const q=activeRoad();
  if(q&&q.phase===0&&canPlay(q))return 1+q.i;
 }
 return page==='life'||page==='draft'?13:14;
}
function countPlay(){
 const now=performance.now();
 if(!document.hidden&&lastInput&&!blocked){
  const delta=Math.min(30,Math.max(0,Math.round((now-lastInput)/1000)));
  S.playSeconds=Math.min(1e10,(S.playSeconds||0)+delta);
  const times=S.activity??=Array(15).fill(0);
  const key=activity();times[key]=Math.min(1e10,times[key]+delta);
 }
 lastInput=now;
}
function timePlayed(){
 const n=S.playSeconds||0;return Math.floor(n/3600)+' 小时 '+Math.floor(n%3600/60)+' 分钟';
}
for(const type of ['pointerdown','keydown','wheel'])document.addEventListener(type,countPlay,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{lastInput=0});
function tick(){
 if(blocked)return;
 const check=()=>S.rivers?.maps.map(x=>x.raw).join();
 const prior=check();
 const turn=S.estates?.turn;
 if(collect().some(Boolean)||turn!==S.estates?.turn||check()!==prior){
  save();S.res.forEach((v,i)=>{if($('rs'+i))$('rs'+i).textContent=v});
  if(!Gallery.active()&&!guide.active()&&(panel==='pavilion'||page==='map'&&(!panel||panel==='site')||page==='river'&&roadView==='detail'&&!panel))render();
 }
}
setInterval(tick,5000);
// 界面和存档都初始化以后再推进自动战斗与守城。
setInterval(Adventure.tick,220);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});


let hallTab=1,selectedBook=0,scribeId=-1,chapterId=0,sourceNo=0;
const homeName=no=>no?'第 '+no+' 世 · '+esc(elder(no)?.name||'山中前辈'):'山门旧藏';
const portrait=id=>Gallery.tile('apprentice',id,D.pupils[id][0]);
function pupilCard(i){
 const [name,bio,talent]=D.pupils[i],m=member(i),vacant=lineage().members.length<S.count+1;
 const job=m?.post>=0?D.buildings[m.post+1][0]:Growth.sites[Growth.get().work.indexOf(i)]||'尚未派驻';
 return `<section class="entry rollcard">
 <div class="row">${portrait(i)}<div><h3>${name}</h3><small>${m?['入门','亲传','执事'][tier(m)-1]+' · '+job:'擅长'+D.buildings[talent+1][0]+'的差事'}</small>
 ${m?'<div class="bar"><i style="width:'+m.xp/6*100+'%"></i></div><small>学业 '+m.xp+' / 6</small>':''}</div></div>
 <p>${bio}</p>
 ${m?btn('pupil:'+i,'授课与派驻','wide'):btn('enroll:'+i,vacant?'收入门下':'归山后可再收徒','wide',vacant)}
 </section>`;
}
function pupilInfo(){
 const m=member(idx),[name,,talent]=D.pupils[idx];
 return [name+' · '+['入门','亲传','执事'][tier(m)-1],`<div class="row">${portrait(idx)}<div><b>学业 ${m.xp} / 6</b><p>${m.teacher?'师承 '+homeName(m.teacher):'师承开山一脉。'}</p></div></div>
 <p>每次人生结算，门下弟子的学业都会增加 1 点。满 2 点可晋升亲传，满 6 点可担任执事。亲传和执事都能续写功法。</p>
 ${btn('train:'+idx,m.xp>=6?'学业已满':'授课一次 · 花 1 点道痕，学业增加 2 点','wide primary',S.res[2]>=1&&m.xp<6)}
 <h3>安排差事</h3><p>每处只能派驻一人。接替原来的弟子后，原来的弟子会回山待命。做擅长的差事还有额外收益。</p>
 ${btn('gOpen:2','资质 '+Growth.aptitude(idx)+' · '+Growth.realms[Growth.realm(idx)]+' · 前往灵脉与玄铁矿派驻','wide')}
 ${[0,1,2].map(j=>{
 const plus=tier(m)+Number(j===talent),site=D.buildings[j+1][0],here=clerk(j);
 return btn('post:'+j,'<b>'+site+'</b><span>'+(j===2?'每轮缩短 '+plus*5+' 分钟':'每轮增产 '+plus+' 单位')+(j===talent?' · 擅长':'')+'</span>'+(!S.level[j+1]?'尚未修复':here===m?'卸任':here?'接替'+D.pupils[here.id][0]:'派驻'),'option',!!S.level[j+1]);
 }).join('')}`];
}
function bookInfo(b){
 const annex=b.chapter<0?'尚无弟子批注。':D.pupils[b.author][0]+'续写了「'+D.guides[b.chapter][0]+'」。'+D.guides[b.chapter][1];
 return `<section class="entry scripture">${item('spells',b.id)}<p>${homeName(b.no)}</p><p>${D.spells[b.id][2]}</p><p>${annex}</p>
 ${b.chapter<0?btn('annotate:'+b.id,'请弟子续写','wide'):''}</section>`;
}
function annotateInfo(){
 const writers=lineage().members.filter(m=>tier(m)>1);
 return ['续写'+D.spells[selectedBook][0],`<p>每卷可添一篇心得，须由亲传或执事执笔。落笔后，下一世带上此卷即可同时获得心得效果。</p>
 ${writers.length?'<div class="row wrap">'+writers.map(m=>btn('scribe:'+m.id,D.pupils[m.id][0],m.id===scribeId?'active':'')).join('')+'</div>':noteBox('还没有弟子达到亲传。可以先去「门下弟子」安排一次授课。')}
 ${D.guides.map(([name,text],k)=>btn('chapter:'+k,'<b>'+name+'</b><span>'+text+'</span>','option '+(k===chapterId?'active':''))).join('')}
 ${btn('write','确认续写 · 花 2 点道痕','primary wide',scribeId>=0&&S.res[2]>=2)}`];
}
function elderCard(a){
 const active=lineage().patron===a.no;
 return `<section class="entry elder"><div class="row">${face(a.face)}<div>
 <h3>${esc(a.name)}</h3><b>第 ${a.no} 世 · ${rankName(a.rank)}</b><p>${a.school<0?'散修':D.schools[a.school][0]} · ${a.age} 岁 · ${esc(a.reason)}</p>
 </div></div>
 <p>留下了 ${a.arts.length} 门可查的功法与 ${a.dao} 点道痕。</p>
 <div class="row wide">${btn('honor:'+a.no,active?'供奉中':'供奉祖师',active?'active':'',!active)}
 ${a.arts.length?btn('archive:'+a.no,'查看遗稿'):''}</div></section>`;
}
function archiveInfo(no){
 const notes=no===0?lineage().old:elder(no).arts;
 const used=no!==0&&lineage().books.some(b=>b.no===no);
 return ['誊录功法',`<h3>${homeName(no)}</h3>
 <p>修好藏经阁后，可用 1 点道痕誊录一门功法。每位祖师只能传下一卷，已入藏的功法无需重抄。旧藏没有世次记录，不受此限。</p>
 ${notes.map(i=>btn('copy:'+i,'<b>'+item('spells',i)+'</b><span>'+D.spells[i][2]+'</span>'+(writing(i)?'已收录':used?'已传卷':!S.level[5]?'未修阁':S.res[2]<1?'缺道痕':'选用'),'option',!writing(i)&&!used&&S.level[5]&&S.res[2]>=1)).join('')}
 ${!S.level[5]?btn('site:5','前往藏经阁','wide'):''}`];
}
function hallPage(){
 const t=lineage(),total=D.pupils.length,can=Math.min(total,S.count+1)-t.members.length;
 const intro=['供奉一位祖师，下一世二十八岁时可以读到这位前辈的修行笔记。','开山时可收一位弟子。每过一世，就能多收一位。派他们管理产业，离山后也会增产。','从前人手稿中选一卷留下。下一世择命时，可用一个传承位携带一门功法。','每一次修建、收徒、传功与归山的经历都会记在这里。最近四百条记录会一直保留。'];
 const papers=t.elders.filter(a=>a.arts.some(i=>!writing(i))&&!t.books.some(b=>b.no===a.no));
 const names=['历代祖师','门下弟子','传世功法','宗门年表'];
 let body='';
 if(hallTab===0)body=t.elders.length?'<div class="folio">'+t.elders.map(elderCard).join('')+'</div>':noteBox('山门才立，祖师堂还空着。第一世结束后，你的生平就会写进宗谱。');
 if(hallTab===1)body=`<div class="line"><b>门下 ${t.members.length} 人 · 还可收 ${can} 人</b>${btn('supply','查看产出')}</div><div class="folio">${indices(D.pupils).sort((a,b)=>Number(!!member(b))-Number(!!member(a))).map(pupilCard).join('')}</div>`;
 if(hallTab===2)body=`<div class="line"><b>有 ${t.books.length} 卷功法可以带下山</b>${btn('site:5',S.level[5]?'查看藏经阁':'修复藏经阁')}</div>
 <div class="row wrap">${t.old.some(i=>!writing(i))?btn('archive:0','翻阅旧藏'):''}${papers.map(a=>btn('archive:'+a.no,homeName(a.no)+'的遗稿')).join('')}</div>
 ${!papers.length&&!t.books.length&&!t.old.length?noteBox('下山后向游师或师门学一门功法。等这一世结束，就能从遗稿里选一门誊入藏经阁。'):''}
 <div class="folio">${t.books.map(bookInfo).join('')}</div>`;
 if(hallTab===3)body=t.events.map(([no,s])=>'<div class="log"><b>'+(no?'第 '+no+' 世':'开山')+'</b><span>'+esc(s)+'</span></div>').join('')||noteBox('修复建筑或收下弟子后，第一段往事就会记在这里。');
 return `<main class="scroll"><section class="frame hall">
 <div class="hallsky artSpread">${Gallery.image(hallTab===1?'master':'lineage',hallTab===1?'传道院 · 门下弟子':'传道院 · 历代传承')}<div>
 <div class="line"><h1>传道院</h1>${btn('home','返回宗门')}</div>
 <p>山门 ${S.level[0]} 级　·　历经 ${S.count} 世　·　藏书 ${t.books.length} 卷</p>
 </div></div>
 <div class="row tabs wrap">${names.map((name,i)=>btn('hall:'+i,name,hallTab===i?'active':'')).join('')}</div>
 ${noteBox(intro[hallTab])}${body}</section></main>`;
}
function legacyCard(b){
 return btn('manual:'+b.id,item('spells',b.id)+'<p>'+D.spells[b.id][2]+(S.inscriptions?.includes(b.id)?'祖师已留下心得，带上它可从小成开始。':'')+(b.chapter>=0?D.guides[b.chapter][1]:'')+'</p>','card '+(S.draft.manual===b.id?'active':''));
}

function journeyProgress(){
 const numbers=Object.keys(labels).map(k=>k==='pictures'?[S.pictures.length,D.art.length]:[Math.min(collectionGoal(k),collectionCount(k)),collectionGoal(k)]);
 const sum=j=>numbers.reduce((a,t)=>a+t[j],0);
 const buildings=S.level.filter((v,i)=>v===(i===0?3:2)).length;
 const reaches=[['图鉴与画卷',sum(0),sum(1)],['成就',S.medals.length,D.medals.length],['满级建筑',buildings,7],['学馆传承',S.learned.length,6],['门下弟子',lineage().members.length,6]];
 const done=S.first&&reaches.every(r=>r[1]===r[2]);
 return '<h3>'+(done?'百世圆满 · 人间篇已完成':S.first?'已经飞升 · 继续收集':'修行足迹')+'</h3><p>灵根收录任意 12 种，体质任意 4 种，天赋任意 24 项即可。丹药只要求收齐九种破境丹。</p><div class="progressRows">'+reaches.map(([label,value,total])=>'<div><span>'+label+'</span><div class="bar"><i style="width:'+value/total*100+'%"></i></div><b>'+value+' / '+total+'</b></div>').join('')+'</div>';
}

function roadEntry(){
 const q=lands().job;
 if(q)return btn('rJob','<b>'+questName(q)+'</b><span>'+(canPlay(q)?'继续历练 ›':'下一步 · '+deadline(q)+' 岁')+'</span>','routeMini');
 return btn('rAtlas','<b>山河历练</b><span>'+(lands().last===S.count+1?'此生已办妥 · 查看山河':'去十二域选一回故事')+' ›</span>','routeMini');
}
function roadImg(id,kind=''){return Gallery.image(id,picName(id),kind,'',true)}
function roadPic(z,j=0){return 'land'+z+'_'+j}
function roadProgress(n,max){return '<div class="bar"><i style="width:'+Math.min(100,n/max*100)+'%"></i></div>'}
function roadCard(i,j,title,more,info){
 const m=D.maps[i],q=business(j)?lands().camp:lands().job;
 const [cost,dao]=feeFor(j),same=q&&q.i===i&&q.j===j;
 const tag=same?'继续':!eligible(i,j)?'未开放':q?'已有差事':!business(j)&&!p?'先下山':!business(j)&&lands().last===S.count+1?'来世再办':!feeOK(i,j)?'物资不足':'前往';
 const fee=[cost?(j===15?'三地各交 '+cost+' 件成品':cost+' 件'+m.crafted):'',dao?dao+' 点道痕':''].filter(Boolean).join('、');
 return `<section class="entry"><h3>${title}</h3><p>${more}</p><p class="muted">${info}${!same&&fee?'　'+fee:''}</p>
 ${btn(same?(business(j)?'rCamp':'rJob'):'rTake:'+j,tag,'wide '+(same||tag==='前往'?'primary':''),same||tag==='前往')}</section>`;
}
function roadOverview(){
 const c=lands();
 return `<div class="roadhero artSpread">${roadImg('atlas')}<div><h1>天门借名</h1><p>天门每添一位仙人，人间就有一个人忘记自己的名字。阿禾把一张空白的船票递给你。</p></div></div>
 <div class="line"><b>山河纪事　${journeyTotal()} / 401</b><span>四境工程　${c.works} / 4</span></div>${roadProgress(journeyTotal(),401)}
 <p>${!p?'可以先看地图、经营驻地。下山后，在修行页进入山河，认领本世的一件事。':c.last===S.count+1?'这一世的差事已办完。你可以继续修行、经营驻地，也可以在三十一岁后归隐。':'一世可以亲历一回。中途离世，进度会传给后来人。驻地和采运不占这一世的名额。'}</p>
 <div class="roadgrid">${D.maps.map((m,i)=>{
 const z=area(i),ok=openZone(i);
 return '<div class="routeTile">'+roadImg(roadPic(i))+btn('rRegion:'+i,'<b>'+m.name+(ok?'　›':'')+'</b><span>'+(ok?World.mode[i]+' · '+doneAt(z)+' / 30 回':i%3?'上一地办完 12 回，技艺四级、工坊二级':'先建成'+D.wonders[i/3-1][0])+'</span>','regionCard',ok)+'</div>'
 }).join('')}</div>
 <h2>四境工程</h2>${D.wonders.map(([t,,end],i)=>'<div class="entry"><b>'+t+'</b><p>'+(i<c.works?end:'通过'+D.maps.slice(i*3,i*3+3).map(m=>m.name).join('、')+'的绝境，再去第三地交付物资。')+'</p></div>').join('')}
 <h2>人间篇</h2>${journeyProgress()}<p>本机已记录有效游玩 ${timePlayed()}。</p><details class="roadDetails"><summary>查看各地用时</summary><p>只记录前台操作之间的时间，每段最多三十秒。旧存档的总时长保留，从现在起分项统计。</p>${['斗法',...World.mode,'修行与择命','宗门与其他'].map((name,k)=>'<div class="line"><span>'+name+'</span><b>'+Math.floor((S.activity?.[k]||0)/60)+' 分钟</b></div>').join('')}</details><p>先完成上面五项目标并飞升一次，再建成四境工程，就能去无名天都为天下人落笔。结局只需选一次。新画卷可在山河志回看。</p>
 ${c.end>=0?btn('rEnding','重看结局 · '+D.ends[c.end][0],'wide primary'):''}`;
}
function roadZone(i){
 const c=lands(),z=area(i),m=D.maps[i],k=doneAt(z);
 const stats=[m.raw+' '+z.raw,m.crafted+' '+z.parts,'道痕 '+S.res[2]];
 const place=m.places[k<12?0:k<23?1:2];
 let body='';
 if(routeTab===0){
  body='<p><b>'+World.mode[i]+'</b>　'+World.tips[i]+'每回分为四场，表现越好，带回的材料越多。办完一条故事，便可以在驻地安置沿途相识的人。</p><div class="roadgrid">'+m.stories.map((s,n)=>{
   const end=z.n[n]===s.n;
   return '<div class="sectionPic">'+roadImg(roadPic(i,n+1))+(end?'<section class="entry"><h3>'+s.title+' · 已完结</h3><p>你选择了「'+s.paths[z.votes[n]>0?1:0]+'」。</p>'+btn('rTab:2',z.keep.includes(n)?'驻地已经安顿':'安排驻地','wide')+'</section>':roadCard(i,n,s.title,s.story,'第 '+(z.n[n]+1)+' / '+s.n+' 回'))+'</div>';
  }).join('')+'</div>';
 }else if(routeTab===1){
  const room=[0,36,84,144][z.shop];
  const product=(j,desc,state)=>{const a=projectCost(z,j);return '<section class="entry"><h3>'+desc+'</h3><p>'+state+'</p>'+(a?btn('rBuy:'+j,'花 '+a[0]+' 件'+m.crafted+(a[1]?'、'+a[1]+' 点道痕':'')+'升级','wide',z.parts>=a[0]&&S.res[2]>=a[1]):'')+'</section>'};
  body=`<p>每十分钟产出 ${2*z.shop} 份${m.raw}。库存达到 ${room} 份会暂停自动生产，历练带回的物资可以超额入库。离线最多结算 ${S.level[0]===1?8:12} 小时。</p>
  <div class="entry"><h3>制成${m.crafted}</h3><p>木材 ${S.res[0]}　青石 ${S.res[1]}。每次加工得到一件成品。</p>
  ${btn('rCraft:0','用 8 份'+m.raw,'wide',z.raw>=8)}
  ${btn('rCraft:1','用 6 份'+m.raw+'、2 份木材和 1 份青石','wide',z.raw>=6&&S.res[0]>=2&&S.res[1]>0)}
  ${i?btn('rCraft:2','用 16 份'+D.maps[i-1].raw+'、2 份'+m.raw+'换制（'+z.bought+'/12）','wide',area(i-1).win>0&&area(i-1).raw>=16&&z.raw>=2&&z.bought<12):''}
  ${btn('rBulk','只用当地原料，最多做 5 件','wide',z.raw>=8)}</div>
  ${i===0?'<div class="entry"><h3>改造渡船</h3><p>把船底改浅，今后新开的救援能多带一个人，退潮时也能过浅滩。与浅底舟共用一处船舱。</p>'+btn('rBoat',z.jetty||z.relic?'渡船已改好':'用 8 份木材改船','wide',!z.jetty&&!z.relic&&S.res[0]>=8)+'</div>':''}
  ${product(0,m.skill+' · '+z.lv+' 级','技艺每升三级，'+World.perks[i]+'。'+(z.lv===10?'已达满级。':'下一次提升需要办完 '+levels[z.lv]+' 回。'))}
  ${product(1,m.site+' · '+z.shop+' 级',z.shop===3?'工坊已经满级。':'办完 '+(z.shop===1?3:10)+' 回可扩建，每十分钟多产两份原料。')}
  ${product(2,'当地法宝 · '+z.relic+' / 3',('随行效果 · '+m.relic[0]+'。'+D.gifts[i]+' ')+m.relic.map((a,j)=>(j<z.relic?'已得':('第 '+[6,19,30][j]+' 回'))+'「'+a+'」'+'，'+World.perks[i]).join('。')+'。')}
  ${roadCard(i,17,'采运','派一队门人走一趟，按表现带回 12 到 28 份'+m.raw+'。','不消耗本世名额。')}`;
 }else if(routeTab===2){
  body='<p>办完一条故事后，派弟子接管一处驻地。三季经营完成后，争夺本地的首领才会现身。</p><div class="roadgrid">'+m.stories.map((s,j)=>z.keep.includes(j)?'<section class="entry"><h3>'+s.title+'</h3><p>门人已在这里安家。</p></section>':roadCard(i,j+6,s.title,s.story,z.n[j]===s.n?'可经营三季。':'请先办完这条故事。')).join('')+'</div>';
 }else{
  body=roadImg(roadPic(i,7))+[m.boss,m.school.split('·')[0]+' · 重访',m.trial.split('。')[0]].map((t,j)=>j<z.win?'<p>✓ '+t+'已完成。</p>':roadCard(i,j+12,t,['六处驻地都在等你发令。',m.school,m.trial][j],['六处驻地、八级技艺和三级工坊。','击败当地首领后开放。','重访师门，技艺满级并制成三件法宝。'][j])).join('');
  if(z.win===3)body+=noteBox(m.boon);
  if(i%3===2)body+=c.works>Math.floor(i/3)?noteBox(D.wonders[Math.floor(i/3)][2]):roadCard(i,15,D.wonders[Math.floor(i/3)][0],D.wonders[Math.floor(i/3)][1],'同一境内三地的绝境都要通过。');
  else body+=noteBox('三处绝境通过后，去'+D.maps[i+2-i%3].name+'主持工程。每地都需预留 18 件成品。');
  if(i===11)body+=c.end>=0?btn('rEnding','重看结局','wide'):roadCard(i,16,'无名天都 · 借名台','把十二地的证词带到天门，替人间作最后一次选择。','需要飞升、人间篇百世圆满和四项工程。');
 }
 return `<div class="roadhero artSpread">${roadImg(roadPic(i))}<div><h2>${m.name} · ${place}</h2><p>${m.skill} ${z.lv} 级　·　${k} / 30 回　·　驻地 ${z.keep.length} / 6</p></div></div>
 <div class="roadstock">${stats.map(t=>'<b>'+t+'</b>').join('')}</div>
 <div class="row tabs rTabs">${['历练','工坊','驻地','绝境'].map((a,n)=>btn('rTab:'+n,a,routeTab===n?'active':'')).join('')}</div>${body}`;
}
function activeRoad(){
 const c=lands();return roadView==='camp'?c.camp:c.job;
}
function resetHand(q){
 roadAid=false;roadWay=0;routeStyle=q&&q.i!==1&&q.power<(q.i===5?2:1)?2:1;
 routeIndex=q?Math.max(0,q.goals.findIndex(x=>x>0)):0;
}
const picName=id=>{
 if(id==='atlas')return '十二域';
 if(id==='finalGate')return '借名台';
 if(id.startsWith('works'))return D.wonders[Number(id.at(-1))][0];
 if(id.startsWith('final'))return D.ends[Number(id.at(-1))][0];
 const [i,j]=id.slice(4).split('_').map(Number),m=D.maps[i];
 return j===0?m.name:j===7?m.boss:m.stories[j-1].title;
};
function roadStory(q){
 const m=D.maps[q.i],s=m.play,z=area(q.i),n=q.stage;
 if(q.phase===2)return roadImg('finalGate')+'<h2>一人飞升，谁来偿还？</h2><p>门上最后一行还空着。你可以把名字还回人间，斩断这条登天路，也可以留下守门。落笔之后，这一册便封存了。</p>'+D.ends.map(([t],j)=>btn('rPick:'+j,t,'wide')).join('')+(routeMark!==''?btn('rFate','落笔 · '+D.ends[routeMark][0],'primary wide'):'');
 const title=questName(q),when=deadline(q);
 let banner=`<div class="roundTitle">${roadImg(questPicture(q),"miniature")}<div><b>${title}</b><div>${m.name}　${business(q.j)?'第 '+(n+1)+' 季':s[8+n]}　${n+1}/${roundCount(q)}</div></div></div>`;
 if(!canPlay(q))return banner+noteBox(!p?'先下山开启新的人生。原先的差事已由弟子照看。':'下一场在 '+when+' 岁开始。你现在 '+p.age+' 岁，先去安排行程。若不幸离世，后来人接手时可以更早赴约。')+btn(p?'rLife':'rDepart',p?'回去修行':'下山入世','primary wide');
 if(q.board&&q.phase===0)return Adventure.field(q);
 if(q.board&&q.phase===3)return banner+noteBox(esc(q.board.log))+'<p>重试只重开这一场，前面拿到的东西都在。</p>'+btn('rRetry','重试这一场','primary wide')+btn('rAtlas','先回地图','wide');
 const rule=m.play[3],left=q.rounds-q.turn,task=m.task;
 const failure=q.danger>=5?'险情到了五点，大家只好先撤回来。':'最后一轮用完了，差事还没办完。';
 if(q.phase===3){
  const gap=q.goals.map((v,k)=>v?s[4+k]+'还差 '+v+' 步。':'').join('')+(needsTask(q)?task+'还差 '+(q.need-q.marks)+' 次。':'');
  return banner+'<div class="trialBox lost"><h2>这一场失手了</h2><p>'+failure+'</p><p>'+gap+'</p><p>'+esc(q.log)+'</p></div>'+
   '<p>'+(q.danger>=5?'连续用「'+s[0]+'」时，从第二次起每次多添两点险情。掩护能减少两点险情。':needsTask(q)?rule:'看准顺势的目标。险情不高时，可以用抢进多走两步。')+'</p>'+
   '<p>本场没有奖励。重试会从这一场的第一轮开始，不再收费。之前办完的场次和拿到的东西都保留。</p>'+btn('rRetry','重试这一场','primary wide')+btn('rAtlas','先回地图','wide');
 }
 if(q.phase===1){
  const scene=q.j<6&&n<3?m.scenes[(n+q.part+q.j)%3]:null;
  const paths=scene?scene.slice(1):q.j<6?m.stories[q.j].paths:[];
  const final=n+1===roundCount(q);
  const grade=roundGrade(q);
  const report=q.board?'<div class="trialBox grade'+grade+'"><b>'+gradeNames[grade]+' · '+World.mode[q.i]+'</b><p>'+esc(q.board.log)+'</p></div>':'<div class="trialBox grade'+grade+'"><b>'+gradeNames[grade]+'　·　剩余 '+left+' 轮　·　险情 '+q.danger+'/5</b><div>'+(q.need==null?'本场按原有进度结算。':grade===2?'提前办妥，路上又少有波折。你拿到了最高一档奖励。':'至少剩 '+earlyTurns(q)+' 轮，险情不超过一点，就能拿到大捷。')+'</div></div>';
  const prize=k=>{const r=roundReward(q,k);return '带回 '+r.raw+' 份'+m.raw+(r.exp?'，修为增加 '+r.exp+' 点':'')+'。'};
  return roadImg(questPicture(q))+'<h2>'+s[8+n]+' · 事成</h2>'+report+'<p>'+(scene?scene[0]:chapterText(q))+'</p>'+
   (q.j<6?paths.map((label,k)=>btn('rResolve:'+k,'<b>'+label+'</b><span>'+prize(k)+(q.board?(final?(openItem('schools',localPatron(q.i,k),p.ach)?D.schools[localPatron(q.i,k)][0]+'声望增加一点。':'这个决定会记入山河志。')+(q.i===6&&k&&p.school!==0?'剑宗声望降低一点。':''):''):!final?(k?'下一场用「'+s[2]+'」时多走一步。':'下一场首轮多走一步。'):'这次的选择会记入故事。')+'</span>','option')).join(''):noteBox(prize(0))+btn('rResolve:0',final?'领赏并办妥此事':'领赏并前往下一场','primary wide'));
 }
 const pair=combo(q),nextPair=combo(q,1);
 const forecast=pair?(q.prev===pair[1]?'换个目标用「'+s[pair[2]]+'」即可连招。':'先用「'+s[nextPair[1]]+'」，下轮换个目标用「'+s[nextPair[2]]+'」。'):'';
 const wind=weather(q),move=movePlan(q,routeIndex,routeStyle,roadAid,roadWay);
 const factory=q.i===1||q.i===5;
 const cycle=q.turn%3===2;
 const detail=[
  cycle?'退潮了，快划可以借流。':'再过 '+(2-q.turn%3)+' 轮退潮。',
  q.power>=3?'炉温够了，可以换轴铸件。':'先开炉升温。',q.prev===1?'出刺可反击。':'先用架挡住来剑。',
  q.before>=0&&q.prevLane!==q.before?'去「'+s[7-q.before-q.prevLane]+'」播种。':'先轮流照看两块田。',
  cycle?'泉眼正涌水。':q.prev===2?'现在可以深潜。':'再过 '+(2-q.turn%3)+' 轮泉涌。',
  q.power>=2?'存货够交货了。':'先备好两箱货。',q.prev===0?'该履约了！':'借寿后别忘了还愿。',
  q.prev===0?'换个目标引路。':'先问魂。',q.turn%2?'暴雪来了，生火保暖。':'天晴了，可以夜行。',
  '风正吹向「'+s[4+wind]+'」。',q.prev===1?'改轨的时机到了。':'可以先推演星轨。',
  q.prev===1?'换一位证人定名。':'先找人互证。'
 ][q.i];
 const omen=['顺势再多走两步。','用「'+s[0]+'」多添两点险情。','用「'+s[1]+'」'+(factory?'多走一步。':'少耗一点。'),'用「'+s[2]+'」多走两步。','换目标多走一步。','沿用上轮目标多添两点险情。'][landOmen(q)];
 const counts=needsTask(q);
 const needLabel=q.need==null?'沿用旧进度':task+' '+q.marks+'/'+q.need;
 const danger=move.danger===5;
 const warn=q.i===1?'炉温太高，先制动。':q.i===5?(routeStyle===0?'仓满了，先交货。':'货不够，先去进货。'):s[7]+'不够，试试「'+s[2]+'」。';
 const income=k=>roundReward(q,q.j<6?1:0,k).raw;
 return banner+`<details class="roadDetails"><summary>${q.j<6?'此行缘由':'差事详情'}</summary><p>${chapterText(q)}${q.j<6&&q.part>0?' 上回选了「'+m.stories[q.j].paths[Number(z.votes[q.j]>0)]+'」，首轮'+(z.votes[q.j]>0&&!factory?'少耗一点。':'多走一步。'):''}</p></details>
 <div class="line"><b>第 ${q.turn+1} 轮 · 还可行动 ${left} 次</b><span>${s[7]} ${q.power}/${q.max}</span></div>
 ${roadProgress(q.power,q.max)}
 <div class="trialBox ${counts?'':'met'}"><div class="trialHead"><b>${needLabel}</b><span>${counts?detail:'办完三项目标即可过关。'}</span></div><div>${rule}</div></div>
 <div class="omens"><span>${omen}</span><span>险情 ${q.danger}/5</span></div>
 <div class="roadchoices">${q.goals.map((v,k)=>btn('rLane:'+k,'<b>'+s[4+k]+(k===q.focus?(q.token?'✦':'◇'):'')+'</b><small>'+(v?'还差 '+v+' 步':'已完成')+'</small><small class="tailwind">'+(wind===k?'顺势 +1':weather(q,1)===k&&left>1?'下轮顺势':'')+'</small>',routeIndex===k?'active':'',canTarget(q,k))).join('')}</div>
 ${pair?'<div class="linkHint"><b>'+pair[0]+'　</b>'+(move.link?'连招成功，额外走三步，险情少一点。':forecast)+'</div>':''}
 <div class="roadchoices">${[0,1,2].map(k=>{
  const a=movePlan(q,routeIndex,k,roadAid,roadWay),d=a.next-q.power;
  return btn('rStyle:'+k,'<b>'+s[k]+'</b><small>'+(a.ok?(a.task&&counts?task+' · ':'')+a.step+' 步':'暂不可用')+'</small><small>'+(a.ok?s[7]+(d>0?' +'+d:d<0?' −'+(-d):'不变'):q.i===1?'炉温太高':q.i===5?k===0?'仓库已满':'存货不足':s[7]+'不足')+'</small>',routeStyle===k?'active':'',a.ok)
 }).join('')}</div>
 <div class="roadchoices paceRow">${['稳步','抢进','掩护'].map((t,k)=>btn('rWay:'+k,t+'<small>'+['照常行动','多走两步','少两点险情'][k]+'</small>',roadWay===k?'active':'')).join('')}</div>
 <div class="movePreview ${!move.ok||danger?'risky':''}">${!move.ok?warn:danger?'险情将满五，这一场会失败！':s[7]+' '+q.power+' → '+move.next+'　险情 '+q.danger+' → '+move.danger+(counts&&move.task?'　'+task+' +1':'')}</div>
 <div class="row wide helpRow">${btn('rAid',(roadAid?'收回安排':'请人帮忙')+' · 余 '+q.ally+' 次',roadAid?'active':'',q.ally>0)}${btn('rMove',move.ok?danger?'冒险出手':s[routeStyle]+' · 推进 '+move.step+' 步':'请换个做法','primary',move.ok)}</div>
 ${q.log?'<p class="hint">'+esc(q.log)+'</p>':''}
 <details class="roadDetails"><summary>过关条件与奖励</summary>
 <p>在轮次用完前办完三件事${q.need?'，并完成 '+q.need+' 次'+task:''}。险情满五会立即失败。超时或失手后可重试本场，之前的奖励都保留。</p>
 <p>${q.need==null?'本场沿用原来的奖励。下一场开始，越早办妥、险情越少，奖励就越多。':'至少剩 '+earlyTurns(q)+' 轮且险情不超过一点，算大捷。至少剩一轮且险情不超过三点，算稳胜。其余过关算险胜。按险胜、稳胜、大捷的顺序，最多能带回 '+[0,1,2].map(income).join('、')+' 份'+m.raw+'。'}</p>
 <p>顺势多走一步。选 ◇ 蓄势，下一轮选 ✦ 多走两步。连续用「${s[0]}」会多添两点险情。抢进多走两步、添两点险情。掩护少两点险情${factory?'。':'，少走一步、少耗一点。'}请人帮忙多走两步。显示的步数已计入加成，不超过目标剩余的步数。</p>
 ${counts?'<p>想凑齐'+task+'的次数，也可以回到已经办完的目标出招。这样会花掉一轮，已经办好的事不会再给步数。</p>':''}</details>`;
}
function riverPage(){
 const c=lands(),q=activeRoad(),i=c.region;
 let body='';
 if(roadView==='detail')body=roadZone(i);
 else if(roadView==='ending'&&c.end>=0)body=roadImg('final'+c.end)+'<h1>'+D.ends[c.end][0]+'</h1><p class="story">'+D.ends[c.end][1]+'</p><p>十二域的灯火亮了起来。你仍可以下山，看看故人，过下一世。</p>'+btn('rLog','翻看山河志','primary wide');
 else if(roadView==='ledger')body=`<h2>山河志</h2><p>这里可以回看画卷和历练记录。想接新故事，先去「十二域」选个地方。</p>
 ${c.end>=0?btn('rEnding','重看终章 · '+D.ends[c.end][0],'primary wide'):''}
 <p>已办完 ${journeyTotal()} 回，安顿 ${sumBy(c.maps.map(z=>z.keep.length))} 处驻地。每处绝境都记录了一项功业。</p>
 <div class="roadgrid">${D.maps.map((m,j)=>'<div class="entry"><b>'+m.trial.split('。')[0]+'　'+(area(j).win===3?'已达成':area(j).win+' / 3')+'</b><p>'+m.boon+'</p></div>').join('')}</div>
 <h3>山河画卷 · ${c.photos.length}</h3><div class="roadgrid">${c.photos.map(id=>artCard(roadImg(id),'rPhoto:'+id,picName(id))).join('')}</div>
 <h3>近事</h3>${c.ledger.map(([no,s])=>'<div class="log"><b>第 '+no+' 世</b><span>'+esc(s)+'</span></div>').join('')}`;
 else if(roadView==='photo')body='<h2>'+picName(roadPhoto)+'</h2>'+roadImg(roadPhoto)+btn('rLog','回到山河志','wide');
 else if((roadView==='job'||roadView==='camp')&&q)body=roadStory(q);
 else body=roadOverview();
 return `<main class="scroll"><section class="frame river"><div class="row roadNav">
 ${btn('home','宗门')+btn('rAtlas','十二域',roadView==='overview'?'active':'')+btn('rLog','山河志',roadView==='ledger'?'active':'')+btn(p?'rLife':'rDepart',p?'修行':'下山','primary')}</div>
 ${roadFlash?noteBox(esc(roadFlash)):''}
 ${c.job&&roadView!=='job'?btn('rJob','本世 · '+questName(c.job)+' ›','wide rResume'):''}
 ${c.camp&&roadView!=='camp'?btn('rCamp','门下 · '+questName(c.camp)+' ›','wide rResume'):''}
 ${body}</section></main>`;
}
function riverCommand(a,i,v){
 const c=lands(),r=c.region,z=area(r),q=activeRoad();
 let reset=true;
 panel='';page='river';roadFlash='';
 const select=slot=>{roadView=slot;routeMark='';resetHand(c[slot])};
 switch(a){
 case 'rAtlas':roadView='overview';knownPic('atlas');break;
 case 'rRegion':if(openZone(i)){c.region=i;routeTab=0;roadView='detail';knownPic(roadPic(i))}break;
 case 'rTab':routeTab=i;break;
 case 'rLog':roadView='ledger';break;
 case 'rPhoto':if(c.photos.includes(v)){roadPhoto=v;roadView='photo'}break;
 case 'rEnding':roadView='ending';break;
 case 'rLife':page=p?'life':'map';if(p)Wander.offer();break;
 case 'rDepart':draft();page=p?'life':'draft';if(p)Wander.offer();break;
 case 'rCamp':select('camp');break;
 case 'rJob':select('job');break;
 case 'rTake':if(takeQuest(r,i))select(business(i)?'camp':'job');else toast('请先满足本次出行的条件。');break;
 case 'rBoat':if(r===0&&!z.jetty&&!z.relic&&S.res[0]>=8){S.res[0]-=8;z.jetty=true;landNote('白芦渡的船底改浅了。退潮时也能从浅滩过河。')}reset=false;break;
 case 'rBuy':reset=false;if(localBuy(r,i))toast('宗门已经办妥。');break;
 case 'rCraft':case 'rBulk':{
  let n=0;while(n<(a==='rBulk'?5:1)&&craftLocal(r,a==='rBulk'?0:i))n++;
  reset=false;toast('已制成 '+n+' 件'+D.maps[r].crafted+'。');break;
 }
 case 'rWay':roadWay=i;reset=false;break;
 case 'rLane':routeIndex=i;reset=false;break;
 case 'rStyle':routeStyle=i;reset=false;break;
 case 'rAid':roadAid=!roadAid;reset=false;break;
 case 'rRetry':if(retryRound(q))resetHand(q);break;
 case 'rMove':if(q&&landMove(q,routeIndex,routeStyle,roadAid,roadWay)){resetHand(q);reset=q.phase!==0}break;
 case 'rResolve':
  if(q&&landResolve(q,i)){
   if(!activeRoad()){
    c.region=q.i;roadView='detail';routeTab=q.j<6?0:q.j<12?2:q.j===17?1:3;roadFlash=c.ledger[0][1];
   }else resetHand(q);
  }break;
 case 'rPick':routeMark=i;reset=false;break;
 case 'rFate':if(routeMark!==''&&writeFate(routeMark))roadView='ending';break;
 }
 sound();save();render(reset);guide.draw(a);
}
if(storageOK)guide.draw('boot');
