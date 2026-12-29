'use strict';
// 专测仍在进行中的 v0.7 存档。新十二域见 adventure.test.cjs。
const fs=require('node:fs'),assert=require('node:assert/strict');
const choose=require('./tactics.cjs');
const code=['content','engine','arts','realms','growth','paths'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const ui=fs.readFileSync('src/ui.js','utf8');
const hand=ui.slice(ui.indexOf('function resetHand(q)'),ui.indexOf('const picName=id'));
function batch(n){
 draft();S.draft.traits=S.draft.offers.slice(0,3);begin();p.gift=-1;p.school=-1;p.age=1000;
 const results=[];
 for(let i=0;i<12;i++){
  const res={地名:D.maps[i].name,场数:0,默认:0,只用第三招:0,只点首招:0,随机:0,选招:0,再试通过:0,大捷:0,稳胜:0,险胜:0,失手:0,缺要诀:0,行动:0};
  const failed={};
  for(const j of [0,1,6,12,17])for(let r=0;r<n;r++){
   const z=area(i),warm=j===0;
   z.n=warm?[0,0,0,0,0,0]:j===1?[1,0,1,0,0,0]:[4,4,5,5,6,6];
   z.lv=warm?0:j===1?1:j===12?9:4;
   z.relic=Number(z.lv>=3)+Number(z.lv>=8);
   const stage=j===17?0:r%roundCount({j});
   const initial={i,j,stage,seed:(r*7919+13+i*2741)%1000000,part:0,tier:0,started:0,vote:stage?r%2:-1,score:0};
   legacyRound(initial);res.场数++;
   const play=mode=>{
    let roll=initial.seed+1;
    const rand=()=>{roll=(Math.imul(1664525,roll)+1013904223)>>>0;return roll%3};
    const q={...initial,goals:initial.goals.slice()};
    lands()[business(j)?'camp':'job']=q;
    while(!q.phase){
     resetHand(q);
     let action=mode<2?chooseTactic(q,mode):[routeIndex,mode===2?routeStyle:mode===3?2:0,false,0];
     if(mode===5){
      do{action=[rand(),rand(),false,rand()]}while(!movePlan(q,...action).ok);
     }
     if(!landMove(q,...action)){assert(mode>1);break}
    }
    return q;
   };
   res.默认+=Number(play(2).phase===1);
   res.只用第三招+=Number(play(3).phase===1);
   res.只点首招+=Number(play(4).phase===1);
   res.随机+=Number(play(5).phase===1);
   const q=play(0);res.行动+=q.turn;
   if(q.phase===1){res.选招++;res[gradeNames[roundGrade(q)]]++}
   else{
    res.失手++;res.缺要诀+=Number(needsTask(q));
    if(play(1).phase===1)res.再试通过++;
    else failed[j]=(failed[j]||0)+1;
   }
  }
  res.行动=+(res.行动/res.场数).toFixed(1);
  res.两次未过=JSON.stringify(failed);
  results.push(res);
 }
 console.table(results);
 return results;
}
const rows=Function('assert','n',code+'\nlet routeIndex,routeStyle,roadAid,roadWay;\n'+hand+'\n'+choose.toString()+'\n'+batch.toString()+'\nreturn batch(n)')(assert,Number(process.argv[2]||100));
console.log(JSON.stringify(Object.fromEntries(Object.keys(rows[0]).filter(k=>typeof rows[0][k]==='number'&&k!=='行动').map(k=>[k,rows.reduce((a,b)=>a+b[k],0)]))));
assert(rows.every(r=>r.默认===0&&r.只用第三招===0&&r.只点首招===0&&r.选招/r.场数>=.9));
