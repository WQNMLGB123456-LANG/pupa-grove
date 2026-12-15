// Perspective orbit in the enclosure, virtual trackball in hand.
// Pinch, pan and pointer input all use CSS pixel coordinates, not canvas pixels.
const orbit14=(()=>{
 const limit=(v,a,b)=>Math.max(a,Math.min(b,v)),pi=Math.PI;
 function attach(T,canvas,act){
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),axis=(a,r)=>Q().setFromAxisAngle(a,r);
  const xAxis=v(1,0,0),yAxis=v(0,1,0),zAxis=v(0,0,1);
  const cam=new T.PerspectiveCamera(35,1,.025,110);
  let insect=null,modelLength=2,framing='normal',held=false,follow=false,distance=14.8,yaw=-.18,tilt=.60,zoom=1;
  const focus=v(0,1.0,1.03),target=focus.clone(),pos=focus.clone();
  const current=Q(),goal=Q(),centre=v(),centreNow=v();
  let scaleNow=1,offsetX=0,offsetY=0,dNow=distance,yNow=yaw,pNow=tilt,instant=true;
  let fitNow=0,fitBlend=1;
  const pointers=new Map();
  let initial=null,gesture=false,didDrag=false;
  function frame(dt,point,h=0){
   const k=instant||reduceMotion?1:1-Math.exp(-dt*17);
   fitBlend=k;
   if(!held){
    const dest=follow?point:focus;
    if(follow)target.lerp(dest,1-Math.exp(-dt*6));else target.copy(dest);
    pos.lerp(target,k);
    dNow+=(distance-dNow)*k;yNow+=(yaw-yNow)*k;pNow+=(tilt-pNow)*k;
    cam.position.set(Math.sin(yNow)*Math.cos(pNow),Math.sin(pNow),Math.cos(yNow)*Math.cos(pNow)).multiplyScalar(dNow).add(pos);
    cam.lookAt(pos)
   }
   current.slerp(goal,k);centreNow.lerp(centre,k);scaleNow+=(zoom-scaleNow)*k;instant=false;
   // Optical zoom keeps horns and feet in front of the near plane, even end-on.
   const lens=1+(scaleNow-1)*h;
   if(cam.zoom!==lens){cam.zoom=lens;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld()
  }
  function preset(which,snap=false){
   framing=which;
   const views={normal:[2.14,.88,.0,1,0],back:[pi/2,0,0,1.05,0],belly:[-pi/2,pi,0,1.03,0],
    side:[.38,1.58,-.84,1.07,0],head:[2.43,.69,0,1.72,-.73]};
   let [pitch,roll,pan,k,c]=views[which]||views.normal;
   goal.copy(axis(zAxis,roll)).multiply(axis(yAxis,pan)).multiply(axis(xAxis,pitch));
   if(which==='side')goal.copy(axis(xAxis,.104)).multiply(axis(yAxis,1.475));
   centre.set(0,0,c);zoom=k;offsetX=offsetY=0;
   // Straight-on macro foreshortens the fork. Use a three-quarter view
   // for long horns and centre the camera near the horn base, not the abdomen.
   const fork=insect?.sp==='rhino',long=insect?.sex==='M'&&['rhino','herc','atlas','granti','elephant','trident'].includes(insect.sp);
   if((fork||long)&&(which==='normal'||which==='head')){
    const close=which==='head';
    const eye=close?v(-1,.58,-.91):v(-1,.742,-.49);
    goal.setFromRotationMatrix(new T.Matrix4().lookAt(eye,v(),yAxis)).invert();
    goal.premultiply(axis(zAxis,close?-.132:-.355));
    centre.set(0,close?(fork&&long?.317:.165):.066,close?(long?-.554:-.646):0);
    zoom=close?(long?1.61:1.68):1.028
   }
   // The lens turns about a point on the specimen, not the centre of
   // the bounding box. The pose can then be inspected from either side.
   const detail={
    eye:[-1,.094,insect?.sp==='gold'?-.61:-.27,insect?.sp==='tiger'?.61:.46],
    texture:[-.64,1,.325,1.03],
    foot:[-1,.61,-.78,.525]
   }[which];
   if(detail){
    const [a,b,c,span]=detail;
    goal.setFromRotationMatrix(new T.Matrix4().lookAt(v(a,b,c),v(),yAxis)).invert();
    const angle=Math.atan(Math.tan(cam.fov*pi/360)*Math.min(cam.aspect,1.18));
    const height=2*(modelLength*.57+.16)/Math.sin(angle)*Math.tan(cam.fov*pi/360);
    zoom=limit(height*Math.min(cam.aspect,1)/span,1.8,11.2)
   }
   if(snap){current.copy(goal);centreNow.copy(centre);scaleNow=zoom;fitNow=0;instant=true}
  }
  function begin(flag){
   if(flag)preset('normal',true);else{zoom=1;centre.set(0,0,0);offsetX=offsetY=0}
   held=flag;pointers.clear();initial=null;gesture=false;canvas.classList.remove('drag14')
  }
  function magnify(f){
   if(held)zoom=limit(zoom*f,.51,13);
   else distance=limit(distance/f,3.35,35)
  }
  function spin(dx,dy){
   if(held&&zoom>3){const precision=Math.sqrt(2.5/zoom);dx*=precision;dy*=precision}
   const gain=pi/Math.max(230,Math.min(canvas.clientHeight,canvas.clientWidth));
   if(held){
    const d=axis(yAxis,dx*gain).multiply(axis(xAxis,dy*gain));
    goal.premultiply(d).normalize()
   }else{
    yaw-=dx*gain*.78;tilt=limit(tilt+dy*gain*.62,.065,1.557)
   }
  }
  function onDown(e){
   if(e.button!==0&&e.button!==1&&e.button!==2)return;
   e.preventDefault();canvas.focus({preventScroll:true});
   canvas.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(pointers.size===1){
    initial={x:e.clientX,y:e.clientY,shift:e.shiftKey||e.button!==0};
    didDrag=false;gesture=false
   }else gesture=true
  }
  function pair(){
   const [a,b]=pointers.values();
   return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function pan(dx,dy){
   if(held){
    const z=Math.max(1,zoom);
    offsetX=limit(offsetX+dx/(z*canvas.clientHeight),-.51,.51);
    offsetY=limit(offsetY-dy/(z*canvas.clientHeight),-.51,.51)
   }else{
    if(follow){focus.copy(pos);follow=false}
    const screen=cam.matrixWorld.elements;
    const m=dNow*.63/canvas.clientHeight;
    focus.addScaledVector(v(screen[0],screen[1],screen[2]),-dx*m);
    focus.addScaledVector(v(screen[4],screen[5],screen[6]),dy*m);
    focus.clamp(v(-6,-.15,-5.8),v(6,5.5,6))
   }
  }
  function onMove(e){
   const was=pointers.get(e.pointerId);
   if(!was)return;
   const two=pointers.size>1,size=two?pair():0;
   const dx=e.clientX-was.x,dy=e.clientY-was.y;
   pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(two){if(pointers.size===2){magnify(Math.max(12,pair())/Math.max(12,size));pan(dx*.5,dy*.5)}return}
   if(gesture||!initial)return;
   if(Math.hypot(e.clientX-initial.x,e.clientY-initial.y)>4)didDrag=true;
   if(!didDrag)return;
   canvas.classList.add('drag14');
   if(initial.shift)pan(dx,dy);else spin(dx,dy)
  }
  function onEnd(e){
   if(!pointers.has(e.pointerId))return;
   const tap=e.type==='pointerup'&&!gesture&&!didDrag&&initial&&Math.hypot(e.clientX-initial.x,e.clientY-initial.y)<7;
   pointers.delete(e.pointerId);if(pointers.size===0){canvas.classList.remove('drag14');initial=null}
   if(tap&&e.button===0&&!held)act('pick',e)
  }
  function reset(wide=false){
   if(held){preset('normal');return}
   yaw=-.18;tilt=wide?.69:.61;distance=wide?Math.max(22,30/Math.min(1.6,cam.aspect)):Math.max(14.4,14.2/cam.aspect);
   focus.set(0,1,wide?0:1.03);follow=false
  }
  function track(on){
   follow=on;
   if(!on)reset();else{distance=Math.max(7.8,7.58/cam.aspect);tilt=.79}
  }
  function key(e){
   const k=e.key;
   if(k==='ArrowUp'||k==='ArrowDown'||k==='ArrowLeft'||k==='ArrowRight'){
    spin(k==='ArrowLeft'?-38:k==='ArrowRight'?38:0,k==='ArrowUp'?38:k==='ArrowDown'?-38:0)
   }else if(k==='='||k==='+')magnify(1.23);
   else if(k==='-')magnify(1/1.23);
   else if(k==='0')act('reset');
   else if(k===' '||k==='Enter')act('hold');
   else return;
   e.preventDefault();e.stopPropagation()
  }
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-limit(e.deltaY*(e.deltaMode?16:1),-226,226)*.00168))};
  canvas.onpointerdown=onDown;canvas.onpointermove=onMove;
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=onEnd;canvas.onkeydown=key;
  function heldTransform(length,origin){
   const fov=cam.fov*pi/360;
   // On wide canvases cap the vertical magnification of each full-body
   // preset. Horn tips sit closer to the lens in dorsal view. Folded
   // longhorn antennae and the diver's oars can also extend past the tail.
   const sp=insect?.sp,antennae=sp==='rosalia'&&insect.sex==='M',oars=sp==='diver';
   const short=length<2.22;
   let cap=1.18,pad=1;
   if(framing==='back')cap=antennae?.945:sp==='rhino'||sp==='trident'?1:1.1;
   if(framing==='belly')cap=oars?.96:short?1.025:1.14;
   if(framing==='side'&&(antennae||oars))pad=1.18;
   if(framing==='normal'&&short){
    cap=sp==='lady'?.995:1.04;
    if(sp==='lady')pad=1.055
   }
   const angle=2*Math.atan(Math.tan(fov)*Math.min(cap,cam.aspect));
   const fit=pad*(length*.57+.16)/Math.sin(angle*.5);
   // Ease the distance with the trackball so switching views never jumps.
   fitNow=fitNow?fitNow+(fit-fitNow)*fitBlend:fit;
   const dist=fitNow,height=2*dist*Math.tan(fov);
   const orientation=cam.quaternion.clone().multiply(current);
   const pivot=origin.clone().add(centreNow).applyQuaternion(orientation);
   return {rotation:orientation,position:v(height*offsetX,height*offsetY,-dist).applyMatrix4(cam.matrixWorld).sub(pivot)}
  }
  preset('normal',true);
  return {cam,begin,frame,reset,preset,specimen(b,length){insect=b;modelLength=length},anchor(point,origin){centre.copy(point).sub(origin)},track,magnify,heldTransform,get follows(){return follow},get zoom(){return scaleNow},get distance(){return dNow}}
 }
 return {attach}
})();
