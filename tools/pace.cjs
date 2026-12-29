'use strict';
// 直接运行游戏规则。固定随机种子，逐世保留成就、历代道痕、修习及建筑。
const simulate=require('./replay.cjs'),fs=require('node:fs');
const [route='train',sample='300',path]=process.argv.slice(2);
const n=Number(sample),lives=route==='half'?50:36;
if(!Number.isInteger(n)||n<1||!['train','build','none','half','risk','talents','herb','ceiling','paths'].includes(route))throw Error('node tools/pace.cjs train|build|none|half|risk|talents|herb|ceiling|paths [档数] [结果.json]');
const runs=Array.from({length:n},(_,i)=>simulate(Object.create(Math),i+1,{route,lives}));
const median=a=>a.sort((a,b)=>a-b)[Math.ceil(n/2)-1];
const pct=count=>+(100*count/n).toFixed(1);
const first=runs.map(a=>a.findIndex(r=>r.asc)+1);
const rows=Array.from({length:lives},(_,i)=>{
 const a=runs.map(x=>x[i]);
 return {世:i+1,修炼倍率:median(a.map(r=>r.rate))/100,服丹:median(a.map(r=>r.tonics)),延寿:median(a.map(r=>r.years)),加点:median(a.map(r=>r.stat)),境界序号:median(a.map(r=>r.rank)),元婴:pct(a.filter(r=>r.rank>=13).length),大乘:pct(a.filter(r=>r.rank>=29).length),当世飞升:pct(a.filter(r=>r.asc).length),已有飞升:pct(first.filter(j=>j&&j<=i+1).length)};
});
const summary={route,n,lives,first:median(first.map(j=>j||Infinity))||null,ascended:first.filter(Boolean).length};
if(!Number.isFinite(summary.first))summary.first=null;
console.log(JSON.stringify(summary));
if(path)fs.writeFileSync(path,JSON.stringify({summary,rows},null,2));
else console.table(rows);
