/* Curved dorsal shell. Albedo is painted once for each animal. For each plate
   we derive the surface slopes from its profile and the local cuticular relief.
   The two elytra share a dome but turn down individually at the suture. */
const carapace=(()=>{
 const {abs,exp,max,min,sqrt,cos,sin,floor,pow}=Math;
 const sat=x=>x<0?0:x>1?1:x;
 const lut=new Float32Array(65536);let s=22147;for(let i=0;i<65536;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;lut[i]=s/4294967295-.5}
 function field(x,y){
  let X=floor(x),Y=floor(y),a=x-X,b=y-Y,k=(X+(Y<<8))&65535;
  a=a*a*(3-2*a);b=b*b*(3-2*b);
  return (lut[k]*(1-a)+lut[k+1&65535]*a)*(1-b)+(lut[k+256&65535]*(1-a)+lut[k+257&65535]*a)*b
 }
 // The tips taper and turn independently. Grouping strokes by pigment lets a
 // fringe of hundreds of setae stay on the cached plate instead of live sprites.
 function down(c,seed,n,emit,tone=0){
  let state=seed|0;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const paths=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
  function tip(x,y,dx,dy,width,k=.18,lit=rand()){
   const l=Math.hypot(dx,dy)||1;
   const a=-dy/l*width*.51,b=dx/l*width*.51;
   const cx=x+dx*.45-dy*k,cy=y+dy*.45+dx*k;
   const p=paths[lit<.32?0:lit<.7?1:2];
   p.moveTo(x+a,y+b);p.quadraticCurveTo(cx+a,cy+b,x+dx,y+dy);
   p.quadraticCurveTo(cx-a,cy-b,x-a,y-b);p.closePath();
   if(lit>.81){
    paths[3].moveTo(x+a*.68,y+b*.68);
    paths[3].quadraticCurveTo(cx+a*.85,cy+b*.85,x+dx,y+dy);
    paths[3].quadraticCurveTo(cx-a*.14,cy-b*.14,x,y);
    paths[3].closePath()
   }
  }
  for(let i=0;i<n;i++)emit((i+rand()*.66)/n,rand,tip,i);
  const inks=tone===1?['#351d0ecb','#ac642bd4','#eeb564ec','#ffecb8fe']:
   tone===2?['#091018d3','#5b5850cf','#a8aca2d0','#ebf9f6ed']:
   ['#160c09db','#744722dd','#c19350db','#fff2ccef'];
  for(let j=0;j<4;j++){c.fillStyle=inks[j];c.fill(paths[j])}
 }
 function fringe(c,b,o,image){
  const {sy,th,hw,tw,w,top,hh,y,felt}=o,sp=b.sp;
  if(['lady','bright','diver'].includes(sp))return;
  const smooth=['jewel','rose','frog','metal','bomb','tiger','rosalia'].includes(sp);
  const warm=felt||sp==='rhino'||sp==='herc'||sp==='granti'||sp==='goliath'||sp==='sun';
  const end=top+hh,D=image.width,Q=D/112,d=image.data;
  const seed=(b.id||7)*7759+sp.charCodeAt(1)*953+(b.variant||0)*723;
  const tone=felt?1:smooth?2:0;
  c.save();c.setTransform(Q,0,0,Q,D/2,0);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   if(felt){
    // Finer short pile between the long guard hairs. Sample this particular
    // plate's mask so split wing covers can open without a strip of floating fur.
    c.save();c.globalAlpha=sp==='elephant'?.64:.45;
    down(c,seed+side*6871,D<440?840:1710,(u,r,tip)=>{
     const v=sy+.8+(end-sy-2.6)*u;
     const width=v<top?tw:w;
     const x=.7+(width-.75)*r(),tilt=x/width;
     const px=Math.round(x*Q),py=Math.round(v*Q);
     if(d[(py*D+D/2+side*px)*4+3]<252||Math.abs(v-top)<.64)return;
     const length=(.56+r()*.88)*(sp==='elephant'?1.1:.85);
     const dx=((v<top?.13:.4)-.56*tilt+(r()-.5)*.28)*length;
     tip(x,v,dx,length,.056+r()*.102,.046+r()*.08,.11+r()*.83)
    },1);
    c.restore()
   }
   const count=felt?423:warm?232:smooth?32:133;
   down(c,seed+side*5517,count,(u,r,tip)=>{
    const v=y+2+(end-y-2.2)*u,thorax=v>=sy&&v<sy+th-1,head=v<sy;
    const row=floor(v*Q),slice=row*D+D/2;
    let px=Math.ceil((max(tw,w,hw*1.7)+3)*Q);
    while(px>Q*3&&d[(slice+side*px)*4+3]<128)px--;
    if(px<=Q*3||head&&v>y+3&&v<y+7)return;
    const x=px/Q;
    const joint=abs(v-(sy+th))<2.7||abs(v-sy)<1.8;
    const length=(felt?1.76:warm?1.32:smooth?.79:1.13)*(.39+r()**2*1.83)*(joint?1.45:1);
    const sweep=(v-top)/hh,fall=head?-.5+r()*.5:thorax?.26+r()*.7:.28+.85*sweep;
    tip(x-.19-r()*.27,v,length*max(.36,1-.5*sweep),length*fall,.105+r()*.20,-.15+r()*.23,r()*(side===1?.96:1.09));
   },tone);
   c.restore()
  }
  c.restore()
 }

 function polish(c,b,o){
  const {y,sy,th,hw,tw,w,top,hh,end,shine,iridescent,natural,felt,thin}=o;
  const D=c.canvas.width,Q=D/112;
  const m=c.getImageData(0,0,D,D),d=m.data;
  const species=b.sp, black=natural&&['flat','giraffe','atlas','diver','elk'].includes(species);
  const bronze=natural&&['rhino','saw','miyama'].includes(species);
  const metal=iridescent||['jewel','rose','gold','bright','metal','tiger','frog'].includes(species);
  const soft=felt||['rosalia','goliath','sun'].includes(species);
  const slick=['lady','bright','diver'].includes(species);
  const linear=['flat','bomb','jewel','giraffe','tiger','elk'].includes(species);
  const seed=(((b.id||11)*3872981+(b.variant||2)*3191)>>>0)%6311;
  const lensRadius=species==='tiger'?4.4:species==='lady'?1.72:species==='jewel'?3.65:species==='bomb'?3.3:2.39;
  const band=species==='lady'||soft?0:linear?10:species==='rhino'?8:5;
  const t=sy+th;
  const detail=soft?.72:slick?.13:metal?.56:1;
  // Seeded micro-pitting is anisotropic on the longitudinal striae.
  const left=max(2,floor(Q*(56-max(w,hw*1.5,tw)-4))),right=D-left;
  for(let j=max(1,floor(Q*(y-4)));j<D-1;j++){
   const v=(j+.5)/Q, row=j*D;
   for(let i=left;i<right;i++){
    const p=(row+i)*4;if(!d[p+3])continue;
    const x=(i+.5)/Q-56,A=abs(x),dir=x<0?-1:1;
    const U=x+seed,V=v+seed*.2;
    let ns=field(U*.49,V*.41),jitter=field(U*1.9,V*1.6),f=lut[(row+i+seed)&65535];
    const joint=t-.006*A*A+ns*.28;
    const wings=v>=joint||A>tw&&v>t-1.7, head=!wings&&v<sy-.003*A*A;
    let nx=0,ny=0,diff=1,sp=1,wrinkle=0;
    const r=wings?w:head?hw:tw;
    const a=x/r,ax=abs(a),z=wings?(v-top)/hh:head?(v-y)/(sy-y):(v-sy)/th;
    const roll=max(0,1-ax);
    if(wings){
     const delta=(z-.42),taper=1-min(.61,max(0,z-.59)**2*2.6);
     nx=a*(.59+.23*a*a)/taper-dir*.31*exp(-A*.88);
     ny=.81*delta+2.8*delta**3-.32*exp(-max(0,v-joint)*.72);
     nx-=a*max(0,.18-z)*1.4;
     diff=(.96-.35*exp(-max(0,v-joint)*1.05))*(1-.7*exp(-A*1.35));
     if(band){
      const track=(A/r*(1+.32*z*z)-.035*sin(z*3.2)+ns*.0025)*band;
      const bend=track-floor(track+.5);
      const valley=exp(-bend*bend*98),ridge=sin(track*6.28318);
      nx-=dir*(ridge*.024+bend*valley*(linear?.71:.26));
      diff*=1-valley*(linear?.24:.1);wrinkle=valley
     }
     if(A<.65)sp*=.2;
     if(v-joint<.75)sp*=.45
    }else{
     const dz=z-.49;
     nx=a*(head?.72:.51)+a**3*.36;
     ny=dz*(head?1.55:1.12)+dz**3*2.15;
     let depression=exp(-((ax-.73)**2*75+(z-.6)**2*30));
     nx-=dir*(ax-.73)*depression*2.4;ny-=(z-.6)*depression*1.6;
     if(head){nx+=.10*sin(x*1.07+v*.31);ny+=.085*sin(x*.66+v*1.43);sp*=.69}
     diff*=1-.17*depression;
    }
    // Broad unevenness, small pits with a dark lip and a reflective floor.
    let cellX=U*(wings?.94:1.1),cellY=V*(wings?.94:1.2),gx=floor(cellX),gy=floor(cellY),k=(gx+(gy<<8))&65535;
    let dx=cellX-gx-.5-lut[k]*.61,dy=cellY-gy-.5-lut[k+5635&65535]*.57;
    const depth=exp(-(dx*dx+dy*dy)*34)*max(0,.63+lut[k+1312&65535]*1.5)*detail*(wings?.65+wrinkle:.98);
    nx+=ns*.099+jitter*.064*detail+f*.054*detail-depth*dx*3.25;
    ny+=field(U*.33,V*.4)*.10+lut[k]*.047*detail+f*.038*detail-depth*dy*3.25;
    let ll=nx*nx+ny*ny,nz=1/sqrt(1+ll);nx*=nz;ny*=nz;
    const diffuse=sat((nz*.81-nx*.39-ny*.42)*.8+.13);
    const edge=1-nz,trans=1-.42*sat((ax-.85)*6);
    const tilt=shine*.12,rx=nx+tilt,ry=ny+tilt*.35;
    // A broken canopy and two broad, off-axis pools of light.
    const X=rx+.37+.21*ry,Y=ry+.22;
    const zones=field(rx*23+8.8,ry*21+13)+.57*field(rx*51+7,ry*51);
    const key=exp(-X*X*25-Y*Y*11),spot=exp(-X*X*113-Y*Y*34);
    const secondary=exp(-((rx-.48-ry*.28)**2*105+(ry+.07)**2*7));
    const sky=exp(-((ry+.56)**2*64+rx*rx*2.8));
    const side=exp(-((rx+.68)**2*230+(ry-.15)**2*6));
    let daylight=(key*(.28+.22*zones)+spot*(.59+zones*.43)+secondary*(.31+zones*.32)+sky*(.24+zones*.2)+side*.22);
    daylight+=.23*exp(-((rx-.29)**2*44+(ry+.26)**2*100))*(.75+zones);
    const rough=soft?.27:slick?1.3:metal?1.22:bronze?.94:.96;
    let gloss=sp*rough*(daylight*(.82+f*.13+ns*.13)+edge*edge*1.24)*max(.26,1-depth*.9)*trans;
    let color=(.47+diffuse*.65)*diff*trans*(1+f*(soft?.25:.12)+ns*.085+jitter*.066-.36*depth);
    const lum=d[p]*.30+d[p+1]*.59+d[p+2]*.11;
    if(head&&iridescent)color*=.69;
    const dark=black||bronze||(['herc','granti'].includes(species)&&!wings);
    if(dark)color*=black?.41:bronze?.49:.59;else color*=soft?1.05:metal?.91:.99;
    const satLevel=black?.37:bronze?.65:metal?1.09:.88;
    const glint=(dark?197:189)*gloss*(.39+sat(lum/38)*.61);
    // Light from the bark returns at the curved edges and across the seam.
    const rim=exp(-((ax-.943)**2*(wings?545:464)))+.36*exp(-((A-.59)**2*7))*(wings?1:0);
    let ambient=1+max(0,ns+f-.73)*20+1.8*diffuse;
    const skyBounce=(10+max(0,diffuse-.43)*23)*rim*(.78+.44*jitter)*(.68+f*.15);
    const midline=wings?exp(-((A-.54)**2*5))*.16:0;
    const collar=exp(-((v-joint-1.4)**2*.29))*exp(-((ax-.43)**2*2));
    color*=1+midline-.13*collar;
    const ember=exp(-((rx-.22)**2*6+(ry-.47)**2*90))*max(0,.6+zones)*37*rough;
    let red=(lum+(d[p]-lum)*satLevel)*color,green=(lum+(d[p+1]-lum)*satLevel)*color,blue=(lum+(d[p+2]-lum)*satLevel)*color;
    if(metal){let film=field(U*.105,V*.137)*.10+nx*.09-ny*.15;red*=1+film;green*=1-film*.68;blue*=1+film*.89}
    const chest=abs(v-(sy-2))<2.5||abs(v-joint)<1.8;
    const amber=chest?.32:.14;
    red+=skyBounce*(1+amber);green+=skyBounce;blue+=skyBounce*.91;
    // Compound eyes have a much smaller radius of curvature than the head.
    // Vary the facets with viewing angle rather than painting a flat dot grid.
    if(head&&A>hw*.49){
     const u=(A/(hw/14)-13)/lensRadius,q=((v-y)/(species==='jewel'?.76:1)-5)/3.9;
     const z=u*u+q*q;
     if(z<1&&!(o.stag&&u<.32&&q>-.24&&q<.22)){
      const S=(u+.34*dir+.08*shine),T=q+.44;
      const highlight=exp(-(S*S*14+T*T*23)),strip=exp(-((S-.13*T)**2*127+(T+.13)**2*163));
      const facetRow=(q+1)*12,facetCol=(u+1)*8.65+.5*(floor(facetRow)%2);
      const raft=(floor(facetCol)+(floor(facetRow)<<8))&65535;
      const fa=pow(abs(facetRow-floor(facetRow)-.5)*2,4)+pow(abs(facetCol-floor(facetCol)-.5)*2,4);
      const pearl=(.56+highlight*.77+lut[raft]*.48)*max(0,1-fa*.47);
      const lens=(12+13*(1-z)+28*highlight)*pearl,glare=highlight*72+strip*144;
      const blend=sat((1-z)*9);
      d[p]=(red+glint)*(1-blend)+blend*(6+lens*.78+glare*.96);
      d[p+1]=(green+glint)*(1-blend)+blend*(7+lens*.96+glare);
      d[p+2]=(blue+glint)*(1-blend)+blend*(8+lens*1.10+glare);
      continue
     }
    }
    d[p]=red+glint*.95+ember+ambient;
    d[p+1]=green+glint*.989+ember*.65+ambient;
    d[p+2]=blue+glint*1.033+ember*.36+ambient*.86;
   }
  }
  c.putImageData(m,0,0);fringe(c,b,o,m)
 }
 // Estimate local curvature for narrow appendages from the silhouette at
 // several distances. The axial highlight follows a curved jaw, leg or horn.
 function joint(c,b,height=112){
  const N=c.canvas.width,Y=min(N,Math.ceil(height*N/112)),im=c.getImageData(0,0,N,Y),a=im.data;
  const dl=N*4,jointsN=N/448,pale=['bomb','frog','rosalia','fork','gold','tiger'].includes(b.sp);
  for(let j=1;j<Y-1;j++)for(let i=1;i<N-1;i++){
   const k=(j*N+i)*4,t=k+3;if(!a[t])continue;
   let ax=0,ay=0;
   for(let h=2*jointsN;h<=16*jointsN;h*=2){
    const r=h<<2,o=h*dl;
    ax+=((i>h?a[t-r]:0)-(i+h<N?a[t+r]:0))*.00138;ay+=((j>h?a[t-o]:0)-(j+h<Y?a[t+o]:0))*.00138
   }
   const grain=lut[(k>>2)+b.id*183&65535],small=lut[(i>>2)+((j>>2)<<8)&65535];
   const m=a[k]*.32+a[k+1]*.54+a[k+2]*.14,black=sat(m/36+.02);
   const slope=ax*.73+ay*.56+.08*grain+.083*small;
   let h=sat(1-abs(slope+.27)*2.24),q=sat(1-abs(slope-.6)*5.1);
   const L=(h*h*h*72+q*q*31+grain*14+small*7+5)*black;
   const warm=sat((a[k]-a[k+2]-8)/60)*sat(m/102),fine=sat((190-a[t])/160);
   const wash=(pale?.89:.72)*(1+grain*.22-.33*slope)*(1-.25*sat(ax*ax+ay*ay))+.33*warm+.13*fine,mask=pale?.06:.27*(1-warm);
   a[k]=(a[k]*(1-mask)+m*mask)*wash+L;
   a[k+1]=(a[k+1]*(1-mask)+m*mask)*wash+L*.97;
   a[k+2]=(a[k+2]*(1-mask)+m*mask)*wash+L*.92;
  }
  c.putImageData(im,0,0)
 }
 return {polish,joint,down}
})();
