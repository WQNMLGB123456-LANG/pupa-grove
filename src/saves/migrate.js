function initializeRound(state){
 state.price=Object.fromEntries(Object.keys(SP).map(k=>[k,Number.isFinite(state.price?.[k])?state.price[k]:100]));
 for(const b of [...state.list,...state.archive]){
   if(!b.talent)b.talent=traits[(b.id-1)%traits.length];
   b.genes.h??='NN';b.genes.p??='NN';
   b.line??=[0,'月牙','日轮','山纹','星芒','日轮','叶脉','双环'][b.id]||'';
   b.fromTrait??='迁入记录';b.origin??='迁入';
 }
 state.league??=newLeague(1,1+Math.floor((state.time+1)/2));state.medals??=[];
 state.disc??={sp:[],talents:[],lines:[]};
 for(const b of [...state.list,...state.archive])if(adult(b))discover(b,state);
 state.outing=null;
 return state
}
function boot(){
 if(!S)try{S=JSON.parse(localStorage.getItem(KEY))}catch{}
 if(!S||!Array.isArray(S.list))first();initializeRound(S);startMarket(S)
}
function validateLeague(s){
 const l=s.league;
 if(![s.disc?.sp,s.disc?.talents,s.disc?.lines].every(v=>Array.isArray(v)&&v.every(n=>typeof n==='string'))||s.disc.sp.some(sp=>!Object.hasOwn(SP,sp))||s.disc.talents.some(t=>!allTraits.includes(t))||s.disc.lines.some(x=>!LINES.includes(x)))throw Error();
 if(!l||!['no','start','rung','caught','best','broods','fledged','exotic','earned','coolDay','eventDay'].every(k=>Number.isSafeInteger(l[k]))||l.start<1||l.start>Math.floor((s.time+1)/2)+1||l.rung<0||l.rung>9||!Array.isArray(l.wins)||!Array.isArray(l.taken)||!l.taken.every(n=>Number.isSafeInteger(n)&&n>=0&&n<6)||l.wins.length!==l.rung||!Array.isArray(s.medals))throw Error();
 for(const m of [...l.wins,...s.medals]){
  if(!Number.isSafeInteger(m.id)||!Object.hasOwn(SP,m.sp)||!Number.isSafeInteger(m.day)||typeof m.name!=='string')throw Error()
 }
 if(!s.medals.every(m=>Number.isSafeInteger(m.no)&&Number.isFinite(m.mm)&&allTraits.includes(m.talent)&&['',...LINES].includes(m.line)))throw Error();
 for(const b of [...s.list,...s.archive]){
  if(b.lineParent!==undefined&&!Number.isSafeInteger(b.lineParent))throw Error();
  if(!Number.isSafeInteger(b.gen)||b.gen<0||b.gen>999999||!Number.isSafeInteger(b.variant)||b.variant<0||b.variant>6||b.prog<0||b.prog>20)throw Error();
  if(b.age<0||b.age>5000||b.weight<0||b.weight>10000)throw Error()
 }
}
