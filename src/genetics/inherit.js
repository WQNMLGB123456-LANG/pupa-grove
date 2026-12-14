function traitOdds(a,b,mode=0){
 const blend=combo(a,b),same=a.talent===b.talent;
 const both=[a.talent,b.talent],hasElite=both.some(t=>elite.includes(t));
 const rates=both.map(t=>elite.includes(t)?15:hasElite?55:blend?32:same?40:35);
 let fused=blend?6:0;
 if(mode===3&&blend)fused+=12;
 if(mode===1||mode===2)rates[mode-1]+=12;
 const random=100-fused-rates[0]-rates[1];
 return {blend,rates,random,fused}
}
function drawTrait(a,b,mode=0,rng=Math.random){
 const rand=n=>Math.floor(rng()*n),pick=pool=>pool[rand(pool.length)];
 const {rates,blend,random,fused}=traitOdds(a,b,mode);
 let n=rand(100);if(n<fused)return {talent:blend,fromTrait:`融合 · ${a.talent} × ${b.talent}`};
 n-=fused;
 for(const [j,parent] of [a,b].entries()){
  if(n<rates[j])return {talent:parent.talent,fromTrait:'遗传自 #'+pad(parent.id)+' '+parent.name};n-=rates[j]
 }
 return {talent:pick(traits.filter(t=>![a.talent,b.talent].includes(t))),fromTrait:'个体随机 · 新特性'}
}
