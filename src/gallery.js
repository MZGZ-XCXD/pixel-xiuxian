'use strict';
// 画卷独立于剧情弹窗。打开或关掉画卷不重绘所在页面，也不提交当前选择。
const Gallery=(()=>{
 let current=null;
 // 原图请求独立于界面重绘。通过解码后再替换预览，慢网或请求失败都保留画面。
 const local=location.protocol==='file:',cache=new Map(),pending=new Set(),failed=new Set();
 const sheetKey=k=>'@'+k;
 const sourceFor=key=>key[0]==='@'?ART_SHEETS[key.slice(1)]:PAINTINGS[key];
 function show(key,src){
  cache.set(key,src);
  if(key[0]==='@')document.documentElement.style.setProperty('--'+key.slice(1),'url("'+src+'")');
  else for(const img of document.querySelectorAll('img[data-paint="'+key+'"]'))img.src=src;
  indicate(key);
 }
 function indicate(key){
  if(current?.dataset.key!==key)return;
  const button=current.querySelector('.artRetry');
  button.hidden=cache.has(key);button.disabled=!failed.has(key);
  button.textContent=failed.has(key)?'重试原图':'正在加载原图';
 }
 async function load(key,retry=false){
  const src=sourceFor(key);
  if(!src||cache.has(key)||pending.has(key)||failed.has(key)&&!retry)return;
  if(local){show(key,src);return}
  pending.add(key);failed.delete(key);indicate(key);
  for(let i=0;i<3;i++){
   if(i)await new Promise(r=>setTimeout(r,i*1200));
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);
   let url;
   try{
    const response=await fetch(src,{signal:controller.signal,cache:i?'reload':'default'});
    if(!response.ok)throw Error();
    url=URL.createObjectURL(await response.blob());
    const image=new Image();image.src=url;await image.decode();
    show(key,url);pending.delete(key);return;
   }catch{
    if(url)URL.revokeObjectURL(url);
   }finally{clearTimeout(timer)}
  }
  pending.delete(key);failed.add(key);indicate(key);
 }
 const lazy=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting&&e.target.isConnected){
   lazy.unobserve(e.target);load(e.target.dataset.paint);
  }
 },{rootMargin:'200px'}):null;
 function hydrate(){
  lazy?.disconnect();
  for(const img of document.querySelectorAll('img[data-paint]')){
   const key=img.dataset.paint;
   if(!cache.has(key)){
    if(lazy&&img.loading==='lazy')lazy.observe(img);else load(key);
   }
  }
 }
 window.addEventListener('online',()=>{for(const key of [...failed])load(key,true)});
 if(ART_SHEETS.map)load(sheetKey('map'));
 const active=()=>!!current?.open;
 const control=(title,cls,html,attrs='')=>'<button type="button" class="artOpen '+cls+'" data-art="'+esc(title)+'" aria-label="放大查看'+esc(title)+'" aria-haspopup="dialog" '+attrs+'>'+html+'</button>';
 function image(id,title,cls='',action='',lazy=false){
  const size=ART_SIZE[id],thumb=!local&&ART_PREVIEW[id];
  return control(title,'artFrame '+cls,'<img class="painting" alt="'+esc(title)+'" width="'+size[0]+'" height="'+size[1]+'" '+(lazy?'loading="lazy" ':'')+(thumb?'data-paint="'+id+'" ':'')+'src="'+(thumb?cache.get(id)||thumb:PAINTINGS[id])+'">',action?'data-a="'+action+'"':'');
 }
 // 立绘和旧画卷共用图集。预览只展示玩家点到的那一格。
 const sheets={
  face:['faces',4,2,3/4],apprentice:['pupils',3,2,1],scene:['scenes',2,2,1672/941],
  cg:['cg',2,3,3],guideArt:['guide',1,1,1],mapPeek:['map',1,1,1672/941]
 };
 function tile(kind,i,title){
  const [file,cols,rows,ratio]=sheets[kind];
  if(ART_SHEETS[file])load(sheetKey(file));
  const x=(i%cols)*100/Math.max(1,cols-1),y=Math.floor(i/cols)*100/Math.max(1,rows-1);
  return control(title,kind,'','data-file="'+file+'" data-ratio="'+ratio+'" style="--sheet:var(--'+file+');--scale:'+cols*100+'% '+rows*100+'%;--pos:'+x+'% '+y+'%;--ratio:'+ratio+'"');
 }
 function open(source){
  if(!source||active())return;
  const dialog=document.createElement('dialog'),title=source.dataset.art;
  current=dialog;
  const view=source.dataset.a;
  dialog.className='artViewer'+(view==='arenaView'||view==='place'?' '+view:'');
  dialog.setAttribute('aria-labelledby','artCaption');
  dialog.innerHTML='<div class="artBar"><h2 id="artCaption"></h2><button type="button" class="scaleArt" aria-pressed="false">放大</button><button type="button" data-a="close" aria-label="关闭画卷" autofocus>关闭</button></div><button type="button" class="artRetry" hidden></button><div class="inside artPane" tabindex="0"></div>';
  const pane=dialog.querySelector('.artPane'),scale=dialog.querySelector('.scaleArt'),close=dialog.querySelector('[data-a="close"]');
  dialog.querySelector('h2').textContent=title;
  const img=source.querySelector('img'),art=document.createElement(img?'img':'div');
  const key=img?.dataset.paint||(ART_SHEETS[source.dataset.file]&&sheetKey(source.dataset.file));
  if(key&&!cache.has(key)){
   dialog.dataset.key=key;dialog.querySelector('.artRetry').onclick=()=>load(key,true);
   if(img)art.dataset.paint=key;
   load(key,true);indicate(key);
  }
  let ratio=Number(source.dataset.ratio),zoom=false,drag=null,moved=false;
  function fit(){
   if(!dialog.open||!ratio)return;
   const w=Math.min(pane.clientWidth,pane.clientHeight*ratio)*(zoom?2:1);
   art.style.width=Math.floor(w)+'px';art.style.height=Math.floor(w/ratio)+'px';
   pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2;
   pane.scrollTop=(pane.scrollHeight-pane.clientHeight)/2;
  }
  if(img){
   art.alt=img.alt;
   ratio=Number(img.getAttribute('width'))/Number(img.getAttribute('height'));
   art.onload=()=>{ratio=art.naturalWidth/art.naturalHeight;fit()};
   art.src=cache.get(key)||img.src;
  }else{
   art.className='sheetView';
   art.setAttribute('role','img');art.setAttribute('aria-label',title);
   for(const key of ['--sheet','--scale','--pos'])art.style.setProperty(key,source.style.getPropertyValue(key));
  }
  pane.appendChild(art);
  const observer=new ResizeObserver(fit);
  function toggle(){
   zoom=!zoom;
   scale.textContent=zoom?'看全图':'放大';
   scale.setAttribute('aria-pressed',String(zoom));pane.classList.toggle('enlarged',zoom);
   fit();
  }
  scale.onclick=toggle;close.onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
   if(moved){moved=false;return}
   if(e.target===art)toggle();
   else if(e.target===pane||e.target===dialog)dialog.close();
  });
  art.draggable=false;
  pane.onpointerdown=e=>{
   moved=false;
   if(!zoom||e.pointerType!=='mouse'||e.button!==0||e.target!==art)return;
   drag=[e.clientX+pane.scrollLeft,e.clientY+pane.scrollTop];art.setPointerCapture(e.pointerId);
  };
  art.onpointermove=e=>{
   if(!drag)return;
   const x=drag[0]-e.clientX,y=drag[1]-e.clientY;
   if(!moved&&Math.hypot(x-pane.scrollLeft,y-pane.scrollTop)<4)return;
   moved=true;pane.scrollLeft=x;pane.scrollTop=y;
  };
  art.onlostpointercapture=()=>{drag=null};
  dialog.addEventListener('close',()=>{
   observer.disconnect();dialog.remove();
   if(current===dialog)current=null;
  },{once:true});
  document.body.appendChild(dialog);dialog.showModal();fit();observer.observe(pane);
 }
 return {active,image,tile,open,hydrate,close:()=>current?.close()};
})();
