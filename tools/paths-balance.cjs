'use strict';
// 固定 6 处秘境、四种境界及各流派，比较空手硬闯与带祝福配招。战斗调用实装的计划与结算。
const fs=require('node:fs'),assert=require('node:assert/strict');
const modules=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
function simulate(){
 let z=48237;
 Math.random=()=>((z=Math.imul(z,1664525)+1013904223>>>0)/4294967296);
 draft();S.draft.traits=S.draft.offers.slice(0,3);begin();
 p.traits=[];p.root=p.blood=0;p.apt=p.wit=p.luck=55;
 const x=Paths.life(),a=Arts.sheet(),rows=[];
 for(const rank of [1,5,13,29]){
  p.rank=rank;
  for(const style of ['硬闯','配招','祝福加配招']){
   const wins=Paths.schools.map(()=>0),times=[];
   for(let j=0;j<8;j++){
    const list=indices(D.spells).filter(i=>i>=21&&Paths.path[i]===j);
    const q=rank<5?1:rank<13?2:rank<29?3:5;
    const book=list.filter(i=>D.spells[i][1]<=q).at(-1);
    p.spells=[book];a.main=-1;a.sub=[];a.bound=true;a.bar=[2,3,4,5,17,18];
    Arts.setManual(book,true);
    for(let id=0;id<6;id++)for(let seed=0;seed<samples;seed++){
     x.seed=seed*949+1;
     x.cave={id,step:4,buffs:style==='祝福加配招'?[2,1,0,1,0,0]:[0,0,0,0,0,0],loot:[0,0,0,0,0],phase:0,deep:true,rank};
     assert(Paths.route(5));
     const d=p.duel;
     while(!d.result)assert(Arts.act(d,style==='硬闯'?0:Arts.auto(d)));
     if(d.result==='won')wins[j]++;
     times.push(d.round-1);p.duel=null;
    }
   }
   const rate=n=>Math.round(n*1000/(6*samples))/10;
   rows.push({rank,style,win:rate(wins.reduce((a,b)=>a+b)/8),turns:times.sort((a,b)=>a-b)[times.length>>1],schools:wins.map(rate)});
  }
 }
 console.table(rows.map(({schools,...row})=>({...row,schools:schools.join('/')})));
}
const samples=Number(process.argv[2]||12);
Function('Math','assert','samples',modules+'\n('+simulate.toString()+')()')(Object.create(Math),assert,samples);
