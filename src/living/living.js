// Transient locomotion runs on visible frames. A turn, step or scent never
// advances the simulation clock. Switching views keeps the same individual.
const living12=(()=>{
 const states=new WeakMap();
 const {PI,sin,cos,abs,min,max,atan2,hypot}=Math;
 const tau=2*PI;
 const angle=(a,b)=>atan2(sin(b-a),cos(b-a));
 const between=(a,b,v)=>a+(b-a)*v;
 const body=b=>{
  const size=clamp(146+(b.mm-spec(b).base[+(b.sex==='F')])*1.14,119,159);
  return (b.sp==='bomb'?110:b.sp==='jewel'?123:size)*(b.sex==='F'&&b.sp!=='bomb'?.91:1)
 };
 function mouth(b){
  if(b.sex!=='M')return .3;
  return {rain:.248,rhino:.179,herc:.115,saw:.18,flat:.206,goliath:.237}[shapeOf(b)]||.285
 }
 const env=b=>[S.time,b.food,b.energy,b.hum,b.climate,b.quirk,b.stage].join('/');
 function begin(b){
  const n=b.id*.987,dir=b.id%2?1:-1;
  const s={x:179+sin(n*4)*39,y:106+cos(n)*13,a:dir*1.18+.17*sin(n),d:body(b),cycle:0,last:0,age:0,feet:0,
   elapsed:0,stop:0,turn:0,phase:0,trail:[],cue:null,stamp:env(b)};
  states.set(b,s);route(b,s,habits12.choose(b,0));return s
 }
 function route(b,s,plan,trigger='',point){
  const n=(b.id*1.85+s.cycle*2.477), drift=sin(n)*23;
  s.plan=plan;s.elapsed=0;s.stop=0;s.stamp=env(b);
  const acting=trigger!=='',eating=plan.stance==='eat',dish=eating||plan.spot==='food'&&plan.stance!=='walk';
  let x=177+drift*1.6,y=105+cos(n*1.9)*20;
  if(plan.spot==='bark'){x=119+drift*.41;y=112+sin(n+1.8)*13}
  if(plan.spot==='edge'||plan.stance==='walk'&&plan.spot!=='bark'){
   x=s.x>170?98+drift*.34:224+drift*.43;
   y=104+cos(n)*24
  }
  if(dish){x=308-mouth(b)*s.d-(eating?8:18);y=94}
  if(plan.stance==='groom'||plan.stance==='alert'||acting&&(plan.title==='原地嗅探'||plan.stance==='rest')){
   x=s.x;y=s.y
  }
  if(point){x=point.x;y=point.y}
  s.tx=clamp(x,90,282);s.ty=clamp(y,79,131);
  if(hypot(s.x-s.tx,s.y-s.ty)<6){s.tx=s.x;s.ty=s.y}
  s.final=dish&&!point&&plan.title!=='原地嗅探'?PI/2:trigger==='air'&&plan.stance==='sniff'?-1.3:null;
  s.hold=(acting?4.1:({rest:5.1,eat:4.4,sniff:3.2,alert:2.65,groom:4.2,walk:1.2}[plan.stance]||3)+.66*sin(n));
  if(trigger==='feed')s.hold=5.7;
  if(reduceMotion){s.x=s.tx;s.y=s.ty;s.a=s.final??s.a}
 }
 function react(b,type,point){
  if(!b||!adult(b))return;
  const s=states.get(b)||begin(b);
  let act=habits12.react(b,type);
  let target;
  if(type==='feed'){
   act={title:'在食碟边取食',reason:'它把头探到新添的'+foodName(b)+'边，口器一开一合。',spot:'food',pace:1.28,stance:'eat'}
  }else if(type==='tap'){
   const timid=['谨慎','胆小','孤僻'].includes(b.quirk), quiet=b.energy<30||heat(b);
   const f=quiet?0:timid?-.57:.78;
   const r=b.quirk==='好斗';
   target=r?{x:s.x,y:s.y}:{x:between(s.x,point.x,f),y:between(s.y,point.y,f)};
   act={...act,stance:quiet?'rest':r?'alert':timid?'walk':'sniff',spot:'center',
    title:quiet?'原地歇息':r?'抬头戒备':timid?'退到一旁':'循声探查',
    reason:quiet?'足还收着，只有一根触角动了动。':r?'两只前足撑开，朝响动的方向昂起头。':timid?'响声让它停了一下，接着往相反的方向走。':'它转向树皮上传来响声的地方，试着用触角探路。'}
  }
  bond13.meet(b,type);
  act=bond13.adapt(b,type,act);
  if(act.stance==='rest')target=undefined;
  route(b,s,act,type,target);
  if(type==='tap'&&b.quirk==='好斗')s.final=atan2(point.x-s.x,s.y-point.y);
  s.cue={type,x:point?.x??s.x,y:point?.y??s.y};
  return s.plan
 }
 function step(b,s,dt){
  s.age+=dt;
  if(s.stamp!==env(b)&&(!s.cue||s.elapsed>=5.5||!b.food&&s.plan.stance==='eat')){
   s.cue=null;route(b,s,habits12.choose(b,++s.cycle))
  }
  s.elapsed+=dt;
  const plan=s.plan,dx=s.tx-s.x,dy=s.ty-s.y,dist=hypot(dx,dy);
  const pace=clamp(plan.pace,.48,1.55),moving=dist>.1;
  const heading=moving?atan2(dx,-dy):s.final??s.a;
  const da=angle(s.a,heading),limit=dt*(1.51+pace*1.03);
  const turn=clamp(da,-limit,limit);
  s.a+=turn;
  let travel=0;
  if(moving){
   const facing=max(0,cos(da))**4, ease=clamp(min(s.elapsed*2.9,Math.sqrt(dist/20)),.17,1);
   travel=min(dist,dt*(b.sp==='bomb'?57:37)*pace*facing*ease);
   if(dist-travel<.3){s.x=s.tx;s.y=s.ty}
   else{
    const a=s.a+.052*sin(s.feet*tau*.45)*min(1,dist/18);
    s.x=clamp(s.x+sin(a)*travel,89,283);
    s.y=clamp(s.y-cos(a)*travel,78,132)
   }
   if(!reduceMotion&&travel>.01&&(!s.trail.length||hypot(s.x-s.trail.at(-1).x,s.y-s.trail.at(-1).y)>6)){
    s.trail.push({x:s.x,y:s.y,a:s.a,t:s.age});if(s.trail.length>12)s.trail.shift()
   }
  }else if(abs(da)<.04)s.stop+=dt;
  s.feet+=(travel+abs(turn)*s.d*.215)/(s.d*.17);
  const walk=moving||abs(da)>.04||(reduceMotion&&plan.stance==='walk');
  const stance=walk?'walk':plan.stance==='walk'?'sniff':plan.stance;
  s.stance=stance;
  const rate={sniff:6.4,rest:2,eat:7.2,groom:6.7,alert:5.2};
  s.phase=reduceMotion?2:Math.floor((stance==='walk'?s.feet*10:s.age*rate[stance]+b.id*3)%10);
  const tempo=s.age*(stance==='walk'?pace*10:stance==='eat'?7:2.7)+b.id;
  const lean=reduceMotion?0:sin(tempo)*(stance==='walk'?.021:stance==='sniff'?.071:stance==='rest'?.009:.026);
  const nod=!reduceMotion&&stance==='eat'?.97*sin(tempo):0;
  const cue=s.cue;
  const title=walk&&plan.stance!=='walk'?(plan.spot==='food'?'靠近食碟':plan.spot==='bark'?'转入树荫':plan.stance==='sniff'?'循迹探路':'挪动脚步'):
   !walk&&plan.stance==='walk'?'停步探查':plan.title;
  const result={x:s.x+nod,y:s.y,d:s.d,ang:s.a+lean,walk,stance,phase:s.phase,title,reason:plan.reason,
   cue,elapsed:s.elapsed,trail:s.trail,age:s.age};
  if(s.stop>s.hold){s.cue=null;route(b,s,habits12.choose(b,++s.cycle))}
  return result
 }
 function sample(b,now){
  const s=states.get(b)||begin(b),dt=s.last?clamp(now-s.last,0,.16):0;
  s.last=now;
  return s.view=step(b,s,dt)
 }
 function current(b){return states.get(b)?.view||sample(b,seconds())}
 function image(b,p,shine,size){
  return beetlePlate.frame(b,p.phase,p.stance,reduceMotion?0:shine,size)
 }
 function shelf(c,b,t,w,h,d,rad){
  const p=sample(b,t),orient=rad-(rad>0?1:-1)*PI/2;
  // The two cameras have different scales. Keep the dish fixed to the shelf
  // and line the actual mouth up with its rim as this beetle approaches it.
  const reach=mouth(b)*d, target=300-mouth(b)*p.d;
  const a=max(5,w*.5-11-d*.465), right=min(a,48,w*.5-reach-41);
  const dx=p.x>188?(p.x-188)*right/(target-188):(p.x-188)*.58,dy=(p.y-104)*.67;
  const ease=clamp((p.x-202)/(target-202),0,1),rot=orient*(1-ease);
  const ang=p.ang+rot, v=max(4,h*.5-28-d*(.358+.067*abs(cos(ang))));
  const x=w*.5+clamp(dx*cos(rot)-dy*sin(rot),-a,a);
  const y=h*.496+clamp(dx*sin(rot)+dy*cos(rot),-v,v);
  c.save();c.translate(w*.5+right+reach+8,h*.496-7);
  c.scale(.85,.85);c.translate(-308,-92);foodBowl(c,b);c.restore()
  return {p,x,y,ang}
 }
 return {sample,current,react,image,shelf}
})();