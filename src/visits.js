// 仅随正式网页入口构建。游戏启动和存档均不依赖统计服务。
(()=>{
 const pages=new Set([
  'https://mzgz-xcxd.github.io/pixel-xiuxian/',
  'https://mzgz-xcxd.github.io/pixel-xiuxian/index.html',
  'https://pixel-xiuxian.g8hh.com.cn/',
  'https://pixel-xiuxian.g8hh.com.cn/index.html'
 ]);
 // 统计服务会读取完整地址、来源和标题。只接受公开入口和平台已知的参数。
 function gameURL(url){
  if(!pages.has(url.origin+url.pathname)||url.username||url.password||url.hash)return false;
  const seen=new Set();
  for(const [key,value] of url.searchParams){
   if(seen.has(key))return false;
   seen.add(key);
   if(key==='game'||key==='gid'){if(value!=='1740')return false}
   else if(key==='gityx_game_name'||key==='game_name'){if(value!=='一山百世')return false}
   else if(key!=='gityx_uid'||!/^\d{1,12}$/.test(value))return false;
  }
  return true;
 }
 function publicSource(source){
  if(!source)return true;
  const url=new URL(source);
  return gameURL(url)||source==='https://gityx.com/web/yuanchuang/1740.html'||
   (url.protocol==='https:'&&source===url.origin+'/');
 }
 function loadVisits(){
  try{
   if(navigator.webdriver||window.__gityxTrackLoaded||window.gityxTrack||
      document.querySelector('script[src*="/gityx-track.js"]'))return;
   const url=new URL(location.href);
   if(!gameURL(url)||!publicSource(document.referrer)||document.title!=='一山百世 · 像素修仙人生')return;
   const script=document.createElement('script');
   script.async=true;
   script.referrerPolicy='no-referrer';
   script.src='https://gityx.com/static/track/gityx-track.js';
   script.setAttribute('data-site','5484');
   script.setAttribute('data-game',url.searchParams.get('game')||url.searchParams.get('gid')||'1740');
   script.setAttribute('data-game-name','一山百世');
   script.onerror=()=>script.remove();
   document.head.appendChild(script);
  }catch{
   // 拦截第三方脚本的浏览器仍可正常游戏。
  }
 }
 if(document.readyState==='complete')loadVisits();
 else window.addEventListener('load',loadVisits,{once:true});
})();
