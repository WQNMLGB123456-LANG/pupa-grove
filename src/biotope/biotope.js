// Backplates are static. Location, joints, contact shadows, soil, water and
// occlusion are independently sampled at each step of the animal's motion.
const biotope13=(()=>{
 const {PI,sin,cos,sqrt,min,max,abs}=Math;
 const clamp01=n=>max(0,min(1,n)),smooth=n=>clamp01(n)**2*(3-2*clamp01(n));
 const src=['!atlas5!','!atlas6!'],imgs=[];
 function image(water){
  const k=+water;
  if(!imgs[k]){const i=new Image();imgs[k]=i;i.src='data:image/png;base64,'+src[k];src[k]=''}
  return imgs[k]
 }
 function oval(c,x,y,w,h,fill,tilt=0){
  c.beginPath();c.ellipse(x,y,w,h,tilt,0,2*PI);c.fillStyle=fill;c.fill()
 }
 const rnd=n=>{const q=sin(n*76.4+65.3)*44273.723;return q-Math.floor(q)};
 const cave=new Path2D('M 0 510 L 0 418 L 164 351 Q 191 345 174 303 L 169 284 L 169 260 L 176 247 L 180 229 L 192 212 L 198 201 L 216 191 L 231 187 L 246 188 L 273 199 L 293 228 L 299 257 L 296 292 L 286 313 Q 279 337 339 344 L 540 424 L 540 510 Z');
 // The raised lip of the burrow stays fixed in world space when the animal turns.
 function seam(x){
  return -.0016*x*x+2.1*sin(x*.14)+2.5*sin(x*.31)+1.43*sin(.9*x)+1.72*cos(1.4*x)
 }
 function clip(c,p){
  if(p.cave)c.clip(cave);
  if(!p.earth)return;
  c.translate(p.hx,p.hy);c.rotate(p.axis);
  c.beginPath();c.moveTo(-270,390);
  for(let i=-270;i<=270;i+=2)c.lineTo(i,seam(i));
  c.lineTo(270,390);c.closePath();c.clip();
  c.rotate(-p.axis);c.translate(-p.hx,-p.hy)
 }
 function earth(c,p,front){
  const f=p.depth,w=p.span*.245;
  const raised=smooth(f*4),t=p.age,A=p.axis;
  if(!raised)return;
  c.save();c.translate(p.hx,p.hy);c.rotate(A);c.globalAlpha=raised;
  if(!front){
   const soot=c.createRadialGradient(0,0,5,0,0,w*1.43);
   soot.addColorStop(0,'#110701e8');soot.addColorStop(.69,'#2010079c');soot.addColorStop(1,'#28100700');
   oval(c,0,2,w*1.43,w*.58,soot);
   c.restore();return
  }
  if(p.hidden)c.translate(0,1.4*sin(t*8));
  // Persistent crumbs along the seam. Top surfaces catch a separate highlight.
  function crumb(x,y,r,i){
   const a=rnd(47+i)*PI, k=rnd(i+400);
   oval(c,x+1.22,y+r*.7,r*1.17,r*.69,'#110805b3',a);
   oval(c,x,y,r,r*.68,k<.22?'#96623b':k<.55?'#492714':'#321b10',a);
   oval(c,x-r*.28,y-r*.26,r*.62,r*.21,k<.22?'#ce9460':'#945b35',a)
  }
  for(let i=0;i<158;i++){
   const x=w*(rnd(i)*2-1)*(1.05+f*.22);
   const y=seam(x)-rnd(399+i)*(.85+22*f)*(.5+.5*sin(4*x));
   crumb(x,y,.65+rnd(i+220)*4.2,i)
  }
  if(!p.hidden){
   // Each front tibia loads in soil, then throws a short arc of loose earth.
   for(let i=0;i<52;i++){
    const side=i%2?-1:1;
    const u=(p.spin+2-(side===1?.8:.3)-rnd(i)*.26)%1;
    if(u>.79)continue;
    const x=side*(w*.66+u*(24+74*rnd(i+10)));
    const y=seam(x)+u*(18+53*rnd(i+83))-4*u*(1-u)*(4+15*rnd(i+29));
    c.globalAlpha=raised*(1-smooth((u-.43)*3))*min(1,8*(1-f));
    crumb(x,y,.63+2.54*rnd(729+i),i)
   }
  }
  c.restore()
 }
 function ripples(c,p){
  c.save();
  const [x,y]=[p.x,p.y],s=p.span;
  c.translate(x,y);c.rotate(p.angle);
  if(p.breathe){
   for(let i=0;i<3;i++){
    let u=(p.age*.59+i/3)%1;
    c.strokeStyle='rgba(213,250,241,'+(.73*(1-u))+')';
    c.lineWidth=1.6;c.beginPath();c.ellipse(0,s*.30,8+62*u,5+40*u,0,0,2*PI);c.stroke()
   }
   oval(c,0,.29*s,5,3.5,'#d6fffcbe')
  }else{
   for(const j of [-1,1])for(let i=0;i<3;i++){
    const u=(p.spin+1.68+i/3)%1;
    c.lineWidth=1.6;c.strokeStyle='rgba(212,247,241,'+(.42*(1-u))+')';
    c.beginPath();c.moveTo(j*s*(.22+.12*u),s*(.10+.34*u));
    c.quadraticCurveTo(j*s*(.34+.16*u),s*(.16+.38*u),j*s*(.4+.15*u),s*(.33+.42*u));c.stroke()
   }
  }
  c.restore();
  for(let i=1;i<=24;i++){
   const x=rnd(i)*1000+sin(p.age+i)*5,y=(530-((rnd(i*8+61)*519+p.age*(10+i%4*6))%540));
   const r=1.3+rnd(i+951)*2.3;c.strokeStyle='#cbffff5e';c.lineWidth=.86;
   c.beginPath();c.arc(x,y,r,0,2*PI);c.stroke();oval(c,x-r*.48,y-r*.32,r*.29,r*.24,'#f1ffffb0')
  }
 }
 function render(c,b,p,zoom=false){
  const canvas=c.canvas,k=canvas.width/1000,pic=image(p.water);
  const z=zoom?1.76:1;
  const cx=min(1000-500/z,max(500/z,p.x)),cy=min(500-250/z,max(250/z,p.y));
  c.setTransform(k*z,0,0,k*z,k*(500-cx*z),k*(250-cy*z));c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(!pic.naturalWidth){c.fillStyle='#152a1c';c.fillRect(0,0,1000,500);return false}
  c.drawImage(pic,0,0,1000,500);
  c.fillStyle=light()?'#1526190e':'#12233b33';c.fillRect(0,0,1000,500);
  if(p.earth)earth(c,p,false);
  if(!p.hidden){
   const {x,y,span:s,tilt,angle:a,phase,kind}=p;
   const inner=p.cave?smooth((327-y)/141):0;
   const shine=cos(a*2+.92)*.76+.34*p.height-inner*.82;
   const art=beetlePlate.frame(b,phase,kind,shine,canvas.width<900?224:448);
   const scaleY=cos(tilt)*(p.water?1:.96);
   const opacity=p.cave?smooth((y-131)/86):p.earth?1-smooth((p.depth-.92)*13):1;
   const shadow=p.water?13+36*(1-p.depth):6+6*p.height;
   c.save();clip(c,p);
   c.save();c.translate(x+shadow*.48,y+shadow);c.rotate(a);
   c.scale(1,scaleY);c.globalAlpha=opacity*(p.water?.23:.64);
   c.filter='brightness(0) blur('+(p.water?7:2.7)*k+'px)';
   c.drawImage(art,-s/2,-s/2,s,s);c.restore();
   c.save();c.translate(x,y);c.rotate(a);
   const foot=sin(p.spin*2*PI),roll=kind==='dig'?.058:kind==='climb'?.028:.013;
   c.transform(cos(roll*foot),roll*foot,sin(tilt)*.056,scaleY,0,0);
   c.globalAlpha=opacity;
   if(p.water)c.filter='brightness('+(.99-.26*p.depth)+')';
   else if(inner>.01||p.earth)c.filter='brightness('+max(.18,1-inner*.87-p.depth*.48)+')';
   c.drawImage(art,-s/2,-s/2,s,s);c.restore();c.restore();
   // The boundary of the hollow is a hard foreground mask with a soft falloff behind it.
   if(inner>0){
    c.save();c.clip(cave);let g=c.createLinearGradient(0,183,0,307);
    g.addColorStop(0,'#080502f4');g.addColorStop(.53,'#10080699');g.addColorStop(1,'#16090000');
    c.fillStyle=g;c.fillRect(159,183,155,126);c.restore()
   }
  }
  if(p.earth)earth(c,p,true);
  if(p.water){
   c.fillStyle='rgba(11,93,106,'+(.04+p.depth*.105)+')';c.fillRect(0,0,1000,500);ripples(c,p)
  }
  const edge=c.createRadialGradient(500,242,212,500,250,570);
  edge.addColorStop(0,'#16211700');edge.addColorStop(1,'#07130968');c.fillStyle=edge;c.fillRect(0,0,1000,500);
  return true
 }
 return {image,render}
})();