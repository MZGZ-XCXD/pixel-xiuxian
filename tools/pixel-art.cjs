'use strict';
// 每一行对应一个动作，按帧号排列，不裁剪透明区，保留落脚点。
const sheets=[['actors',640,768,8],['beasts',640,448,8],['rites',512,384,8],['stage',240,402,1]];
module.exports={sheets};
if(require.main===module){
 const {execFileSync}=require('node:child_process'),fs=require('node:fs');
 process.chdir(require('node:path').resolve(__dirname,'..'));
 const exe=process.env.ASEPRITE||'D:/Steam/steamapps/common/Aseprite/Aseprite.exe';
 for(const [key,w,h,cols] of sheets){
  const path='assets/pixel/'+key;
  execFileSync(exe,['-b',path+'.aseprite','--sheet-type','rows','--sheet-columns',String(cols),'--sheet',path+'.png'],{stdio:['ignore','ignore','inherit'],windowsHide:true});
  const data=fs.readFileSync(path+'.png');
  if(data.readUInt32BE(16)!==w||data.readUInt32BE(20)!==h)throw Error('请核对帧数和画布大小 '+path);
  console.log(key,w,h);
 }
}
