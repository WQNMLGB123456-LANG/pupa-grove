// Sensory structures in the local frame of the head. Eye dimensions and
// facet density are visual approximations for a real-time model.
const sensory18=(()=>{
 const {PI,sin,cos,min,max,abs,hypot,sqrt}=Math;
 const TAU=2*PI;
 // Lateral depth, height and length of a half eye, centre y/z,
 // extent of the canthus across the external surface, palp reach.
 const profiles={
  rhino:[.061,.068,.087,.032,-.163,.73,1.01],
  herc:[.052,.067,.079,.024,-.173,.81,.94],
  granti:[.051,.065,.077,.023,-.174,.82,.96],
  atlas:[.054,.061,.077,.027,-.166,.8,.98],
  trident:[.052,.066,.078,.026,-.171,.76,.93],
  elephant:[.055,.067,.079,.027,-.174,.83,.95],
  goliath:[.061,.071,.088,.028,-.172,.69,1],
  fork:[.053,.065,.081,.028,-.174,.66,.96],
  rose:[.047,.06,.074,.027,-.162,.61,.91],
  sun:[.046,.058,.073,.028,-.165,.62,.87],
  bright:[.049,.063,.073,.022,-.17,.72,.89],
  rain:[.059,.065,.084,.033,-.166,.54,1.13],
  flat:[.056,.056,.091,.016,-.168,.85,1.25],
  saw:[.057,.06,.087,.02,-.169,.59,1.18],
  giraffe:[.057,.057,.087,.022,-.162,.66,1.26],
  metal:[.057,.058,.087,.018,-.173,.42,1.26],
  elk:[.054,.062,.082,.031,-.157,.33,1.24],
  miyama:[.057,.06,.081,.029,-.16,.37,1.21],
  gold:[.056,.062,.081,.032,-.202,.5,1.09],
  tiger:[.091,.103,.117,.048,-.156,0,1.36],
  bomb:[.057,.068,.079,.035,-.156,0,1.18],
  diver:[.058,.079,.092,.038,-.167,0,.94],
  jewel:[.054,.08,.092,.042,-.146,0,.82],
  rosalia:[.057,.076,.085,.042,-.172,0,.97],
  frog:[.051,.065,.071,.031,-.156,0,.84],
  lady:[.045,.055,.062,.065,-.237,0,.7]
 };

 // Lay a tessellated cornea over each curved eye. A single buffer holds
 // both eyes. Centre, shoulder and recessed rim have distinct normals, so
 // the row of bright highlights changes as the specimen turns.
 function facets(T,head,material,ox,oy,oz,rx,ry,rz,sp,rnd){
  const pos=[],rgb=[],idx=[],norm=[];
  const large=sp==='tiger',green=large||sp==='jewel'||sp==='frog',blue=sp==='rosalia'||sp==='diver';
  const tint=new T.Color(green?0x233329:blue?0x232938:0x37251c);
  const dark=new T.Color(0x0d0c10);
  const pitch=large?.128:.152,rad=pitch/sqrt(3);
  const rim=1.343,steps=Math.ceil(rim/pitch*1.2);
  const hex=Array.from({length:6},(_,k)=>[cos((k+.5)*PI/3),sin((k+.5)*PI/3)]);
  for(const side of [-1,1]){
   function tri(a,b,c){if(side<0)idx.push(a,c,b);else idx.push(a,b,c)}
   for(let j=-steps;j<=steps;j++)for(let i=-steps;i<=steps;i++){
    const u=(i+.5*(j&1))*pitch,v=j*pitch*.8660254;
    const dist=hypot(u,v);
    if(dist>rim)continue;
    const glint=(.32+.68*rnd())*(1-dist*.39);
    const base=dark.clone().lerp(tint,glint*(.53+.26*cos(3*u+1.3*v)));
    const start=pos.length/3;
    // An exponential map retains a regular pitch almost to the eye rim.
    function vertex(a,b,lift,tilt,light){
     const U=u+a*rad,V=v+b*rad,q=hypot(U,V);
     const k=q>1e-8?sin(q)/q:1;
     const x=cos(q),y=U*k,z=V*k;
     const X=side*x/rx,Y=y/ry,Z=z/rz,len=hypot(X,Y,Z);
     pos.push(side*(ox+rx*x)+lift*X/len,oy+ry*y+lift*Y/len,oz+rz*z+lift*Z/len);
     const m=X/len-side*tilt*(y*a+z*b),n=Y/len+tilt*a,o=Z/len+tilt*b,L=hypot(m,n,o);
     norm.push(m/L,n/L,o/L);rgb.push(base.r*light,base.g*light,base.b*light)
    }
    vertex(0,0,.00091,0,1.17);
    for(const [a,b] of hex)vertex(a*.72,b*.72,.00063,.063,.93);
    for(const [a,b] of hex)vertex(a*.978,b*.978,.00011,.168,.39);
    for(let k=0;k<6;k++){
     const a=start+1+k,b=start+1+(k+1)%6;
     tri(start,a,b);tri(a,a+6,b+6);tri(a,b+6,b)
    }
   }
  }
  const geo=new T.BufferGeometry();
  for(const [key,values] of [['position',pos],['normal',norm],['color',rgb]])geo.setAttribute(key,new T.Float32BufferAttribute(values,3));
  geo.setIndex(idx);geo.computeBoundingSphere();
  const mesh=new T.Mesh(geo,material(.124,.197));
  mesh.name='ommatidia';mesh.castShadow=false;mesh.receiveShadow=true;
  head.add(mesh)
 }

 function create({T,b,sp,male,H,hh,head,batch,material,hd,beard,shade,mix,cuticle,crown,bronze,antenna,focus,isStag}){
  let seed=(Math.imul(b.id||1,982451653)^(b.variant||3)*2311)>>>0;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const [depth,tall,long,y,z,bar,reach]=profiles[sp]||profiles.rhino;
  const tiger=sp==='tiger',fore=tiger||sp==='bomb',flower=['goliath','fork','rose','sun','bright'].includes(sp);
  const scale=min(1.085,max(.887,H/.278))**.44*(male||!isStag?1:.97);
  const ox=H*(focus?.978:.971),oy=y,oz=z;
  const rx=depth*scale,ry=tall*scale,rz=long*scale;
  const eye=batch(head,'compound.eyes',material(.11,.309));
  const lip=sp==='bomb'?'#8e4020':mix(cuticle,crown,.21),edge=shade(lip,1.28);
  const amber=sp==='rosalia'?'#b1a899':flower?'#d4a66a':'#c58e50';
  const hairTone=shade(amber,.43),root=shade(cuticle,.45);
  const joints=[];
  const velvet=sp==='elephant'||sp==='miyama';
  const fuzzy=velvet||flower||isStag;
  const maxilla=material(.174,.339);
  const tipTone=mix(cuticle,amber,fore?.247:.142);
  const wax=mix(root,bronze,.32),joint=mix(root,lip,.34);
  const size=min(1.085,max(.738,H/.28)),q=reach*(isStag&&!male?.92:1);
  const hingeY=-.053-hh*.126;
  const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  facets(T,head,material,ox,oy,oz,rx,ry,rz,sp,rnd);
  for(const s of [-1,1]){
   // Socket, supporting membrane, marginal groove and tapered cheek bridge.
   hd.oval([s*(ox-rx*.392),oy,oz],[rx*1.21,ry*1.056,rz*1.078],root,22,14);
   eye.oval([s*ox,oy,oz],[rx,ry,rz],'#09090c',32,18);
   const line=arc(40,t=>{
    const a=t*TAU;
    return [s*(ox+rx*.294),oy+ry*.97*cos(a),oz+rz*.97*sin(a),.0052+.0024*cos(a-.361)**2]
   });
   hd.sweep(line,(u,v)=>mix(root,edge,.48+.21*cos(TAU*v)),8,46,.87);
   if(bar){
    const stop=(bar-.5)*1.88;
    const rail=arc(14,t=>{
     const u=-1.07+t*(1.07+stop),k=sqrt(max(0,1-u*u));
     return [s*(ox+rx*(k+.084)-.028*(1-t)**5),oy+ry*(.118-.21*t+.071*sin(t*PI)),oz+rz*u,.00076+(.022+.006*(sp==='flat'))*(1-t**1.42)]
    });
    hd.sweep(rail,(u,v)=>mix(lip,edge,.7*v),10,25,.58)
   }
   // Short setae emerge from the ventral and rear margins. Leave the
   // exposed optical surface free of hairs.
   const count=velvet?55:bar?26:13;
   for(let i=0;i<count;i++){
    const a=1.428+2.57*rnd(),k=.18+.14*rnd(),m=sqrt(1-k*k),length=(.009+.017*rnd())*(velvet?1.42:1);
    const p=[s*(ox+rx*k),oy+ry*m*cos(a),oz+rz*m*sin(a)];
    beard.hair(p,[s*(.27+.37*rnd())*length,(cos(a)-.16)*length,(sin(a)-.35)*length],i%4?hairTone:amber,.00088+.00063*rnd())
   }
   const [ax,ay,az]=antenna;
   // Attachment of the scape and a few longer tactile hairs below it.
   hd.sweep(arc(22,t=>[s*(ax+.021),ay+.036*cos(t*TAU),az+.041*sin(t*TAU),.0056]),root,8,26,.72);
   for(let i=0;i<11;i++){
    const u=.813+.51*rnd(),length=.016+.037*rnd();
    beard.hair([s*(ax+.024),ay+.033*cos(u*PI),az+.034*sin(u*PI)],[s*length,-.006-rnd()*.019,-.009-rnd()*.024],i%5?hairTone:amber,.00124)
   }

   // Each maxillary palp is hinged below the mandible root. Its distal
   // articles move about their shared joint. The shorter labial palps
   // attach to the inner face and remain clear of the opposing jaw.
   const palp=new T.Group(),tip=new T.Group();
   palp.name='palp.root'+s;tip.name='palp.tip'+s;head.add(palp);palp.add(tip);
   palp.position.set(s*.053*size,hingeY,-.333);
   palp.scale.set(size,size,q);
   const lips=batch(palp,'maxilla',maxilla),last=batch(tip,'palp.distal',maxilla);
   const F=fore?1.31:1;
   const p0=[s*.02,-.011,-.017],p1=[s*.039,-.035,-.041],p2=[s*.054*F,-.047,-.072];
   const p3=[s*.006,.005,-.025],p4=[-s*.003,.017,-.056];
   tip.position.set(...p2);
   joints.push({s,palp,tip});
   // The paired stipes overlap an inset base on the underside of the head.
   // The hinge remains inside the socket when the distal segment probes.
   hd.oval([s*.052*size,hingeY+.015,-.311],[size*.057,.036,.069],joint,16,10);
   lips.sweep([[s*.004,.018,.026,.028],[0,-.003,.01,.039],
    [s*.007,-.006,-.016,.033],[s*.001,-.007,-.039,.022],[-s*.006,.001,-.054,.004]],
    (u,v)=>shade(wax,.46+.62*sin(PI*v)+.097*cos(u*3*TAU)),12,15,.79);
   lips.oval([s*.018,-.019,-.016],[.025,.019,.023],joint,12,7);
   for(const k of [-1,1]){
    const x=s*(.005+.013*k);
    lips.sweep([[x,-.026,.011,.0014],[x,-.029,-.011,.0024],[x*.835,-.022,-.036,.001]],shade(bronze,.71),5,6)
   }
   function segment(target,a,d,r1,r2,col){
    target.sweep(arc(5,t=>{
     const p=a.map((v,i)=>v+(d[i]-v)*t);
     return [...p,(r1+(r2-r1)*t)*(.79+.29*sin(PI*t))]
    }),(u,v)=>shade(col,.389+.594*sin(PI*v)+.122*cos(TAU*u)),8,6,.93);
    target.oval(d,[r2*.883,r2*.883,r2*.883],root,8,5)
   }
   segment(lips,p0,p1,.014,.012,wax);
   segment(lips,p1,p2,.011,.009,joint);
   segment(last,[0,0,0],p3,.008,.0084,shade(bronze,.695));
   segment(last,p3,p4,.0087,.0111,tipTone);
   last.oval([p4[0],p4[1]+.0009,p4[2]-.0035],[.0083,.0083,.0089],shade(tipTone,1.18),9,6);
   const short=[-s*.032,-.025,-.046],end=[-s*.029,-.019,-.082];
   segment(lips,[-s*.024,-.002,-.013],short,.011,.0083,shade(bronze,.74));
   segment(lips,short,end,.008,.009,tipTone);
   lips.oval(end,[.008,.008,.009],tipTone,9,6);
   const n=fuzzy?73:fore?23:51;
   for(let j=0;j<n;j++){
    const x=.049*size*rnd(),length=(.019+.037*rnd())*(fuzzy?1.18:.96);
    const c=j%8?j%3?hairTone:shade(amber,.22):amber;
    beard.hair([s*x,hingeY+.011+.027*rnd(),-.363-rnd()*.009],
     [s*(rnd()-.44)*.31*length,.004+.28*length,-length],c,.00107+.00076*rnd())
   }
  }
  const offset=rnd()*TAU;
  function update(t,pose,phase,held){
   const sniff=pose==='sniff',rest=pose==='rest',fold=pose==='squeeze'||pose==='swim'||pose==='dig';
   const amount=held?.37:sniff?1:fold?.19:rest?.31:.56;
   const wave=t*(fore?7.42:5.61)+offset,pace=TAU*phase;
   for(const {s,palp,tip} of joints){
    const probe=wave+s*.647+.16*sin(t*1.85+s);
    palp.rotation.x=(fold?-.232:0)+amount*(.194*sin(probe)+.072*sin(pace));
    palp.rotation.y=s*((fold?.124:0)+amount*(.184*cos(probe*.71)-.116));
    tip.rotation.x=.044+amount*(.276*sin(probe-1.19)+.128*sin(1.69*probe));
    tip.rotation.y=s*amount*(.27*cos(probe-.47)+.107*sin(2.24*probe))
   }
  }
  return {eye:[-ox,oy,oz],update}
 }
 return {create}
})();
