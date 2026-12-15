// One WebGL context per active bout. The original canvas renderer stays
// available when a device has no WebGL or the player selects 2D.
const sumo15=(()=>{
 const {sin,cos,min,max,PI}=Math;
 const angles=['追拍','侧面','俯视','触点'];
 let last=null,flat=false;
 function controls(demo=false){
  return `<div class="lensControls15">
   <button type="button" id="angle15" title="切换追拍、侧面、俯视和触点特写">追拍</button>
   ${demo?'<select id="seeVenue15" aria-label="观摩场地">'+venues.map((v,j)=>'<option value="'+j+'">'+v.name+'</option>').join('')+'</select>':'<button type="button" id="review15" hidden>慢放回看</button>'}
   <button type="button" id="switch15" title="在三维和平面画面间切换">切至 2D</button></div>`
 }
 function shadow(T){
  const c=document.createElement('canvas');c.width=c.height=96;
  const p=c.getContext('2d'),g=p.createRadialGradient(48,48,2,48,48,48);
  g.addColorStop(0,'#140a06ff');g.addColorStop(.46,'#190e09b9');g.addColorStop(1,'#150a0400');
  p.fillStyle=g;p.fillRect(0,0,96,96);
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
  m.rotation.x=-PI/2;return m
 }
 function strike(T,scene){
  // Chips, short glints, disturbed substrate, and defensive mist all stay at
  // world coordinates, so they are occluded when a beetle crosses the lens.
  const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.9}),52);
  const sparks=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({toneMapped:false}),27);
  const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xfff8d9,transparent:true,opacity:.14,depthWrite:false}),21);
  const dummy=new T.Object3D(),col=new T.Color();
  for(const a of [dust,sparks,mist]){scene.add(a);a.frustumCulled=false;a.instanceMatrix.setUsage(T.DynamicDrawUsage)}
  const light=new T.PointLight(0xffce83,0,3.77,1.64);scene.add(light);
  function place(mesh,k,x,y,z,l,w,h,a=0,b=0,c=0){
   dummy.position.set(x,y,z);dummy.rotation.set(a,b,c);dummy.scale.set(l,w,h);dummy.updateMatrix();
   mesh.setMatrixAt(k,dummy.matrix)
  }
  return (p,pair,g)=>{
   const {mid,flash,t,dir,held,proc,active,special}=p;
   const v=g.venue,ice=v===1||v===3;
   const tint=proc?runeTone(pair[p.win].b.talent)[0]:p.color;
   const x0=p.site?.x??g.prev*.0145;
   light.position.set(held?pair[0].node.position.x:x0,1.23,.41);
   light.color.set(held?'#ffc163':proc?tint:'#ffd897');
   light.intensity=held*.88+flash*(proc?1.44:.83);
   const hit=(t-(p.hit??.298))/.164;
   sparks.visible=active&&hit>0&&hit<1;
   if(sparks.visible){
    const life=(1-hit)**2,reach=1-life;
    for(let j=0;j<sparks.count;j++){
     const a=j*2.39996,dx=cos(a),dy=sin(a),r=(.3+.14*(j%6))*reach;
     const x=x0+dx*r,y=(p.site?.y??.504)+dy*r*.73+.15*reach;
     place(sparks,j,x,max(.025,y),(p.site?.z??.13)+.29*cos(3*a)*reach,(.07+.076*(j%3))*life,.012*life,.009*life,0,.38*sin(a),a);
     sparks.setColorAt(j,col.set(j%3===2?tint:j%3===1?'#fff8d5':'#ffc076'))
    }
    sparks.instanceMatrix.needsUpdate=sparks.instanceColor.needsUpdate=true
   }
   dust.visible=active&&t>.193&&t<.992;
   if(dust.visible){
    for(let j=0;j<52;j++){
     const contact=j<17,landing=j>=35;
     const u=min(1,max(0,(t-(contact?(p.hit??.284):landing?.75:.19)-.011*(j%6))/(landing?.181:.38)));
     const side=j%2===0?-1:1,A=sin(PI*u),m=(.019+.011*(j%5))*A;
     const start=(landing?mid+dir*1.58:contact?x0:mid+side*2.13);
     const x=start+u*(landing?dir:side)*(.53+.08*(j%7)),z=(contact?.07:.391)*cos(j*2.1)+u*.8*sin(j*1.22);
     const y=.01+A*(.115+.061*(j%7))*(contact?1.17:landing?p.airPower:.6);
     place(dust,j,x,y,z,m,.57*m,.6*m,j+u*4,j+u*9,j);
     dust.setColorAt(j,col.set(ice?(j%3?'#9fcde0':'#f5ffff'):v===4?'#885f93':j%3===0?'#573512':j%3===1?'#daa25d':'#edce95'))
    }
    dust.instanceColor.needsUpdate=dust.instanceMatrix.needsUpdate=true
   }
   mist.visible=active&&p.smoke&&t>.204&&t<.897;
   if(mist.visible){
    const u=(t-.204)/.693;
    for(let j=0;j<mist.count;j++){
     const q=(.17+.077*(j%5))*sin(u*PI);
     place(mist,j,x0+dir*(u*1.32+cos(j*2.15)*u),.24+u*(1+.55*sin(j)),sin(j*4.9)*u,q,q*.92,q)
    }
    mist.instanceMatrix.needsUpdate=true
   }
  }
 }
 function make(canvas,g){
  const T=THREE,opts={antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'};
  const ctx=canvas.getContext('webgl2',opts)||canvas.getContext('webgl',opts);
  if(!ctx)throw Error('WebGL unavailable');
  const gl=new T.WebGLRenderer({...opts,canvas,context:ctx});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(21,2.62,.12,68);
  let land,venue,low=false,count=0,lastFrame=0;
  function clear(){
   optics14.discard(scene);scene.environment?.dispose();land?.sky.dispose();gl.dispose();gl.forceContextLoss()
  }
  try{
   gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.12;gl.outputColorSpace=T.SRGBColorSpace;
   if(gl.capabilities.isWebGL2||gl.extensions.get('OES_texture_half_float'))scene.environment=optics14.lightbox(T);
   const sky=new T.HemisphereLight(0xfff9ef,0xc1afa1,1.01);
   const key=new T.DirectionalLight(0xffe6c1,3.2),rim=new T.DirectionalLight(0xc5ecff,1.83);
   key.position.set(-4,7,3);rim.position.set(4,4,-5);scene.add(key,sky,rim);
   key.castShadow=true;key.shadow.mapSize.set(1024,1024);
   Object.assign(key.shadow.camera,{left:-4.91,right:4.91,top:3.88,bottom:-3.88,near:.2,far:19});key.shadow.camera.updateProjectionMatrix();
   key.shadow.bias=-.00029;key.shadow.normalBias=.013;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
   const fx=strike(T,scene);
   const pair=[g.a,g.b].map((f,i)=>{
    const animal=wrestle15.rig(T,f.b,i?-1:1);
    animal.shadow=shadow(T);scene.add(animal.shadow,animal.node);return animal
   });
   function venueAt(index){
    if(venue===index)return;
    if(land){scene.remove(land.group);optics14.discard(land.group);land.sky.dispose()}
    venue=index;land=ringart15.create(T,index);scene.add(land.group);scene.background=land.sky;
    key.color.set([0xffeac8,0xe6f8ff,0xffcf97,0xc4deff,0xb3f7ff,0xffdda2][venue]);
    rim.color.set([0xf7ffce,0xbadfff,0xffa16f,0x95cbff,0xef9dff,0xffc290][venue])
   }
   function render(now,d,kind,angle){
    venueAt(d.venue);
    const w=max(1,canvas.clientWidth),h=max(1,canvas.clientHeight),ratio=w/h;
    const res=min(devicePixelRatio||1,1.63,Math.sqrt((low?197000:690000)/(w*h)));
    const bw=Math.round(w*res),bh=Math.round(h*res);
    if(canvas.width!==bw||canvas.height!==bh)gl.setSize(bw,bh,false);
    const p=wrestle15.sample(pair,d,now,kind);
    const {engage,jolt,z,t,mid,flight}=p;
    for(const a of pair){
     const s=a.shadow,r=a.scale,lift=max(0,a.node.position.y-.386*r);
     s.position.set(a.node.position.x,.009+foothold18.height(venue,a.node.position.x,a.node.position.z),a.node.position.z);s.material.opacity=.79*min(1,max(0,(4.85-Math.abs(a.node.position.x))*1.76))/(1+2.7*lift);
     s.scale.set(r*(2.76+lift),r*(1.51+lift),1);s.rotation.z=a.node.rotation.y+a.side*PI/2
    }
    land.update(z);fx(p,pair,d);
    const macro=angle===3,chase=angle===0,high=angle===2,finish=p.finish||0;
    // Preserve the two fixed survey angles. During a lock the default
    // camera eases closer, then pulls out before the landing or ring-out.
    const point=p.centre||p.site,close=chase&&p.loom?p.loom*(d.review?.835:.398):0;
    const focus=macro&&point?engage:close;
    const yaw=high?.04:chase?.146+.122*engage*p.dir+.043*sin(z*.46)-close*.263*p.dir:.013;
    const pitch=high?1.104:macro?.183:chase?.273-.099*engage+.138*close:.112;
    const shake=chase?jolt*.043:0;
    const tall=pair[1-p.win].type==='scoop';
    const base=mid*(.746+.121*engage)+shake*sin(183*t);
    const targetX=base+focus*((point?.x??base)-base)+finish*1.81*p.dir;
    const raised=focus*min(1,max(...pair.map(a=>a.node.rotation.x),0));
    const targetY=.615*raised+(high?.29:.57)+flight*(high?.161:tall?.71:.49)+shake*cos(t*171)+focus*((point?.y??.57)-.57)*.72;
    const targetZ=focus*(point?.z||0);
    const width=max(7.91,2*(max(...pair.map(a=>a.scale*(a.front+1.34)))+.58))-(chase?1.41*engage*(1-focus):0)-4.54*focus;
    const dist=10;
    cam.position.set(targetX+dist*sin(yaw)*cos(pitch),targetY+dist*sin(pitch),targetZ+dist*cos(pitch)*cos(yaw));
    cam.aspect=ratio;cam.fov=2*Math.atan(max(high?4.55:2.85-1.37*focus+.52*raised+flight*(tall?1.32:.435),width/ratio)/(2*dist))*180/PI;cam.updateProjectionMatrix();
    cam.lookAt(targetX,targetY,targetZ);gl.render(scene,cam);
    const current=performance.now();
    // Lower the cost if consecutive live animation frames miss their budget.
    if(!g.demo&&lastFrame&&current-lastFrame>71&&++count>=4&&!low){
     low=true;gl.shadowMap.enabled=false
    }else if(current-lastFrame<46)count=0;
    lastFrame=current
   }
   return {render,clear}
  }catch(error){clear();throw error}
 }
 function mount(board,g,kind){
  last?.stop();
  const id=board.id,box=board.parentElement,modal=$('modal');
  const change=$('switch15'),angle=$('angle15'),venue=$('seeVenue15'),review=$('review15');
  const playback=$('playback16'),seek=$('seek16'),pause=$('pause16'),touch=$('touch16');
  const moment=$('moment19'),phase=$('phase19');
  let view=null,ctx=null,cam=0,dead=false,stamp=0,shown=-1,again=null,raf=0;
  function discard(){
   board.removeEventListener('webglcontextlost',lost);
   view?.clear();view=null;ctx=null
  }
  function stop(){
   if(dead)return;
   dead=true;discard();observer.disconnect();resize.disconnect();cancelAnimationFrame(raf);
   modal.removeEventListener('close',closed);
   if(last?.stop===stop)last=null
  }
  function closed(){if(!modal.open)stop()}
  function lost(e){e.preventDefault();if(!dead){setup(true);paint(stamp,true)}}
  function replace(){
   const fresh=board.cloneNode(false);fresh.width=1440;fresh.height=480;
   board.replaceWith(fresh);board=fresh
  }
  function setup(useFlat){
   discard();
   if(board.dataset.mode)replace();
   if(!useFlat){
    try{view=make(board,g);board.addEventListener('webglcontextlost',lost)}
    catch(e){if(e.message!=='WebGL unavailable')console.warn('3D ring setup',e);replace()}
   }
   board.dataset.mode=view?'3d':'2d';
   box.classList.toggle('dimensional15',!!view);
   if(!view)ctx=board.getContext('2d');
   angle.disabled=!view;angle.textContent=angles[cam];change.textContent=view?'切至 2D':'切至 3D';
   change.title=view?'使用平面画面，降低绘制开销':'尝试启用三维画面';
   shown=-1
  }
  function paint(now,force=false){
   if(dead||!box.isConnected||!modal.open){stop();return}
   stamp=now;
   if(review){
    const allowed=!!g.history.length&&!g.lock&&!g.trial?.step||!!g.over&&!g.lock;
    review.hidden=!allowed;
    if(!allowed)again=null;
    if(again){
     // A slow GPU should still show the catch and release. Never drive the
     // replay from the live match clock or let a background tab skip it.
     const p=g.history[0].physics,elapsed=again.cursor/1280;
     // Slow the closest contact on the playback clock exclusively.
     // Direct seeking still addresses the original animation time.
     const key=p.hit!=null&&elapsed>=p.hit-.034&&elapsed<=contact16.moment(p)+.088;
     again.rate=key?.25:.55;
     if(!document.hidden&&!again.paused)again.cursor+=min(key?49:112,max(0,now-again.seen)*again.rate);
     again.seen=max(again.seen,now);
     if(again.cursor>(g.history[0].duration||1280))again=null
    }
    playback.hidden=!again;
    if(again){
     seek.max=g.history[0].duration||1280;seek.value=Math.round(again.cursor);
     const p=g.history[0].physics;
     if(again.paused!==again.wasPaused){
      pause.textContent=again.paused?'继续':'暂停';again.wasPaused=again.paused
     }
     touch.disabled=moment.disabled=p.hit===null;
     const u=again.cursor/1280,grip=p.grapple;
     const during=grip&&u>=grip.start&&u<grip.end;
     const title=u>=.7375?(g.history[0].landing?.exit?'离场':'落地复位'):
      p.hit===null?'错身':u<p.hit?'接近':during?(grip.side===1?'我方':'对手')+grip.name:
      grip&&u>=grip.end?'松脱':contact16.label(p);
     const feet=i=>{
      const s=p.stats[i];
      if(u<s.lost||s.lost==null||u>=.7375)return '';
      return (i?'对手':'我方')+(u>=s.planted?'重新抓地':'失足')
     };
     const state=[title,feet(0),feet(1)].filter(Boolean).join(' · ');
     phase.textContent=(again.paused?'定格':again.rate+'×')+'　'+state;
    }
    review.textContent=again?'退出回看':'慢放回看'
   }
   const d=again||g.clash?.preview||g,time=again?again.launch+again.cursor:g.clash?.clock??now;
   if(!force&&again?.paused)return;
   if(!force&&view&&!d.lock&&shown>=0&&now-shown<(d.trial?.step?44:63))return;
   shown=now;
   if(view){
    try{view.render(time,d,kind,cam);return}
    catch(e){console.warn('3D ring render',e);setup(true)}
   }
   attack11.draw(ctx,time,d,kind)
  }
  const observer=new MutationObserver(()=>{if(!box.isConnected)stop()});
  observer.observe($('modalbody'),{childList:true,subtree:true});
  const resize=new ResizeObserver(()=>{
   if(dead||!g.demo)return;
   cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>paint(stamp,true))
  });
  resize.observe(box);modal.addEventListener('close',closed);
  change.onclick=()=>{flat=!!view;setup(flat);paint(stamp,true)};
  angle.onclick=()=>{cam=(cam+1)%angles.length;angle.textContent=angles[cam];paint(stamp,true)};
  if(venue){
   const preview=()=>{
    const h=g.history[0];
    h.physics=contact16.solve({a:g.a.b,b:g.b.b,i:h.i,j:h.j,k:kind(g.a,h.i),l:kind(g.b,h.j),left:95,right:48,venue:g.venue});
    h.win=h.physics.margin>0;
    h.landing=contact16.landing(h.physics,+h.win,false)
   };
   venue.value=String(g.venue);preview();
   venue.onchange=()=>{g.venue=Number(venue.value);preview();paint(stamp,true);g.tag(stamp)}
  }
  if(review){
   const freeze=ms=>{
    if(!again)return;
    again.paused=true;again.cursor=ms;paint(performance.now(),true)
   };
   seek.oninput=()=>freeze(+seek.value);
   pause.onclick=()=>{
    if(!again)return;
    again.paused=!again.paused;again.seen=performance.now();paint(again.seen,true)
   };
   touch.onclick=()=>freeze(g.history[0].physics.hit*1280);
   moment.onclick=()=>freeze(contact16.moment(g.history[0].physics)*1280)
  }
  if(review)review.onclick=()=>{
   if(again){again=null;paint(stamp,true);return}
   if(!g.history.length||g.lock||!g.over&&g.trial.step)return;
   const start=performance.now();
   again={...g,demo:true,review:true,trial:g.lastTrial||g.trial,lock:true,launch:0,seen:start,cursor:0};paint(start,true)
  };
  setup(flat);
  return last={paint,stop,get connected(){return box.isConnected&&!dead}}
 }
 return {mount,controls}
})();
