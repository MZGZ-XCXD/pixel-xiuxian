'use strict';
// 只有更新原画时才需要运行。日常打包直接读入预览，不依赖图像处理库。
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),{createHash}=require('node:crypto');
process.chdir(path.join(__dirname,'..'));
(async()=>{
 const files=['','story/'].flatMap(dir=>fs.readdirSync('assets/'+dir).filter(f=>f.endsWith('.webp')).map(f=>'assets/'+dir+f));
 const previews={};
 for(const file of files){
  const bytes=fs.readFileSync(file),story=file.startsWith('assets/story/');
  const mini=await sharp(bytes).resize({width:story?88:file==='assets/map.webp'?384:240,withoutEnlargement:true}).webp({quality:story?36:46}).toBuffer();
  previews[file]=[createHash('sha256').update(bytes).digest('hex').slice(0,12),mini.toString('base64')];
 }
 fs.writeFileSync('assets/previews.json',JSON.stringify(previews,null,1)+'\n');
 console.log(files.length,'images',fs.statSync('assets/previews.json').size,'bytes');
})().catch(e=>{console.error(e);process.exitCode=1});
