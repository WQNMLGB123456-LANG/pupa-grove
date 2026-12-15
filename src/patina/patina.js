// Presentation-only traits. Age is measured in adult days. A rapid visual
// transition after eclosion avoids keeping long-lived animals pale for months.
const patina19=(()=>{
 const unit=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{const k=unit(x);return k*k*(3-2*k)};
 const hard=life=>Math.min(5,Math.max(1,life*.055));
 const titles=['初羽','成熟','久战','暮年'];
 function read(b){
  const life=b.life8>0?b.life8:SP[b.sp]?.age||100;
  const days=Number.isFinite(b.age)?Math.max(0,b.age):life*.38;
  const age=unit(days/life),fresh=1-smooth(days/hard(life)),old=smooth((age-.68)/.32);
  const count=Math.max(0,(b.wins||0)+(b.loss||0));
  const marks=Array.isArray(b.scars17)?b.scars17.length:0;
  const scars=unit(.77*(1-Math.exp(-count/7))+.12*marks);
  const seed=(Math.imul((b.id||0)+7,2654435761)^Math.imul((b.variant||0)+1,2246822519)^Math.imul((b.jaw||0)+11,3266489917))>>>0;
  const wear=unit(.21*age+.44*old+.59*scars);
  const pace=1-.32*fresh-.29*old-.04*scars;
  const stage=age>=.82?3:fresh>.035?0:scars>=.38?2:1;
  return {age,fresh,old,wear,scars,pace,seed,stage,title:titles[stage]}
 }
 function demo(b,n){
  const life=SP[b.sp].age||100;
  return {...b,life8:life,age:Math.floor(life*[0,.31,.55,.96][n]*2)/2,
   wins:n<2?0:10,loss:n<2?0:5,scars17:[]}
 }
 return {read,demo,titles,hard}
})();