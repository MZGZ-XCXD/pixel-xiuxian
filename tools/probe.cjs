'use strict';
// 固定命格和装备，对照新档、剑道修习、百世传承。外部种子只决定战斗判定。
const fs=require('node:fs'),assert=require('node:assert/strict');
const code=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function probe(){
 const data=[];
 for(const [n,xp] of [[0,0],[1,0],[5,40],[16,120],[50,280],[100,480],[400,480]]){
  S=fresh(0);S.count=n;p=null;const g=Growth.get();g.xp[3]=xp;
  draft();Object.assign(S.draft,{rolls:[[0,75,80,60]],choice:0,traits:[2,6,7],blood:0});begin();
  const stats=Arts.stats();
  const fight=(id,auto)=>{
   let hits=0,first=0,won=0,rounds=0;
   for(let seed=0;seed<200;seed++){
    Arts.start(id);const d=p.duel;d.seed=10000+seed;
    first+=Arts.plan(d,0).dmg;
    while(!d.result){assert(Arts.act(d,auto?Arts.auto(d):0));hits++}
    if(d.result==='won'){won++;rounds+=d.round-1}
    p.duel=null;
   }
   return [won,+(first/200).toFixed(3),+(hits/200).toFixed(3),won?+(rounds/won).toFixed(3):null];
  };
  data.push({life:n+1,sword:xp/8,hp:stats.hp,atk:stats.atk,stone:fight(9,false),beast:fight(4,true)});
 }
 return data;
}
const out=Function('assert',code+'\nreturn ('+probe.toString()+')()')(assert);
assert(out.every((v,i)=>!i||v.hp>out[i-1].hp));
console.log(JSON.stringify(out));
