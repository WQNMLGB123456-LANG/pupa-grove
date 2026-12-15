const fs=require('fs'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const mode=process.argv[2]||'new',old=mode==='old',folder='dist/atlas-frames/';
fs.mkdirSync(folder,{recursive:true});
const ids=['rhino','herc','granti','atlas','trident','elephant','fork','goliath','rain','flat','saw','giraffe','elk','metal','miyama','gold','rosalia','jewel','tiger','bomb','frog','diver','lady','bright','rose','sun'];
(async()=>{
 const br=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--enable-unsafe-swiftshader']});
 try{
 const p=await br.newPage({offline:true,viewport:{width:1120,height:850}});p.setDefaultTimeout(90000);
 await p.goto(pathToFileURL(old?process.env.V16_GAME:'dist/甲虫物语·林间杯.html').href);
 await p.evaluate(()=>{chronos.speed(0);portrait16.toggle();document.body.innerHTML='';window.plate=optics14.make(THREE,document.createElement('canvas'),false);plate.gl.setSize(960,700,false)});
 for(const k of (process.argv[3]?process.argv.slice(3):ids)){
 const data=await p.evaluate(({k,old})=>{
 const r=window.plate,T=THREE,frames=[];
 for(const sex of (old?['M']:['M','F'])){
 const b=ecology13.specimen(k);b.sex=sex;b.mm=SP[k].base[Number(sex==='F')];
 const body=chitin14.create(T,b),legs=limbs14.create(T,b,body.width,body);r.actor.add(body.group,legs.group);
 body.update(1.1,'rest',.068,false);legs.update(1.1,'walk',.08,false,()=>-.34,.36,0);
 const look=new T.Vector3(0,.018,-(body.length-2)*.285);
 for(const [i,xyz] of (old||sex==='F'?[[-1,1.29,-.48]]:[[-1,1.29,-.48],[-.038,1,-.01],[-1,.102,0]]).entries()){
 const cam=new T.PerspectiveCamera(23,650/474,.02,80);
 const dir=new T.Vector3(...xyz).normalize();
 cam.position.copy(dir).add(look);cam.lookAt(look);cam.updateMatrixWorld();r.actor.updateMatrixWorld(true);
 const m=new T.Matrix4(),point=new T.Vector3(),h=Math.tan(cam.fov*Math.PI/360)*.896;
 let need=0;const inst=new T.Matrix4();
 r.actor.traverseVisible(o=>{
   if(!o.isMesh||!o.geometry.attributes.position)return;
   const attr=o.geometry.attributes.position;
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
   m.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
   if(o.isInstancedMesh){o.getMatrixAt(j,inst);m.multiply(inst)}
   for(let k=0;k<attr.count;k+=2){
    const v=point.fromBufferAttribute(attr,k).applyMatrix4(m);
    need=Math.max(need,1+v.z+Math.max(Math.abs(v.x)/cam.aspect,Math.abs(v.y))/h)
   }}
 });
 cam.position.copy(dir).multiplyScalar(need).add(look);cam.updateMatrixWorld();
  r.show(cam,{buried:true},1);
 frames.push(r.gl.domElement.toDataURL('image/jpeg',.946).split(',')[1])
 }
 r.actor.clear();optics14.discard(body.group);optics14.discard(legs.group)
 }
 return {frames,name:SP[k].name,latin:SP[k].latin}
 },{k,old});
 fs.writeFileSync(folder+k+'.json',JSON.stringify({name:data.name,latin:data.latin}));
 data.frames.forEach((v,i)=>fs.writeFileSync(folder+mode+'-'+k+i+'.jpg',Buffer.from(v,'base64')));console.log(k)
 }
 }finally{await br.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
