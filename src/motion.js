'use strict';
// 所有精灵仅用于展示。动画时钟和一次性反馈不写入角色，不消耗游戏随机数。
const Motion=(()=>{
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const enabled=()=>S.motion??!media.matches;
 const {PI,sin,cos,round,max,min,floor}=Math,TAU=PI*2;
 const images={},sheet=(key)=>images[key]?.naturalWidth>0;
 let scene=null,beat=null,alarm=0,raf=0;
 const tint=['#86ffeb','#ffb063','#dfa6ff','#ffe7a4','#80eaff','#a9f266'];
 const frac=x=>x-floor(x),limit=x=>max(0,min(1,x));
 const time=()=>performance.now();
 const burst=(kind,values={})=>{beat=enabled()?{kind,at:time(),...values}:null};
 function play(d,k){
  if(!enabled())return Arts.act(d,k);
  const v=Arts.plan(d,k);
  if(!v||v.reason)return false;
  const magic=Arts.intent(d).magic,was=d.hp,stunned=!!d.stun,charged=d.charge===2,round=d.round;
  if(!Arts.act(d,k))return false;
  const acted=d.round>round;
  burst('strike',{d,k,magic,fast:v.fast,acted,crit:v.crit,guard:[1,3,9].includes(k),evade:k===17,
   enemyAct:!stunned&&(!v.fast||d.enemy>0&&!v.stop),hit:acted?v.hit:was,damage:acted?d.loss:0,
   thunder:!!v.thunder||charged&&v.attacking||p.root===9&&k===5,
   poison:!!d.venom||v.art.text.includes('余毒'),pet:acted&&v.attacking&&(p.cult?.pet||p.arts.main>=21&&Paths.path[p.arts.main]===7)});
  return true;
 }
 function help(d,op){
  const before=d.enemy;
  const ok=['treasure','blade'].includes(op)?Arts.useTreasure(d,op==='blade'):Arts.aid(d,op);
  if(ok)burst('aid',{d,op,damage:before-d.enemy});
  return ok;
 }
 function stop(){
  clearTimeout(alarm);cancelAnimationFrame(raf);alarm=raf=0;
 }
 function dot(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
 function line(g,c,x,y,X,Y){
  const n=max(1,Math.ceil(max(Math.abs(x-X),Math.abs(y-Y))));
  for(let i=0;i<=n;i++)dot(g,c,x+(X-x)*i/n,y+(Y-y)*i/n);
 }
 function halo(g,x,y,size,c){
  if(size<1)return;
  const p=g.createRadialGradient(x,y,0,x,y,size);p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');
  g.fillStyle=p;g.fillRect(x-size,y-size,2*size,2*size);
 }
 function spark(g,x,y,c,r=2){
  dot(g,c,x-r,y,2*r+1);dot(g,c,x,y-r,1,2*r+1);dot(g,'#ffffea',x,y);
 }
 function ring(g,x,y,w,h,c,offset=0,arc=TAU){
  const n=max(8,Math.ceil(w*arc*1.5));
  for(let i=0;i<=n;i++){const a=offset+arc*i/n;dot(g,c,x+cos(a)*w,y+sin(a)*h)}
 }
 function trail(g,x,y,c,t,n=16,dist=26){
  if(t<=0||t>=1)return;
  g.save();g.globalAlpha=1-t*t;
  for(let i=0;i<n;i++){
   const a=i*2.4,r=(.34+(i%6)*.14)*dist*(1-(1-t)**3);
   const X=x+cos(a)*r,Y=y+sin(a)*r*.86+t*t*6;
   line(g,i%3?c:'#fff6cd',X,Y,X-cos(a)*4*(1-t),Y-sin(a)*4*(1-t));
  }
  g.restore();
 }
 function sprite(g,key,row,frame,x,y,scale=1,flip=false){
  if(!sheet(key))return;
  const w=key==='rites'?64:80,h=64;
  g.save();g.translate(round(x),round(y));if(flip)g.scale(-1,1);
  g.drawImage(images[key],frame%8*w,row*h,w,h,-round((w===64?32:36)*scale),-round((w===64?32:59)*scale),round(w*scale),round(h*scale));
  g.restore();
 }
 function seal(g,x,y,r,c,a,flat=1){
  ring(g,x,y,r,r*flat,c+'cb');
  ring(g,x,y,r-3,(r-3)*flat,c+'70');
  for(let i=0;i<8;i++){
   const b=a+i*PI/4,at=d=>[x+cos(b+d)*r*.83,y+sin(b+d)*r*flat*.83];
   line(g,c+'98',...at(0),...at(PI*.75));
   const X=x+cos(b)*r,Y=y+sin(b)*r*flat;
   if(i%2===0)spark(g,X,Y,c,1);else dot(g,'#fff8db',X,Y);
  }
 }
 function bolts(g,x,y,t,c,n){
  for(let j=0;j<n;j++){
   let X=x+(j-(n-1)/2)*22,Y=0;
   for(let i=1;i<=9;i++){
    const k=1-i/9,xx=x+((j-(n-1)/2)*22+sin(floor(t*15)+i*14+j*47)*14)*k,yy=y*i/9;
    line(g,c,X-1,Y,xx-1,yy);line(g,c,X+1,Y,xx+1,yy);line(g,'#f8fffb',X,Y,xx,yy);
    X=xx;Y=yy;
   }
  }
 }
 function flight(g,t,w,h,size){
  for(let k=0;k<3;k++){
   const phase=frac(t/28+.33)-.13-k*.066;
   const y=.185*h+sin(phase*8)*h*.034+(k%2?5:-3)+k*h*.017;
   sprite(g,'rites',0,floor(t*6+k*2),(w*1.35)*phase,y,size*(1-k*.14));
  }
 }
 function home(g,t){
  const w=g.canvas.width,h=g.canvas.height;
  flight(g,t,w,h,.68);
  // 发光点锚定在原画坐标。横竖屏沿用同一套百分比。
  for(const [x,y] of [[.273,.315],[.458,.302],[.548,.302],[.429,.866],[.55,.867],[.769,.704],[.65,.704],[.282,.724],[.348,.698],[.74,.327]]){
   const a=t*3.6+x*210;halo(g,x*w,y*h,(x===.282?20:10)+sin(a)*1.8,'#ff99278c');
   dot(g,'#fff3a6',x*w,y*h+sin(a),1,2);
  }
  for(const [x,y,sy] of [[.101,.663,.053],[.115,.661,.056],[.164,.761,.102],[.969,.336,.064],[.924,.664,.046],[.339,.438,.047],[.661,.437,.10]]){
   for(let j=0;j<11;j++){
    const a=frac(t*1.3+j*.853),xx=w*x+sin(j*19)*w*.007,yy=(y+a*sy)*h;
    dot(g,j%2?'#d5fff892':'#85f6ed98',xx,yy,1,2+j%5);
    if(a>.8)dot(g,'#ffffffff',xx,yy-sin(a*15)*2,2);
   }
  }
  for(let i=0;i<9;i++){
   const p=frac(i/9+t*.36);
   g.save();g.globalAlpha=.44*(1-p);
   for(let j=0;j<3;j++)dot(g,'#e6f7f7',w*(.28+.069*p)+sin(t*3+i)*2+j*2,h*(.58-.10*p)+j,2+round(p*5),2);
   g.restore();
  }
  if(beat?.kind==='build'){
   const a=(time()-beat.at)/800;
   for(const e of scene.host.querySelectorAll('.building')){
    if(beat.i!==7?!e.classList.contains('b'+beat.i):!['b1','b2','b3'].some(s=>e.classList.contains(s)))continue;
    trail(g,w*parseFloat(e.style.getPropertyValue('--x'))/100,h*parseFloat(e.style.getPropertyValue('--y'))/100-22,tint[3],a,24,36);
   }
  }
 }
 function figure(g,row,pose,f,x,y,m=1,flip=false){
  sprite(g,'actors',row*4+pose,f,x,y,m,flip);
 }
 function retreat(g,t,ritual,ok){
  const f=floor(t*8),gender=p.face,sky=ritual||[0,3,4].includes(p.act);
  const x=ritual?120:sky?172:144+round(sin(t*.8)*17);
  const hue=tint[ritual?(ok?3:1):p.where],progress=limit((time()-scene.start)/1350);
  const y=ritual?111-(ok?progress:1-progress)*10:sky?91:86;
  if(ritual){
   g.drawImage(images.stage,0,134*(ok?0:1),240,134,0,0,240,134);
   dot(g,'#17153254',0,0,240,134);
   if(!ok&&progress>.14&&progress<.51)bolts(g,x,y-16,t,tint[1],3);
   if(ok)halo(g,x,y-26,77,'#ffe182ad');
   trail(g,x,y-22,hue,(progress-.3)*1.55,48,85);
   for(let j=0;j<3;j++){
    const r=frac(t*.48+j/3);ring(g,x,116-r*92,15+12*r,4,hue+'97');
   }
  }
  if(sky){
   const base=ritual?114:92;
   halo(g,x,base-13,37,hue+'78');
   seal(g,x,base,ritual?51:27,hue,t*1.1,.23);
   if(ritual)seal(g,x,y-26,38,hue,-t*.55);
   if(!ritual){
    ring(g,x,base,22,4,'#173447');
    for(let j=0;j<4;j++)line(g,'#12343d',x-19+j*2,base+j,x+18-2*j,base+j);
    ring(g,x,base,19,4,hue);
   }
   figure(g,gender,3,f,x,y+round(2*sin(t*2)),ritual?1.19:.83);
   for(let k=0;k<20;k++){
    const b=frac(k*.31+t*.4),d=x+sin(k*437+t)*23;
    if(b<.84)dot(g,k%2?hue:'#fffad1',d,base-b*57,1,1+k%3);
   }
  }else{
   // 云游时踏剑，普通行程保持同一处景物的原画。
   const y0=y+round(2*sin(t*2));
   line(g,'#095072',x-40,y0+2,x+28,y0+2);
   line(g,'#a7fff1',x-34,y0+1,x+31,y0+1);
   line(g,'#ffffff',x-27,y0,x+32,y0);
   line(g,'#d4ab42',x-24,y0-3,x-24,y0+4);
   for(let i=0;i<7;i++)dot(g,hue,x-51+frac(i/7-t*2)*22,y0+2*(i%4),3);
   figure(g,gender,0,f,x,y0,.8);
  }
  if(!ritual&&beat?.kind==='year'&&beat.person===p){
   const q=(time()-beat.at)/720;
   trail(g,x,y-15,hue,q,22,40);
   if(beat.gain>0)amount(g,x,35,beat.gain,q,'#a4ffdf',false,true);
  }
 }
 function stove(g,t){
  const dt=beat?.kind==='pill'?(time()-beat.at)/900:2;
  const release=dt<1;
  halo(g,32,39,25+sin(t*7)*3,'#ffa622a0');
  sprite(g,'rites',release?2:1,floor(release?dt*8:t*8),32,32);
  if(release){halo(g,32,11,12,'#fff8a9a8');trail(g,32,16,tint[3],dt,14,20)}
 }
 function amount(g,x,y,n,t,c,big,up=false){
  if(t<0||t>=1||!n)return;
  const value=(up?'+':'−')+n.toLocaleString('en-US');
  g.save();g.globalAlpha=min(1,(1-t)*4);
  g.font='bold '+(big?15:12)+'px monospace';g.textAlign='center';
  const yy=round(y-14*(1-(1-t)**3)),xx=round(x);
  g.lineWidth=3;g.strokeStyle='#161628';g.lineJoin='round';g.strokeText(value,xx,yy);
  g.fillStyle=c;g.fillText(value,xx,yy);g.restore();
 }
 function shadow(g,x,y,r){
  g.fillStyle='#080d24a1';g.beginPath();g.ellipse(x,y,r,4,0,0,TAU);g.fill();
 }
 function minion(d){
  if(d.wild)return [0,2,4,-1,3,-1][Paths.cave().id];
  if(d.tower&&d.tower.k)return [6,3,2][d.tower.k-1];
  return [1,6,3,-2,4,4,-1,0,2,0,-1,-1,-1,6,4][d.id];
 }
 function scenery(g,t,idx){
  g.drawImage(images.stage,0,idx*134,240,134,0,0,240,134);
  for(let i=0;i<10;i++){
   const a=frac(t*.4+i*.108);
   dot(g,'#fff3c5a0',108+24*sin(7*i+t),84+12*a,2+i%5,1);
  }
  for(const x of [20,219])halo(g,x,78,14+2*sin(t*5+x),'#ff9f3179');
  for(let k=0;k<19;k++){
   const q=frac(t*.105+k*.31);
   const x=frac(k*.627+q*.2)*242+sin(t*1.6+k*23)*9,y=q*136;
   dot(g,idx===2?'#c9eca4':k%2?'#f99469':'#ffdbaa',x,y,k%2+1,1);
   if(k%3===0)dot(g,'#ef7765',x+sin(t*2+k)*2,y+1);
  }
 }
 function barrier(g,x,y,progress){
  if(progress<0||progress>1)return;
  const f=sin(progress*PI);
  g.save();g.globalAlpha=limit(f*2);halo(g,x,y,30,'#6bfff786');
  seal(g,x,y,25,'#98ffed',progress*PI*.5);
  ring(g,x,y,27,27,'#b9fffc',-1.45,2.9);g.restore();
 }
 function blow(g,x,y,t,kind,reverse=false){
  if(t<0||t>=1)return;
  g.save();g.globalAlpha=1-t*t;
  halo(g,x,y,38*(1-t),tint[kind]+'ab');
  sprite(g,'rites',kind+3,floor(t*8),x,y,.98,reverse);
  trail(g,x,y,tint[kind],t,16,36);g.restore();
 }
 const pulse=(t,span=.48)=>t<0||t>1?0:t<span?sin(t/span*PI/2)**2:cos((t-span)/(1-span)*PI/2)**2;
 function duel(g,t){
  const d=p.duel,j=minion(d),fly=[3,4,6].includes(j);
  const ev=beat?.d===d?beat:null,hit=ev?.kind==='strike',aid=ev?.kind==='aid';
  const dt=ev?(time()-ev.at)/1000:5;
  const move=hit?(dt-(ev.fast||ev.guard||ev.evade?0:.31))/.43:5;
  const foe=hit&&ev.enemyAct?(dt-(ev.fast ? .34 : 0))/.38:5;
  const act=hit&&ev.acted&&move>=0&&move<1,atk=foe>=0&&foe<1;
  const guard=hit&&ev.guard,spell=hit&&[7,8,10,11,12,14,15,16].includes(ev.k);
  const swift=act&&!guard&&!spell&&!ev.evade;
  const a=hit?(move-.43)*.94:5,b=hit?(foe-.46)*1.05:5;
  const wound=hit&&ev.damage&&ev.acted&&a>0&&a<.43;
  const f=floor(t*7),hue=ev?.poison?5:hit&&[13,14].includes(ev.k)?1:hit&&[7,8].includes(ev.k)?4:spell?2:0;
  const playerX=55+round((swift?81* pulse(move):act&&ev.evade?-19*pulse(move):0)-
   (hit&&ev.hit?8*pulse(b*2.7):0));
  const enemyX=179+round((wound?9*pulse(a*2.4):0)-(atk&&!ev.magic?75*pulse(foe):0));
  const enemyY=111+(fly?round(sin(t*3)*3)-5:0)-(atk?round(6*pulse(foe)):0);
  scenery(g,t,[1,6].includes(j)?2:[2,3].includes(j)?1:0);
  shadow(g,playerX,112,21);shadow(g,enemyX,112,fly?15:24);
  if(d.extra||d.ward)ring(g,playerX,88,29,29,'#99fafaab');
  if(d.sword>=3)seal(g,playerX,113,25,tint[0],t*.9,.18);
  for(let i=0;i<d.soul;i++){
   const x=playerX+23*cos(t*1.6+i*TAU/d.soul),y=89+9*sin(t*1.6+i*TAU/d.soul);
   halo(g,x,y,9,'#79ffd3db');dot(g,'#d6ffef',x,y,2,3);
  }
  if(!(d.result==='lost'&&d.hp<1&&dt>.83)){
   const guardPose=act&&(guard||spell)||aid&&dt<.45;
   figure(g,p.face,swift?1:guardPose?2:0,swift?floor(move*8):f,playerX,111-(swift?round(sin(move*PI)*5):0),1);
  }
  if(!(d.result==='won'&&dt>.86)){
   if(j<0)figure(g,j===-2?p.face:2,atk?ev.magic?2:1:0,atk?floor(foe*8):f,enemyX,enemyY,1,true);
   else sprite(g,'beasts',j,atk?floor(foe*8):floor(t*7),enemyX,enemyY,d.boss?1.13:1,true);
  }
  if(aid){
   if(ev.op==='pet'&&dt<.55)sprite(g,'beasts',5,f,26+190*dt/.55,100-round(sin(PI*dt/.55)*23),.69);
   if(ev.damage||ev.op==='pet')blow(g,171,81,(dt-.23)*2.4,2);
   else barrier(g,55,84,dt*1.6);
   amount(g,175,53,ev.damage,(dt-.18)*2,tint[3]);
  }
  if(hit){
   if(guard||ev.evade)barrier(g,playerX+6,87,dt*1.35);
   if(ev.acted&&spell&&act){
    const x=playerX+17+limit(move*2.2)*100;
    seal(g,playerX+15,84,19,tint[hue],move*3);halo(g,x,83,21,tint[hue]+'aa');spark(g,x,83,'#fdfaff',5);
    for(let j=0;j<4;j++){
     const angle=6*move+j*PI/2,dx=12*cos(angle),dy=12*sin(angle);
     if(ev.k===8||ev.k===7)ring(g,x-j*6,84,4,12,tint[4]);
     else if(ev.k===15||ev.k===16){halo(g,x+dx,84+dy,9,'#80ffdadd');dot(g,'#baffa4',x+dx,84+dy,3,3)}
     else line(g,tint[hue],x,83,x+dx,83+dy);
    }
   }
   if(ev.pet&&act)sprite(g,'beasts',5,f,32+move*159,109-round(sin(move*PI)*16),.62);
   if(ev.acted&&ev.damage){
    blow(g,177,84,a,hue===5?2:hue===4?0:hue);
    if(ev.k===6&&move>.12&&move<.8){
     for(let j=0;j<7;j++){
      const q=limit(move*2.1-j*.043),x=42+20*j+(122-18*j)*q,y=16+q*65;
      line(g,'#74ffeb',x-12,y-17,x,y);line(g,'#f3ffff',x-10,y-17,x+1,y);
      line(g,'#ffce6c',x-12,y-10,x-6,y-16);
     }
    }
    if(ev.k===5||ev.k===6){
     blow(g,169,91,a-.16,0,true);blow(g,182,76,a-.33,0);
    }
    if(ev.thunder&&a>.02&&a<.54)bolts(g,180,86,t,'#b88dff',3);
    if(ev.poison&&wound)halo(g,180,86,24,'#91ff37ca');
    amount(g,175,54,ev.damage,a*.83,ev.crit?'#ffe15c':'#fffbe5',ev.crit);
   }
   if(ev.enemyAct){
    if(ev.magic&&atk){
     const x=183-limit(foe*2.1)*128;
     halo(g,x,82,20,'#ff6614bc');spark(g,x,82,tint[1],4);
    }
    if(ev.hit){
     blow(g,55,85,b,1,true);amount(g,53,53,ev.hit,b*.91,'#ffb28c');
    }else if(!ev.evade)barrier(g,72,84,b*1.6);
   }
  }
  if(d.result==='won'){
   trail(g,174,85,tint[3],(dt-.49)*1.33,36,48);
   seal(g,55,112,29,'#ffca62',t,.16);
  }
 }

 // 窄屏把舞台卷出视口后，在标题位置保留小窗。返回山门与设置按钮仍是独立触点。
 function smallStage(scene,rect){
  const {mini,top,brand}=scene;
  const show=(innerWidth<=740||innerHeight<=530)&&rect.bottom<top.getBoundingClientRect().bottom+rect.height*.55;
  if(show){
   top.classList.add('watching');
   const room=top.querySelector('.row').getBoundingClientRect().left-brand.getBoundingClientRect().right;
   if(room>88){
    mini.style.left=(brand.offsetLeft+brand.offsetWidth+4)+'px';
    mini.hidden=false;return true;
   }
  }
  mini.hidden=true;top.classList.remove('watching');return false;
 }
 function frame(){
  stop();
  if(!scene||document.hidden||!scene.canvas.isConnected)return;
  const {g,canvas,host,kind,need}=scene,now=time();
  const playing=beat&&now-beat.at<1100;
  if(need.every(sheet)&&!Gallery.active()){
   const b=host.getBoundingClientRect();
   const watch=kind==='duel'&&smallStage(scene,b);
   if(watch||b.bottom>0&&b.top<innerHeight&&b.width){
    g.imageSmoothingEnabled=false;
    g.clearRect(0,0,canvas.width,canvas.height);
    const t=now/1000;
    if(kind==='duel')duel(g,t);
    else if(kind==='map')home(g,t);
    else if(kind==='stove')stove(g,t);
    else retreat(g,t,kind!=='life',kind==='success');
    canvas.hidden=false;
    if(watch)scene.zoom.drawImage(canvas,0,0);
   }
  }
  if(beat&&now-beat.at>1800)beat=null;
  alarm=setTimeout(()=>{raf=requestAnimationFrame(frame)},playing?17:kind==='map'?95:68);
 }
 function attach(host,kind,w,h,need){
  if(!host)return;
  const canvas=document.createElement('canvas');
  canvas.className='brush brush-'+kind;canvas.width=w;canvas.height=h;canvas.hidden=true;
  canvas.setAttribute('aria-hidden','true');
  const g=canvas.getContext('2d');if(!g)return;
  host.classList.add('inkStage');host.prepend(canvas);
  const start=beat?.kind==='break'?beat.at:time();
  scene={canvas,g,host,kind,need,start};
  if(kind==='duel'){
   const top=root.querySelector('header'),brand=top.querySelector('.brand');
   const mini=document.createElement('button');
   mini.className='watch';mini.hidden=true;mini.type='button';mini.setAttribute('aria-label','回到斗法画面');
   mini.addEventListener('click',()=>{root.querySelector('main.scroll').scrollTop=0;frame()});
   const copy=canvas.cloneNode();copy.removeAttribute('class');copy.hidden=false;mini.appendChild(copy);
   top.appendChild(mini);Object.assign(scene,{top,brand,mini,zoom:copy.getContext('2d')});
  }
  for(const key of need){
   if(images[key])continue;
   const img=new Image();
   images[key]=img;
   img.onerror=()=>{delete images[key];if(scene?.need.includes(key)){scene.canvas.hidden=true;stop()}};
   img.src=PIXEL_DATA[key];
  }
  frame();
 }
 function mount(){
  stop();scene=null;
  if(!enabled())return;
  if(panel==='brew')attach(root.querySelector('.doseStock'),'stove',64,64,['rites']);
  else if(panel==='event'&&p?.events[0]?.type==='result'&&/^BR\d+$/.test(p.lastPicture)){
   attach(root.querySelector('.event .inside>.artFrame'),p.events[0].ids[0]?'success':'failure',240,134,['actors','stage']);
  }else if(!panel){
   if(page==='map')attach(root.querySelector('.world'),'map',540,390,['rites']);
   else if(p?.duel)attach(root.querySelector('.fight .arenaArt>.artFrame'),'duel',240,134,['actors','stage','beasts','rites']);
   else if(page==='life')attach(root.querySelector('.panorama .viewPlace'),'life',240,106,['actors']);
  }
 }
 function toggle(){
  S.motion=!enabled();beat=null;
  toast(S.motion?'已开启动画。':'已切换为静态画面。');
 }
 document.addEventListener('visibilitychange',frame);
 media.addEventListener?.('change',()=>{if(S.motion==null)render()});
 return {enabled,toggle,play,help,mount,burst};
})();
