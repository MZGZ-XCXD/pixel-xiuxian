// 选招脚本只用于复测，不随游戏打包。每一步由正式关卡函数校验。
function expedition(q,count=()=>{}){
 let b=q.board;
 const go=(name,k=0)=>{
  if(q.phase)return;
  if(!World.play(q,name,k))throw Error('invalid '+[q.i,name,k]+' '+JSON.stringify(b));
  count();
 };
 const fight=()=>{
  for(let i=0;i<30&&p.duel&&!p.duel.result;i++){
   if(!Arts.act(p.duel,Arts.auto(p.duel)))throw Error('bad action');
   count();
  }
  if(!p.duel?.result)throw Error('duel stalled');
  Arts.settle();
 };
 switch(q.i){
  case 0:
   for(const [i,target] of b.stops.entries()){
    go('boat',i);
    const path=[ [0],[0,1],[0,1,2],[],[4],[4,5],[6],[6,7],[6,7,8] ][target];
    for(let v of path)go('row',v);
    go('rescue');
    if(target===7&&!b.hard&&(b.size>2||b.haulable))go('box');
    for(let v of [3,...path.slice(0,-1)].reverse())go('row',v);
    go('unload');
   }break;
  case 1:
   for(let k=0;k<9;k++)if(b.target[k])for(let i=0;i<4&&b.cells[k]!==b.target[k];i++)go('spin',k);
   go('drain');go('send');if(!q.phase){go('lever',1);go('send')}break;
  case 2:
   for(let j=0;j<4&&!q.phase;j++){
    go('buff',j?1:0);
    if(business(q.j)){for(let i=0;i<2;i++)go('spar',(b.key+b.stance+1)%3)}
    else{go('duel');fight()}
   }break;
  case 3:
   for(let j=0;j<b.years&&!q.phase;j++){
    if(j===0){go('crop',3);go('plant',1);go('plant',7)}
    const tiles=[0,6,2,8].filter(v=>v!==b.blight);
    const drug=b.blight===3?2:b.blight===0?6:0;
    go('crop',1);go('plant',drug);go('crop',0);
    for(let v of tiles.filter(v=>v!==drug))if(b.seeds)go('plant',v);
    if(b.seeds)go('plant',drug===2?5:3);
    go('season');
   }break;
  case 4:
   go('rope');while(!q.phase&&b.depth<b.deep){go('sink');if(b.depth===b.deep-1)go('pilot')}
   go('tow');while(!q.phase&&b.depth)go('rise');break;
  case 5:
   for(let m of b.tickets){
    for(let j=0;j<2;j++){
     while(b.cash<World.price(b,m))go('loan');
     go('buy',m);
    }
    go('deliver');
   }break;
  case 6:
   for(let i=2;i>=0;i--){go('contract',i);if(i===2)go('rewrite');go('offer');go('sign')}break;
  case 7:case 11:
   b.ids.forEach((n,j)=>{go('inspect',j)});
   b.ids.forEach((n,j)=>{go('who',j);go('assign',b.order.indexOf(n));if(q.i===7)go('port',b.dest.indexOf(n));else go('verify',Math.sign(b.votes[j])+1)});
   go('judge');break;
  case 8:
   go('unit',1);for(let j=0;j<6;j++)go('station',j);
   go('jade');
   for(let n=0;n<b.end;n++){
    go('unit',2);
    for(let j=0;j<6&&b.stock>0;j++)if(b.men[[0,3,1,4,2,5][j]]===1)go('station',[0,3,1,4,2,5][j]);
    for(let j=0;j<3;j++)go('tick',1);
   }break;
  case 9:
   for(let n=0;n<b.arrive&&!q.phase;n++){
    const line=World.drift(b);
    const order=b.life<=2?[3,5,1,0,4,2]:b.stars>=4?[5,3,1,0,4,2]:[1,0,2,5,3,4];
    const choice=order.find(v=>line.includes(v)),k=line.indexOf(choice);
    if(Math.abs(b.pos-k)>1){go('anchor',b.cloud.indexOf(choice));go('sail',b.lock)}else go('sail',k);
    if(!q.phase&&b.trade)go('parley',b.cash>=1?1:0);
   }break;
  case 10:
   go('hide');go('eye',0);
   for(let k=0;k<4;k++)for(let j=0;j<6&&World.future(b,k)!==b.goal[k];j++)go('star',k);
   go('launch');break;
 }
 if(!q.phase)throw Error('unfinished '+q.i+' '+JSON.stringify(b));
}
module.exports=expedition;
