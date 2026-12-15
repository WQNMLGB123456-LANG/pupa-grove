// Animation reads one immutable contact trace throughout the round and replay.
const wrestle15=(()=>{
 const {sin,min,max,abs,PI}=Math;
 const sat=t=>min(1,max(0,t)),mix=(a,b,t)=>a+(b-a)*t;
 function ease(x,a,b){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
 function rig(T,b,side){
  const body=chitin14.create(T,b),legs=limbs14.create(T,b,body.width,body);
  const node=new T.Group();node.name=side===1?'Left contender':'Right contender';node.add(body.group,legs.group);
  const [style,,color]=attack11.form(b);
  const scale=contact16.scale(b);
  node.scale.setScalar(scale);
  const type=attack11.short(b)?'shoulder':style;
  return {body,legs,node,b,side,type,scale,color,front:body.length-1}
 }
 // Replay the cached solution up to release. Blend into the next face-off
 // (or a ring-out and victory pose) only after the scored contact has ended.
 function physical(pair,g,now){
  const h=g.history[0],p=h.physics,reduced=reduceMotion&&!g.demo;
  const active=g.lock&&!reduced,ticks=active?max(0,now-g.launch):h.duration||1280;
  const u=sat((ticks-944)/((h.duration||1280)-944));
  const t=ticks<944?ticks/1280:.7375+.2625*u,z=ticks/1000;
  const landing=h.landing,trace=landing?.rows;
  const landed=trace?.[Math.round(u*(trace.length-1))];
  const win=h.win?0:1,top=pair[win],dir=win?-1:1,hit=p.hit??2;
  const mode=win?h.j:h.i,special=mode===5;
  const release=ease(t,.732,1),launch=ease(t,hit*.86,.94);
  const engage=ease(t,.118,hit+.055)*(1-release);
  const flash=ease(t,hit-.012,hit+.007)*(1-ease(t,hit+.007,hit+.081));
  const jolt=ease(t,hit-.007,hit+.024)*(1-ease(t,hit+.024,hit+.121));
  const push=ease(t,hit,hit+.124)*(1-release);
  const row=contact16.read(p,t),ringout=abs(g.pos)===100;
  const mid=mix(g.prev,g.pos,launch)*.0145;
  const site=p.site&&{x:p.site.x+g.prev*.0145,y:p.site.y,z:p.site.z};
  const point=p.site&&contact16.trace(p,t);
  const centre=point&&{x:point.x+g.prev*.0145,y:point.y,z:point.z};
  const peak=contact16.moment(p);
  const loom=centre&&!reduceMotion?ease(t,hit-.116,hit+.031)*(1-ease(t,max(peak,hit+.036),min(.84,max(peak,hit+.036)+.177))):0;
  const finish=ringout?ease(t,.695,1):0;
  let flight=0;
  for(let n=0;n<2;n++){
   const {node,body,legs,scale:r,side:s,front}=pair[n];
   const [x,y,sideways,pitch,yaw,roll,neck,bend,gape,brace,drive,air]=row[n];
   const success=n===win,fall=success?0:finish;
   const exit=ringout&&!success,land=exit?dir*(5.24+.33*r):g.pos*.0145-s*(front*r+.363);
   const back=exit?finish:release;
   const recover=!success&&landed&&ticks>=944;
   const rot=recover?landed[0]:fall*PI*(p.stats[n].peak>.22?1.41:.79);
   const flail=recover&&!exit?sat(abs(rot)*1.6+landed[1]*4+landed[2]):0;
   const drain=recover?landed[1]+.074*abs(sin(rot)):.56*sin(PI*fall)-1.39*ease(fall,.68,1);
   const victory=g.over&&g.won===!n?ease(t,.748,1):0;
   node.position.set(mix(x+g.prev*.0145,land,back),
    mix(y,.386*r+(exit?0:foothold18.height(g.venue,land,0)),back)+drain+.07*victory,
    sideways*(1-back)+.38*fall+.176*sin(rot)*flail);
   node.rotation.set(pitch*(1-back)+.33*sin(PI*fall)+.104*victory,
    -s*PI/2+yaw*(1-back)+.41*fall,roll*(1-back)+(recover?rot:-s*rot),'YXZ');
   node.updateMatrixWorld(true);
   const m=node.matrixWorld.elements;
   const floor=(x,z)=>foothold18.floor(g.venue,m,x,z);
   const phase=(t*4.1+.5*n+(recover?u*3:0))%1;
   body.update(z,'walk',phase,false);
   body.head.rotation.set(mix(neck,.17*victory,back),bend*(1-back),0);
   for(const [jaw,k] of body.jaws)jaw.rotation.y=-k*mix(gape,.085+.12*victory,back);
   const targets=flail<.12&&back<(exit?.15:1)?contact16.targets(row[n])(s,r):undefined;
   if(targets&&back)for(let j=0;j<6;j++){
    const f=limbs14.stance(pair[n].b.sp,body.width,j<3?-1:1,j%3,0,body.proportion.leg),a=targets[j];
    a.x=mix(a.x,f.x,back);a.z=mix(a.z,f.z,back);a.y=mix(a.y,floor(a.x,a.z),back)
   }
   const lift=sat((y-.386*r)*1.35)*(1-back);
   flight=max(flight,lift,.54*flail);
   legs.update(z,'walk',phase,false,floor,.32+drive*.48,fall*.47,
    {brace:brace*(1-back),drive,air:max(flail,fall,lift,air*(1-back)),dodge:abs(sideways),targets})
  }
  return {mid,z,t,dir,centre,loom,active,engage,flash,flight,launch,push,win,held:0,special,hit,site,finish,
   airPower:sat(max(...p.stats.map(v=>v.peak))*1.4),jolt,smoke:special&&top.type==='mist',
   color:top.color,proc:h.notes?.[win]?.length&&active,still:reduced}
 }
 function sample(pair,g,now,kind){
  if(g.history[0]?.physics?.frames&&(g.lock||g.over))return physical(pair,g,now);
  const h=g.history[0],reduced=reduceMotion&&!g.demo,z=reduced?0:now/1000;
  const trial=g.trial||{},ready=!g.lock&&!g.over&&!reduced,mid=g.pos*.0145;
  const held=ready&&trial.mode===4?trial.press?.power||0:0;
  const crank=held?Math.exp(-max(0,now-trial.last)/92):0;
  for(let n=0;n<2;n++){
   const {body,legs,node,side:s,scale,front}=pair[n],f=n?g.b:g.a;
   const i=ready?(n?g.hint:g.choice):0,defend=kind(f,i??0)===1;
   const quick=ready&&trial.step>0,charge=n?0:held;
   const loaded=ready&&(f.charged||i===4);
   let yaw=.031*sin(2*z+s),lean=0,slide=0;
   let brace=quick?.376:loaded?.38:defend?.293:.043;
    if(quick&&trial.mode===1&&trial.block){
     slide=((n?trial.block.target:trial.block.x)-.5)*1.32;yaw+=s*slide*.32
    }else if(quick&&trial.mode===3&&trial.flick){
     slide=((n?trial.flick.ty:trial.flick.y)-.5)*1.08;lean+=n?0:(trial.flick.x-.265)*.139
    }
   brace+=charge*.53;
   const shift=(quick?.13:0)+charge*.193+(!n?crank*.074:0);
   const stance=!n&&ready?(g.stance??contact16.auto(f.b,i,kind(f,i))):0;
   const neck=.038*sin(z*2.62+s)-.155*brace-(stance===1?.112:0);
   if(stance===2)yaw+=.096;
   const open=.043+.04*(1+sin(z*2.9+s));
   const off=front*scale+.363+.035*sin(z*2+s)-shift;
   const level=(.386-.076*sat(brace)+.494*abs(lean)+.008*sin(z*4+s))*scale;
   node.position.set(mid-s*off,level+foothold18.height(g.venue,mid-s*off,slide),slide);
   node.rotation.set(lean,-s*PI/2+yaw,0,'YXZ');node.updateMatrixWorld(true);
   const m=node.matrixWorld.elements;
   const floor=(x,z)=>foothold18.floor(g.venue,m,x,z,-.68,-.197);
   const phase=(z*.51+.5*n)%1;
   body.update(z,'walk',phase,false);body.head.rotation.x+=neck;
   for(const [jaw,k] of body.jaws)jaw.rotation.y-=k*open;
   legs.update(z,'walk',phase,false,floor,quick?.283:.049,0,{brace,drive:0,air:0,dodge:0})
  }
  return {mid,z,t:1,dir:h?.win?1:-1,active:false,engage:0,flash:0,flight:0,launch:0,push:0,win:h?.win?0:1,
   held,special:false,airPower:0,jolt:0,smoke:false,color:pair[0].color,proc:false,still:reduced}
 }
 return {sample,rig}
})();
