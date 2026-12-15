'use strict';
// Photograph the live rigs with the game's macro lens. Replay v18's exact
// camera and actor matrices on v17, whose own UI lacked these three views.
const fs=require('node:fs'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const old=process.argv[2]==='old',folder='dist/macro-frames/';
if(old&&!process.env.V17_GAME)throw Error('Set V17_GAME to the v17 offline HTML');
fs.mkdirSync(folder,{recursive:true});
const ids=['rhino','herc','granti','atlas','trident','elephant','fork','goliath','rain','flat','saw','giraffe','elk','metal','miyama','gold','rosalia','jewel','tiger','bomb','frog','diver','lady','bright','rose','sun'];
(async()=>{
 const br=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await br.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1120,height:850}});
 p.setDefaultTimeout(90000);
 p.on('pageerror',e=>console.error(e.message));
 await p.goto(pathToFileURL(old?process.env.V17_GAME:'dist/甲虫物语·林间杯.html').href);
 await p.evaluate(()=>{
  chronos.speed(0);portrait16.toggle();
  window.plate=optics14.make(THREE,document.createElement('canvas'),false);
  plate.gl.setPixelRatio(1);plate.gl.setSize(960,700,false)
 });
 for(const k of (process.argv[3]?process.argv.slice(3):ids)){
  const filename=folder+k+'.json';
  const replay=old?JSON.parse(fs.readFileSync(filename,'utf8')):null;
  const {data,frames}=await p.evaluate(({k,replay})=>{
   const r=window.plate,T=THREE,frames=[],poses=[];
   const sample=ecology13.specimen(k);
   const data={name:SP[k].name,latin:SP[k].latin,poses,mm:[],sample};
   for(const [sex,index] of (replay?[['M',1]]:[['M',1],['M',0],['M',2],['F',1]])){
    const source={...sample,sex,mm:SP[k].base[Number(sex==='F')]};
    const b=replay?replay.sample:proportion18.demo(source,index);
    data.mm.push(b.mm);
    if(!replay&&sex==='M'&&index===1)data.sample=b;
    const body=chitin14.create(T,b),legs=limbs14.create(T,b,body.width,body);
    r.actor.add(body.group,legs.group);
    const origin=new T.Vector3(0,0,-(body.length-2)*.5);
    const views=sex==='M'&&index===1?['eye','texture','foot','normal']:['normal'];
    for(const [j,view] of views.entries()){
     body.update(1.1,'rest',.1,true);
     legs.update(1.1,'walk',.1,true,()=>-.34,.36,1,undefined,!replay&&view==='eye'?{inspectEye:true}:undefined);
     let cam;
     if(replay){
      const m=replay.poses[j];cam=new T.PerspectiveCamera(m.fov,960/700,m.near,m.far);
      cam.position.fromArray(m.cp);cam.quaternion.fromArray(m.cq);cam.zoom=m.zoom;
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      r.actor.position.fromArray(m.p);r.actor.quaternion.fromArray(m.q)
     }else{
      const o=orbit14.attach(T,document.createElement('canvas'),()=>{});
      cam=o.cam;cam.aspect=960/700;cam.updateProjectionMatrix();
      o.specimen(b,body.length);o.frame(0,new T.Vector3(0,1,1),0);o.begin(true);o.preset(view,true);
      if(view==='eye')o.anchor(body.eye.clone().applyQuaternion(body.head.quaternion).add(body.head.position),origin);
      else if(view==='texture')o.anchor(body.patch,origin);
      else if(view==='foot')o.anchor(legs.focusFoot,origin);
      o.frame(1,origin,1);const hand=o.heldTransform(body.length,origin);
      r.actor.position.copy(hand.position);r.actor.quaternion.copy(hand.rotation);
      poses.push({fov:cam.fov,near:cam.near,far:cam.far,cp:cam.position.toArray(),cq:cam.quaternion.toArray(),zoom:cam.zoom,p:r.actor.position.toArray(),q:r.actor.quaternion.toArray()})
     }
     r.actor.updateMatrixWorld(true);r.show(cam,{buried:true},1);
     if(r.gl.getContext().isContextLost())throw Error('WebGL context lost');
     frames.push(r.gl.domElement.toDataURL('image/jpeg',.934).split(',')[1])
    }
    r.actor.clear();optics14.discard(body.group);optics14.discard(legs.group)
   }
   return {data,frames}
  },{k,replay});
  if(!old)fs.writeFileSync(filename,JSON.stringify(data));
  frames.forEach((v,i)=>fs.writeFileSync(folder+(old?'old-':'new-')+k+i+'.jpg',Buffer.from(v,'base64')));
  console.log(k)
 }
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})