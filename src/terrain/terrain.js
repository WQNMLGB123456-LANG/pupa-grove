// The wood and pond are measured in the same 1000 x 500 camera space.
// Table entries are authored play preferences, not biological measurements.
// [climb, hollow, dig, patrol, relative tempo, body span, observation cue]
const terrain13=(()=>{
 const table={
  rain:[48,27,14,11,1.03,220,'爱循朽木的纹理往上走，转身时背甲会换一层颜色。'],
  rhino:[44,12,36,8,.94,239,'入夜爱攀树，歇脚时常用前足拨开松土。'],
  flat:[21,57,14,8,.93,228,'身形扁平，探进木隙时会收拢足，紧贴洞壁。'],
  bomb:[0,49,0,51,1.47,151,'贴地疾走，遇到暗处常缩进根旁的空隙。'],
  herc:[44,15,29,12,.77,272,'胸角很长，转向留出较宽的弧度，攀枝时先抬高前身。'],
  goliath:[55,6,13,26,.84,236,'宽阔的肩背压低，跨过枝节后会在亮处停顿。'],
  saw:[42,23,18,17,1.1,225,'爬上枝干时会用大颚前方的空间试探落脚点。'],
  jewel:[68,7,0,25,1.13,188,'常沿向阳的树皮快走，甲面会映出金绿色。'],
  atlas:[52,12,27,9,.89,253,'用前足勾住树皮后缘，再带动宽大的身体。'],
  elephant:[33,16,40,11,.73,262,'力气沉稳，拱开湿土时绒毛上容易沾满细屑。'],
  granti:[39,12,35,14,.87,245,'缓缓穿越地表，寻找松软的落脚处。'],
  trident:[51,19,18,12,.83,248,'角端伸向枝头，前中足轮流扣住凸起。'],
  giraffe:[43,29,10,18,.99,256,'长颚先行，在树洞口先探明方向再穿入。'],
  elk:[26,28,24,22,.92,249,'黄昏沿朽木巡视，也会走到根边的土面歇脚。'],
  metal:[65,14,4,17,1.19,230,'细长的腿交替向前够，喜欢在枝条上转向。'],
  miyama:[39,33,17,11,.97,235,'爱停在枝干与阴影相接的地方，缓慢探路。'],
  gold:[61,8,5,26,1.08,202,'常爬到明亮的高处，用前足试探新的落脚点。'],
  rose:[56,4,12,28,1.17,184,'晴时频繁换位，在树枝和地面之间寻找食物。'],
  sun:[43,6,22,29,1.07,196,'受光时爱走动，有时也会拨开松土藏身。'],
  fork:[59,5,16,20,1.11,208,'爱朝枝条亮处爬行，短暂停下来探触。'],
  bright:[45,7,30,18,.96,202,'走到林隙时镜面般的鞘翅会映出树影。'],
  lady:[63,8,0,29,1.26,153,'沿着植物向上走，小步快跑后常停一下。'],
  tiger:[0,5,0,95,1.74,168,'只在地表追逐，短促冲刺和突然停顿交替出现。'],
  rosalia:[61,22,0,17,1.02,250,'先将长触角扫向两侧，再沿枯木的裂纹攀爬。'],
  diver:[0,0,0,0,1.11,204,'以一对后足划水，滑行后用腹端贴近水面换气。'],
  frog:[72,6,0,22,.96,201,'发达的后腿环抱枝条，前足换点时后腿仍在支撑。']
 };
 const {sin,cos,hypot,PI,atan2,abs,min,max}=Math;
 const limit=n=>min(1,max(0,n)), mix=(a,b,t)=>a+(b-a)*t, smooth=t=>limit(t)**2*(3-2*limit(t));
 const turn=(a,b)=>atan2(sin(b-a),cos(b-a));
 const modes={climb:'攀上树枝',hollow:'探入树洞',dig:'钻入松土',patrol:'林地巡游',swim:'逐流潜游',surface:'浮起换气',weed:'水草间穿行'};
 const pin={climb:[652,153],hollow:[233,261],dig:[786,332],patrol:[412,411],swim:[320,295],surface:[484,143],weed:[787,250]};
 const habitat=b=>table[b.sp]||table.rain;
 const available=b=>b.sp==='diver'?['swim','surface','weed']:Object.keys(modes).slice(0,4).filter((k,i)=>habitat(b)[i]>0);
 function select(b,cycle,last){
  const choices=available(b);
  if(b.sp==='diver')return choices[[0,1,2,0,2,1][cycle%6]];
  const d=habits12.describe(b),dark=d.peak!==(light()?'day':'night');
  const q=habitat(b).slice(0,4).map((v,i)=>{
   if(!v)return 0;
   let n=v;
   if((dark||d.spot==='bark'||heat(b)||b.energy<33)&&[1,2].includes(i))n*=2.1;
   if(i===2&&b.sex==='F')n*=1.28;
   if(i===2&&wet(b)>0)n*=.35;
   if((!dark&&i===0)||(i===3&&['好动','机敏'].includes(b.quirk)))n*=1.5;
   if(Object.keys(modes)[i]===last)n*=.16;
   return n
  });
  let roll=((sin(b.id*31.774+cycle*17.31+S.time*4.16)*4999.37)%1+1)%1*q.reduce((a,v)=>a+v,0);
  for(let i=0;i<4;i++)if((roll-=q[i])<0)return Object.keys(modes)[i];
  return choices[0]
 }
 // Use a cumulative distance table to lock tripod phases to travel even on bends.
 function spline(start,points){
  const [x0,y0]=start,[x1,y1,x2,y2,x3,y3]=points;
  const at=t=>{let u=1-t;return [x0*u*u*u+3*x1*t*u*u+3*x2*t*t*u+x3*t*t*t,y0*u*u*u+3*y1*t*u*u+3*y2*t*t*u+y3*t*t*t]};
  const arc=[0];let prev=start;
  for(let i=1;i<=48;i++){let v=at(i/48);arc.push(arc[i-1]+hypot(v[0]-prev[0],v[1]-prev[1]));prev=v}
  const len=arc[48];
  function sample(t){
   const d=limit(t)*len;let i=1;while(i<48&&arc[i]<d)i++;
   const f=(i-1+(d-arc[i-1])/max(.001,arc[i]-arc[i-1]))/48;
   const [x,y]=at(f),a=at(f-.001),b=at(f+.001);
   return {x,y,angle:atan2(b[0]-a[0],a[1]-b[1])}
  }
  return {sample,len}
 }
 function size(b){
  const r=b.mm/(spec(b).base[+(b.sex==='F')]||b.mm);
  return habitat(b)[5]*min(1.09,max(.90,.83+.17*r))*(b.sex==='F'?.91:1)
 }
 function create(b){
  const wetland=b.sp==='diver',D=size(b),d=habits12.describe(b);
  const pace=habitat(b)[4]*min(1.19,max(.76,d.pace**.55))*(b.energy<30||heat(b)?.78:1);
  const home=wetland?[480,273]:[485,382-max(0,D-237)*.43];
  let cursor=home,heading=.65,cycle=0,mode='',tasks=[],age=0,seg=0,elapsed=0,phase=0,queued='',planAge=0,returning=false;
  const clock=(n)=>n/pace;
  function part(duration,pose,label,run,options={}){
   tasks.push({duration,pose,label,run,...options})
  }
  function still(sec,pose,label,extra={}){
   let [x,y]=cursor,a=heading;
   part(sec,pose,label,t=>({x,y,angle:a,cycles:sec*t*(pose==='rest'?.25:.69)}),extra)
  }
  function face(newAngle,pose='walk',options={}){
   const delta=turn(heading,newAngle);
   if(abs(delta)>.033){
    const a=heading,[x,y]=cursor;
    part(clock(.17+abs(delta)*.41),pose,wetland?'摆腿转向':'换足转向',t=>{
     const k=smooth(t);
     return {x:x+5*(sin(a+delta*k)-mix(sin(a),sin(a+delta),k)),y:y-5*(cos(a+delta*k)-mix(cos(a),cos(a+delta),k)),angle:a+delta*k,cycles:abs(delta)*k*1.25}
    },options)
   }
   heading=newAngle
  }
  function go(points,pose,label,rate,options={}){
   const arc=spline(cursor,points),init=arc.sample(0),last=arc.sample(1);
   face(init.angle,pose==='swim'?'swim':pose==='climb'?'climb':'walk',{height:options.h0||0,depth:options.d0});
   const stride={walk:.17,climb:.183,swim:.323,squeeze:.097,dig:.056}[pose];
   const cycles=arc.len/(D*stride),duration=clock(arc.len/rate);
   part(duration,pose,label,t=>{
    let u=t-sin(t*2*PI)*.048;
    if(pose==='swim')u-=sin(u*2*PI*cycles)*.52/(2*PI*cycles);
    if(b.sp==='tiger')u-=sin(t*6*PI)*.039;
    const p=arc.sample(u);
    return {...p,cycles:u*cycles,height:mix(options.h0||0,options.h1||0,smooth(u)),depth:options.d0===undefined?0:mix(options.d0,options.d1,smooth(u))}
   },options);
   heading=last.angle;cursor=[last.x,last.y]
  }
  function climb(){
   go([547,292,637,171,718,107],'climb','前足扣住树皮 · 上攀',56,{h1:1,record:true});
   still(1.48,'sniff','在高处探路',{height:1,record:true});
   go([650,159,550,279,...home],'climb','换脚抓牢 · 下行',61,{h0:1,record:true})
  }
  function hollow(){
   go([403,411,292,402,249,350],'walk','循着木根靠近',82);
   go([240,336,236,321,234,306],'squeeze','探触洞口',39,{cave:true});
   still(.68,'sniff','触角试探木壁',{cave:true});
   go([229,258,224,205,235,125],'squeeze','收足贴壁 · 入洞',37,{cave:true,record:true});
   still(1.56,'rest','在树洞深处转身',{cave:true,conceal:true});
   heading=PI;
   go([234,193,228,274,241,319],'squeeze','探头 · 从树洞钻出',39,{cave:true,record:true});
   go([254,385,342,409,...home],'walk','回到树根旁',78)
  }
  function dig(){
   const axis=.73,hx=758,hy=320-max(0,D-231)*.64,range=D*.39;
   const point=z=>[hx+range*z*sin(axis),hy-range*z*cos(axis)];
   const [x,y]=point(-1);
   go([546,413,x-44,y+26,x,y],'walk','寻找松软的土层',82);
   face(axis);
   still(.57,'sniff','触探土面');
   for(const dir of [1,-1]){
    const inside=dir===1;
    if(!inside)heading=axis+PI;
    const duration=clock(4.62),a=heading;
    part(duration,'dig',inside?'前足刨土 · 潜入':'顶开土层 · 出土',t=>{
     const u=t-.057*sin(t*2*PI),f=u-.004*sin(24*PI*u),z=dir*(2*f-1);
     const [x,y]=point(z);
     return {x,y,angle:a,cycles:6*u,depth:(z+1)/2,hx,hy,axis,out:!inside}
    },{earth:true,record:true});
    if(inside)part(1.43,'rest','土层下轻轻翻动',t=>({x:point(1)[0],y:point(1)[1],angle:a,cycles:0,depth:1,hx,hy,axis}),{conceal:true,earth:true})
   }
   go([x-48,y+22,551,399,...home],'walk','抖落土屑',77)
  }
  function patrol(){
   const v=b.sp==='tiger'?139:93;
   go([547,413,742,392,808,308],'walk',b.sp==='tiger'?'急冲 · 定睛追踪':'沿地表搜索',v,{record:true});
   still(.88,'alert','抬起前身',{record:true});
   go([772,242,659,294,632,347],'walk','追着气味转弯',v,{record:true});
   go([602,386,527,401,...home],'walk','绕回树根',v,{record:true})
  }
  function pond(k){
   if(k==='surface'){
    go([334,226,419,141,515,135],'swim','向水面上浮',111,{d0:.78,d1:0,record:true});
    still(2.18,'rest','腹端贴近水面 · 换气',{breathe:true,depth:0,record:true});
    go([645,158,639,311,...home],'swim','携气下潜',116,{d0:0,d1:.78,record:true})
   }else{
    const path=k==='weed'?[[586,145,805,97,803,240],[801,412,610,373,...home]]:[[382,401,145,337,188,222],[223,106,419,117,...home]];
    for(let i=0;i<2;i++)go(path[i],'swim',k==='weed'?'在水草间穿行':'后足划水 · 滑行',128,{d0:i?.3:.78,d1:i?.78:.3,record:true})
   }
  }
  function start(key){
   tasks=[];seg=0;elapsed=0;planAge=0;returning=false;
   mode=key||select(b,cycle,mode);cycle++;
   if(wetland)pond(mode);else ({climb,hollow,dig,patrol})[mode]();
   still(1.28,'sniff',wetland?'水下悬停':'停步探查',{depth:wetland?.78:0})
  }
  start(select(b,0,''));
  function request(key){
   if(!available(b).includes(key))return;
   if(returning){queued=key;return}
   if(key===mode){queued='';return}
   const q=tasks[seg],now=q.run(elapsed/q.duration);
   const away=hypot(now.x-home[0],now.y-home[1]);
   if(away<5||seg===tasks.length-1){
    heading=now.angle;start(key);queued='';return
   }
   queued=key;
   // A destination on the open floor can be changed mid-approach. Complete
   // a burrow or crevice safely before switching; never warp through wood.
   const h=now.height??q.height??0;
   if(wetland||q.cave||q.earth||q.conceal||q.h0===1||q.record&&mode!=='climb'||seg>=tasks.length-3)return;
   const [x,y]=[now.x,now.y],dx=home[0]-x,dy=home[1]-y,high=h>.025;
   heading=now.angle;cursor=[x,y];tasks=[];seg=0;elapsed=0;returning=true;
   phase=(phase+now.cycles)%1;
   go([x+dx*.37,y+dy*.29,x+dx*.71,y+dy*.61,...home],high?'climb':'walk',high?'换足下枝':'折回树根',high?65:88,{h0:h});
   still(.27,'sniff','重新探路')
  }
  function step(dt){
   age+=dt;const speed=queued?(returning?1.36:2.12):1;
   elapsed+=dt*speed;planAge+=dt*speed;
   while(elapsed>=tasks[seg].duration){
    const q=tasks[seg];elapsed-=q.duration;
    phase=(phase+q.run(1).cycles)%1;
    if(++seg===tasks.length){const rest=elapsed;start(queued);queued='';elapsed=rest}
   }
   const q=tasks[seg],t=limit(elapsed/q.duration),p=q.run(t);
   const spin=q.pose==='dig'?p.cycles:phase+p.cycles;
   const moving=['climb','squeeze','dig','walk','swim'].includes(q.pose);
   const wave=sin(spin*PI*2),height=p.height??q.height??0;
   const depth=p.depth??q.depth??(wetland?.78:0);
   const wobble=moving?wave*(q.earth?.041:.021):.016*sin(age*3);
   const span=D*(1-.085*height-(wetland?depth*.19:0))*(q.cave?1-.21*smooth((328-p.y)/150):1);
   const tilt=q.earth?.66*sin(PI*depth):q.cave?.41*smooth((358-p.y)/100):height*.31;
   const bob=moving?1.32*wave:0;
   return {...p,age,mode,queued,kind:q.pose,label:q.label,record:!!q.record,hidden:!!q.conceal,earth:q.earth,cave:q.cave,water:wetland,breathe:q.breathe,
    x:p.x+cos(p.angle)*bob,y:p.y+sin(p.angle)*bob,depth,height,span,angle:p.angle+wobble,tilt,phase:Math.floor(spin*10)%10,spin,cycle,progress:(seg+t)/tasks.length}
  }
  return {step,request}
 }
 return {create,available,habitat,modes,pin,select,table}
})();