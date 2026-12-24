// 只在平衡模拟与自动化测试中使用。模拟读过规则的玩家，按可见信息选招。
function chooseTactic(q,plan=0){
 // 重试时多看一步，给下一轮留出接招的目标和资源。
 if(plan===1){
  let top=-Infinity,choice;
  for(let b=0;b<3;b++)for(let k=0;k<3;k++)for(let w=0;w<3;w++){
   const action=[b,k,q.ally>0&&q.goals[b]>4,w];
   const u={...q,goals:q.goals.slice()};
   if(!landMove(u,...action)||u.phase===3)continue;
   if(u.phase===1)return action;
   const v={...u,goals:u.goals.slice()};
   landMove(v,...chooseTactic(u,0));
   const score=(sumBy(q.goals)-sumBy(v.goals))*10+(v.marks-q.marks)*70+
    (q.goals[b]+v.power)*.6-v.danger*3+(v.phase===1?200:v.phase===3?-200:0);
   if(score>top){top=score;choice=action}
  }
  if(choice)return choice;
 }
 let top=-Infinity,action;
 const work=q.i===1||q.i===5;
 const need=needsTask(q);
 const prepare=[-1,0,1,2,2,0,0,0,2,2,1,1][q.i];
 const lead=combo(q,1)?.[1];
 for(let b=0;b<3;b++)for(let k=0;k<3;k++)for(let w=0;w<3;w++){
  const a=q.ally>0&&q.goals[b]>4,m=movePlan(q,b,k,a,w);
  if(!m.ok)continue;
  const mark=need&&m.task;
  let start=need&&k===prepare;
  if(q.i===3)start=need&&b!==q.prevLane&&b!==q.before&&k!==0;
  if(q.i===8)start=need&&q.turn%2===1&&k===2;
  const fuel=work?0:Math.min(4,m.next);
  const available=work||[4,6].includes(q.i)?true:m.next>=([7,3].includes(q.i)?1:3);
  const value=m.step*10+q.goals[b]*.48+fuel*(plan?2:3)
    -(a?2:0)+(lead===k?6:0)+(mark?(plan?75:45):start&&available?(plan?40:22):0)
    -(m.danger===5?999:m.danger*2+Number(m.danger===4)*5);
  if(value>top){top=value;action=[b,k,a,w]}
 }
 if(!action)throw Error('没有可用招式');
 return action;
}
module.exports=chooseTactic;
