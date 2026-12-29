'use strict';
// 每一行对应一个动作，按帧号排列，不裁剪透明区，保留落脚点。
const sheets=[['actors',1408,450,8],['beasts',640,448,8],['rites',512,384,8],['stage',240,402,1],
 ['bodies',1408,1800,8],['aura',768,720,8],['armory',2048,2016,16],
 ['courtyard',640,768,8],['techniques',1280,1344,8],['heaven',1920,360,12],['omens',960,480,12]];
module.exports={sheets};
if(require.main===module){
 const {execFileSync}=require('node:child_process'),fs=require('node:fs');
 process.chdir(require('node:path').resolve(__dirname,'..'));
 const exe=process.env.ASEPRITE||'D:/Steam/steamapps/common/Aseprite/Aseprite.exe';
 for(const [key,w,h,cols] of sheets){
  const path='assets/pixel/'+key;
  // 人物只导出一份。bodies 为人物与双手，actors 只保留起手剑，换装时改绘 armory。
  const source=key==='bodies'?['--ignore-layer','Hilt and blade','assets/pixel/actors.aseprite']:
   key==='actors'?['--layer','Hilt and blade','--frame-range','0,23',path+'.aseprite']:[path+'.aseprite'];
  execFileSync(exe,['-b',...source,'--sheet-type','rows','--sheet-columns',String(cols),'--sheet',path+'.png'],{stdio:['ignore','ignore','inherit'],windowsHide:true});
  const data=fs.readFileSync(path+'.png');
  if(data.readUInt32BE(16)!==w||data.readUInt32BE(20)!==h)throw Error('请核对帧数和画布大小 '+path);
  console.log(key,w,h);
 }
}
