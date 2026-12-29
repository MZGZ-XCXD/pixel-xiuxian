'use strict';
// 全部请求在临时浏览器上下文里用本地文件应答。可传入已下载的站长脚本快照检查实际请求体。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const home='https://mzgz-xcxd.github.io/pixel-xiuxian/',tracker='https://gityx.com/static/track/gityx-track.js';
const read=file=>fs.readFileSync(file,'utf8').replace(/\r/g,'');
const html=read('index.html'),loader=read('src/visits.js');
const snapshot=process.argv[2]?read(process.argv[2]):'window.mockVisit=true;';
const detail='https://gityx.com/web/yuanchuang/1740.html';
const platform='?gityx_uid=42&game=1740&gityx_game_name='+encodeURIComponent('一山百世');
async function check(browser,url,mode,referrer){
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await ctx.newPage(),errors=[],unexpected=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(10000);
 let count=0,release;
 const waiting=new Promise(resolve=>{release=resolve});
 try{
  await ctx.addInitScript(()=>{
   window.testReports=[];
   navigator.sendBeacon=(to,data)=>{window.testReports.push({to,data:JSON.parse(data)});return true};
   localStorage.setItem('other-game','PRIVATE_SAVE_CANARY');
  });
  // 只替换测试副本里加载器的环境参数，正常的自动化访问仍由 webdriver 拦截。
  const fixture=mode==='automation'?html:html.replace(loader,()=>'(navigator=>{'+loader+'})({webdriver:false});');
  await ctx.route('**/*',async route=>{
   const req=route.request(),u=new URL(req.url());
   if(req.isNavigationRequest())return route.fulfill({contentType:'text/html; charset=utf-8',body:fixture});
   if(u.href===tracker){
    count++;
    if(mode==='blocked')return route.abort();
    if(mode==='slow')await waiting;
    return route.fulfill({contentType:'application/javascript; charset=utf-8',body:snapshot});
   }
   const asset=u.pathname.replace(/^\/pixel-xiuxian\//,'');
   if(u.origin===new URL(url).origin&&/^(src|assets)\/[\w/.-]+\.(js|webp|png)$/.test(asset)){
    return route.fulfill({path:path.resolve(asset)});
   }
   if(u.pathname!=='/favicon.ico')unexpected.push(u.origin+u.pathname);
   return route.abort();
  });
  await ctx.setOffline(true);
  const requested=mode==='slow'||mode==='blocked'?page.waitForRequest(tracker):Promise.resolve();
  await Promise.all([page.goto(url,{referer:referrer,waitUntil:'load'}),requested]);
  const state=await page.evaluate(`(()=>{
   guide.skip();build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
   S.playSeconds=2345;save();render();return JSON.parse(localStorage.getItem(KEY)).playSeconds;
  })()`);
  assert.equal(state,2345);
  release();
  if(mode==='load'||mode==='slow'){
   await page.waitForFunction(()=>window.mockVisit||window.testReports.length>=2);
   const attrs=await page.locator('script[src*="/gityx-track.js"]').evaluateAll(ss=>ss.map(s=>[s.dataset.site,s.dataset.game,s.dataset.uid||'',s.async]));
   assert.deepEqual(attrs,[['5484','1740','',true]]);
   if(process.argv[2]){
    const reports=await page.evaluate(()=>window.testReports);
    assert.equal(reports.filter(x=>x.data.k===1).length,1);
    assert.ok(JSON.stringify(reports).includes('play_start'));
    for(const {to,data} of reports){
     assert.equal(to,'https://gityx.com/track/report.html');
     assert.equal(data.site,'5484');assert.equal(data.g,'1740');assert.equal(data.gn,'一山百世');
     assert.equal(data.uid,url.includes('gityx_uid=42')?42:0);
     assert.doesNotMatch(JSON.stringify(data),/PRIVATE_SAVE_CANARY|playSeconds|gityx_uid=|存档码/);
    }
   }
  }
  const expected=['load','blocked','slow'].includes(mode)?1:0;
  assert.equal(count,expected,url);
  await page.reload();
  assert.ok(await page.evaluate('p!==null && S.playSeconds>=2345'));
  if(expected)await page.waitForFunction(()=>document.readyState==='complete');
  await page.waitForLoadState('networkidle');
  assert.equal(count,2*expected);
  assert.deepEqual(errors,[]);assert.deepEqual(unexpected,[]);
  console.log(mode,url.includes('gityx_uid')?'平台启动':new URL(url).pathname,'OK');
 }finally{release();await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined,headless:true});
 try{
  for(const args of [[home,'load'],[home+'index.html','load'],[home+platform,'load',detail],
   [home,'blocked'],[home,'slow'],[home,'automation'],[home+'?save=private','skip'],
   [home,'skip',home+'?token=private'],['https://preview.test/pixel-xiuxian/','skip'],
   ['http://localhost/pixel-xiuxian/','skip']])await check(browser,...args);
  console.log(process.argv[2]?'本地快照上报字段已核对。':'模拟统计脚本已核对。','没有对外请求。');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack);process.exitCode=1});
