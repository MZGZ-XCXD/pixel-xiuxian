'use strict';
const $=id=>document.getElementById(id),KEY='ysbs.save.1',root=$('root'),labels={pictures:'行旅',roots:'灵根',traits:'天赋',blood:'血统',schools:'门派',spells:'功法',gear:'装备',skills:'技能',friends:'故人',pills:'丹药',cg:'画卷'};
let page='map',panel='',idx=0,tab='roots',focusYear=false,usePill=false,pathway=0,toastId,storageOK=true,stamp='',blocked=false,staged=null,audioCtx;
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,cls='',ok=true,title='')=>`<button data-a="${id}" class="${cls}" ${ok?'':'disabled'} ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${label}</button>`;
const bicon=(id,k,title)=>btn(id,icon(k),'square',true,title);
const face=i=>`<div class="face" style="--x:${i%4*100/3}%;--y:${i>3?100:0}%"></div>`;
const scene=i=>`<div class="scene" style="--x:${i%2*100}%;--y:${i>1?100:0}%"></div>`;
const painting=i=>i===6?scene(3):`<div class="cg" style="--x:${i%2*100}%;--y:${(i>>1)*50}%"></div>`;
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
 <div class="pan-arrows">${btn("pan:0","‹","",true,"查看西山")}${btn("pan:1","›","",true,"查看东山")}</div>
 <div class="petals" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i style="left:${i*17%100}%;animation-delay:-${i*1.19}s;animation-duration:${8+i%9}s"></i>`).join('')}</div>
 <footer><nav>${btn('academy','<span>'+icon('book')+'</span>传道','navbtn pocket')}${links.map(([a,k,l])=>btn(a,'<span>'+icon(k)+'</span>'+l,'navbtn')).join('')}</nav>
 ${init?btn('site:7',icon('gate')+'修复三坊 <b>›</b>','restoreSites'):''}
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
 ${btn('all','全部建筑','wide')}`];
}
function production(){
 return rates().map((m,j)=>`<div class="line">${icon(['wood','rock','jade'][j])}${D.buildings[j+1][0]}<span>每 ${m} 分钟 +${outputAt(j)||1}</span><b>${S.level[j+1]?'运作中':'待修复'}</b></div>`).join('');
}
function draftPage(){
 const d=S.draft,[r,a,w,l]=d.rolls[d.choice];
 return `<main class="scroll"><section class="frame destiny">
 <div class="line title"><h1>择命入世</h1><span>第 ${S.count+1} 世</span>${btn('home','返回宗门')}</div>
 <div class="draftbody"><aside><div class="person">${face(d.face)}<div><input aria-label="姓名" maxlength="10" id="name" value="${esc(d.name)}">
 <div class="row">${[0,1].map(i=>btn('face:'+i,i?'女':'男',d.face===i?'active':'')).join('')}</div>${item('blood',d.blood)}</div></div>
 <div class="line"><h3>先天命格</h3>${btn('roll',icon('dice')+'重掷 '+(4-d.rolls.length)+'/3','roll',d.rolls.length<4)}</div>
 <div class="line">${item('roots',r)}<span class="muted">灵根</span></div><p>${D.roots[r][2]}</p>
 ${[a,w,l].map((v,i)=>`<div class="stat">${['资质','悟性','气运'][i]}<meter max="100" value="${v}"></meter><b>${v}</b></div>`).join('')}
 <div class="row rolls">${d.rolls.map((_,i)=>btn('choice:'+i,i?'第 '+i+' 掷':'初始',d.choice===i?'active':'')).join('')}</div>
 <p>资质影响修炼速度，悟性有助于破境，气运影响你与他人相遇的机会。重掷后也能选回原来的结果。</p>${openItem('roots',11)?'<p>混元灵根已开放。若连续七世未曾掷出，下一世初掷必定出现。当前已连续 '+(S.unusual||0)+' 世未出现。</p>':''}
 </aside><article>
 <div class="talentTitle">${heading('天赋九选三',d.traits.length+' / 3')}</div>
 <div class="talents">${d.offers.map(i=>btn('trait:'+i,item('traits',i)+'<p>'+D.traits[i][2]+'</p>','card '+(d.traits.includes(i)?'active':''))).join('')}</div>
 <div class="line legacyTitle"><h3>宗门传承</h3><span>${d.legacy.length+Number(d.manual!=null)} / ${S.level[0]}</span></div>
 ${S.learned.length?'<div class="row wrap manuals">'+S.learned.map(i=>btn('legacy:'+i,D.legacy[i].join(' · '),d.legacy.includes(i)?'active':'')).join('')+'</div>':lineage().books.length?'':'<p>你还没有学会传承。先下山历练，攒够道痕再回山参悟吧。</p>'}
 ${lineage().books.length?'<p>传世功法限带一卷，和学馆传承共用栏位。点选已带的传承即可卸下。</p><div class="folio">'+lineage().books.map(legacyCard).join('')+'</div>':''}
 <p class="pocket">你十六岁下山，带着${writing(d.manual)?.chapter===1?'十两银子和三株灵草':'六两银子和一株灵草'}。</p>
 <div class="line draftDock"><div class="pocket">${btn('jump:0','天赋 '+d.traits.length+'/3')}${btn('jump:1','传承 '+(d.legacy.length+Number(d.manual!=null))+'/'+S.level[0])}</div><span>你十六岁下山，带着${writing(d.manual)?.chapter===1?'十两银子和三株灵草':'六两银子和一株灵草'}。</span>${btn('begin',icon('sword')+'开启此生','primary',d.traits.length===3)}</div>
 </article></div></section></main>`;
}
function log(entries){return entries.map(([a,t])=>`<div class="log"><b>${a} 岁</b><span>${esc(t)}</span></div>`).join('')}
function lifeGoal(){
 if(p.calm&&ready()&&!p.hurt)return '你已经静悟过了，破境时会自动计入这次准备。';
 if(p.hurt)return '你受了伤，需要休养 '+p.hurt+' 年。这段时间仍会消耗寿元。';
 if(p.age>=p.limit-3)return '寿元将尽。若要突破，请先核对耗时。';
 if(p.rank>=17)return '渡劫大圆满后要接下三道天雷。你已积累 '+(p.insights?.length||0)+' 次历练心得。每次心得都能挡下一道天雷。';
 if(p.school>=0&&p.task<3&&p.age<p.due)return '师门之约 · '+p.due+' 岁前，在'+D.regions[jobPlace[p.school]]+D.action[jobAct[p.school]]+'三年（'+p.task+'/3）';
 if(p.age<30)return p.exp<18?'想参加三十岁的会试，先要进入炼气期，修为达到 18 点。闭关能提升修为，盘缠不够时可以谋生。':'三十岁时，你可以赴试，也可以守桥。在白芦渡连续助人三年就能学会引流。24～28 岁时别忘了来放灯。';
 if(!p.trade)return '在白芦渡连续谋生可立业，已完成 '+p.job+' / '+(legacy(1)||spell(8)?3:6)+' 年。';
 return '功成可归山，也可继续问道。每世结算都将留下道痕。';
}
function lifePage(){
 const r=risk(),major=nextMajor(),t=target(),pills=D.pills[r.j],years=p.rank>=9?[1,3,6,24,60]:[1,3,6];
 const actions=['闭关','谋生','助人','静悟','养伤','云游','采药'];
 const yields=[spell(18)?'修为 +2 点':'修为 +3 点，银两 −1 两','银两 +3 两','修为 +1 点','破境胜算提高','养伤一年','修为 +2 点','灵草 +'+(2+Number(skill(3))+Number(p.pet))+' 株，修为 +1 点'];
 return `<main class="scroll"><section class="frame life">
 <div class="bio">${face(p.face)}<div><h2>${esc(p.name)}</h2><p>${p.school===-1?'山野散人':D.schools[p.school][0]} · ${D.regions[p.where]}</p>
 ${item('roots',p.root)}</div><div class="wealth">
 ${[['年岁',p.age+' / '+p.limit],['银两',p.money+' 两'],['灵草',p.herb+' 株']].map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')}</div>
 ${btn('home','返回宗门')}</div>
 <div class="columns"><article>
 <div class="panorama">${scene(p.rank<5?0:p.rank>24?2:1)}<div><small>第 ${S.count+1} 世</small><h1>${rankName(p.rank)}</h1></div></div>
 <div class="line"><b>修为　${p.exp} / ${t}</b><span>下一境 · ${rankName(Math.min(36,p.rank+1))}</span></div>
 <div class="bar"><i style="width:${cap(p.exp/t*100)}%"></i></div>
 <p>${major?'破境的基础成功率是 '+r.base+'%。服用'+pills[0]+'可以提高 '+pills[2]+' 个百分点。':'修为足够时，每年都会自动尝试突破小境界。当前成功率为 '+r.pct+'%。'}</p>
 <div class="row wide">${btn('break',ready()?'突破 '+D.realms[r.j][0]:'破境详情',ready()?'primary':'',major)}${btn('brew','炼丹 · '+p.pills[r.j])}</div>
 <div class="row tabs">${btn('hero','行囊')+btn('social','尘缘 '+p.spouse.length)+btn('journal','生平')+btn('retire','归隐','',p.age>=31)}</div>
 </article><article>
 <div class="line"><h2>安排行程</h2><select id="region" aria-label="选择地点">${D.regions.map((w,i)=>`<option value="${i}" ${i===p.where?'selected':''}>${w}</option>`).join('')}</select></div>
 ${noteBox(lifeGoal())}
 ${p.age>=30?'<div class="ties">白芦渡 · '+['旧桥已毁','长桥仍在','有船往来'][ties().river]+(ties().school?'　师门护法':'')+(ties().gifts.length?'　故人信物 × '+ties().gifts.length:'')+'</div>':''}
 <div class="actions">${[0,1,2,6,p.hurt?4:3,5].map(a=>btn('act:'+a,actions[a]+'<small>'+yields[a]+'</small>',p.act===a?'active':'',(!p.hurt||a===4)&&(a!==5||p.rank>=9),a===5?'金丹起可云游':actions[a])).join('')}</div>
 <div class="line planDock"><div class="row years">${years.map(y=>btn('years:'+y,y+'年',y===p.years?'active':'',p.act!==3||y===1)).join('')}</div>
 ${btn('run',actions[p.act]+'<span class="pocket">'+p.years+' 年</span> ›','primary')}</div>
 <div class="ledger">${log(p.notes.slice(0,5))}</div>
 </article></div></section></main>`;
}

