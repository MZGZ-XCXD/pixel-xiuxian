const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const read=f=>fs.readFileSync('src/'+f,'utf8').replace(/\r/g,''),page=read('shell.html');
const scripts=['content.js','engine.js','arts.js','realms.js','growth.js','paths.js','icons.js','growth-ui.js','epilogue.js','gallery.js','pavilion.js','guide.js','adventure.js','motion.js','ui.js'],version=read('content.js').match(/version:"([\d.]+)"/)[1];
// 内部跟踪信息只留在仓库日志中。生成网页和离线文件前检查同一份游戏文案。
for(const file of [...scripts,'visits.js','shell.html','style.css','motion.css','pavilion.css','adventure.css','gallery.css','growth.css']){
 if(file.endsWith('.js'))new (require('node:vm').Script)(read(file),{filename:file});
 const internal=read(file).match(/\bPX[-－]\d+|关联问题|问题编号|存档(?:数据)?格式|调试信息|提交哈希|回归测试|模拟存档/i);
 if(internal)throw Error(file+' 含有开发记录「'+internal[0]+'」，请移至项目日志。');
}
// 在构建时读取 WebP 画布尺寸，图片未加载时也能给画面留足空间。
function canvasSize(file){
 const bytes=fs.readFileSync(file);
 switch(bytes.toString('ascii',12,16)){
  case 'VP8 ':return [bytes.readUInt16LE(26)&16383,bytes.readUInt16LE(28)&16383];
  case 'VP8L':return [(bytes.readUInt16LE(21)&16383)+1,(bytes.readUInt16LE(22)>>6)+(bytes[24]&15)*1024+1];
  case 'VP8X':return [bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1];
  default:throw Error('无法读取画卷尺寸 '+file);
 }
}
const previews=require('../assets/previews.json'),{createHash}=require('node:crypto');
function original(file){
 const hash=createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12);
 if(previews[file]?.[0]!==hash)throw Error('请先运行 node tools/previews.cjs 更新预览图 '+file);
 return file+'?v='+hash;
}
const embed=(file,offline)=>'data:image/webp;base64,'+(offline?fs.readFileSync(file).toString('base64'):previews[file][1]);
const storyFiles=fs.readdirSync('assets/story').filter(f=>f.endsWith('.webp'));
const sizes=Object.fromEntries(storyFiles.map(f=>[f.slice(0,-5),canvasSize('assets/story/'+f)]));
fs.mkdirSync('dist',{recursive:true});
for(const offline of [false,true]){
 const sheets={},thumbs={};
 const variables=['map','cg','faces','scenes','pupils','guide'].map(k=>{
  const path='assets/'+k+'.webp';
  if(!offline)sheets[k]=original(path);
  return '--'+k+':url("'+embed(path,offline)+'");';
 }).join('');
 const css=':root{'+variables+'}\n'+read('style.css')+'\n'+read('adventure.css')+'\n'+read('gallery.css')+'\n'+read('growth.css')+'\n'+read('pavilion.css')+'\n'+read('motion.css');
 const images=Object.fromEntries(storyFiles.map(f=>{
  const p='assets/story/'+f;
  const key=f.slice(0,-5);
  if(!offline)thumbs[key]=embed(p,false);
  return [key,offline?embed(p,true):original(p)];
 }));
 const pixels={};
 for(const [key,w,h] of require('./pixel-art.cjs').sheets){
  const path='assets/pixel/'+key+'.png',bytes=fs.readFileSync(path);
  if(bytes.readUInt32BE(16)!==w||bytes.readUInt32BE(20)!==h)throw Error('动画帧布局不符 '+key);
  pixels[key]=offline?'data:image/png;base64,'+bytes.toString('base64'):path+'?v='+version;
 }
 const js='<script>const PIXEL_DATA='+JSON.stringify(pixels)+',ART_SHEETS='+JSON.stringify(sheets)+',ART_PREVIEW='+JSON.stringify(thumbs)+',ART_SIZE='+JSON.stringify(sizes)+',PAINTINGS='+JSON.stringify(images)+'</script>\n'+scripts.map(f=>offline?'<script>\n'+read(f)+'\n</script>':'<script src="src/'+f+'?v='+version+'"></script>').join('\n');
 const visits=offline?'':'\n<script>\n'+read('visits.js')+'\n</script>';
 const out=page.replace('/* STYLES */',()=>css).replace('<!-- SCRIPT -->',()=>js+visits);
 const filename=offline?'dist/pixel-xiuxian.html':'index.html';
 fs.writeFileSync(filename,out);console.log(filename,version,Buffer.byteLength(out));
}
