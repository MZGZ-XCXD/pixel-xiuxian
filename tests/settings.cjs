'use strict';
const assert=require('node:assert/strict');

module.exports=async function settings(page){
 const click=code=>page.locator('[data-a="'+code+'"]').last().click();
 const modal=page.locator('.modal');
 const internal=/PX[-－]\d+|关联问题|问题编号|存档格式|调试信息|提交哈希|回归测试|模拟存档/i;
 const version=await page.evaluate('D.version');
 if(await page.locator('#tour').count())await page.locator('[data-guide="stop"]').click();
 await click('options');
 const text=await modal.innerText();
 assert(!internal.test(text));assert(text.includes('当前版本 v'+version));
 assert.equal(await page.innerText('#groupNumber'),'1126911018');
 for(const part of ['游戏攻略','分享的存档','作者','答疑','更新游戏','清空存档'])assert(text.includes(part));
 assert(await page.locator('.playerGroup').isVisible());
 // 只检查复制内容，不动测试机原来的剪贴板。
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
   writeText:async n=>{window.copiedGroup=n}
  }});
 });
 await click('copyGroup');assert.equal(await page.evaluate('window.copiedGroup'),'1126911018');
 await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('denied')}});
 await click('copyGroup');
 assert.equal(await page.evaluate('window.getSelection().toString()'),'1126911018');
 await page.evaluate(()=>{delete navigator.clipboard;delete window.copiedGroup;window.getSelection().removeAllRanges()});
 await click('updates');
 assert(!internal.test(await modal.innerText()));
 const notes=page.locator('.releaseNote');
 assert.equal(await notes.count(),await page.evaluate('D.news.length'));
 assert((await notes.first().innerText()).includes('v'+version));
 assert.equal(await notes.locator('time').count(),await notes.count());
 assert.equal(await notes.locator('.saveNote').count(),await notes.count());
 await click('options');await click('close');
 console.log('Settings OK. Group copy and fallback, player notes, version, no internal labels.');
};
