'use strict';
const assert=require('node:assert/strict');
module.exports=async page=>{
 const run=s=>page.evaluate(s),click=key=>page.locator('[data-a="'+key+'"]').last().click({timeout:9000});
 const viewport=page.viewportSize();
 const state="JSON.stringify([page,panel,tab,idx,p?.events,p?.duel,p?.age,guide.active(),lands().job?.turn])";
 if(page.url().startsWith('file:')){
  const result=await page.evaluate(async()=>{
   const ids=Object.keys(PAINTINGS),box=document.createElement('div');
   box.style.cssText='position:fixed;top:0;left:0;width:300px;opacity:0;pointer-events:none';
   box.inert=true;document.body.appendChild(box);
   try{
    box.innerHTML=ids.map(id=>Gallery.image(id,id)).join('');
    const list=Array.from(box.querySelectorAll('img'));
    await Promise.all(list.map(im=>im.decode()));
    return [list.length,list.filter(im=>{
     const r=im.getBoundingClientRect();
     return r.width<1||im.naturalWidth!==+im.getAttribute('width')||
      im.naturalHeight!==+im.getAttribute('height')||getComputedStyle(im).objectFit!=='contain'||
      Math.abs(r.height-r.width*im.naturalHeight/im.naturalWidth)>1;
    }).map(i=>[i.alt,i.naturalWidth,i.naturalHeight])];
   }finally{box.remove()}
  });
  assert.deepEqual(result,[201,[]]);
 }
 let count=0;
 const view=async(sel,escape=false)=>{
  const source=page.locator(sel).first();
  await source.scrollIntoViewIfNeeded({timeout:8000});
  const before=await run(state),name=await source.getAttribute('data-art');
  const ratio=await source.evaluate(async el=>{
   const im=el.querySelector('img');
   if(im)await im.decode();
   const r=(im||el).getBoundingClientRect(),q=im?im.naturalWidth/im.naturalHeight:+el.dataset.ratio;
   if(r.width<1||Math.abs(r.width/q-r.height)>1.5)throw Error(el.className+' '+[r.width,r.height,q]);
   return q;
  });
  await source.click({timeout:8500});
  const dialog=page.locator('dialog.artViewer[open]');
  assert.equal(await dialog.locator('h2').textContent(),name);
  const dimensions=await dialog.evaluate(async dlg=>{
   const pane=dlg.querySelector('.artPane'),art=pane.firstElementChild;
   if(art.decode)await art.decode();
   else if(getComputedStyle(art).backgroundImage==='none')throw Error('立绘丢失');
   const r=art.getBoundingClientRect(),box=pane.getBoundingClientRect();
   if(r.left<box.left-1||r.top<box.top-1||r.right>box.right+1||r.bottom>box.bottom+1||
     r.width<=0||r.height<=0||box.bottom>innerHeight+1||box.right>innerWidth+1)throw Error('图片超出视口 '+art.alt);
   return [r.width,r.height];
  });
  assert(Math.abs(dimensions[0]/ratio-dimensions[1])<2,sel);
  await dialog.locator('.scaleArt').click();
  assert(await dialog.locator('.artPane').evaluate(el=>el.scrollWidth>el.clientWidth||el.scrollHeight>el.clientHeight),sel);
  await dialog.locator('.scaleArt').click();
  if(escape)await page.keyboard.press('Escape');else await dialog.locator('[data-a=close]').click();
  await dialog.waitFor({state:'detached'});
  assert.equal(await run(state),before,sel+' 看图不应推进进度');count++;
 };
 await run("guide.skip();S=fresh();p=null;gotoMap();command('review')");
 await page.setViewportSize({width:390,height:844});
 await view('.guideArt',true);
 await run("guide.skip();S.tips=['*'];build(7);render(true)");
 await view('.mapPeek');await click('academy');await view('.hallsky .artFrame');await view('.apprentice');
 await run("gotoMap();command('depart');S.draft.traits=S.draft.offers.slice(0,3);command('begin')");
 await view('.bio .face');await view('.panorama .artFrame');
 await click('break');await view('.break .artFrame',true);await click('close');
 for(const key of ['xstudy','xforge','xclans']){await click(key);await view('.arenaArt .artFrame');await click('xback')}
 await page.setViewportSize({width:568,height:320});
 await click('rAtlas');await view('.roadhero .artFrame');await view('.routeTile .artFrame');
 await click('rRegion:0');await view('.sectionPic .artFrame');await click('rTake:0');await view('.landScene .artFrame');await click('rLife');
 await page.setViewportSize({width:1280,height:800});
 await run("S.book.cg=[0,6];command('tab:cg')");
 await view('.book .cg');await view('.book .scene');
 await click('tab:pictures');await view('.book .artFrame');await click('close');
 await run("queue('trial',0);render(true)");await view('.event .artFrame',true);
 assert(await run("panel==='event'&&!!root.querySelector('[data-a=\"choose:0\"]')"));
 await page.setViewportSize(viewport);
 console.log('Gallery OK.',count,'views, ratio, zoom, return, event pending.');
};
