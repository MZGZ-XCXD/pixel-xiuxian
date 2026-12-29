'use strict';
// 固定角色的功法、属性和首领种子，在不动玩家存档的情况下复测装备与剑修天赋。
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=['content','engine','arts','realms','growth','paths'].map(f=>fs.readFileSync('src/'+f+'.js','utf8')).join('\n');
function simulate(){
 const table=[];
 for(const rank of [24,32]){
  for(const mode of [0,1,2]){
   S=fresh(0);p=null;build(7);draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
   Object.assign(p,{traits:mode===2?[20,44,59]:[3,5,7],rank,apt:60,wit:60,luck:60,root:1,spells:[0],school:0});
   const a=Arts.sheet();
   if(mode){
    a.slots=[0,1];
    a.bag=[
     {kind:2,quality:5,lv:2,mod:0,lines:[[0,60],[9,60],[11,60],[4,60]]},
     {kind:6,quality:5,lv:2,mod:1,lines:[[1,60],[8,60],[7,60],[5,60]]}
    ];
   }
   assert(Arts.valid(p));
   for(const diff of [0,2]){
    const turns=[];
    for(let i=0;i<300;i++){
     assert(Growth.climb(3,diff));
     const d=p.duel;d.seed=13+i*777;
     while(!d.result)assert(Arts.act(d,Arts.auto(d)));
     if(d.result==='won')turns.push(d.round-1);
     p.duel=null;
    }
    const wins=turns.length;
    table.push({境界:rankName(rank),配装:['无装备','奔雷套','奔雷套与剑修天赋'][mode],难度:Growth.modes[diff],胜场:wins,总场次:300,胜局中位轮数:turns.sort((a,b)=>a-b)[wins>>1]??'—'});
   }
  }
 }
 console.table(table);
}
Function('assert',source+'\n('+simulate.toString()+')()')(assert);