function furnace(){
 const j=p.rank>>2,[name,,bonus]=D.pills[j],[h,m]=makeCost(j);
 return ['丹炉 · '+D.realms[j][0],`<h3>${item('pills',j)}　已有 ${p.pills[j]} 枚</h3>
 <p>突破${D.realms[j][0]}时可选服一枚，成功率增加 ${bonus} 个百分点，最终不超过 98%。无论成败都会消耗。</p>
 ${noteBox('你有 '+p.herb+' 株灵草和 '+p.money+' 两银子。'+(gear(4)?'旧药囊帮你省了 1 两银子。':'缺少灵草可以去采药，银两不够可以去谋生。'))}
 <div class="line"><span>炼一枚需要 ${h} 株灵草和 ${m} 两银子。</span>${btn('craft','炼制一枚','primary',p.herb>=h&&p.money>=m)}</div>
 ${nextMajor()?btn('break','查看破境','wide'):''}`];
}
function breakthrough(){
 const r=risk(usePill,focusYear),j=r.j,pill=D.pills[j],story=D.big[j];
 const why=p.hurt?'请先养伤':!ready()?'还差 '+(target()-p.exp)+' 点修为':p.age+r.years>p.limit?'寿元不足':'';
 return ['突破 · '+D.realms[j][0],`${illustration('BR'+(j+1),'compact')}<div class="risk"><div><h3>${story[0]}</h3><p>${story[1]}</p></div><strong>${r.pct}%<small>成功率</small></strong></div>
 <div class="row wide">${story.slice(2).map((t,i)=>btn('path:'+i,t+'<small>成功后 +'+(i?'3 两银子':'2 株灵草')+'</small>',pathway===i?'active':'')).join('')}</div>
 <p>基础成功率为 ${r.base}%。悟性等加成提高 ${r.mod} 个百分点，重试提高 ${r.retry} 个百分点。服用${pill[0]}还能提高 ${pill[2]} 个百分点，最终不超过 98%。</p>
 <div class="line">${btn('pill',(usePill?'已选 · ':'服用 ')+pill[0]+'（余 '+p.pills[j]+' 枚）',usePill?'active':'',p.pills[j]>0)}${btn('brew','去炼丹')}</div>
 <div class="line">${btn('focus',p.calm?'已静悟，胜算提高 12 个百分点':(focusYear?'已选 · ':'')+'静心一年，提高 12 个百分点',p.calm||focusYear?'active':'',!p.calm)}<span>共耗时 ${r.years} 年</span></div>
 <div class="warning"><b>本次身死风险 ${r.fatal}%</b><p>若破境失败，将随机承受一项后果。</p>
 <div>经脉受伤 ${r.hurt} 年　${65-r.death}%</div><div>损失 ${r.loss} 点修为　35%</div>
 <div>${r.shield?'向死而生 · 免死一次，受伤三年':'身死道消 · 本世结束'}　${r.death}%</div></div>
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
 return '<img class="painting '+kind+'" alt="'+esc(entry[1])+'" '+(kind==='thumb'?'loading="lazy" ':'')+'src="'+PAINTINGS[id]+'">';
}
function codex(){
 if(tab==='pictures'){
  const seen=D.art.filter(([k])=>S.pictures.includes(k));
  return ['行旅画卷 · '+seen.length+' / '+D.art.length,
  '<div class="row tabs wrap">'+Object.keys(labels).map(k=>btn('tab:'+k,labels[k],k===tab?'active':'')).join('')+'</div>'+
  (seen.length?'<div class="grid">'+seen.map(([k,t])=>btn('see:'+k,illustration(k,'thumb')+t,'art')).join('')+'</div>':noteBox('完成一段旅途或尝试突破后，相应画面才会在这里出现。'))];
 }
 const list=tab==='cg'?[...indices(D.friends),6]:indices(D[tab]);
 return ['万象图鉴',`<div class="row tabs wrap">${Object.keys(labels).map(k=>btn('tab:'+k,labels[k],k===tab?'active':'')).join('')}</div>
 <p>已收录 ${S.book[tab].length} / ${list.length}　·　品质从低到高 ${rr.map((t,i)=>'<b class="q'+i+'">'+t+'</b>').join('　')}</p>
 <div class="grid">${list.map(i=>{
 const seen=S.book[tab].includes(i);
 if(tab==='cg')return seen?btn('paint:'+i,painting(i)+(i===6?'花甲回望':D.friends[i][8]),'art'):noteBox('未收录 · '+(i===6?'六十岁回望':'结为道侣'));
 const d=D[tab][i],locked=!openItem(tab,i);
 if(locked)return noteBox('尚未解锁 · '+condition(tab,i));
 if(!seen&&tab!=='friends'&&tab!=='schools')return noteBox('可遇见 · 尚未收录');
 return `<div class="entry">${tab==='friends'?((seen?face(i+2):'')+'<b>'+(seen?d[0]:d[1])+'</b><p>'+d[2]+' '+d[3]+'～'+d[4]+' 岁</p>'):tab==='schools'?'<b>'+d[0]+' · '+d[1]+'</b><p>'+d[2]+(seen?' · 已拜师':' · 尚未拜入')+'</p>':item(tab,i)+'<p>'+(tab==='pills'?'突破加成 +'+d[2]+'%':d[2])+'</p>'}</div>`;
 }).join('')}</div>`];
}
function historyInfo(e){
 return `${e.reason==='渡尽天劫'?illustration('ascend','compact')+noteBox((e.route?.length?'渡劫经过 · '+e.route.map(esc).join(' → ')+'。':'')+['山门外的灯一夜未灭。新弟子围坐在桥头，听师父讲起你的故事。','当年那座桥还在。学舍请人把你的故事刻在了桥栏上。','渡口又添了一条船，船头写着一行小字。“凡是去学堂的孩子，分文不收。”'][e.river||0]):''}<div class="bio">${face(e.face)}<div><h2>${esc(e.name)} · ${esc(e.title)}</h2><p>第 ${e.no} 世 · ${e.age} 岁 · ${rankName(e.rank)} · ${esc(e.reason)}</p></div></div>
 ${noteBox('带回宗门　道痕 +'+e.dao+'　木材 +6　青石 +4')}
 <p>${e.school<0?'散修':D.schools[e.school][0]} · 道侣　${e.spouse.map(i=>D.friends[i][0]).join('、')||'无'}</p>
 ${e.medals.length?'<h3>新成就</h3><p>'+e.medals.map(n=>D.medals[n-1][0]).join(' · ')+'</p>':''}
 ${e.river!=null?noteBox('故乡 · '+['断桥','长桥','渡船'][e.river]+(e.guard?'　师门已答应护法。':'')+(e.gifts?.length?'　你保留了 '+e.gifts.length+' 件信物。':'')):''}
 ${log(e.notes.slice(0,panel==='end'?4:10))}`;
}
function eventInfo(){
 const s=situation(),art=illustration(s.art);
 return [s.title,`${art+(s.face>=0?'<div class="meet">'+face(s.face)+'<p>'+s.body+'</p></div>':(art?'':s.cg>=0?painting(s.cg):scene(s.scene))+'<p class="story">'+s.body+'</p>')}
 ${s.opt.map((o,i)=>btn('choose:'+i,'<b>'+(s.type==='learn'?item('spells',p.events[0].ids[i]):o.label)+'</b><span>'+o.hint+'</span>','option',o.enable)).join('')}
 <p>${p.age} 岁　·　银两 ${p.money} 两　·　修为 ${p.exp} 点</p>`];
}
function overlay(){
 switch(panel){
 case 'all':return ['宗门营造',btn('hall:1','传道院 · 祖师与弟子','wide')+D.buildings.map(([name,t],i)=>btn('site:'+i,'<b>'+name+'</b><span>'+t+'</span><small>'+(S.level[i]?S.level[i]+' 级':'待修复')+' ›</small>','option')).join('')];
 case 'supply':return ['宗门产出',production()+noteBox('自动入库，离线累计上限 '+(S.level[0]===1?8:12)+' 小时。每世结算时会带回 6 单位木材、4 单位青石和 1～10 点道痕。')+btn('all','前往营造','wide')];
 case 'pupil':return pupilInfo();
 case 'archive':return archiveInfo(sourceNo);
 case 'annotate':return annotateInfo();
 case 'site':return siteInfo();
 case 'book':return codex();
 case 'see':return [D.art[idx][1],illustration(D.art[idx][0])+btn('tab:pictures','回到行旅画卷','wide')];
 case 'paint':return [idx===6?'花甲回望':D.friends[idx][8],painting(idx)+'<p>'+(idx===6?'流水依旧，旧人可还在？':D.friends[idx][9])+'</p>'+btn('tab:cg','回到画卷')];
 case 'medals':return ['成就 · '+S.medals.length+' / '+D.medals.length,'<p>达成后，关联内容会从下一世起加入随机池。</p>'+D.medals.map(([name,t],i)=>{
 const unlock=['schools','friends','roots','blood','traits','spells'].flatMap(k=>indices(D[k]).filter(j=>req(k,j).includes(i+1)).map(j=>D[k][j][0]));
 return `<div class="entry"><b class="${S.medals.includes(i+1)?'gold':''}">${S.medals.includes(i+1)?'已达成':'未达成'} · ${name}</b><p>${t}</p>${unlock.length?'<small>关联　'+unlock.join('、')+'</small>':''}</div>`;
 }).join('')];
 case 'first':return ['首次飞升',historyInfo(S.first)+btn('history','返回前尘录')];
 case 'history':return ['前尘录 · '+S.count+' 世',journeyProgress()+(S.history.length?(S.first?btn('first','首次飞升 · 第 '+S.first.no+' 世','primary wide'):noteBox('达到渡劫大圆满后，再渡过三道天雷，就能在这里留下首通记录。'))+S.history.map((e,i)=>btn('record:'+i,'<b>第 '+e.no+' 世</b><span>'+esc(e.name)+' · '+rankName(e.rank)+'</span>'+e.age+' 岁','option')).join(''):'<p>尚未留下前尘。每次归山，生平与结局会留在这里，至多保存最近八十世。</p>')];
 case 'record':return ['前尘录',historyInfo(S.history[idx])+btn('history','返回前尘录')];
 case 'end':return [S.end.first?'初登仙途 · 已通关':'一世落幕',historyInfo(S.end)+btn('return','携道痕归山','primary wide')];
 case 'event':return eventInfo();
 case 'hero':return ['修行行囊',`<p>资质 ${p.apt}　悟性 ${p.wit}　气运 ${p.luck}　${p.pet?'灵狐相伴':''}</p>
 ${['roots','blood','traits','spells','gear','skills'].map(k=>{
 const ids=k==='roots'?[p.root]:k==='blood'?[p.blood]:p[k];
 return '<h3>'+labels[k]+'</h3>'+ (ids.map(i=>'<div class="entry">'+item(k,i)+'<p>'+D[k][i][2]+'</p></div>').join('')||'<p>暂无</p>');
 }).join('')}<h3>传承</h3><p>${[...p.legacy.map(i=>D.legacy[i].join(' · ')),...(p.inherit!=null?['传世功法 · '+D.spells[p.inherit][0]]:[])].join('<br>')||'未携带'}</p>`];
 case 'journal':return ['本世生平',log(p.notes)];
 case 'brew':return furnace();
 case 'break':return breakthrough();
 case 'social':return social();
 case 'retire':return ['归隐山林',`<p>现在结束本世并结算道痕。宗门、成就与图鉴保留，转世从凡人重新开始。</p>${btn('close','继续修行')} ${btn('finish','确认归隐','primary')}`];
 case 'help':return ['修行指引',`<h3>一山传百世</h3><p>先在宗门修复三坊，木材、青石和道痕会自动入库。也可直接下山。山门 1～3 级可带 1～3 项传承，每座学馆限一项。</p>
 <h3>传道院</h3><p>金色银杏树下的传道院可以收徒。弟子能管理林场、采石场或祖师殿。修复藏经阁后，每世可从新学的功法里挑一门传给后人。传世功法和学馆传承共用栏位。</p>
 <h3>十六岁下山</h3><p>选好三项天赋后，先试试闭关三年。修为达到 9 点就可以尝试进入炼气期。静悟用一年为下次破境做准备，不能与破境时的静心重复使用。行程卡片显示每年的基础收益，天赋和功法另算。改变地点或行动会中断连续修行。</p>
 <h3>来日有约</h3><p>打开尘缘查看各地故人的年龄窗口，拜访能加深情分。24～28 岁回白芦渡放灯，三十岁决定守桥或拜师，四十、五十岁散修仍有机会。三十一岁起可归隐。</p>
 <h3>九境问道</h3><p>${D.realms.map(d=>d[0]).join(' → ')}。小境界每年自动尝试，大境界可服丹、静心后手动突破。斗法胜率受资质、功法数量、技能、师门和同行道侣影响。金丹开启长程云游，渡劫大圆满后，还要接下三道天雷才算飞升通关。你可以借助故人、师门与渡口的力量，也能动用历练所得、剩余寿元或灵草。归山后还可以转世，继续收集图鉴、成就和传承。</p>
 <p>随时返回宗门不会消耗寿元。离开前可在设置中导出备份。</p>`];
 case 'options':return ['设置与存档',`<h3>一山百世　v${D.version}</h3><p>${storageOK?'自动保存于当前浏览器。':'本地保存受限，请导出备份。'}网页和离线文件的存档可能相互独立。换设备或升级前请导出。</p><div class="row wide">${btn('export','导出存档')+btn('import','导入存档')}</div>
 <h3>本版更新</h3>${D.news.map(line=>'<p>'+line+'</p>').join('')}<p>存档格式为 1。</p>${btn('help','修行指引','wide')}`];
 case 'confirm':return ['载入存档',`<p>备份共 ${staged.count} 世。载入将覆盖当前进度。</p>${btn('export','先备份当前')} ${btn('accept','确认载入','primary')}`];
 }
}

function validate(s){
 const arr=(a,n)=>Array.isArray(a)&&a.length===n;
 const num=(i,max=1e12,min=0)=>Number.isSafeInteger(i)&&i>=min&&i<=max;
 const valid=(a,max,min=0)=>Array.isArray(a)&&a.every(i=>num(i,max,min));
 const assert=t=>{if(!t)throw Error('invalid save')};
 const notes=a=>Array.isArray(a)&&a.every(row=>arr(row,2)&&num(row[0],1500)&&typeof row[1]==='string');
 const record=e=>(!e.route||Array.isArray(e.route)&&e.route.every(w=>typeof w==='string'))&&num(e.age,1500)&&num(e.rank,36)&&num(e.no)&&num(e.face,1)&&num(e.dao,10)&&num(e.school,5,-1)&&valid(e.spouse,5)&&valid(e.medals,20,1)&&notes(e.notes);
 assert(s.format===1&&num(s.at,1e14)&&num(s.count)&&num(s.incense)&&typeof s.sound==='boolean');
 assert(arr(s.res,3)&&valid(s.res)&&arr(s.carry,3)&&valid(s.carry)&&arr(s.level,7)&&num(s.level[0],3,1)&&valid(s.level.slice(1),2));
 assert(valid(s.learned,5)&&valid(s.medals,20,1)&&Array.isArray(s.history)&&s.history.every(record)&&(!s.end||record(s.end)));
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
 assert(valid(tree.old,20)&&Array.isArray(tree.events)&&tree.events.every(r=>arr(r,2)&&num(r[0])&&typeof r[1]==='string'));
 assert(distinct(tree.elders,'no')&&tree.elders.every(a=>num(a.no,s.count,1)&&num(a.rank,36)&&num(a.school,5,-1)&&num(a.face,1)&&num(a.age,1500)&&num(a.dao,10)&&valid(a.arts,20)&&num(a.river,2)&&typeof a.name==='string'&&typeof a.reason==='string'));
 assert(num(tree.patron,s.count)&&(!tree.patron||tree.elders.some(a=>a.no===tree.patron)));
 assert(distinct(tree.members,'id')&&tree.members.every(m=>num(m.id,5)&&num(m.post,2,-1)&&num(m.teacher,s.count)&&num(m.xp,6))&&distinct(tree.members.filter(m=>m.post>=0),'post'));
 assert(distinct(tree.books,'id')&&tree.books.every(b=>num(b.id,20)&&num(b.no,s.count)&&num(b.chapter,2,-1)&&num(b.author,5,-1)&&(b.chapter<0||b.author>=0)));
 const d=s.draft,l=s.life;
 assert(Number(!!d)+Number(!!l)+Number(!!s.end)<=1);
 if(d){
  assert(typeof d.name==='string'&&num(d.face,1)&&num(d.blood,3)&&arr(d.offers,9)&&valid(d.offers,23)&&valid(d.traits,23)&&valid(d.legacy,5));
  assert(d.manual==null||tree.books.some(b=>b.id===d.manual));
  assert(num(d.choice,d.rolls.length-1)&&d.rolls.length<=4&&d.rolls.every(r=>arr(r,4)&&num(r[0],11)&&valid(r.slice(1),100)));
 }
 if(l){
  for(let k of 'apt wit luck exp limit cut bonus fails hurt money herb streak boat help job task due trial'.split(' '))assert(num(l[k]));
  assert(num(l.age,1500,16)&&typeof l.name==='string'&&num(l.rank,36)&&num(l.school,5,-1)&&num(l.where,5)&&num(l.act,6)&&num(l.years,60,1));
  assert(num(l.face,1)&&num(l.root,11)&&num(l.blood,3)&&num(l.last,80,-1)&&arr(l.bonds,6)&&valid(l.bonds,5,-2)&&notes(l.notes)&&arr(l.pills,9)&&valid(l.pills));
  for(const [k,v] of Object.entries({trips:11,gear:5,spells:20,skills:5,spouse:5,wish:5,ach:20,old:20,legacy:5,traits:23}))assert(valid(l[k],v));
  assert(Array.isArray(l.done)&&Array.isArray(l.events));
  if(l.inherit!=null)assert(num(l.inherit,20));
  if(l.insights)assert(valid(l.insights,5));
  if(l.storm)assert(Array.isArray(l.storm.ways)&&l.storm.ways.length<=3&&l.storm.ways.every(w=>typeof w==='string'));
  if(l.ties)assert(num(l.ties.river,2)&&valid(l.ties.extended,5)&&valid(l.ties.gifts,5));
  if(l.lastPicture!=null)assert(typeof l.lastPicture==='string');
  for(let e of l.events){
   const max={ancestor:-1,student:5,storm:-1,stay:-1,heaven:-1,passage:5,late:5,duty:5,river:2,oldBox:-1,lanternPair:-1,shop:-1,echo:-1,trial:8,trip:11,exam:5,meet:5,wish:5,vow:5,learn:20,lantern:-1,debt:-1,return:-1}[e.type];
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
function save(){
 if(blocked||!storageOK)return;
 try{const next=JSON.stringify(S);if(stamp!==(localStorage.getItem(KEY)||'')){block();return}
 localStorage.setItem(KEY,next);stamp=next}catch{storageOK=false;toast('本地保存受限，请在设置中导出进度')}
}
function block(){blocked=true;root.innerHTML='<main class="scroll"><section class="frame"><h2>另一窗口已更新存档</h2><p>为避免覆盖，本页已暂停。刷新后继续。</p>'+btn('reload','刷新读取')+'</section></main>'}
function render(reset=false){
 if(blocked)return;
 if(S.end)panel='end';
 if(page==='life'&&p?.events.length)panel='event';
 let forced=['end','event'].includes(panel),modal='';
 if(panel){
  const [title,body]=overlay();
  modal=`<div class="shade"><section role="dialog" aria-modal="true" aria-label="${title}" class="frame modal ${panel}"><div class="cap"><h2>${title}</h2>${forced?'':bicon('close','close','关闭')}</div><div class="inside">${body}</div></section></div>`;
 }
 const prev=root.querySelector('.land'),pan=prev&&prev.scrollWidth>prev.clientWidth?prev.scrollLeft:null;
 const samePanel=panel&&root.querySelector('.modal')?.classList.contains(panel);
 const innerY=samePanel&&panel!=='event'&&panel!=='book'?root.querySelector('.inside')?.scrollTop:0;
 let offset=reset?0:root.querySelector('main.scroll')?.scrollTop||0;
 root.innerHTML=`<div class="game ${page==='map'?'':'inner'} screen-${page}" ${panel?'inert':''}>${topBar()}${page==='map'?mapPage():page==='hall'?hallPage():page==='draft'?draftPage():lifePage()}</div>`+modal;
 const land=root.querySelector('.land');
 if(land)land.scrollLeft=pan??(land.scrollWidth-land.clientWidth)/2;
 const main=root.querySelector('main.scroll');if(main)main.scrollTop=offset;
 if(innerY)root.querySelector('.inside').scrollTop=innerY;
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
 $('toast').classList.remove('up');
 let [a,v]=code.split(':'),i=Number(v),reset=false;
 collect();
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
 case 'manual':if(!carryArt(i))toast('传承位已满，先点选一项已带的传承把它卸下。');break;
 case 'close':if(panel==='event'||panel==='end')return;panel='';break;
 case 'sound':S.sound=!S.sound;toast(S.sound?'音效已开启':'音效已关闭');break;
 case 'site':case 'paint':case 'record':panel=a;idx=i;break;
 case 'build':if(build(i)){toast(i===7?'三坊已修复，开始自动产出':'营造完成');panel=''}break;
 case 'learn':if(learn(i))toast('可在下次入世携带「'+D.legacy[i][0]+'」');break;
 case 'depart':draft();page=p?'life':'draft';reset=true;break;
 case 'roll':roll();break;
 case 'choice':S.draft.choice=i;break;
 case 'face':S.draft.face=i;break;
 case 'trait':toggle('traits',i);if(!S.draft.traits.includes(i)&&S.draft.traits.length===3)toast('已选满三项，点击已选项可取消');break;
 case 'legacy':{const had=S.draft.legacy.includes(i);toggle('legacy',i);if(!had&&!S.draft.legacy.includes(i))toast('请先卸下同一学馆的传承，或腾出一个传承位。');break}
 case 'begin':begin();page='life';reset=true;break;
 case 'act':p.act=i;if(i===3)p.years=1;break;
 case 'years':p.years=i;break;
 case 'run':if(p.act===3&&p.calm){toast('你已静悟过一次。可以闭关修炼，或在修为足够时突破。');break}if(!run(p.act,p.years))toast('盘缠不足，先谋生或改用静悟');afterStep();break;
 case 'choose':decide(i);afterStep();break;
 case 'craft':if(brew(p.rank>>2))toast('你炼成了一枚'+D.pills[p.rank>>2][0]+'，破境时可以服用。');break;
 case 'break':startBreak();break;
 case 'pill':usePill=!usePill;break;
 case 'focus':focusYear=!focusYear;break;
 case 'path':pathway=i;break;
 case 'attempt':attempt(usePill,focusYear,pathway);afterStep();break;
 case 'visit':run(7,1,i);afterStep();if(p&&!p.events.length)panel='social';break;
 case 'marry':marry(i);afterStep();break;
 case 'finish':finish('归隐山林');afterStep();break;
 case 'return':S.end=null;gotoMap();break;
 case 'see':idx=D.art.findIndex(a=>a[0]===v);if(idx>=0&&S.pictures.includes(v))panel='see';break;
 case 'tab':tab=v;panel='book';break;
 case 'export':{
  const a=document.createElement('a');a.download='一山百世-'+Date.now()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);return;
 }
 case 'import':$('import').click();return;
 case 'accept':S=staged;p=S.life;staged=null;collect();gotoMap();storageOK=true;toast('已载入存档');break;
 default:panel=a;
 }
 sound();save();render(reset);
}
root.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');if(b&&!b.disabled)command(b.dataset.a);
 else if(e.target.classList.contains('shade'))command('close');
});
root.addEventListener('input',e=>{if(e.target.id==='name'){S.draft.name=e.target.value;save()}});
root.addEventListener('change',e=>{if(e.target.id==='region'){p.where=Number(e.target.value);save();render()}});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)command('close')});
window.addEventListener('storage',e=>{if(e.key===KEY&&localStorage.getItem(KEY)!==stamp)block()});
$('import').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 try{if(f.size>4e6)throw Error();staged=validate(JSON.parse(await f.text()));panel='confirm';render()}
 catch{toast('文件无效或版本不兼容，当前进度已保留')}
};
try{stamp=localStorage.getItem(KEY)||'';if(stamp){S=validate(JSON.parse(stamp));p=S.life}}
catch{storageOK=false;toast('旧档无法读取，已暂停自动保存。可在设置中导入备份。')}
const gained=collect();
if(gained.some(Boolean))toast('离山所得　木材 +'+gained[0]+'　青石 +'+gained[1]+'　道痕 +'+gained[2]);
save();render();
function tick(){
 if(blocked)return;
 if(collect().some(Boolean)){
  save();S.res.forEach((v,i)=>{if($('rs'+i))$('rs'+i).textContent=v});
  if(page==='map'&&(!panel||panel==='site'))render();
 }
}
setInterval(tick,5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});


let hallTab=1,selectedBook=0,scribeId=-1,chapterId=0,sourceNo=0;
const homeName=no=>no?'第 '+no+' 世 · '+esc(elder(no)?.name||'山中前辈'):'山门旧藏';
const portrait=id=>`<div class="apprentice" style="--x:${id%3*50}%;--y:${id>2?100:0}%"></div>`;
function pupilCard(i){
 const [name,bio,talent]=D.pupils[i],m=member(i),vacant=lineage().members.length<S.count+1;
 const job=m?.post>=0?D.buildings[m.post+1][0]:'尚未派驻';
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
 <div class="hallsky" style="background-image:linear-gradient(90deg,#081f26ed,transparent 95%),url('${PAINTINGS[hallTab===1?'master':'lineage']}')">
 <div class="line"><h1>传道院</h1>${btn('home','返回宗门')}</div>
 <p>山门 ${S.level[0]} 级　·　历经 ${S.count} 世　·　藏书 ${t.books.length} 卷</p>
 </div>
 <div class="row tabs wrap">${names.map((name,i)=>btn('hall:'+i,name,hallTab===i?'active':'')).join('')}</div>
 ${noteBox(intro[hallTab])}${body}</section></main>`;
}
function legacyCard(b){
 return btn('manual:'+b.id,item('spells',b.id)+'<p>'+D.spells[b.id][2]+(b.chapter>=0?D.guides[b.chapter][1]:'')+'</p>','card '+(S.draft.manual===b.id?'active':''));
}

function journeyProgress(){
 const numbers=Object.keys(labels).map(k=>[k==='pictures'?S.pictures.length:S.book[k].length,k==='pictures'?D.art.length:k==='cg'?7:D[k].length]);
 const sum=j=>numbers.reduce((a,t)=>a+t[j],0);
 const buildings=S.level.filter((v,i)=>v===(i===0?3:2)).length;
 const reaches=[['图鉴与画卷',sum(0),sum(1)],['成就',S.medals.length,D.medals.length],['满级建筑',buildings,7],['学馆传承',S.learned.length,6],['门下弟子',lineage().members.length,6]];
 const done=S.first&&reaches.every(r=>r[1]===r[2]);
 return '<h3>'+(done?'百世圆满 · 全收集':S.first?'已经通关 · 继续收集':'修行足迹')+'</h3><div class="progressRows">'+reaches.map(([label,value,total])=>'<div><span>'+label+'</span><div class="bar"><i style="width:'+value/total*100+'%"></i></div><b>'+value+' / '+total+'</b></div>').join('')+'</div>';
}
