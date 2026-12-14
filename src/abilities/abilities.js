// Round-local memory belongs to the fighter, never the saved beetle.
function extraFightTrait(name){
 return ({
  守势:'架守类招式角力 +11。',
  破阵:'对手架守或蓄力时，角力 +11。',
  追击:'上回合推退对手后，这回合换招，角力 +10。',
  反扑:'上回合被推退至少 20 格，本回合猛推或钳制类招式角力 +13。',
  蓄锐:'带着蓄力出招时，除再次蓄力外，角力额外 +15。',
  后劲:'第 5 回合起，操作得分达到 9 时，角力 +12。',
  汲取:'赢下本轮角力时，吸取至多 10 点耐力，最多补到 100。',
  蛰伏:'回合末耐力首次降至 30 或以下，立刻回 35 耐力。',
  镜甲:'架守类招式得手时多推 12 格。每场首次架守落败时免退。',
  雷霆:'上回合发生位移后换招，角力 +4，得手后多推 4 格。',
  燎原:'操作得分连续达到 9 时，依次获得 +6、+10、+14 角力。上限 +14，失手清零。',
  月蚀:'专属技获胜时，吸取至多 20 点耐力，并封住对手下回合的专属技。'
 })[name]||traits10.describe(name)
}
function extraBoost(x,i,k,their,timing,behind,n,edge,boost,venue){
 const t=x.b.talent;
 const switched=x.lastMove!==undefined&&x.lastMove!==i;
 if(t==='守势'&&k===1)boost(11,t);
 if(t==='破阵'&&(their===1||their===4))boost(11,t);
 if(t==='追击'&&switched&&x.lastPush>0)boost(10,t);
 if(t==='反扑'&&x.lastPush<=-20&&(k===0||k===3))boost(13,t);
 if(t==='蓄锐'&&x.charged&&i!==4)boost(15,t);
 if(t==='后劲'&&n>=5&&timing>=9)boost(12,t);
 if(t==='雷霆'&&switched&&x.lastPush)boost(4,t);
 if(t==='燎原'){
  x.flame=timing>=9?Math.min(3,(x.flame||0)+1):0;
  if(x.flame)boost(2+x.flame*4,t)
 }
 traits10.boost(x,i,k,their,timing,behind,n,edge,boost,venue)
}
function extraResult({w,y,wm,ym,ws,ys,past,extra,amount,n,gap}){
 const winner=w.b.talent,loser=y.b.talent;
 function note(result,t,detail){
  result.entries.push(t+detail);extra.push(t+detail)
 }
 // Preserve push immunity from smoke and do not award a second advance on a blocked hit.
 if(amount>0&&winner==='镜甲'&&ws.k===1){
  amount+=12;note(ws,winner,'反震 +12')
 }
 if(amount>0&&winner==='雷霆'&&w.lastPush&&wm!==w.lastMove){
  amount+=4;note(ws,winner,'换招 +4')
 }
 amount=traits10.settle({w,y,wm,ym,ws,ys,past,amount,n,gap,note});
 if(amount>0&&loser==='镜甲'&&ys.k===1&&!y.mirrorUsed){
  y.mirrorUsed=true;amount=0;note(ys,loser,'免退')
 }
 if(winner==='汲取'||winner==='月蚀'&&wm===5){
  const drain=Math.min(winner==='月蚀'?20:10,100-w.stam,y.stam);
  if(drain>0){
   w.stam+=drain;y.stam-=drain;note(ws,winner,'吸耐 +'+drain)
  }
  if(winner==='月蚀'&&y.cd===0){
   y.cd=1;note(ws,winner,'封技')
  }
 }
 const actual=clamp(Math.min(amount,100-past));
 for(const [f,result,move,push] of [[w,ws,wm,actual],[y,ys,ym,-actual]]){
  traits10.end(f,result,note,push);
  if(f.b.talent==='蛰伏'&&!f.woken&&f.stam<=30){
   f.woken=true;f.stam+=35;note(result,'蛰伏','回耐 +35')
  }
  f.lastPush=push;f.lastMove=move
 }
 return amount
}
