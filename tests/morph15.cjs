'use strict';
// Inspect the actual offline mesh and battle sampler without needing a GPU.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const url=pathToFileURL(path.resolve(process.env.GAMEPATH||'dist/甲虫物语·林间杯.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  const result=await page.evaluate(()=>{
   chronos.speed(0);
   const T=THREE,stats={bounds:[],forks:0,rigs:0,frames:0};
   let at='specimen';
   function check(ok,msg){if(!ok)throw Error(at+' · '+msg)}
   // The catalogue must not paint the player's pattern or lineage on the demo.
   const owner=get(1),altered={...owner,line:'月牙',genes:{...owner.genes,c:'rr',p:'SS',h:'UU',y:'yy',veil13:'mmss'}};
   const demo=ecology13.specimen('rhino',altered);
   check(JSON.stringify(demo)===JSON.stringify(ecology13.specimen('rhino',owner)),'copied player appearance');
   check(!demo.line&&hueKey(demo)==='N'&&patternKey(demo)==='N'&&demo.genes.veil13==='MMSS','unexpected pattern');
   const connected=(mesh,tips)=>{
    const g=mesh.geometry,P=g.attributes.position,idx=g.index.array,N=P.count;
    g.computeBoundingBox();
    const {min,max}=g.boundingBox;
    const edges=new Map();
    for(let i=0;i<idx.length;i++){
     const a=idx[i],b=idx[i%3===2?i-2:i+1];
     check(a<N&&b<N&&a!==b,'invalid horn edge');
     // A watertight surface uses each edge twice with opposite winding.
     const key=Math.min(a,b)*N+Math.max(a,b),sign=a<b?1:-1;
     const old=edges.get(key);
     check(old===undefined||old===-sign,'non-manifold edge in '+mesh.name);
     edges.set(key,old===undefined?sign:0)
    }
    for(const v of edges.values())check(v===0,'open horn edge');
    function components(end){
     const ids=Int32Array.from({length:N},(_,i)=>i);
     function find(i){while(i!==ids[i]){ids[i]=ids[ids[i]];i=ids[i]}return i}
     for(let i=0;i<idx.length;i++){
      const a=idx[i],b=idx[i%3===2?i-2:i+1];
      if(P.getZ(a)<=end&&P.getZ(b)<=end)ids[find(a)]=find(b)
     }
     const islands=new Set();
     for(let i=0;i<N;i++)if(P.getZ(i)<=end)islands.add(find(i));
     return islands.size
    }
    // Local -Z points forward. A cut 5% back from the tips must reveal the
    // separate prongs, while the complete horn shares one continuous base.
    check(components(max.z)===1,'disconnected '+mesh.name);
    check(components(min.z+.05*(max.z-min.z))===tips,'wrong fork count in '+mesh.name);
    return max.y
   };
   function rhino(body,b){
    const named=name=>body.group.getObjectByName(name);
    const fork=named('cephalic.fork'),chest=named('thoracic.horns');
    const height=k=>{const g=named(k).geometry;g.computeBoundingBox();return g.boundingBox};
    const thorax=height('pronotum').max.y,shell=height('elytra').max.y,belly=height('ventral.sclerites').min.y;
    // Model coordinates use two units per body length, excluding horns.
    check(thorax>.50&&shell>.455&&belly<-.232&&shell-belly>.737,'flattened profile');
    check(thorax>shell&&thorax-shell<.16,'shoulder profile');
    let peak=0;
    if(b.sex==='M'){
     check(fork?.parent===body.head&&chest?.parent===body.group,'horn pivots');
     peak=connected(fork,4);
     const shoulder=connected(chest,2);
     check(peak>.75&&shoulder>thorax&&peak>shoulder,'horn height');
     stats.forks++
    }else check(!fork&&!chest,'unexpected female horns');
    if(b.jaw===demo.jaw)stats.bounds.push({sex:b.sex,thorax,shell,belly,peak})
   }
   for(let jaw=1;jaw<=9;jaw++){
    if(jaw===demo.jaw)continue;
    at='rhino jaw '+jaw;
    const b={...demo,jaw},body=chitin14.create(T,b);
    rhino(body,b);optics14.discard(body.group)
   }
   const kind=(f,i)=>i===5?({rain:2,flat:3,saw:3,bomb:2,herc:3,jewel:1}[shapeOf(f.b)]??0):i,finite=a=>a.every(Number.isFinite);
   for(const sp of Object.keys(SP)){
    const pair=['M','F'].map((sex,i)=>{
     at=sp+' '+sex;
     const b=ecology13.specimen(sp,owner);b.sex=sex;b.mm=SP[sp].base[i];
     const rig=wrestle15.rig(T,b,i?-1:1);
     if(sp==='rhino')rhino(rig.body,b);
     stats.rigs++;return rig
    });
    const [a,b]=pair.map(x=>({b:x.b}));
    for(const win of [true,false]){
     const physics=contact16.solve({a:a.b,b:b.b,i:5,j:5,left:win?95:48,right:win?48:95,k:kind(a,5),l:kind(b,5)});
     check((physics.margin>0)===win,'scored wrong winner');
     const g={a,b,history:[{physics,win,i:5,j:5,amount:13}],prev:0,pos:win?13:-13,launch:100,lock:true,demo:true};
     for(const t of [0,.14,.22,.33,.41,.54,.74,.83,1]){
      at=sp+' '+(win?'left':'right')+' @ '+t;
      const frame=wrestle15.sample(pair,g,g.launch+t*1280,kind);
      check(frame.active&&frame.win===+!win&&frame.special,'outcome mismatch');
      for(const rig of pair){
       rig.node.updateMatrixWorld(true);
       rig.node.traverse(o=>{
        check(finite(o.matrixWorld.elements),'invalid transform '+o.name);
        if(o.isInstancedMesh)check(o.count<=o.instanceMatrix.count&&finite(o.instanceMatrix.array),'invalid pose '+o.name)
       })
      }
      check(pair[0].node.position.x<pair[1].node.position.x,'reversed contenders');
      if(t<.73){
       const pose=contact16.read(physics,t);
       for(const [i,bug] of pair.entries()){
        check(Math.abs(bug.node.position.y-pose[i][1])<1e-6,'pose not taken from simulation');
        check(Math.abs(bug.body.head.rotation.x-pose[i][6])<1e-6,'head joint');
       }
      }
      stats.frames++
     }
    }
    pair.forEach(rig=>optics14.discard(rig.node))
   }
   return stats
  });
  assert.equal(result.forks,9);
  assert.equal(result.rigs,52);
  assert.equal(result.bounds.length,2);
  assert.deepEqual(errors,[]);
  console.log('PASS  独角仙雌雄轮廓、九档角型闭合与分叉、图鉴隔离、双方胜负姿态',result)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
