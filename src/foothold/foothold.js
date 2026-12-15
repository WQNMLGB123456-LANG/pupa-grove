// Analytic ground shared by the arena mesh, support solver and IK. The
// falloff meets the existing bevel before the edge. Units are body half-lengths.
const foothold18=(()=>{
 const {sin,cos,hypot,min,max,abs,sqrt}=Math;
 const clamp=n=>max(0,min(1,n));
 function height(i,x,z){
  const r=x*x+z*z;
  if(r>=18.5||i===3)return 0;
  // Keep the unbroken portion of the playing surface symmetric about its
  // centre. A rematch with the competitors exchanged has no preferred side.
  const fade=clamp((18.5-r)/3.5);
  let y;
  switch(i){
   case 0:y=.0052*(1+.72*cos(8*z+.7*sin(2*x))+.28*cos(3*x));break;
   case 1:y=.012*(1+.55*cos(5*x+2*z)+.45*cos(7*z-3*x));break;
   case 2:y=.021*(1+.74*cos(5*z+1.08*sin(2*x))+.26*cos(5*x));break;
   case 4:y=.014*(1+cos(x*4.2)*cos(z*3.9));break;
   case 5:y=.009*(1+cos(x*3.65+.78*sin(4.9*z)));break;
   default:return 0
  }
  return fade*y
 }
 // Use the same sampled surfaces as the moving head and jaws. The overlap
 // query only accepts accessible upper surfaces. A claw cannot step up
 // through the underside of a beetle that has just been lifted.
 function brace(a,b,hit,t,force,dt){
  if(hit===null)return;
  for(const f of a.feet){
   if(f.n!==0)continue;
   let best=0,part;
   const pad=.029*a.r,ceiling=a.y+.089*a.r;
   for(const p of b.parts){
    const dx=p.x-f.x,dz=p.z-f.z,r=p.radius+pad;
    if(abs(dx)>r||abs(dz)>r)continue;
    const rr=r*r-dx*dx-dz*dz;
    if(rr<=0||p.y-r>max(a.y,f.y)+.034)continue;
    const top=p.y+sqrt(rr);
    if(top>ceiling||top<.028||top<=best)continue;
    part=p;best=top
   }
   // Smooth toe lift over a few solver steps. The substrate still carries
   // the foot until it reaches the upper surface and can transfer weight.
   const y=f.y,previous=f.padY??y;
   const actual=min(previous+.031*a.r,max(previous-.036*a.r,best));
   f.padY=max(y,actual);
   f.y=f.padY;
   if(!part||actual<best-.021||best<=y||!f.weight)continue;
   const rate=clamp((t-hit)*21)*clamp((best-y)/(.13*a.r));
   const load=min(f.weight*.62,5.2*a.mass)*rate;
   if(load<.003)continue;
   const k=min(.17,dt*21*rate);
   f.x+=max(-.011,min(.011,(part.x-f.x)*k));
   f.z+=max(-.011,min(.011,(part.z-f.z)*k));
   const damp=load*.32/max(.52,hypot(part.vx-a.vx,part.vz-a.vz));
   const fx=(part.vx-a.vx)*damp,fz=(part.vz-a.vz)*damp;
   // Replace the corresponding fraction of floor support with a moving
   // contact. Apply the opposite reaction to the supporting body.
   const fraction=load/f.weight;
   force(a,f.x,y,f.z,-f.shearX*fraction,-load,-f.shearZ*fraction);
   force(a,f.x,f.y,f.z,fx,load,fz);
   force(b,f.x,f.y,f.z,-fx,-load,-fz);
   a.braced+=dt*load;a.restOn=part.part
  }
 }
 // Solve the support height in a rotated model frame. A second lookup
 // compensates for the horizontal shift of the leg as the thorax leans.
 function floor(i,m,x,z,low=-.76,high=-.145){
  const y=m[13]+m[1]*x+m[9]*z,d=max(.2,m[5]);
  const h=max(low,min(high,-y/d));
  const u=m[12]+m[0]*x+m[8]*z+h*m[4],w=m[14]+m[2]*x+m[10]*z+h*m[6];
  return max(low,min(high,(height(i,u,w)-y)/d))
 }
 return {height,brace,floor}
})();