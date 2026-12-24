const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const read=f=>fs.readFileSync('src/'+f,'utf8').replace(/\r/g,''),page=read('shell.html');
const scripts=['content.js','engine.js','arts.js','realms.js','icons.js','guide.js','adventure.js','ui.js'],version=read('content.js').match(/version:"([\d.]+)"/)[1];
// 内部跟踪信息只留在仓库日志中。生成网页和离线文件前检查同一份游戏文案。
for(const file of [...scripts,'shell.html','style.css','adventure.css']){
 const internal=read(file).match(/\bPX[-－]\d+|关联问题|问题编号|存档(?:数据)?格式|调试信息|提交哈希|回归测试|模拟存档/i);
 if(internal)throw Error(file+' 含有开发记录「'+internal[0]+'」，请移至项目日志。');
}
fs.mkdirSync('dist',{recursive:true});
for(const offline of [false,true]){
 const variables=['map','cg','faces','scenes','pupils','guide'].map(k=>{
  const path='assets/'+k+'.webp';
  return '--'+k+':url("'+(offline?'data:image/webp;base64,'+fs.readFileSync(path).toString('base64'):path+'?v='+version)+'");';
 }).join('');
 const css=':root{'+variables+'}\n'+read('style.css')+'\n'+read('adventure.css');
 const images=Object.fromEntries(fs.readdirSync('assets/story').filter(f=>f.endsWith('.webp')).map(f=>{
  const p='assets/story/'+f;
  return [f.slice(0,-5),offline?'data:image/webp;base64,'+fs.readFileSync(p).toString('base64'):p+'?v='+version];
 }));
 const js='<script>const PAINTINGS='+JSON.stringify(images)+'</script>\n'+scripts.map(f=>offline?'<script>\n'+read(f)+'\n</script>':'<script src="src/'+f+'?v='+version+'"></script>').join('\n');
 const out=page.replace('/* STYLES */',()=>css).replace('<!-- SCRIPT -->',()=>js);
 const filename=offline?'dist/pixel-xiuxian.html':'index.html';
 fs.writeFileSync(filename,out);console.log(filename,version,Buffer.byteLength(out));
}
