// Relative growth curves for the game, normalized at the existing species
// and sex-specific length. These are art controls, not specimen measurements.
// The saved adult length already includes care, size genes and jaw potential.
// Applying the size genes again would double count their effect.
const proportion18=(()=>{
 const clip=(x,a,b)=>Math.min(b,Math.max(a,x));
 const round=x=>Math.round(x*10)/10;
 const groups={
  // Head, thorax, abdomen, arch, leg span, leg thickness, change in horn/jaw grade.
  stag:[.112,.059,.006,.032,.047,.117,.95],
  beetle:[.048,.069,.031,.056,.046,.119,1.01],
  flower:[.044,.049,.029,.047,.041,.093,.64],
  narrow:[.061,.048,.017,.038,.058,.083,0],
  round:[.026,.035,.051,.059,.031,.102,0],
  paddle:[.039,.036,.021,.028,.052,.098,0]
 };
 const plan={
  flat:'stag',saw:'stag',rain:'stag',giraffe:'stag',elk:'stag',metal:'stag',miyama:'stag',gold:'stag',
  rhino:'beetle',herc:'beetle',atlas:'beetle',trident:'beetle',granti:'beetle',elephant:'beetle',
  fork:'flower',goliath:'flower',sun:'flower',rose:'flower',bright:'flower',
  tiger:'narrow',rosalia:'narrow',jewel:'narrow',bomb:'narrow',lady:'round',diver:'paddle',frog:'paddle'
 };
 const range={rhino:1.39,herc:1.28,atlas:1.13,trident:1.18,metal:1.13,flat:.81,gold:.61,rain:.73};
 const reference=b=>SP[b.sp]?.base?.[Number(b.sex==='F')]||1;
 function read(b){
  const sp=b.sp,group=plan[sp]||'flower',male=b.sex==='M',base=reference(b);
  const ratio=Number.isFinite(b.mm)&&b.mm>0?b.mm/base:1;
  const t=clip((ratio-1)/.225,-1,1);
  // Smooth, monotonic saturation, including extreme legacy and auction sizes.
  const size=t*(1.36-.36*t*t);
  const [head,thorax,width,arch,leg,bulk,grade]=groups[group];
  const gene=(clip(b.jaw||5,1,9)-5)/4;
  const response=male?(range[sp]??grade):0;
  const d=clip(gene+response*size*(size<0?1:.74),sp==='rhino'?-2.08:-1.86,1.67);
  return {base,ratio,size,d,grade:clip((d+1)/2,0,1),group,
   head:1+size*head*(male?1:.52),chest:1+size*thorax*(male?1:.76),
   abdomen:1+size*width,arch:1+size*arch,leg:1+size*leg,bulk:1+size*bulk}
 }
 const examples=[['小型',.79],['中型',1],['大型',1.19]];
 function demo(b,index){
  const u=examples[index]||examples[1];
  return {...b,mm:round(reference(b)*u[1])}
 }
 return {read,examples,demo}
})();