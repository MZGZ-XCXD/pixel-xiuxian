'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync(file,'utf8').replace(/\r/g,'');
const loader=read('src/visits.js'),home='https://mzgz-xcxd.github.io/pixel-xiuxian/';
const detail='https://gityx.com/web/yuanchuang/1740.html';
function boot(href,options={}){
 const loads=[],listeners=[];
 const document={
  title:options.title||'一山百世 · 像素修仙人生',referrer:options.from||'',
  readyState:options.wait?'loading':'complete',
  querySelector:()=>options.inPage||loads[0],
  createElement:name=>({name,setAttribute(k,v){this[k]=v},remove(){this.removed=true}}),
  head:{appendChild(s){if(options.fails)throw Error('blocked');loads.push(s)}}
 };
 const window={__gityxTrackLoaded:options.loaded,addEventListener(k,fn,args){
  assert.equal(k,'load');assert.equal(args.once,true);listeners.push(fn);
 }};
 const ctx=vm.createContext({URL,document,location:{href},navigator:{webdriver:options.automation},window});
 // 重复注入入口时也只能创建一份统计脚本。
 vm.runInContext(loader,ctx);vm.runInContext(loader,ctx);
 if(options.wait){assert.equal(loads.length,0);listeners.forEach(fn=>fn())}
 return loads;
}
test('直达、平台启动、正式备用域名均按已核对的作品归属加载一次',()=>{
 for(const [url,from] of [[home],[home+'index.html',home],[home+'?game=1740&gityx_uid=0&gityx_game_name=一山百世',detail],
  [home+'index.html?gityx_uid=123&game=1740','https://gityx.com/'],['https://pixel-xiuxian.g8hh.com.cn/']]){
  const entries=boot(url,{from,wait:true});
  assert.equal(entries.length,1,url);
  const [script]=entries;
  assert.equal(script.src,'https://gityx.com/static/track/gityx-track.js');
  assert.equal(script.async,true);assert.equal(script.referrerPolicy,'no-referrer');
  assert.equal(script['data-site'],'5484');assert.equal(script['data-game'],'1740');
  assert.equal(script['data-game-name'],'一山百世');assert.equal(script['data-uid'],undefined);
  assert.equal(script['data-heartbeat'],undefined);
 }
});
test('平台已注入时复用，统计被拦截时不抛出异常',()=>{
 for(const opts of [{inPage:true},{loaded:true},{fails:true}])assert.equal(boot(home,opts).length,0);
 const [s]=boot(home);s.onerror();assert.ok(s.removed);
});
test('本机、预览、自动测试、错误归属和含私人信息的入口都不加载',()=>{
 for(const url of ['file:///test/index.html','http://localhost/','https://example.test/pixel-xiuxian/',
  home.replace('https:','http:'),home+'dev/',home+'?game=5484',home+'?game=1740&game=1',
  home+'?gityx_uid=secret',home+'?game_name=private',home+'?save=private',home+'#private',
  home.replace('https://','https://user:secret@')])assert.equal(boot(url).length,0,url);
 for(const opts of [{automation:true},{title:'私人备注'},{from:detail+'?token=hidden'},
  {from:'https://example.test/my/private/value'},{from:home+'#save'},{from:'invalid'}]){
  assert.equal(boot(home,opts).length,0);
 }
});
test('生成的网页只含一份入口，单文件不含统计加载器',()=>{
 assert.equal(read('index.html').split(loader).length,2);
 const file='dist/pixel-xiuxian.html';
 if(fs.existsSync(file))assert.doesNotMatch(read(file),/gityx-track|loadVisits|data-site|gityx_uid|track\/report/i);
});
