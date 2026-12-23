const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const read=f=>fs.readFileSync('src/'+f,'utf8').replace(/\r/g,''),page=read('shell.html');
const scripts=['content.js','engine.js','icons.js','ui.js'],version=read('content.js').match(/version:"([\d.]+)"/)[1];
fs.mkdirSync('dist',{recursive:true});
for(const offline of [false,true]){
 const variables=['map','cg','faces','scenes'].map(k=>{
  const path='assets/'+k+'.webp';
  return '--'+k+':url("'+(offline?'data:image/webp;base64,'+fs.readFileSync(path).toString('base64'):path+'?v='+version)+'");';
 }).join('');
 const css=':root{'+variables+'}\n'+read('style.css');
 const js=scripts.map(f=>offline?'<script>\n'+read(f)+'\n</script>':'<script src="src/'+f+'?v='+version+'"></script>').join('\n');
 const out=page.replace('/* STYLES */',()=>css).replace('<!-- SCRIPT -->',()=>js);
 const filename=offline?'dist/pixel-xiuxian.html':'index.html';
 fs.writeFileSync(filename,out);console.log(filename,version,Buffer.byteLength(out));
}