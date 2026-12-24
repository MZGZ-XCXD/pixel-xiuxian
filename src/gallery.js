'use strict';
// 画卷独立于剧情弹窗。打开或关掉画卷不重绘所在页面，也不提交当前选择。
const Gallery=(()=>{
 let current=null;
 const active=()=>!!current?.open;
 const control=(title,cls,html,attrs='')=>'<button type="button" class="artOpen '+cls+'" data-art="'+esc(title)+'" aria-label="放大查看'+esc(title)+'" aria-haspopup="dialog" '+attrs+'>'+html+'</button>';
 function image(id,title,cls='',action='',lazy=false){
  const size=ART_SIZE[id];
  return control(title,'artFrame '+cls,'<img class="painting" alt="'+esc(title)+'" width="'+size[0]+'" height="'+size[1]+'" '+(lazy?'loading="lazy" ':'')+'src="'+PAINTINGS[id]+'">',action?'data-a="'+action+'"':'');
 }
 // 立绘和旧画卷共用图集。预览只展示玩家点到的那一格。
 const sheets={
  face:['faces',4,2,3/4],apprentice:['pupils',3,2,1],scene:['scenes',2,2,1672/941],
  cg:['cg',2,3,3],guideArt:['guide',1,1,1],mapPeek:['map',1,1,1672/941]
 };
 function tile(kind,i,title){
  const [file,cols,rows,ratio]=sheets[kind];
  const x=(i%cols)*100/Math.max(1,cols-1),y=Math.floor(i/cols)*100/Math.max(1,rows-1);
  return control(title,kind,'','data-ratio="'+ratio+'" style="--sheet:var(--'+file+');--scale:'+cols*100+'% '+rows*100+'%;--pos:'+x+'% '+y+'%;--ratio:'+ratio+'"');
 }
 function open(source){
  if(!source||active())return;
  const dialog=document.createElement('dialog'),title=source.dataset.art;
  current=dialog;
  const view=source.dataset.a;
  dialog.className='artViewer'+(view==='arenaView'||view==='place'?' '+view:'');
  dialog.setAttribute('aria-labelledby','artCaption');
  dialog.innerHTML='<div class="artBar"><h2 id="artCaption"></h2><button type="button" class="scaleArt" aria-pressed="false">放大</button><button type="button" data-a="close" aria-label="关闭画卷" autofocus>关闭</button></div><div class="inside artPane" tabindex="0"></div>';
  const pane=dialog.querySelector('.artPane'),scale=dialog.querySelector('.scaleArt'),close=dialog.querySelector('[data-a="close"]');
  dialog.querySelector('h2').textContent=title;
  const img=source.querySelector('img'),art=document.createElement(img?'img':'div');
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
   art.src=img.currentSrc||img.src;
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
 return {active,image,tile,open,close:()=>current?.close()};
})();
