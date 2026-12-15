// Physical scene lighting and macro studio. All assets are created locally.
const optics14=(()=>{
 const {min,max,sin,cos,PI}=Math;
 function panel(T,a,b,pattern){
  const c=document.createElement('canvas');c.width=832;c.height=600;
  const g=c.getContext('2d');
  const grad=g.createRadialGradient(422,220,8,382,194,546);
  grad.addColorStop(0,a);grad.addColorStop(1,b);g.fillStyle=grad;g.fillRect(0,0,832,600);
  let seed=391;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<(pattern?150:38);i++){
   const r=12+58*rnd(),x=rnd()*832,y=rnd()*620;
   const light=g.createRadialGradient(x,y,r*.08,x,y,r);
   light.addColorStop(0,'rgba(232,233,173,'+((pattern?.15:.022)*rnd())+')');
   light.addColorStop(1,'#fdffbb00');g.fillStyle=light;g.fillRect(x-r,y-r,2*r,2*r)
  }
  const buf=g.getImageData(0,0,832,600);
  for(let i=0;i<buf.data.length;i+=4){
   const grain=(rnd()-.5)*5;
   for(let j=0;j<3;j++)buf.data[i+j]+=grain
  }
  g.putImageData(buf,0,0);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return map
 }
 function lightbox(T){
  // A latitude-longitude map of four area lights; rough carapace gets broad
  // highlights and polished eyes catch much narrower highlights.
  const w=384,h=192,d=new Uint16Array(w*h*4),half=T.DataUtils.toHalfFloat;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let u=(i/w-.5)*2*PI,lat=(j/h-.5)*PI,x=cos(lat)*cos(u),y=sin(lat),z=cos(lat)*sin(u);
   const l=(a,b,c,f)=>Math.pow(max(0,(x*a+y*b+z*c)/Math.hypot(a,b,c)),f);
   const key=l(-.73,1,.4,29)*4.2,back=l(.45,.32,-1,55)*5.2;
   const strip=l(1,.63,.15,18)*max(0,1-Math.abs(x-y*1.53)*3.4)*4.2;
   const soil=.095+.11*y+.16*Math.max(0,y);
   const k=(j*w+i)*4;
   d[k]=half(soil+key+back*.66+strip*.8);
   d[k+1]=half(soil*1.13+key*.9+back*.92+strip*.92);
   d[k+2]=half(soil*1.04+key*.74+back+strip);
   d[k+3]=half(1)
  }
  const e=new T.DataTexture(d,w,h,T.RGBAFormat,T.HalfFloatType);
  e.mapping=T.EquirectangularReflectionMapping;e.needsUpdate=true;
  return e
 }
 function discard(root){
  const tracked=new Set();
  function drop(x){if(x&&!tracked.has(x)){tracked.add(x);x.dispose?.()}}
  root.traverse(o=>{
   if(o.isInstancedMesh)drop(o);
   drop(o.geometry);drop(o.shadow);
   for(const m of [o.material].flat()){
    if(!m||tracked.has(m))continue;
    for(const a of Object.values(m))if(a?.isTexture)drop(a);
    drop(m)
   }
  })
 }
 function make(T,canvas,water){
  const context=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})||
    canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  if(!context)throw Error('WebGL unavailable');
  const gl=new T.WebGLRenderer({canvas,context,alpha:false,antialias:true,preserveDrawingBuffer:true});
  gl.outputColorSpace=T.SRGBColorSpace;
  gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.13;
  const scene=new T.Scene(),set=new T.Group(),actor=new T.Group();
  let sky=panel(T,water?'#428481':'#5b7554','#071916',true);
  const studio=panel(T,'#415f55','#081614',false);
  scene.background=sky;
  const hasHDR=gl.capabilities.isWebGL2||!!gl.extensions.get('OES_texture_half_float');
  if(hasHDR)scene.environment=lightbox(T);
  actor.name='Specimen';scene.add(set,actor);
  const hemi=new T.HemisphereLight(0xfff5dd,0xb2a98f,.81);
  const key=new T.DirectionalLight(0xffecc8,3.06),rim=new T.DirectionalLight(0xc7ebff,1.63);
  key.position.set(-5,10,4);rim.position.set(4,5,-8);scene.add(hemi,key,rim);
  key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:32});key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.00023;key.shadow.normalBias=.019;key.shadow.radius=2;
  gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
  const soft=new T.DirectionalLight(0xffdec2,1.85),fill=new T.DirectionalLight(0xc2e4fd,1.27);
  scene.add(soft,fill);soft.visible=fill.visible=false;
  const grad=document.createElement('canvas');grad.width=grad.height=128;
  const c=grad.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'#160a04eb');g.addColorStop(.5,'#110702a8');g.addColorStop(1,'#0c060000');
  c.fillStyle=g;c.fillRect(0,0,128,128);
  const contact=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(grad),transparent:true,depthWrite:false}));
  set.add(contact);
  // The transparent transition is rendered between two depth passes, so at
  // pickup the whole articulated animal can rise above the edge of the box.
  const curtain=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const paint=new T.MeshBasicMaterial({map:studio,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),paint);plane.position.z=-1;curtain.add(plane);
  let tone=0,dim=false;
  function light(n){
   tone=n;
   const colors=[[0xffe9c0,0xc6ecff,1.15],[0xe2f5ff,0x97ccff,1.13],[0xffbc77,0xffebbb,1.23]];
   const [a,b,x]=colors[n];key.color.setHex(a);rim.color.setHex(b);
   soft.color.setHex(a);fill.color.setHex(b);gl.toneMappingExposure=x;
   hemi.color.setHex([0xfff6e0,0xd7efff,0xffe0bc][n])
  }
  function show(cam,p,h){
   const scale=p.scale;
   contact.visible=!p.buried;
   if(contact.visible){
    contact.position.copy(p.base).addScaledVector(p.normal,.042);
    contact.quaternion.copy(p.rotation);contact.rotateX(-PI/2);
    contact.scale.set(1.65*scale,2.68*scale,1);
    contact.material.opacity=.66;
    if(water){contact.position.y=.058;contact.material.opacity=.27}
   }
   gl.autoClear=true;
   if(h<.001){
    set.visible=actor.visible=true;scene.background=sky;gl.render(scene,cam);return
   }
   const full=h>.998;
   if(!full){
    actor.visible=false;set.visible=true;scene.background=sky;
    gl.render(scene,cam);
    gl.autoClear=false;paint.opacity=h;gl.render(curtain,screen);gl.clearDepth()
   }
   scene.background=full?studio:null;actor.visible=true;set.visible=false;
   soft.visible=fill.visible=true;key.castShadow=false;
   soft.position.set(-.78,1,.96).applyQuaternion(cam.quaternion);
   fill.position.set(.69,.42,-.28).applyQuaternion(cam.quaternion);
   gl.render(scene,cam);
   soft.visible=fill.visible=false;key.castShadow=true;set.visible=true;gl.autoClear=true;scene.background=sky
  }
  function habitat(pond){
   if(pond===water)return;
   water=pond;sky.dispose();
   scene.background=sky=panel(T,water?'#428481':'#5b7554','#071916',true)
  }
  function quality(low){dim=low;gl.shadowMap.enabled=!dim}
  function cleanup(){
   discard(scene);discard(curtain);sky.dispose();scene.environment?.dispose();gl.dispose()
  }
  return {scene,set,actor,gl,show,light,quality,habitat,cleanup,get tone(){return tone},get low(){return dim}}
 }
 function debris(T,set,water){
  const obj=new T.Object3D();
  const count=water?64:128;
  const fx=new T.InstancedMesh(water?new T.IcosahedronGeometry(.038,1):new T.DodecahedronGeometry(.045,0),water?
    new T.MeshStandardMaterial({color:0xe0ffff,metalness:.35,roughness:.19,transparent:true,opacity:.53}):
    new T.MeshStandardMaterial({roughness:.93}),count);
  fx.frustumCulled=false;
  const rand=i=>{const a=sin(37.377*i+103.848)*41219.37;return a-Math.floor(a)};
  if(!water)for(let i=0;i<count;i++)fx.setColorAt(i,new T.Color([0xa37141,0x613d20,0x49301e,0x372219][i%4]));
  set.add(fx);
  const rings=[];
  if(water){
   const waterSkin=new T.Mesh(new T.CircleGeometry(8.19,112),new T.MeshBasicMaterial({color:0x77dfdf,opacity:.115,transparent:true,side:T.DoubleSide,depthWrite:false}));
   waterSkin.rotation.x=-PI/2;waterSkin.position.y=3.25;set.add(waterSkin);
   const side=new T.Mesh(new T.CylinderGeometry(8.2,8.2,3.25,112,1,true),waterSkin.material);side.position.y=1.625;set.add(side);
   for(let i=0;i<4;i++){
    const m=new T.Mesh(new T.RingGeometry(.976,1,60),new T.MeshBasicMaterial({color:0xdbfffd,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false}));
    m.rotation.x=-PI/2;set.add(m);rings.push(m)
   }
  }
  // Reuse the digging instancer for short, foot-driven bursts. Positions
  // stay in the landscape when the animal turns or moves on to the next step.
  const chips=[];
  let cursor=0,last=-1,serial=0;
  if(!water){
   fx.name='脚边木屑与土粒';fx.instanceMatrix.setUsage(T.DynamicDrawUsage);
   for(let i=0;i<30;i++)chips.push({born:-1,origin:new T.Vector3()})
  }
  function footsteps(p,sense,low){
   if(p.clock<last||!sense){
    for(const a of chips)a.born=-1;
    last=-1
   }
   const wood=p.branch||p.cave;
   if(sense&&p.clock!==last&&sense.landed&&!p.buried){
    for(let i=0;i<6;i++){
     if(!(sense.landed&(1<<i)))continue;
     const foot=sense.feet[i],dx=foot.x-p.position.x,dz=foot.z-p.position.z;
     const count=wood&&!low?3:1;
     for(let j=0;j<count;j++){
      const a=chips[cursor++%chips.length],k=serial++;
      a.origin.copy(foot);a.born=p.clock;a.size=(wood?.75:.47)*(.72+.81*rand(k+73))*p.scale;
      const scatter=.34+.43*rand(k);
      a.vx=dx*scatter-.38*p.fwd.x+.55*(rand(k+997)-.5);
      a.vz=dz*scatter-.38*p.fwd.z+.55*(rand(k+651)-.5);
      a.vy=(wood?1.27:.72)+.62*rand(k+244);
      a.duration=a.vy/5.86+(p.branch?.28:0)
     }
    }
   }
   last=p.clock;
   let n=0;
   for(const a of chips){
    const t=p.clock-a.born;
    if(a.born<0||t<0||t>=a.duration)continue;
    obj.position.copy(a.origin);
    obj.position.x+=a.vx*t;obj.position.z+=a.vz*t;
    obj.position.y+=.016+t*(a.vy-5.86*t);
    const s=a.size*min(1,5*(1-t/a.duration));
    obj.scale.set(s*1.36,s*.51,s*.82);
    obj.rotation.set(a.vx*6+t*8,a.vz*4-t*12,t*17);
    obj.updateMatrix();fx.setMatrixAt(n++,obj.matrix)
   }
   fx.visible=n>0;fx.count=n;
   if(n)fx.instanceMatrix.needsUpdate=true
  }
  return (p,sense,low=false)=>{
   if(!water&&!p.earth){footsteps(p,sense,low);return}
   fx.count=count;
   fx.visible=!!(p.earth||water);if(!fx.visible)return;
   for(let i=0;i<count;i++){
    if(water){
     obj.position.set(6.5*(rand(i)-.5)*2+.15*sin(i+p.clock),(.074*p.clock+rand(i+311))*3.26%3.26,9*(rand(i+90)-.5));
     obj.scale.setScalar(.36+rand(78+i));
    }else{
     const side=i%2?1:-1;
     const u=(p.phase+rand(i)*.27+(side>0?.25:.75))%1;
     let d=(.28+.93*u)*side;
     let f=min(1,p.depth*5)*min(1,(1-p.depth)*4);
     obj.position.copy(p.pit);
     obj.position.x+=d*.84+(rand(27+i)-.5)*.51;
     obj.position.z+=d*.54+.65*u+(rand(51+i)-.5)*.65;
     obj.position.y+=.024+u*(1-u)*(.63+rand(i+77))*1.28;
     obj.scale.setScalar(f*(.43+1.4*rand(i+250)));
     if(i>49){
      const k=i*6.28/78;
      obj.position.set(p.pit.x+.87*cos(k)*rand(i),p.pit.y+.05+.13*rand(i+56),p.pit.z+.73*sin(k)*rand(97+i));
      obj.scale.setScalar(min(1,p.depth*6)*(1.1+1.05*rand(i)));
     }
     obj.rotation.set(i,i+u*3,2*u+i)
    }
    obj.updateMatrix();fx.setMatrixAt(i,obj.matrix)
   }
   fx.instanceMatrix.needsUpdate=true;
   rings.forEach((m,i)=>{
    const t=(p.clock*.6+i*.25)%1;
    m.visible=!!p.breathe;m.scale.setScalar(.1+1.54*t);m.material.opacity=(1-t)*.57;
    m.position.copy(p.base).addScaledVector(p.fwd,-.77);m.position.y=3.27
   })
  }
 }
 return {make,debris,discard,lightbox}
})();
