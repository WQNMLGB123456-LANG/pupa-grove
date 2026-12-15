// Short independent bouts. Units are normalized to a reference body half-length.
// One second of motion per exchange, resolved at 240 Hz. No renderer, RNG or
// wall clock here: seeking, low frame rates and the 2D renderer share the tape.
const contact16=(()=>{
 const {sin,cos,min,max,abs,hypot,sqrt}=Math,dt=1/240,G=31;
 const clip=(n,a=0,b=1)=>min(b,max(a,n)),lerp=(a,b,u)=>a+(b-a)*u;
 const ease=(n,a,b)=>{const q=clip((n-a)/(b-a));return q*q*(3-2*q)};
 const pulse=(n,a,b,c,d)=>ease(n,a,b)*(1-ease(n,c,d));
 const grounds=[
  ['橡木 · 抓地强',1.27,.91,1.5],['湿岩 · 易侧滑',.79,.49,.8],
  ['古根 · 易卡位',1.17,.81,2.1],['冰面 · 惯性大',.61,.37,.38],
  ['菌毯 · 缓冲强',1.09,.77,3.75],['细沙 · 阻力大',.91,.62,4.3]
 ];
 const stances=[['直推','压低前胸，稳住中线'],['挑举','沉头切入，借后足上挑'],['侧拧','错开中线，扭身挣脱']];
 const followups=[['续推','稳住中线，借后足再推'],['再挑','压低头部，再向上撬'],['脱扣','偏转身位，挣脱夹持']];
 const horns=new Set(['rhino','herc','granti','elephant','atlas','trident','goliath','fork']);
 const jaws=lucanid17.lengths;
 function scale(b){
  return clip(.95*(attack11.form(b)[1]/359)*(b.mm/spec(b).base[+(b.sex==='F')])**.31,.69,1.068)
 }
 function shape(b){
  // Spheres along the principal sections. Head, jaw and thoracic horn move
  // about distinct pivots. Positive u is forward (-Z) and w is anatomical X.
  const m=chitin14.measure(b),sp=b.sp,M=b.sex==='M',D=m.proportion.d;
  const parts=[],horn=M&&horns.has(sp);
  const fork=sp==='rhino'&&horn,pincer=horn&&(sp==='herc'||sp==='granti');
  const stag=!!jaws[sp]&&M,armed=stag||sp==='tiger';
  let front=1+(stag?jaws[sp]*(1+.202*D):sp==='tiger'?.282:jaws[sp]?.173:.088);
  const add=(u,h,w,r,part='shell',jaw=0)=>parts.push({u,h,w,r,part,jaw});
  for(const [u,y,r,w] of [[-.50,.055,min(m.arch,.36),m.width],[.34,.037,min(m.arch,.33),m.tw],[.80,0,min(.19,m.hh+.047),m.hw]]){
   for(const side of [-1,1])add(u,y,side*max(.04,w-r),r,u>.7?'head':'shell');
   add(u,y,0,r,u>.7?'head':'shell')
  }
  if(armed&&!lucanid17.contact?.(b,front,m,add)){
   const L=front-1+.057,arc=sp==='rain'?.091:['saw','elk'].includes(sp)?.145:stag?.063:.025;
   const tip=sp==='rain'?.147:sp==='metal'?.108:.044;
   for(const side of [-1,1]){
    for(const [k,w,h,r] of [[.04,.2,0,.095],[.27,.93,.026,.085],[.48,1,.04,.069],[.68,.58,tip*.45,.058],[.86,0,tip*.58,.055],[.96,-1,tip*.81,.046],[1,-2,tip,.032]]){
     add(.947+L*k,h,side*(w>=0?arc*w+m.hw*.581:w===-1?m.hw*.28:.009),r,'jaw',side)
    }
   }
  }else if(!armed)add(1.014,-.034,0,.072,'head');
  if(fork){
   function tine(u,h,w,r){
    const bell=(x,a,d)=>Math.exp(-(((x-a)/d)**2));
    h+=.125*bell(u,1.56,.287)-.061*bell(u,1.927,.112);w*=1.27;
    add(.87+(u-.87)*(1+.104*D),.117+(h-.117)*(1+.061*D),w,r*(1+.054*D),'horn')}
   for(const [u,h,r] of [[.98,.34,.12],[1.14,.42,.1],[1.30,.47,.086],[1.46,.54,.083],[1.62,.64,.095]])tine(u,h,0,r);
   for(const s of [-1,1]){
    tine(1.72,.73,.11*s,.076);tine(1.82,.79,.14*s,.065);
    tine(1.90,.848,.08*s,.042);tine(1.86,.83,.24*s,.037);
    add(.93,.713,s*.072,.056,'chest')
   }
   front=.87+(1.911-.87)*(1+.104*D)
  }else if(horn){
   if(sp!=='herc'){
    front=scarab17.contact(sp,D,add);
    return {m,parts,front,horn,stag,armed,fork,pincer}
   }
   const L=.729;
   const u=k=>1+k*(1+.153*D);
   front=u(.987);
   for(let n=0;n<7;n++){
    const v=n/6;
    add(u(L*v),.081+.136*v**4,0,.093-.049*v,'horn')
   }
   for(const [k,y,r] of [[.08,.439,.098],[.24,.432,.086],[.41,.413,.078],[.57,.391,.069],[.71,.34,.061],[.83,.292,.055],[.94,.211,.042],[.98,.17,.029]])
     add(u(k),y,0,r,'chest')
  }
  return {m,parts,front,horn,stag,armed,fork,pincer}
 }
 const auto=(b,i,k)=>k===2?2:i===5&&b.sex==='M'&&horns.has(b.sp)?1:0;
 function body(b,s,i,k,score,stance,aim){
  const a=shape(b),r=scale(b),mass=.54+.46*r**3*(.48+a.m.width*.68+a.m.arch*.49);
  const feet=Array.from({length:6},(_,j)=>({side:j<3?-1:1,n:j%3,contact:false}));
  return {...a,b,r,s,feet,i,k,score,stance,aim,mass,inv:1/mass,
   ix:1/(.171*mass*r*r),iy:1/(.44*mass*r*r),iz:1/(.375*mass*r*r),
   x:-s*(r*a.front+.363),y:r*.386,z:0,vx:0,vy:0,vz:0,
   pitch:0,yaw:0,roll:0,wx:0,wy:0,wz:0,neck:0,bend:0,gape:.08,
   brace:0,slide:0,peak:0,tilt:0,air:0,braced:0}
 }
 function orient(a){
  const {s,pitch,yaw,roll}=a,cp=cos(pitch),sp=sin(pitch),cy=s*cos(yaw),sy=s*sin(yaw),cr=cos(roll),sr=sin(roll);
  a.U=[cy*cp,sp,-sy*cp];
  a.H=[-cy*sp*cr-sy*sr,cp*cr,sy*sp*cr-cy*sr];
  a.W=[sy*cr-cy*sp*sr,cp*sr,sy*sp*sr+cy*cr]
 }
 function local(a,x,y,z){
  const dx=(x-a.x)/a.r,dy=(y-a.y)/a.r,dz=(z-a.z)/a.r;
  const dot=v=>dx*v[0]+dy*v[1]+dz*v[2];
  return {x:dot(a.W),y:dot(a.H),z:-dot(a.U)}
 }
 function project(a){
  const {U,H,W,r,neck,bend,gape}=a,cn=cos(neck),sn=sin(neck),cb=cos(bend),sb=sin(bend),cg=cos(gape),sg=sin(gape);
  for(const p of a.parts){
   let {u,h,w}=p;
   if(p.jaw){
    const x=w-p.jaw*.581*a.m.hw,z=u-.947;
    w=p.jaw*.581*a.m.hw+x*cg+z*p.jaw*sg;u=.947+z*cg-x*p.jaw*sg
   }
   if(p.part!=='shell'&&p.part!=='chest'){
    const f=(u-.66)*cb+w*sb;w=w*cb-(u-.66)*sb;
    u=.66+f*cn-(h-.012)*sn;h=.012+f*sn+(h-.012)*cn
   }
   const x=a.x+r*(U[0]*u+H[0]*h+W[0]*w),y=a.y+r*(U[1]*u+H[1]*h+W[1]*w),z=a.z+r*(U[2]*u+H[2]*h+W[2]*w);
   p.vx=(x-(p.x??x))/dt;p.vy=(y-(p.y??y))/dt;p.vz=(z-(p.z??z))/dt;
   p.x=x;p.y=y;p.z=z;p.radius=p.r*r
  }
 }
 function force(a,x,y,z,fx,fy,fz){
  a.fx+=fx;a.fy+=fy;a.fz+=fz;
  x-=a.x;y-=a.y;z-=a.z;
  a.tx+=y*fz-z*fy;a.ty+=z*fx-x*fz;a.tz+=x*fy-y*fx
 }
 function step(a,t,ground,hit,hold){
  const {r,s,b,i,k,mass,stance,score}=a,sp=b.sp;
  const lift=stance===1,twist=stance===2,def=k===1,atk=i===5;
  const wind=pulse(t,0,.105,.12,.21),dash=pulse(t,.105,.23,.42,.64),time=hit===null?0:t-hit;
  const press=pulse(time,0,.105,.28,.47),low=pulse(t,.015,.202,.39,.57)*(1-ease(time,.049,.174));
  const thrust=pulse(time,.04,.166,.228,.419),offset=pulse(t,.032,.24,.31,.56);
  const crab=twist||k===2,side=sp==='rain'||sp==='gold'?-1:1;
  const spread=a.armed?(k===3||atk?.35:.17):.078;
  a.gape=.074+spread*low-(k===3||atk?.098:.043)*press;
  if(atk&&sp==='miyama')a.gape+=.165*pulse(time,.133,.184,.201,.255);
  a.neck=-(a.fork?(lift?.775:.61):a.pincer?.258:a.horn?.363:lift?.235:.094)*low
    +(lift?(a.fork?.104:a.pincer?.159:.24):k===3?.104:.063)*thrust;
  a.bend=(twist?.246:lift&&a.fork?.135:.026)*thrust*side;
  if(atk&&['metal','giraffe','granti'].includes(sp))a.bend+=.145*sin(time*24)*press;
  a.brace=clip(.55*wind+(def?.82:lift?.68:.416)*low+(def?.81:.37)*press);
  a.drive=dash*.64+press*.36;
  const gate=hit===null?1:1-ease(time,.0,.085),reach=(a.front-1)*r;
  const approach=(3.42+reach*1.22+(score-60)*.008)*gate;
  const power=clip(.2+score*.012,.34,1.57),extra=atk&&sp==='goliath'?.45*pulse(time,.12,.185,.21,.3):0;
  const motor=clip(approach,-.2,4)*dash-1.24*wind;
  const effort=(def?.81:k===4?.54:twist?.86:lift?.9:1)*power*(1+extra);
  const turn=side*(crab?.251:0);
  let desiredZ=turn*offset+a.aim*.38*dash;
  let wantYaw=turn*(offset-.87*press)+a.aim*.51*dash+(twist?side*.38:lift&&a.fork?.114:0)*thrust;
  let lean=(lift?.321:def?-.041:.029)*thrust-(a.fork?.04:.071)*low;
  let sway=(twist?.215:lift?.109:.025)*thrust*side;
  // Short bodies sidestep or bank. Serrated jaws can pull back during a
  // hold. These are motor requests, subject to the same support limits.
  if(atk)switch(sp){
   case 'tiger':case 'gold':case 'rosalia':
    desiredZ+=(sp==='tiger'?.32:.18)*(offset-press);
    wantYaw+=.29*(press-offset);break;
   case 'bomb':case 'rose':case 'jewel':
    wantYaw+=(sp==='bomb'?.49:.29)*(offset-press);
    sway+=.24*press;break;
   case 'lady':case 'bright':
    sway+=(sp==='lady'?.53:.24)*press;lean+=.12*thrust;break;
   case 'granti':case 'fork':case 'elk':
    desiredZ+=.24*thrust;wantYaw+=.215*(offset-thrust);break;
   case 'sun':case 'diver':
    lean+=.125*(press-low);sway+=.13*sin(28*t)*dash;break
  }
  // The command starts after the observed contact. The prefix of the
  // replay is identical for every response, including the unassisted one.
  const follow=a.follow,drive=pulse(time,.036,.128,.235,.378),reload=pulse(time,.036,.1,.116,.194);
  const kick=pulse(time,.121,.201,.254,.38);
  let push=0,liftFeet=0;
  if(follow===0){
   a.brace=clip(a.brace+.49*drive);a.neck-=.092*drive;lean-=.072*drive;
   push=11*power*drive;wantYaw*=1-.67*drive
  }else if(follow===1){
   a.brace=clip(a.brace+.48*reload-.23*kick);
   a.neck+=(a.horn?.32:.223)*(kick-reload);lean+=.28*kick-.17*reload;
   liftFeet=.143*kick;push=(8*kick-10*reload)*power
  }else if(follow===2){
   a.bend-=.365*side*drive;wantYaw-=.62*side*drive;desiredZ+=.382*side*drive;
   a.gape+=.23*drive;push=8*kick-14*reload;sway-=.31*side*drive
  }
  // Extra motor effort starts only once a real collision has latched.
  // A released fulcrum cannot lift. Ramp down with the head rather
  // than snapping the joint back to its open position on separation.
  if(hold?.side===s){
   const age=t-hold.start,stop=hold.end==null?1:1-ease(t,hold.end,hold.end+.091);
   const clamp=ease(age,0,.052)*stop,lever=ease(age,.028,.128)*stop;
   const turn=ease(age,.079,.203)*stop*hold.turn;
   if(hold.kind==='stag'){
    // A longer spread needs more time to close against a bulky rival.
    const closure=ease(age,.012,.09)*stop;
    a.gape=lerp(a.gape,.011,closure);
    a.neck+=.206*lever;a.bend+=.148*turn;
    lean+=.128*lever;wantYaw+=.31*turn;sway+=.184*turn;
    desiredZ-=.071*turn;a.brace=clip(a.brace+.21*clamp);
    liftFeet+=.056*lever
   }else if(hold.kind==='pincer'){
    // The upper tine is fixed to the thorax. Close the gap by tipping
    // the lower tine, then carry the pair by lifting the thorax.
    a.neck=lerp(a.neck,.089,clamp);
    lean+=.132*lever;liftFeet+=.071*lever;
    a.brace=clip(a.brace+.18*(clamp-lever));a.bend*=1-.72*clamp
   }else if(hold.kind==='fork'){
    const dip=pulse(age,0,.026,.038,.087)*stop;
    lean+=.06*lever-.104*dip;liftFeet+=.036*lever;
    a.neck-=.078*dip;a.brace=clip(a.brace+.23*dip);
    wantYaw+=.08*turn
   }
  }
  const pull=atk&&sp==='saw'?pulse(time,.088,.163,.197,.254):0;
  const speed=a.vx*s,accel=clip((motor-speed)*(14*gate+4.4*(1-gate))+press*effort*25-36*pull+push,-29,41);
  const lateral=clip((desiredZ-s*a.z)*99-11*s*a.vz,-18,18);
  const steer=clip((wantYaw-a.yaw)*84-9*a.wy,-32,32);
  const [,mu,kinetic,drag]=grounds[ground];
  a.fx=a.fz=a.tx=a.tz=a.ty=0;a.fy=-mass*G;
  orient(a);project(a);
  let normal=0,slip=0,fall=0;
  for(const f of a.feet){
   f.weight=0;
   const foot=limbs14.stance(sp,a.m.width,f.side,f.n,a.brace,a.m.proportion.leg);
   const w=foot.x*r,u=-foot.z*r;
   // Search in alternating tripods on lost support. The toe reaches
   // ahead of the pitch, stays clear of the floor in swing and pins
   // at the actual new landing site on touchdown.
   const seek=ease(f.free||0,.014,.085);
   const swing=(f.free||0)*39+(f.side>0?Math.PI:0)+f.n*2.29;
   const reach=seek*r*((1-f.n)*.086+.13*sin(swing));
   const spread=seek*r*f.side*(.067+.103*cos(swing));
   const x=a.x+a.U[0]*(u+reach)+a.W[0]*(w+spread),z=a.z+a.U[2]*(u+reach)+a.W[2]*(w+spread);
   const leg=(.386-.078*a.brace+(lift?.126:.016)*thrust+liftFeet)*r;
   const y=a.y-leg+(a.U[1]-lean)*u*.72+(a.W[1]-sway)*w*.71;
   const vz=a.vy+a.wz*(x-a.x)-a.wx*(z-a.z);
   const floor=foothold18.height(ground,a.offset+x,z);
   const load=clip(G-480*(y-floor)/r-9.7*vz,0,3.7*G)*mass/6;
   const targetY=max(floor,y-.048*r+seek*r*(.029+.076*sin(swing+.54)));
   if(load===0)f.free=(f.free||0)+dt;
   else{
    // Grip builds as the claws fold back into the substrate.
    if(f.free>.041)f.plant=t;
    f.free=0
   }
   const drift=f.contact?hypot(x-f.x,z-f.z):0;
   // A claw stays planted in world space through stance. Unload alternating
   // tripods when there is no reach left. Swinging feet exert no force.
   if(!f.contact||load===0){
    f.x=x;f.z=z;f.y=targetY;f.phase=0
   }else if(!f.phase&&drift>(.208+.045*((f.n+Number(f.side>0))%2))*r){
    f.phase=1;f.startX=f.x;f.startZ=f.z
   }
   if(!f.phase&&load>0)f.y=foothold18.height(ground,a.offset+f.x,f.z);
   if(f.phase){
    const u=clip(f.phase/12);
    f.y=floor+.095*r*sin(Math.PI*u);f.x=lerp(f.startX,x,ease(u,0,1));f.z=lerp(f.startZ,z,ease(u,0,1));
    f.phase=u>=1?0:f.phase+1
   }
   f.contact=load>0;
   if(!f.contact){fall++;continue}
   const weight=f.phase?0:load;
   if(!weight)continue;
   const dx=f.x-a.x,dz=f.z-a.z;
   let fx=(s*accel+dz*steer*.4)*mass/6,fz=(s*lateral-dx*steer*.4)*mass/6;
   const friction=hypot(fx,fz),cap=weight*mu*(def?1.13:1)*(f.plant==null?1:.58+.42*ease(t-f.plant,0,.036));
   if(friction>cap){
    const q=min(.96*cap,weight*kinetic)/friction;
    fx*=q;fz*=q;
    const walk=dt*(1-q)*min(2.5,friction*3/mass);
    slip+=walk/6;
    f.x-=walk*fx/max(.01,friction*q);f.z-=walk*fz/max(.01,friction*q)
   }
   normal+=weight;
   f.y=foothold18.height(ground,f.x+a.offset,f.z);
   f.weight=weight;f.shearX=fx;f.shearZ=fz;
   force(a,f.x,f.y,f.z,fx,weight,fz)
  }
  const planted=clip(normal/(mass*G));
  a.slide+=slip;a.air=fall/6;
  if(hit!=null&&t>=hit){
   if(fall>=3){
    a.freeSince??=t;
    if(t-a.freeSince>=.021)a.lost??=a.freeSince
   }else a.freeSince=null;
   if(a.lost!=null&&a.planted==null){
    if(fall<=2&&planted>.48){
     a.solidSince??=t;
     if(t-a.solidSince>=.017)a.planted=a.solidSince
    }else a.solidSince=null
   }
  }
  a.fx-=drag*a.vx*mass*planted;a.fz-=drag*a.vz*mass*planted;
  // Body clearance and passive angular damping remain active if feet fold.
  let lowest=0,point=null;
  for(const p of a.parts){
   if(p.y-p.radius>lowest+.05)continue;
   const gap=p.y-p.radius-foothold18.height(ground,a.offset+p.x,p.z);
   if(gap<lowest){lowest=gap;point=p}
  }
  if(point)force(a,point.x,point.y-point.radius-lowest,point.z,0,min(145,max(0,-lowest*1540-24*point.vy))*mass,0);
  a.tx-=a.wx*(1.65+10*planted)/a.ix;
  a.ty-=a.wy*(1.88+2*planted)/a.iy;
  a.tz-=a.wz*(1.54+9*planted)/a.iz;
  if(atk&&sp==='frog'&&t>.181&&t<.256&&normal>0)a.fy+=mass*57
 }
 function integrate(a){
  const v=(u,f,inv,limit)=>clip(u+dt*f*inv,-limit,limit);
  a.vx=v(a.vx,a.fx,a.inv,5);a.vy=v(a.vy,a.fy,a.inv,5.7);a.vz=v(a.vz,a.fz,a.inv,3.2);
  a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;
  a.wx=v(a.wx,a.tx,a.ix,6);a.wy=v(a.wy,a.ty,a.iy,4);a.wz=v(a.wz,a.tz,a.iz,6);
  a.roll=clip(a.roll-a.s*a.wx*dt,-1.03,1.03);
  a.pitch=clip(a.pitch+a.s*a.wz*dt,-.79,1.12);a.yaw=clip(a.yaw+a.wy*dt,-.89,.89);
  if(abs(a.roll)>.23||abs(a.pitch)>.34||a.y>.51*a.r){
   const turn=abs(a.wx)+.62*abs(a.wz);
   if(turn>(a.spin?.power||0))a.spin={power:turn,roll:-a.s*a.wx,pitch:a.s*a.wz}
  }
  a.peak=max(a.peak,a.y-.386*a.r);a.tilt=max(a.tilt,abs(a.pitch),abs(a.roll))
 }
 // Reverse the head and jaw rotations so a scuff stays on the same
 // surface after the beetle opens its mandibles or lifts its head.
 function scuff(a,p,x,y,z){
  let {x:w,y:h,z:v}=local(a,x,y,z);
  if(p.part!=='shell'&&p.part!=='chest'){
   const cn=cos(a.neck),sn=sin(a.neck),cb=cos(a.bend),sb=sin(a.bend);
   const u=-v-.66,f=u*cn+(h-.012)*sn;
   h=.012+(h-.012)*cn-u*sn;v=-.66-f*cb+w*sb;w=w*cb+f*sb;
   if(p.jaw){
    const cx=p.jaw*.581*a.m.hw,dx=w-cx,dz=-v-.947,c=cos(a.gape),s=p.jaw*sin(a.gape);
    w=cx+dx*c-dz*s;v=-.947-dz*c-dx*s
   }
  }
  return {x:w,y:h,z:v,part:p.part}
 }
 function collide(a,b,t,out){
  // Resolve the deepest overlap on each side of the contact manifold.
  // Relative velocity includes the moving jaw/neck surfaces, not just COM.
  const manifold=[null,null,null];
  for(const p of a.parts)for(const q of b.parts){
   const dx=q.x-p.x,r=p.radius+q.radius;
   if(abs(dx)>=r)continue;
   const dy=q.y-p.y,dz=q.z-p.z,sq=dx*dx+dy*dy+dz*dz;
   if(sq>=r*r)continue;
   const slot=abs(p.z+q.z)<.14?1:p.z+q.z<0?0:2;
   const d=max(.0001,sqrt(sq)),overlap=r-d;
   if(!manifold[slot]||manifold[slot].overlap<overlap)manifold[slot]={p,q,overlap,nx:dx/d,ny:dy/d,nz:dz/d}
  }
  const sites=manifold.filter(Boolean);
  const apply=(x,y,z,fx,fy,fz)=>{
   force(a,x,y,z,-fx,-fy,-fz);force(b,x,y,z,fx,fy,fz)
  };
  for(const {p,q,overlap,nx,ny,nz} of sites){
   const x=p.x+nx*(p.radius-overlap*.5),y=p.y+ny*(p.radius-overlap*.5),z=p.z+nz*(p.radius-overlap*.5);
   const vx=p.vx-q.vx,vy=p.vy-q.vy,vz=p.vz-q.vz;
   const closing=nx*vx+ny*vy+nz*vz;
   const normal=clip(2110*overlap+26*closing,0,142)/sqrt(sites.length);
   const grip=(p.jaw||q.jaw)?.61:.38;
   const tangent=min(11,grip*normal/max(.001,hypot(vx-nx*closing,vy-ny*closing,vz-nz*closing)));
   const fx=nx*normal+(vx-nx*closing)*tangent,fy=ny*normal+(vy-ny*closing)*tangent,fz=nz*normal+(vz-nz*closing)*tangent;
   apply(x,y,z,fx,fy,fz);
   if(out.hit===null){out.hit=t;out.site={x,y,z};out.parts=[p.part,q.part];out.origin=[a.x,b.x]}
   out.depth=max(out.depth,overlap);out.impulse+=normal*dt;
   if(normal>out.high)out.strike=[scuff(a,p,x,y,z),scuff(b,q,x,y,z)];
   out.high=max(out.high,normal);out.vertical+=fy*dt;
   if(!out.lock&&!out.broken&&t<.6){
    for(const [m,l,r] of [[a,p,q],[b,q,p]]){
     const latch=(l.jaw||m.pincer&&['chest','horn'].includes(l.part))&&(m.k===3||m.i===5);
     const under=!latch&&l.part==='horn'&&m.stance===1&&l.y<r.y+.032;
     if(!latch&&!under)continue;
     out.lock={p,q,t,side:m.s,under,dx:q.x-p.x,dy:q.y-p.y,dz:q.z-p.z};
     const kind=m.fork?'fork':m.stag?'stag':m.pincer?'pincer':under?'scoop':'grip';
     const name={fork:'潜角挑举',stag:'合颚侧拧',pincer:'双角夹举',scoop:'压角上挑',grip:'咬合牵引'}[kind];
     out.grapple={kind,name,start:t,peak:t,load:0,side:m.s,turn:l.jaw||Math.sign(m.s*z)||1,path:[]};
     out.catch=t;out.captor=m.s;out.scoop=under;break
    }
   }
  }
  const grip=out.lock;
  if(grip){
   // A breakable spring in three directions. Side torque, large separation
   // or opening the jaws releases the hold before the next exchange.
   const {p,q,side,under}=grip,held=side===1?b:a,captor=side===1?a:b;
   const dx=p.x-q.x+grip.dx,dy=p.y-q.y+grip.dy,dz=p.z-q.z+grip.dz;
   const fx=min(0,305*dx+7*(p.vx-q.vx)),fy=337*dy+7*(p.vy-q.vy),fz=292*dz+6*(p.vz-q.vz);
   const mark=out.grapple;
   const px=(p.x+q.x)/2,py=(p.y+q.y)/2,pz=(p.z+q.z)/2;
   mark.path.push([px,py,pz]);
   const load=hypot(fx,fy,fz),limit=(under?82:65)*clip(.6+captor.score*.007,.75,1.55);
   const shear=abs(held.yaw-captor.yaw)+abs(dz)*3;
   if(t-grip.t>.048&&(load>limit||shear>(held.follow===2&&t-out.hit>.036?.24:held.stance===2?.36:.82)||captor.follow===2&&t-out.hit>.096)||t-grip.t>.334||t>.69){
    mark.end=t;out.broken=t;out.escape=t-grip.t<.327&&t<.69;out.lock=null
   }else {
    const f=min(1,limit/max(.01,load));apply(px,py,pz,f*fx,f*fy,f*fz);
    // Weight opposing load and actual lift of the point of contact.
    // Replay centres the lens here instead of guessing from the winner.
    const intensity=load*f+max(0,py-mark.path[0][1])*105;
    if(intensity>=mark.load){mark.load=intensity;mark.peak=t}
   }
  }
 }
 function pose(a){
  return [a.x,a.y,a.z,a.pitch,a.yaw,a.roll,a.neck,a.bend,a.gape,a.brace,a.drive,a.air,...a.feet.flatMap(f=>[f.x,f.y,f.z])]
 }
 function solve({a,b,i,j,left,right,k=i,l=j,venue=0,stance=auto(a,i,k),rival=auto(b,j,l),aim=0,follow=-1,offset=0}){
  const A=body(a,1,i,k,left,stance,aim),B=body(b,-1,j,l,right,rival,0);
  A.follow=follow;A.offset=B.offset=offset;
  for(const m of [A,B])m.y+=foothold18.height(venue,m.x+offset,0);
  const out={frames:[],follow,hit:null,high:0,depth:0,impulse:0,vertical:0,stance,rival,venue,lock:null};
  for(let n=0;n<=192;n++){
   const t=n*dt;
   step(A,t,venue,out.hit,out.grapple);step(B,t,venue,out.hit,out.grapple);
   collide(A,B,t,out);
   foothold18.brace(A,B,out.hit,t,force,dt);
   foothold18.brace(B,A,out.hit,t,force,dt);
   if(n%3===0)out.frames.push([pose(A),pose(B)]);
   integrate(A);integrate(B)
  }
  const stats=m=>({lost:m.lost,planted:m.planted,peak:m.peak,tilt:m.tilt,slip:m.slide,mass:m.mass,spin:m.spin,braced:m.braced,restOn:m.restOn});
  out.stats=[stats(A),stats(B)];
  const travel=out.hit===null?0:(A.x+B.x-out.origin[0]-out.origin[1])*.5;
  const unseat=m=>min(1,m.peak*1.21+m.tilt*.51);
  // Resolve the exchange only after integrating. Cap the influence of a
  // glancing contact so that stamina, traits and the input trial still matter.
  out.travel=travel;
  // A perfectly mirrored bout cannot grant a side bonus. With equally deep
  // contacts at both jaw tips the manifold may pick either tip first.
  const mirrored=follow===-1&&left===right&&i===j&&k===l&&stance===rival&&!aim&&a.sp===b.sp&&a.sex===b.sex&&
   A.r===B.r&&A.m.width===B.m.width&&A.front===B.front;
  out.edge=out.hit===null||mirrored?0:Math.round(clip(21*travel+16*(unseat(B)-unseat(A))+6*(B.slide-A.slide),-23,23));
  out.margin=left-right+out.edge;
  out.amount=out.hit===null?0:16+Math.round(min(20,abs(travel)*8+abs(out.margin)*.39+5*max(unseat(A),unseat(B))));
  out.lock=null;
  return out
 }
 function read(out,t){
  const f=clip(t*80,0,out.frames.length-1),j=Math.floor(f),q=out.frames[j+1]||out.frames[j];
  return out.frames[j].map((p,i)=>p.map((v,k)=>lerp(v,q[i][k],f-j)))
 }
 function targets(row){
  const [x,y,z,pitch,yaw,roll]=row;
  return (s,r)=>{
   const a={x,y,z,pitch,yaw,roll,s,r};orient(a);
   return Array.from({length:6},(_,j)=>local(a,...row.slice(12+3*j,15+3*j)))
  }
 }
 // After the scored contact, continue the loser's motion against the
 // substrate. Cache a short landing trace, including the feet's righting
 // torque. It is purely visual and cannot score another push.
 function landing(p,loser,exit){
  const start=p.frames[59][loser],prev=p.frames[58][loser];
  const stat=p.stats[loser],spin=stat.spin||{power:0,roll:0,pitch:0};
  const [,grip,slide,drag]=grounds[p.venue];
  const sign=Math.sign(spin.roll||start[5]||spin.pitch||1);
  const overturn=stat.tilt>.53&&stat.peak+.046*spin.power>.425;
  if(!overturn&&!exit&&stat.peak<.16&&stat.tilt<.39)return null;
  const duration=exit?.48:overturn?.86+.16/grip:.4+.035/grip;
  const count=Math.ceil(duration/dt),rows=[];
  const speed=clip(spin.power*.65+stat.peak*3,0,8);
  let rotation=0,omega=sign*speed,dy=0,vy=clip((start[1]-prev[1])*80,-2,3.5);
  let bounce=0;
  for(let j=0;j<=count;j++){
   const u=j/count,time=duration*u;
   const end=ease(u,.81,1);
   rows.push([rotation*(1-end),dy*(1-end),bounce*(1-end)]);
   // At a rim exit there is no support reaction. In the ring the shell
   // springs once on hard surfaces, sinking into loose substrate.
   if(exit){
    const lip=clip((time-.147)/.33);
    rows[j]=[sign*(1.9+speed*.425)*(1-Math.exp(-1.91*u)),(.18+stat.peak*.31)*Math.sin(Math.PI*u)-1.51*lip*lip,0]
   }else{
    if(j===0)vy=max(vy,overturn?1.64+.16*speed:.79+.08*speed);
    vy-=G*dt;dy+=vy*dt;
    if(dy<0){
     dy=0;
     vy=vy<-.39?-vy*clip(.395-.065*drag,.06,.38):0;
     bounce=max(bounce,vy)
    }
    bounce*=1-8*dt;
    const inverted=overturn?sign*Math.PI*ease(u,0,.35)*(1-ease(u,.43,.84)):0;
    const torque=clip((inverted-rotation)*204-omega*(14+2*slide),-92,92);
    omega+=torque*dt;rotation+=omega*dt;
   }
  }
  return {overturn,exit,duration,rows}
 }
 function moment(p){
  if(p.grapple)return p.grapple.peak;
  return p.stats.find(m=>m.lost!=null)?.lost??p.hit??.334
 }
 function trace(p,t){
  const g=p.grapple;
  if(!g?.path?.length)return p.site;
  const k=clip((t-g.start)/dt,0,g.path.length-1),n=Math.floor(k),v=g.path[n],w=g.path[n+1]||v;
  const a=ease(t,g.start,g.start+.034);
  const [x,y,z]=v.map((c,j)=>lerp(c,w[j],k-n));
  return {x:lerp(p.site.x,x,a),y:lerp(p.site.y,y,a),z:lerp(p.site.z,z,a)}
 }
 function label(p){
  if(p.hit===null)return '错身避开';
  const tip=p.stats.some(a=>a.peak>.22||a.tilt>.57);
  if(p.catch!=null&&p.broken-p.catch>.04){
   if(p.escape)return p.scoop?'挑起后滑脱':'咬合后挣脱';
   return p.scoop?'角下挑举':'夹持牵引'
  }
  if(tip)return '撬起失衡';
  if(p.stats.some(a=>a.slip>.38))return '足下打滑';
  if(abs(p.site.z)>.155)return '偏心碰撞';
  return '正面相抵'
 }
 return {solve,landing,moment,trace,followups,scale,shape,auto,grounds,stances,read,targets,label}
})();
