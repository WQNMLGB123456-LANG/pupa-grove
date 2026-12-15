'use strict';
// Test the actual bundled 3D modules. No renderer, UI interaction or GPU required.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const game=process.env.GAMEPATH||path.join(__dirname,'../dist/甲虫物语·林间杯.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 try{
  const page=await browser.newPage({offline:true});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(game)).href);
  const result=await page.evaluate(()=>{
   chronos.speed(0);
   const T=THREE,stats={models:0,routes:0,frames:0,poses:0,draws:[],maxRise:0,maxStep:0,maxTurn:0,seen:[]};
   const species=['diver',...Object.keys(SP).filter(k=>k!=='diver')],seen=new Set(),up=new T.Vector3(0,1,0);
   let context='habitat';
   const check=(ok,msg)=>{if(!ok)throw Error(context+': '+msg)};
   function finite(arr,len=arr.length){
    for(let i=0;i<len;i++)if(!Number.isFinite(arr[i]))return false;
    return true
   }
   function geometry(obj){
    let draws=0;
    obj.traverse(o=>{
     if(!o.isMesh)return;
     draws++;
     const g=o.geometry;
     check(g.attributes.position?.count>0&&g.attributes.normal?.count===g.attributes.position.count,'geometry '+o.name);
     for(const a of Object.values(g.attributes))check(finite(a.array),'NaN in '+o.name);
     if(g.index){
      const indices=g.index.array,n=g.attributes.position.count;
      for(let i=0;i<indices.length;i++)if(indices[i]>=n)throw Error(context+' index overflow '+o.name)
     }
    });
    return draws
   }
   const land=grove14.create(T,false),pond=grove14.create(T,true);
   for(const area of [land,pond]){
    area.group.updateMatrixWorld(true);
    stats.draws.push(geometry(area.group));
    for(let i=0;i<240;i++){
     const r=8*i/240,x=r*Math.sin(i),z=r*Math.cos(i);
     check(Math.abs(area.height(x,z))<.45,'ground height')
    }
   }
   // Raycast against the real bark, not an analytic approximation.
   const bark=land.group.getObjectByName('朽木与枝干'),H=land.hollow;
   check(bark&&H.radius>=1.25&&H.z-H.endZ>3,'missing hollow');
   for(let i=0;i<=100;i++){
    const q=land.branch(i/100);
    const ray=new T.Raycaster(new T.Vector3(q.x,10,q.z),new T.Vector3(0,-1,0));
    const y=ray.intersectObject(bark)[0]?.point.y;
    check(Math.abs(q.y-y)<.045,'branch contact '+i);
    stats.maxRise=Math.max(stats.maxRise,Math.abs(q.y-y))
   }
   for(let i=0;i<64;i++){
    const a=2*Math.PI*i/64;
    const origin=new T.Vector3(H.x+H.radius*Math.sin(a),H.y+H.radius*Math.cos(a),H.z+.5);
    const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1),0,H.z-H.endZ+1);
    check(!ray.intersectObject(bark).length,'blocked log')
   }
   const weed=pond.group.getObjectByName('沉水植物').geometry.attributes.position;
   const before=weed.array.slice();pond.update(.5);pond.update(1);
   check(finite(weed.array)&&weed.array.some((v,i)=>Math.abs(v-before[i])>.03),'pond plants did not move');

   for(const sp of species)for(const sex of ['M','F']){
    context=sp+' '+sex;
    const b=ecology13.specimen(sp,get(1));
    b.sex=sex;b.mm=SP[sp].base[+(sex==='F')];b.jaw=sex==='M'?9:1;
    const water=sp==='diver',area=water?pond:land;
    const body=chitin14.create(T,b),legs=limbs14.create(T,b,body.width,body);
    const actor=new T.Group();actor.add(body.group,legs.group);
    check(body.width>.25&&body.width<1&&body.length>=2&&body.length<4,'body dimensions');
    check(geometry(actor)>15,'body meshes');
    const named=k=>actor.getObjectByName(k);
    for(const k of ['elytra','pronotum','compound.eyes','ommatidia','mandible-1','mandible1','Setae','Tarsomeres','antennae'])check(named(k),'missing '+k);
    check(named('antennae').parent===body.head,'detached antennae');
    const bones=[];
    actor.traverse(o=>{if(o.isInstancedMesh)bones.push(o)});
    const fem=named('Femora'),tibia=named('Tibiae'),feel=named('Scape and flagellum');
    check(fem.count===6&&tibia.count===6&&feel.count>=12&&feel.count%2===0,'leg or antenna count');
    // The shared batch now contains paired tarsal lobes on land species.
    // Only the diver has two oars, plus two foreleg discs in the male.
    const nPads=water?(sex==='M'?4:2):sp==='lady'?24:['jewel','frog','rosalia'].includes(sp)?36:0;
    check(named('Pads and swimming blades').count===nPads,'wrong pad or swimming blade count');
    check(named('Paired ungues').count===(water?8:12),'wrong terminal claw count');
    if(sp==='rosalia')check(feel.count>=40,'missing longhorn segments');
    if(sp==='herc')check(!!named('thoracic.horns')===(sex==='M'),'horn dimorphism');
    const now=new T.Matrix4();
    function sample(t,pose,phase,held,ground,amount){
     body.update(t,pose,phase,held);legs.update(t,pose,phase,held,ground,amount);
     actor.updateMatrixWorld(true);
     check(finite(body.head.matrixWorld.elements)&&finite(named('mandible1').matrixWorld.elements),'head transform');
     for(const mesh of bones){
      const n=mesh.count,attr=mesh.instanceMatrix;
      if(n>attr.count||!finite(attr.array,n*16))throw Error(context+' corrupt instance data '+mesh.name);
      if(n){mesh.getMatrixAt(n-1,now);check(Math.abs(now.determinant())>1e-12,'collapsed segment '+mesh.name)}
     }
     // The end of each longitudinal femur axis must coincide with its shin.
     const a=fem.instanceMatrix.array,d=tibia.instanceMatrix.array;
     for(let j=0;j<6;j++)for(let i=0;i<3;i++){
      const k=j*16+i;
      check(Math.abs(a[k+12]+a[k+4]-d[k+12])<.00001,'separated knee')
     }
     stats.poses++
    }
    function tips(){
     const a=[];
     for(const mesh of [tibia,feel])for(let k=0;k<mesh.count;k++){
      mesh.getMatrixAt(k,now);a.push(up.clone().applyMatrix4(now))
     }
     return a
    }
    let first,prev;
    // Exercise both sides of the gait wrap, including the longhorn tips and
    // flattened swimmer's paddles, independently of any terrain transitions.
    for(let i=0;i<=66;i++){
     sample(i/60,water?'swim':'walk',(i/60)%1,false);
     const pts=tips();
     if(!i)first=pts;
     if(prev)check(pts.every((p,k)=>p.distanceTo(prev[k])<.23),'appendage jump '+i);
     if(i===19){
      check(pts.slice(0,6).every((p,k)=>p.distanceTo(first[k])>.025),'stationary leg');
      check(pts[6].distanceTo(first[6])>.0001&&pts.at(-1).distanceTo(first.at(-1))>.0001,'stationary antenna')
     }
     prev=pts
    }
    for(let i=0;i<30;i++)sample((i+67)/60,'rest',0,i<15);
    stats.models++;
    for(const mode of terrain13.available(b)){
     context=sp+' '+sex+'/'+mode;
     const route=track14.create(T,b,area);
     route.request(mode);
     const start=route.step(0);
     check(start.mode===mode,'wrong route');
     let p=start,peak=0,record=false,hidden=false,back=false,air=0,buried=false,out=false,concealed=false;
     let i=0;
     while(++i<2400){
      let q;
      try{q=route.step(1/30)}catch(e){throw Error(context+' frame '+i+' '+p.label+' '+e.message)}
      const delta=p.position.distanceTo(q.position),turn=p.rotation.angleTo(q.rotation);
      stats.maxStep=Math.max(stats.maxStep,delta);stats.maxTurn=Math.max(stats.maxTurn,turn);
      check(delta<.47,'position jump '+delta);
      check(turn<.75,'orientation jump '+turn);
      check(Math.abs(q.rotation.length()-1)<1e-5&&Math.abs(q.normal.dot(q.fwd))<1e-5,'rotation basis');
      check(Math.abs(q.ground(.45,.7))<1.5&&q.phase>=0&&q.phase<1,'ground or phase');
      if(q.cycle!==start.cycle){
       check(q.base.distanceTo(start.base)<.32,'did not return home');break
      }
      if(i%12===0||p.pose!==q.pose){
       actor.position.copy(q.position);actor.quaternion.copy(q.rotation);actor.scale.setScalar(q.scale);
       sample(q.clock,q.pose,q.phase,false,q.ground,q.amount)
      }
      stats.frames++;seen.add(q.pose);
      if(q.record&&!q.buried)record=true;
      if(q.branch){peak=Math.max(peak,q.base.y);if(peak>2&&q.arc<.08)back=true}
      if(q.cave&&q.hidden&&q.base.z<H.z-2)hidden=true;
      if(q.cave&&hidden&&q.base.z>H.z+.4&&!q.buried)back=true;
      if(q.earth&&q.depth>.95&&q.base.y<-.9)buried=true;
      if(q.earth&&q.hidden)concealed=true;
      if(q.earth&&buried&&q.depth<.05)out=true;
      if(q.breathe&&q.position.y>2.8&&q.fwd.y<-.35)air++;
      if(air&&q.position.y<1.6)back=true;
      p=q
     }
     check(i<2400&&record,'route never completed or was unrecordable');
     if(mode==='climb')check(peak>2.3&&back,'climb/return');
     if(mode==='hollow')check(hidden&&back,'enter/exit log');
     if(mode==='dig')check(buried&&concealed&&out,'dig/emerge');
     if(mode==='surface')check(air>20&&back,'surface/resubmerge');
     stats.routes++
    }
    actor.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
   }
   stats.seen=[...seen].sort();return stats
  });
  assert.equal(result.models,52);
  assert.equal(result.routes,190);
  assert.deepEqual(result.seen,['climb','dig','rest','sniff','squeeze','swim','walk']);
  assert.ok(result.draws.every(n=>n>0&&n<50));
  assert.deepEqual(errors,[]);
  console.log('terrain3d OK',result)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
