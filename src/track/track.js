// Habitat motion in metres of the display model. Local +Y is up, -Z is the head.
// Paths are sampled by arc length, so footfalls do not accelerate on tight bends.
const track14=(()=>{
 const {sin,cos,PI,max,min,abs,hypot,atan2}=Math;
 const clamp01=x=>min(1,max(0,x)),ease=x=>clamp01(x)**2*(3-2*clamp01(x));
 const mix=(a,b,t)=>a+(b-a)*t;
 const stride={walk:.72,climb:.65,squeeze:.34,dig:.24,swim:1.45};
 function create(T,b,land){
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),yUp=v(0,1,0);
  const pond=b.sp==='diver',soil=(x,z)=>v(x,land.height(x,z),z);
  const H=land.hollow,root=pond?v(0,1.24,2.4):soil(0,3.2);
  const species=terrain13.habitat(b),sel=terrain13.available(b);
  const scale=Math.min(1.13,Math.max(.68,species[5]/211))*(b.sex==='F'?.94:1)*Math.max(.94,Math.min(1.06,b.mm/(spec(b).base[+(b.sex==='F')]||b.mm)));
  const pace=Math.max(.74,Math.min(1.45,species[4]*Math.sqrt(habits12.describe(b).pace)))*(b.energy<30?.75:1);
  const lift=pond?0:.34*scale;
  let last=root.clone(),face=v(.63,0,-.78).normalize(),clock=0,steps=0,cycle=0,mode='',queue='',path=[],index=0,time=0,rate=1,now=null;
  const ramp=u=>u-sin(2*PI*u)*.109;
  function add(span,pose,label,fn,extra={}){path.push({span,pose,label,fn,extra})}
  function turn(f,extra={}){
   const from=face.clone(),a=last.clone();
   const ang=atan2(from.x,-from.z),target=atan2(f.x,-f.z),da=atan2(sin(target-ang),cos(target-ang));
   if(abs(da)>.055)add((.11+.43*abs(da))/pace,pond?'swim':extra.branch?'climb':'walk',pond?'转向水流':'调整落脚点',u=>{
    const m=ease(u),theta=ang+da*m;
    return {base:a.clone(),dir:v(sin(theta),mix(from.y,f.y,m),-cos(theta)).normalize(),cycles:abs(da)*m*1.12,amount:.85*sin(PI*u)}
   },extra);
   face=f.clone()
  }
  function wait(span,pose,label,extra={}){
   const a=last.clone(),f=face.clone();
   add(span,pose,label,u=>({base:a.clone(),dir:f.clone(),cycles:span*u*.44,amount:.05}),extra)
  }
  function curve(pts,pose,label,speed,extra={}){
   const c=new T.CatmullRomCurve3([last.clone(),...pts],false,'centripetal'),len=c.getLength();
   const begin=c.getTangentAt(0);turn(begin,extra.inward?{cave:true}:{});
   const count=len/(stride[pose]*scale);
   add(len/speed/pace,pose,label,u=>{
    let t=ramp(u);
    if(b.sp==='tiger')t-=sin(t*PI*6)*.037;
    if(pose==='swim')t-=sin(PI*t)*sin(t*count*2*PI)*.54/(count*2*PI);
    t=clamp01(t);
    const pos=c.getPointAt(t);
    if(!pond&&!extra.cave)pos.y=land.height(pos.x,pos.z);
    const f=c.getTangentAt(t);
    if(!pond){f.y=0;f.normalize()}
    return {base:pos,dir:f,cycles:t*count,amount:Math.min(1,.42+.94*sin(u*PI))}
   },extra);
   last=pts.at(-1).clone();face=c.getTangentAt(1)
  }
  function climb(){
   const point=t=>land.branch(clamp01(t)),fwd=t=>point(t+.005).sub(point(t-.005)).normalize();
   const length=Array.from({length:50},(_,i)=>point((i+1)/50).distanceTo(point(i/50))).reduce((x,y)=>x+y);
   const top=b.sp==='herc'||b.sp==='giraffe'?.81:.885;
   curve([soil(-.18,2.57),point(0)],'walk','靠近树根',1.43);
   for(const sign of [1,-1]){
    const up=sign>0;
    turn(fwd(up?0:top).multiplyScalar(sign),{branch:true,arc:up?0:top});
    add(length*top/(1.35*pace),'climb',up?'前足抓握 · 向上攀爬':'抓稳树皮 · 下行',u=>{
     const k=ramp(u),arc=(up?k:1-k)*top;
     return {base:point(arc),dir:fwd(arc).multiplyScalar(sign),cycles:length*top*k/(stride.climb*scale),arc}
    },{record:true,branch:true});
    last=point(up?top:0);face=fwd(up?top:0).multiplyScalar(sign);
    if(up)wait(1.65,'sniff','在枝头探路',{branch:true,arc:top,record:true})
   }
   curve([soil(-.12,2.67),root],'walk','回到林下',1.33)
  }
  function hollow(){
   const x=H.x, start=H.z+1.27;
   const edge=v(x,H.y-H.radius+.048,start),inside=v(x,edge.y,H.endZ+1.07);
   curve([soil(-1.74,3.05),soil(x+.23,1.95),edge],'walk','沿着树根探路',1.79);
   turn(v(0,0,-1));
   wait(.64,'sniff','触角探入洞口');
   curve([v(x,edge.y,H.z-.34),inside],'squeeze','低伏 · 钻入树洞',1.23,{record:true,cave:true,inward:true});
   wait(1.05,'rest','藏进木隙深处',{cave:true,hidden:true});
   // Turn in the dark pocket, keeping the long axis away from the walls at the lip.
   turn(v(0,0,1),{cave:true,hidden:true});
   curve([v(x,edge.y,H.z),edge],'squeeze','探头 · 离开树洞',1.24,{record:true,cave:true});
   curve([soil(x+.29,1.81),soil(-2.18,3.47),root],'walk','循迹返回',1.68)
  }
  function dig(){
   const pit=soil(3.53,3.32),f=v(.54,0,-.84).normalize(),len=1.07*scale;
   const entry=pit.clone().addScaledVector(f,-len);
   curve([soil(1.42,4.21),entry],'walk','寻找松软的腐殖土',1.78);
   turn(f);wait(.67,'sniff','试探土面');
   for(const side of [1,-1]){
    const down=side===1;
    add(4.18/pace,'dig',down?'前足拨土 · 潜入':'顶开松土 · 出土',u=>{
     const k=u-.07*sin(u*2*PI),dep=down?k:1-k;
     const pitch=side*1.05*sin(PI*dep);
     const base=pit.clone().addScaledVector(f,len*(-1+1.55*dep));
     base.y-=scale*(1.53*dep-.017*sin(k*12*PI));
     const dir=f.clone().multiplyScalar(side*cos(pitch));dir.y=-sin(pitch);
     return {base,dir,depth:dep,cycles:k*7,amount:1}
    },{earth:true,record:true,pit});
    if(down){
     last=pit.clone().addScaledVector(f,.55*len);last.y-=1.53*scale;
     face=f.clone();wait(.95,'rest','土层下的轻微起伏',{earth:true,pit,hidden:true,depth:1});
     turn(f.clone().negate(),{earth:true,pit,hidden:true,depth:1})
    }
   }
   last=entry;face=f.clone().negate();
   curve([soil(1.51,4.63),root],'walk','抖落细屑',1.74)
  }
  function patrol(){
   curve([soil(2.54,4.22),soil(5.62,2.36),soil(5.7,.3)],'walk',b.sp==='tiger'?'短跑 · 定睛追踪':'巡察地表',2.12,{record:true});
   wait(.88,'sniff','停步探路',{record:true});
   curve([soil(4.82,1.09),soil(2.4,2.42),root],'walk','沿地表返回',1.95,{record:true})
  }
  function aquatic(key){
   if(key==='surface'){
    curve([v(-2.7,1.46,.1),v(-1.41,2.5,-1.8),v(.24,2.98,-1.08)],'swim','向水面上浮',1.89,{record:true});
    const origin=last.clone(),initial=face.clone();
    add(2.74,'rest','腹端贴近水面 · 换气',u=>{
     const h=ease(min(u,1-u)*4);
     return {base:origin.clone(),dir:initial.clone().lerp(v(.56,-.61,.56).normalize(),h).normalize(),cycles:1.4*u,amount:.14}
    },{breathe:true,record:true});
    curve([v(2,2.34,.4),v(1.57,1.43,2.06),root],'swim','携气下潜',1.91,{record:true})
   }else{
    const reef=key==='weed';
    curve(reef?[v(3.6,1.72,3.14),v(5.38,1.31,.36),v(4.17,1.54,-2.67),v(1.95,.87,-1.01),root]:
     [v(-3.68,1.81,2.06),v(-4.16,.86,-1.72),v(-.48,1.87,-3.12),v(2.31,2.15,-.26),root],
     'swim',reef?'在水草间穿行':'后足划水 · 滑行',2.44,{record:true})
   }
  }
  function start(k){
   const next=k||terrain13.select(b,cycle,mode);
   mode=next;queue='';cycle++;index=0;path=[];time=0;
   if(pond)aquatic(mode);else ({dig,patrol,climb,hollow})[mode]();
   wait(1.28,'sniff',pond?'水中悬停':'停步探查')
  }
  start(sel.includes('climb')&&b.sp==='rain'?'climb':terrain13.select(b,cycle,''));
  function request(k){
   if(!sel.includes(k))return;
   if(k===mode){queue='';return}
   const a=path[index],z=a.fn(time/a.span);
   if(z.base.distanceTo(root)<.13){face=z.dir;last=root.clone();start(k);return}
   // Return from free ground. A climbing or burrowing animal first finds its footing.
   if(!pond&&!a.extra.branch&&!a.extra.cave&&!a.extra.earth&&z.base.y>-.12&&index<path.length-2&&!queue){
    last=z.base;face=z.dir;steps+=z.cycles;path=[];index=0;time=0;
    curve([root],'walk','转向 · 回到树根',1.74);wait(.23,'sniff','重新探路')
   }
   queue=k
  }
  function step(dt){
   clock+=dt;rate+=(queue?2.15-rate:1-rate)*(1-Math.exp(-dt*6));time+=dt*rate;
   while(time>=path[index].span){
    const q=path[index];steps+=q.fn(1).cycles;time-=q.span;
    if(++index===path.length){const carry=time;start(queue);time=carry}
   }
   const q=path[index],u=time/q.span,z=q.fn(u),phase=(steps+z.cycles)%1;
   const p={...q.extra,...z,phase,pose:q.pose,mode,label:q.label,queue,cycle,scale,clock,amount:z.amount??1};
   const arc=p.arc||0;
   let normal=yUp.clone();
   if(p.branch){
    const f=land.branch(min(1,arc+.004)).sub(land.branch(max(0,arc-.004))).normalize();
    normal.addScaledVector(f,-normal.dot(f)).normalize()
   }else if(pond||p.earth)normal.addScaledVector(p.dir,-normal.dot(p.dir)).normalize();
   const forward=p.dir.clone().addScaledVector(normal,-p.dir.dot(normal)).normalize();
   const side=forward.clone().cross(normal).normalize();
   const bob=(.009*sin(4*PI*phase)+.006*sin(clock*2.3))*scale;
   p.normal=normal;p.fwd=forward;
   p.position=p.base.clone().addScaledVector(normal,lift+bob);
   p.rotation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,normal,forward.clone().negate()));
   const r=(1.18-.265*arc)/scale;
   const g=p.branch?ease(arc/.16):0;
   const cave=p.cave?ease((H.z+1.22-p.base.z)/1.2):0;
   p.buried=!!(p.hidden||p.depth>.54||p.cave&&p.base.z<H.z-.43);
   p.ground=(x,z)=>{
    const curvature=r-Math.sqrt(max(.01,r*r-min(.85*r,abs(x))**2));
    const floor=pond?-.38:-.34-bob/scale;
    return floor-min(.46,g*curvature)+cave*(1.3-sqrtSafe(1.69-x*x))*.65
   };
   return now=p
  }
  return {request,step,get current(){return now}}
 }
 const sqrtSafe=v=>Math.sqrt(Math.max(.01,v));
 return {create}
})();