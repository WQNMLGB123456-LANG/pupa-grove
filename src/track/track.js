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
  const habit=habits12.describe(b),age=patina19.read(b),quirk=habit.name;
  const timid=['谨慎','胆小','孤僻'].includes(quirk),quick=['好动','机敏'].includes(quirk);
  const bold=quirk==='好斗',hungry=quirk==='贪吃'||b.food<25;
  const pace=max(.49,min(1.55,species[4]*Math.sqrt(habit.pace)*age.pace*(b.energy<30?.75:1)));
  const calm=1+.48*age.old+.29*age.fresh+(timid?.33:quick?-.19:quirk==='慵懒'?.45:0);
  const restTime=calm*(habit.spot==='bark'||b.energy<35?1.35:1);
  const lead=(age.seed&1)?-1:1,food=spec(b).food;
  let alarm=0,feeding=false,visits=0;
  const alertSpan=(bold?.94:timid?2.15:b.sp==='tiger'?.91:pond?1.08:1.48)*calm;
  land.provision(food,b.food>0);
  function startle(){
   // Pause the route without rewinding to the start of the current stride.
   if(alarm>0)return;
   alarm=alertSpan
  }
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
   const point=t=>land.branch(min(1.16,max(0,t))),fwd=t=>point(t+.005).sub(point(t-.005)).normalize();
   const length=Array.from({length:50},(_,i)=>point((i+1)/50).distanceTo(point(i/50))).reduce((x,y)=>x+y);
   // The broken end of the visible log lies at branch(1.173). Approach
   // just far enough for one forefoot to feel beyond its ragged edge.
   const top=1.173-(b.sp==='herc'||b.sp==='giraffe'?1.26:1.15)*scale/7.813;
   curve([soil(-.18,2.57),point(0)],'walk','靠近树根',1.43);
   for(const sign of [1,-1]){
    const up=sign>0;
    turn(fwd(up?0:top).multiplyScalar(sign),{branch:true,arc:up?0:top});
    add(length*top/(1.35*pace),'climb',up?'前足抓握 · 向上攀爬':'抓稳树皮 · 下行',u=>{
     const k=ramp(u),arc=(up?k:1-k)*top;
     return {base:point(arc),dir:fwd(arc).multiplyScalar(sign),cycles:length*top*k/(stride.climb*scale),arc}
    },{record:true,branch:true});
    last=point(up?top:0);face=fwd(up?top:0).multiplyScalar(sign);
    if(up){
     const edge={branch:true,arc:top,record:true};
     wait((b.sp==='rosalia'?2.54:quirk==='好奇'?2.26:1.81)*calm,'sniff',
      b.sp==='rosalia'?'触角扫过断枝 · 伸足试探':'前足轮探 · 枝头悬空',{...edge,action:'probe'});
     wait(.89*calm,'sniff','收足 · 寻找回路',{...edge,action:'withdraw'})
    }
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
   wait((b.sp==='flat'||b.sp==='bomb'?3.42:2.29)*restTime,'rest','贴壁收足 · 木隙小憩',{cave:true,hidden:true,action:'shelter'});
   wait(.71*calm,'sniff','触角轻动 · 重新探路',{cave:true,hidden:true});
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
     face=f.clone();wait(1.53*restTime,'rest','土层下的轻微起伏',{earth:true,pit,hidden:true,depth:1,action:'shelter'});
     turn(f.clone().negate(),{earth:true,pit,hidden:true,depth:1})
    }
   }
   last=entry;face=f.clone().negate();
   curve([soil(1.51,4.63),root],'walk','抖落细屑',1.74)
  }
  function patrol(){
   curve([soil(2.54,4.22),soil(5.62,2.36),soil(5.7,.3)],'walk',b.sp==='tiger'?'短跑 · 定睛追踪':'巡察地表',2.12,{record:true});
   wait((b.sp==='tiger'?.81:1.13)*calm,'sniff',b.sp==='tiger'?'急停 · 观察前方':'停步探路',{record:true});
   if(timid||age.old>.38||b.energy<35)wait(1.34*restTime,'rest','阴影下短暂收足',{action:'shelter'});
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
  function forageRoute(){
   const f=land.dish.clone().sub(root);f.y=0;f.normalize();
   const h=land.dish.clone().addScaledVector(f,-1.09*scale-.22);
   h.y=pond?land.dish.y+.265:land.height(h.x,h.z);
   const pose=pond?'swim':'walk';
   const a=h.clone().lerp(root,.42);a.y=pond?.56:land.height(a.x,a.z);
   const mid=h.clone().lerp(root,.16);mid.y=pond?h.y:land.height(mid.x,mid.z);
   curve([a,mid,h],pose,pond?'沿水底接近食碟':'循气味找食碟',hungry?1.96:1.46);
   wait((hungry?1.01:1.74)*calm,'sniff',b.food?'触角交替轻点碟沿':'食碟已空 · 循边探找',{action:'taste'});
   if(b.food>0)wait((hungry?3.1:2.22)*calm,'sniff',
     food==='叶食'?'低头啃咬叶缘':food==='虫食'?'前足扶住虫食':'口须轻点 · 舔食果冻',{action:'feed'});
   wait(.58,'sniff','抬头 · 收回触角');
   // Back away before turning so long horns clear the dish.
   add(.84/pace,pose,'退步让开食碟',u=>({
    base:h.clone().lerp(a,ease(u)),dir:f.clone(),cycles:1.6*ease(u),amount:sin(PI*u)
   }),{backward:true});
   last=a.clone();face=f.clone();curve([root],pose,'离开食碟',1.53)
  }
  function start(k){
   feeding=k==='forage'||!k&&visits>=(hungry?1:habit.spot==='food'?2:3+age.seed%2);
   if(feeding)visits=0;
   else {mode=k||terrain13.select(b,cycle,mode);visits++}
   queue='';cycle++;index=0;path=[];time=0;
   if(feeding)forageRoute();
   else if(pond)aquatic(mode);else ({dig,patrol,climb,hollow})[mode]();
   wait(1.28,'sniff',pond?'水中悬停':'停步探查')
  }
  start(sel.includes('climb')&&b.sp==='rain'?'climb':terrain13.select(b,cycle,''));
  function request(k){
   if(k!=='forage'&&!sel.includes(k))return;
   if(k===(feeding?'forage':mode)){queue='';return}
   const a=path[index],z=a.fn(time/a.span);
   if(z.base.distanceTo(root)<.13){face=z.dir;last=root.clone();start(k);return}
   // Return from free ground. A climbing or burrowing animal first finds its footing.
   if(!feeding&&!pond&&!a.extra.branch&&!a.extra.cave&&!a.extra.earth&&z.base.y>-.12&&index<path.length-2&&!queue){
    last=z.base;face=z.dir;steps+=z.cycles;path=[];index=0;time=0;
    curve([root],'walk','转向 · 回到树根',1.74);wait(.23,'sniff','重新探路')
   }
   queue=k
  }
  function step(dt){
   clock+=dt;
   const freeze=min(alarm,dt);alarm-=freeze;
   rate+=(queue?2.15-rate:1-rate)*(1-Math.exp(-dt*6));time+=(dt-freeze)*rate;
   while(time>=path[index].span){
    const q=path[index];steps+=q.fn(1).cycles;time-=q.span;
    if(++index===path.length){const carry=time;start(queue);time=carry}
   }
   const q=path[index],u=time/q.span,z=q.fn(u),phase=(steps+z.cycles)%1;
   const p={action:'',...q.extra,...z,phase,pose:q.pose,mode,label:q.label,queue:queue==='forage'?'':queue,
    foraging:feeding,forageQueued:queue==='forage',cycle,scale,clock,amount:z.amount??1,lead,progress:u};
   p.intensity=ease(u*4)*ease((1-u)*4);
   if(alarm>0){
    const elapsed=alertSpan-alarm;
    p.action=elapsed<alertSpan*.57?'startle':'recover';
    p.progress=elapsed/alertSpan;
    p.intensity=ease(elapsed/.157)*ease(alarm/(alertSpan*.57));
    p.label=p.action==='recover'?'再探触角 · 缓缓舒足':bold?'收足蓄势 · 抬头戒备':pond?'受惊 · 收拢桨足':timid?'受惊 · 紧贴静伏':'轻响 · 停步缩足';
    p.record=false;p.alert=bold;p.timidity=timid
   }
   const arc=p.arc||0;
   let normal=yUp.clone();
   if(p.branch){
    const f=land.branch(min(1.16,arc+.004)).sub(land.branch(max(0,arc-.004))).normalize();
    normal.addScaledVector(f,-normal.dot(f)).normalize()
   }else if(pond||p.earth)normal.addScaledVector(p.dir,-normal.dot(p.dir)).normalize();
   const forward=p.dir.clone().addScaledVector(normal,-p.dir.dot(normal)).normalize();
   const side=forward.clone().cross(normal).normalize();
   const bob=(.009*sin(4*PI*phase)+.006*sin(clock*2.3))*scale;
   p.normal=normal;p.fwd=forward;
   const a=p.action,i=p.intensity;
   const startled=a==='startle'||a==='recover';
   const peck=.5+.5*cos(u*PI*10);
   const crouch=i*(a==='feed'?.061+.018*peck:a==='taste'?.027:a==='shelter'?.071:
    startled?(bold?-.03:timid?.088:.059):a==='probe'?.022:0);
   p.position=p.base.clone().addScaledVector(normal,lift+bob-scale*crouch);
   p.pitch=i*(a==='feed'?-.138-.021*peck:a==='taste'?-.079:startled&&bold?.114:a==='probe'?-.063:0);
   p.nod=i*(a==='probe'?lead*.072*sin(2*PI*u):a==='withdraw'?lead*.124:a==='taste'?.05*sin(4*PI*u):0);
   p.rotation=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side,normal,forward.clone().negate()));
   if(p.pitch||p.nod)p.rotation.multiply(new T.Quaternion().setFromEuler(new T.Euler(p.pitch,p.nod,0)));
   const r=(1.18-.265*arc)/scale;
   const g=p.branch?ease(arc/.16):0;
   const cave=p.cave?ease((H.z+1.22-p.base.z)/1.2):0;
   p.buried=!!(p.hidden||p.depth>.54||p.cave&&p.base.z<H.z-.43);
   p.ground=(x,z)=>{
    const curvature=r-Math.sqrt(max(.01,r*r-min(.85*r,abs(x))**2));
    const floor=pond?-.38:-.34-bob/scale+crouch+p.pitch*z;
    return floor-min(.46,g*curvature)+cave*(1.3-sqrtSafe(1.69-x*x))*.65
   };
   return now=p
  }
  return {request,step,startle,forage(){request('forage')},get current(){return now}}
 }
 const sqrtSafe=v=>Math.sqrt(Math.max(.01,v));
 return {create}
})();