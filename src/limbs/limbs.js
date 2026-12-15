// Articulated adult, measured in units of half a body length. Each mesh batches
// one cuticle profile across all six limbs. Only matrices change during gait.
const limbs14=(()=>{
 const {sin,cos,sqrt,PI,min,max,abs,hypot}=Math,tau=2*PI;
 const mix=(a,b,u)=>a+(b-a)*u, sat=v=>min(1,max(0,v));
 const smooth=v=>{const q=sat(v);return q*q*(3-2*q)};
 const strides={walk:.72,climb:.65,squeeze:.34,dig:.24,swim:1.45};
 // Shared ground reference. Each point lies midway between the claw tips,
 // in model space before the actor's YXZ rotation and size adjustment.
 const fore=[-1.203,.099,1.146],spread=[.265,.612,.306],braceWidth=[.119,.137,.144];
 const extension=sp=>sp==='tiger'?.18:sp==='rosalia'?.097:sp==='lady'?-.15:sp==='bomb'?.055:0;
 function stance(sp,w,side,n,brace=0,leg=1){
  const reach=extension(sp);
  return {x:side*(w+(spread[n]+reach+braceWidth[n]*brace)*leg),z:(fore[n]+(n-1)*(reach+.073*brace))*leg}
 }
 const pigments={
  rain:0x175754,rhino:0x503129,flat:0x302e37,bomb:0xb15b26,herc:0x44372a,
  goliath:0x462c26,saw:0x772d20,jewel:0x096450,atlas:0x403a2b,elephant:0x32221b,
  granti:0x463c34,trident:0x221917,giraffe:0x382e34,elk:0x683521,metal:0x914422,
  miyama:0x573a25,gold:0x917428,rose:0x124337,sun:0x262123,fork:0x72371e,
  bright:0x80522d,lady:0x1e1718,tiger:0x6a2a3a,rosalia:0x536681,diver:0x84491f,frog:0x13504f
 };
 function create(T,b,width,body){
  const w=width||.527,sp=b.sp,water=sp==='diver',frog=sp==='frog',lady=sp==='lady';
  const long=sp==='rosalia',quick=sp==='tiger',thread=quick||long||sp==='bomb'||water||frog;
  const stag=['rain','flat','saw','giraffe','elk','metal','miyama','gold'].includes(sp);
  const shovel=!stag&&!thread&&!lady&&sp!=='jewel';
  const rhinoceros=['rhino','atlas','herc','elephant','granti','trident','fork'].includes(sp);
  const stretch=extension(sp),{leg=1,bulk=1}=body?.proportion||{};
  const foreSocket=typeof coleoptera17==='undefined'?1:(coleoptera17.profiles?.(b)?.foreSocket||1);
  const {wear=0,fresh=0,old=0}=patina19.read(b);
  const rainbow=sp==='rain',flat=sp==='flat',herc=sp==='herc';
  const root=rainbow?0x173b32:flat?0x231e20:0x352417;
  const jewel=sp==='jewel',padded=frog||long||lady||jewel;
  const dark=0x24191a,amber=0xb37f46,metallic=rainbow||frog||jewel;
  const bladeTeeth={rhino:3,herc:3,elephant:3,granti:3,trident:3,atlas:3,
   goliath:3,fork:2,sun:2,bright:3,rose:2,rain:8,flat:6,saw:5,elk:4,giraffe:5,metal:3,miyama:6,gold:5};
  const sensory=stag||shovel;
  const pads=lady?[.212,.5,.559,.618,1]:padded?[.235,.442,.687,.731,1]:[.195,.374,.533,.681,1];
  // Newly emerged cuticle is warmer. Scraping eventually burnishes the
  // hooks and exposed edges. Neither changes the reach used by the solver.
  const ivory=new T.Color(0xe5b973);
  const shell=new T.Color(pigments[sp]||0x47332b).lerp(ivory,.29*fresh);
  const edge=shell.clone().lerp(new T.Color(0x100b0a),.65);
  const claw=new T.Color(0x231819).lerp(ivory,.19*fresh+.044*wear);
  const shade=long?0x263349:metallic?0x183534:edge;
  const jointTint=shell.clone().lerp(new T.Color(0x160e0c),.48);
  const thorn=shell.clone().lerp(new T.Color(0x1c100b),.39).lerp(ivory,.038*wear);
  const blade=shell.clone().lerp(new T.Color(rainbow?0x449983:herc?0x1a1612:flat?0x1b1a21:0x20120e),.42);
  const sheen=shell.clone().lerp(new T.Color(rainbow?0x579b6d:flat?0x53535c:0x835336),.215);
  const toeTint=shell.clone().lerp(new T.Color(0x201a17),.32);
  const condyle=shell.clone().lerp(new T.Color(0x84613d),.104);
  const sole=shell.clone().lerp(new T.Color(lady?0x4f3420:0x9b5b25),.36);
  const scale=(quick?.68:thread?.79:lady?.72:shovel?1.12:1)*(.95+.095*w)*bulk;
  const group=new T.Group(),feelers=new T.Group();
  group.name='limbs';feelers.name='antennae';
  const head=body&&body.head;
  (head||group).add(feelers);
  const dims=body&&body.antenna?body:typeof chitin14!=='undefined'?chitin14.measure(b):null;
  const [hx,hy,hz]=dims&&dims.antenna||[.51*w,.035,-.243];
  if(!head)feelers.position.set(0,.012,-.66);
  const chitin=new T.MeshStandardMaterial({
   color:0xcdc7be,roughness:(metallic?.315:flat?.348:herc?.368:.376)+.08*fresh+.038*wear,
   metalness:metallic?.47:.245,vertexColors:true
  });
  // Reuse the specimen's own micro-relief on the long plates. Sample two
  // small patches away from the borders of the pronotal texture.
  const plate=body?.group?.getObjectByName('pronotum')?.material;
  const relief=plate?.bumpMap?chitin.clone():chitin;
  if(plate?.bumpMap){
   relief.bumpMap=plate.bumpMap;relief.bumpScale=.00152;
   if(plate.roughnessMap===plate.bumpMap){
    relief.roughnessMap=plate.roughnessMap;
    relief.roughness/=.753
   }
  }
  const fibers=new T.MeshStandardMaterial({roughness:.52,metalness:.14,vertexColors:true});
  const batches=[];
  // Each ring carries station, radius, pigment and a lateral/ventral offset. The asymmetric
  // tibia widens towards the foot. Tarsi flare slightly at their distal joints.
  function batch(parent,name,count,n,rings,mat=chitin,keels=0){
   const v=[],colors=[],indices=[],uv=[];
   const hook=name==='Paired ungues',edgeWear=hook||name==='Tibial teeth and hooks';
   const mottled=sp==='miyama'&&name==='Femora',ochre=mottled?new T.Color(0xd09242):null;
   for(let i=0;i<rings.length;i++){
    const [u,r,m,x=0,z=0]=rings[i];
    for(let j=0;j<n;j++){
     const a=tau*j/n;
     // Tapered longitudinal ridges and darker grooves change the specular
     // profile as the shin turns. Keep joints and sockets relatively matte.
     const raised=keels*max(0,sin(PI*u))*(cos(4*a+.32*u)+.24*sin(a));
     const keel=keels*max(0,cos(6*a-.41*u))**4*max(0,sin(PI*u));
     const k=r*(1+.078*raised+.049*keel);
     const c=m*(1+.22*raised+.47*keel);
     const bronze=(rainbow?keel*.82:keel*.21)+(edgeWear?(.17+.28*wear)*smooth((u-.36)*2.4):0);
     // A narrow bevel catches the light on the inside of a recurved hook.
     const lip=hook?1+.66*sin(PI*u)*Math.pow(max(0,-cos(a)),6):1;
     v.push(cos(a)*k+x,u,sin(a)*k+z);
     if(mottled){
      // The ochre patch follows the cuticle, leaving both joints dark.
      const f=smooth((u-.118)/.203)*(1-smooth((u-.603)/.196))*(.29+.71*sin(a)**2);
      colors.push(c*mix(shell.r,ochre.r,f),c*mix(shell.g,ochre.g,f),c*mix(shell.b,ochre.b,f))
     }else colors.push(c*lip*(1+bronze),c*lip*(1+.15*bronze),c*lip*(1-.39*bronze));
     if(keels)uv.push((keels>.8?.658:.342)+.16*sin(a+.042),.194+.588*u);
     const p=i*n+j,q=i*n+(j+1)%n;
     if(i)indices.push(p-n,p,q-n,p,q,q-n)
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   if(keels)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(indices);geo.computeVertexNormals();
   const mesh=new T.InstancedMesh(geo,keels?relief:mat,count);
   mesh.name=name;mesh.castShadow=mesh.receiveShadow=mat===chitin;
   mesh.frustumCulled=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   parent.add(mesh);batches.push(mesh);return mesh
  }
  const lens=[[0,0,.46],[.09,.59,.75],[.26,.88,.95],[.53,1,1.1],[.79,.83,1],[.94,.47,.7],[1,0,.46]];
  const chaff=[[0,0,.44],[.09,1,.8],[.43,.635,1.02,-.32],[.78,.29,1.27,-.26],[1,0,1.49,.3]];
  const links=[[-.056,0,.3],[.031,.52,.45],[.108,.65,.81],[.26,.727,.989],[.71,.94,1.17],
   [.83,1,.964],[.878,.992,1.27],[.925,.81,.78],[.968,.62,.38],[1.057,0,.29]];
  // Extend the dark rounded tips across the hinge. The shin starts inside
  // the narrow socket of the femur, with a rim at either end of the chitin.
  const hub=batch(group,'Coxae and joints',82,12,[
   [0,0,.42],[.12,.73,.75],[.31,1,1.04],[.6,.9,.84],[.83,.74,.56],[.93,.57,.51],[1,0,.38]
  ]);
  // Flexible ridges inside the knee and the tibia-to-tarsus socket.
  const folds=batch(group,'Joint pleura',18,14,[
   [-.03,.4,.56],[.03,.67,.78],[.15,.98,1.12],[.255,.78,.61],
   [.395,1.04,1.15],[.486,.81,.59],[.591,1,1.12],[.71,.72,.57],
   [.79,.91,1.13],[.91,.75,.79],[1,.54,.5]
  ],chitin,.41);
  const membrane=jointTint.clone().lerp(ivory,.075+.082*fresh);
  const thigh=batch(group,'Femora',6,24,[
   [-.038,0,.35],[.013,.47,.58],[.078,.69,.85,0,-.035],[.19,.91,1,0,-.14],
   [.382,1,1.08,0,-.166],[.61,.895,.95,0,-.12],[.78,.662,.85,0,-.06],
   [.883,.57,.69],[.913,.526,.48],[.946,.603,1.13],[.993,.48,.48],[1.028,.34,.32],[1.051,0,.21]
  ],chitin,.52);
  const shaft=batch(group,'Tibiae',6,24,[
   [-.047,0,.28],[-.017,.38,.4],[.032,.474,.71],[.119,.462,.96,-.022,-.086],
   [.27,.435,1.03,-.061,-.14],[.43,.52,.97,-.018,-.172],[.581,.633,1.1,.049,-.146],
   [.624,.712,1.31,.089,-.134],[.648,.679,.71,.092,-.128],[.704,.744,.95,.12,-.109],
   [.829,.846,1.03,.153,-.076],[.907,.905,1.15,.16],[.926,.918,.99,.155],
   [.949,.858,.57,.14],[.962,.928,1.43,.126],[.982,.86,.96,.103],[.992,.685,.43,.083],[1.016,0,.26]
  ],chitin,.94);
  const toes=batch(group,'Tarsomeres',38,14,[
   [-.081,0,.25],[.024,.59,.49],[.165,.745,.82],[.388,.654,.92,0,-.058],
   [.62,.784,1.13,0,-.127],[.805,.976,1.19,0,-.12],[.872,1,1.57,0,-.087],
   [.906,.968,.92,0,-.054],[.95,.871,.53],[1.019,.512,.33],[1.089,0,.22]
  ],chitin,.275);
  const spurs=batch(group,'Tibial teeth and hooks',54,14,[
   [-.114,0,.31],[-.022,.82,.53],[.119,1,.85,.04],[.256,.945,1.09,.082],
   [.433,.745,1.26,.104],[.611,.469,1.19,.061],[.742,.326,1.08,-.056],
   [.889,.155,.892,-.193],[.968,.051,.728,-.285],[1,0,.58,-.326]
  ],chitin,.472);
  const claws=batch(group,'Paired ungues',12,18,[
   [-.058,0,.27],[.028,.74,.49,.09],[.104,.932,.93,.44],[.185,.998,1.35,.866],
   [.31,.948,1.27,1.397],[.453,.823,1.14,1.77],[.581,.726,1.46,1.89],
   [.709,.653,1.84,1.801],[.818,.55,1.97,1.54],[.915,.381,1.64,1.082],
   [.974,.176,1.388,.576],[1,0,.81]
  ],chitin,.32);
  const hair=batch(group,'Setae',520,4,chaff,fibers);
  const frond=batch(group,'Pads and swimming blades',82,12,lens);
  const scape=batch(feelers,'Scape and flagellum',52,12,links);
  const fan=batch(feelers,'Antennal clubs',36,14,lens);
  const hairs=batch(feelers,'Sensilla',long?142:88,4,chaff,fibers);
  // Construct the bone frame directly to avoid flipping the flat blades as
  // their tips pass behind the knee. Local Y is longitudinal, X is horizontal.
  const M=new T.Matrix4(),color=new T.Color();
  let first=true;
  function bone(mesh,a,d,r,paint,h=r,x){
   const i=mesh.count++,dx=d.x-a.x,dy=d.y-a.y,dz=d.z-a.z;
   const l=hypot(dx,dy,dz)||.00001,L=hypot(dx,dz);
   // A supplied edge must be unit-length and perpendicular to the bone.
   const ex=x?x.x:L?dz/L:1,ey=x?x.y:0,ez=x?x.z:L?-dx/L:0;
   M.set(ex*r,dx,(ey*dz-ez*dy)/l*h,a.x,ey*r,dy,(ez*dx-ex*dz)/l*h,a.y,ez*r,dz,(ex*dy-ey*dx)/l*h,a.z,0,0,0,1);
   mesh.setMatrixAt(i,M);
   if(first)mesh.setColorAt(i,color.set(paint))
  }
  // Reuse scratch points. This also keeps an orbiting phone camera free of
  // short-lived Vector3 allocations when the simulation is advancing.
  const pts=[];let index=0;
  function v(x,y,z){const i=index++;return (pts[i]||(pts[i]=new T.Vector3())).set(x,y,z)}
  function at(a,d,u,x=0,y=0,z=0){return v(mix(a.x,d.x,u)+x,mix(a.y,d.y,u)+y,mix(a.z,d.z,u)+z)}
  function edgeNormal(axis,x,y,z){
   const N=v(x,y,z);
   N.addScaledVector(axis,-N.dot(axis));
   if(N.lengthSq()<1e-6){
    if(abs(axis.y)<.9)N.set(-axis.z,0,axis.x);
    else N.set(axis.y,-axis.x,0)
   }
   return N.normalize()
  }
  // Interpolate pairs of vertices that share a real mesh edge. Tiny bristle
  // roots stay embedded in the cuticle through even extreme IK bends.
  function follicles(mesh,n,count,first,last,rim=false){
   const P=mesh.geometry.attributes.position,out=[];
   let segment=0;
   for(let i=0;i<count;i++){
    const u=mix(first,last,(i+.175*sin(i*6.73+2))/(count-1));
    while(segment+n<P.count-n&&P.getY(segment+n)<u)segment+=n;
    const pos=rim?i*2:(i%2?0:n/2)+(i%3===0?2:i%3===1?-2:0);
    const a=segment+(pos+n)%n,b=a+n,q=(u-P.getY(a))/(P.getY(b)-P.getY(a));
    const x=mix(P.getX(a),P.getX(b),q),z=mix(P.getZ(a),P.getZ(b),q);
    const dx=cos(pos*tau/n),dz=sin(pos*tau/n);
    out.push([x-.061*dx,u,z-.061*dz,dx,dz,rim])
   }
   return out
  }
  const thighBristles=follicles(thigh,24,13,.196,.848);
  const shinBristles=follicles(shaft,24,19,.182,.911).concat(follicles(shaft,24,12,.916,.931,true));
  const frame=new T.Matrix4();
  function comb(points,axis,side,rad,depth,bulk){
   // The preceding bone() left its local frame in M. Cache before batching.
   frame.copy(M);
   const wx=v(0,0,0).setFromMatrixColumn(frame,0).multiplyScalar(1/rad);
   const wz=v(0,0,0).setFromMatrixColumn(frame,2).multiplyScalar(1/depth);
   for(let j=0;j<points.length;j++){
    const [x,u,z,dx,dz,rim]=points[j];
    const L=(.021+.029*sin(j*4.091+side*2.1+u*7.36)**2)*bulk*(1-.21*wear);
    const p=v(x,u,z).applyMatrix4(frame);
    const spread=L*(rim?.685:.811),lay=L*((rim?1.19:.79)+.22*cos(j*3.83));
    const tip=v(p.x,p.y,p.z).addScaledVector(wx,spread*dx).addScaledVector(wz,spread*dz).addScaledVector(axis,lay);
    bone(hair,p,tip,(rim?.00291:.00209)*scale,rim?0x80552f:j%5===1?0xb28148:0x8a6039)
   }
  }
  // Pin each claw pair independently while loaded. The walking phase alone
  // cannot compensate for turning around the head or climbing onto the log.
  // State belongs to this rig and is suspended during inspection.
  const pins=Array.from({length:6},()=>({
   origin:new T.Vector3(),direction:new T.Vector3(),clock:-1,phase:0
  }));
  function plant(pin,frame,local,side,angle,heel,hook,u,floor){
   let ax=side*(heel.x+cos(angle)*hook),az=heel.z+sin(angle)*hook;
   if(frame.branch){
    // Staying near the crown of the branch gives each claw a foothold,
    // including when the beetle turns across the log before descending.
    const {acrossX:i,acrossZ:j,width}=frame;
    const q=ax*i+az*j,slack=frame.grip*(q-max(-width,min(width,q)));
    ax-=i*slack/(i*i+j*j);az-=j*slack/(i*i+j*j)
   }
   let x=ax,z=az;
   if(pin.clock>=0&&frame.clock>=pin.clock&&frame.clock-pin.clock<.22&&local>=pin.phase){
    const current=v(0,0,0).copy(pin.origin).applyMatrix4(frame.toLocal);
    const heading=v(0,0,0).copy(pin.direction).transformDirection(frame.toLocal);
    const diff=Math.atan2(heading.z,side*heading.x)-angle;
    // If the trunk turns faster than the claws can hold, allow limited
    // slip rather than pulling a knee through the body or stretching it.
    const dx=current.x-ax,dz=current.z-az;
    const fade=1-smooth(u*1.44);
    const k=min(1,.285/max(.001,hypot(dx,dz)));
    x+=dx*k*fade;
    z+=dz*k*fade;
    angle+=max(-.97,min(.97,Math.atan2(sin(diff),cos(diff))))*k*fade;
    if(u>0){
     heel.x=side*x-cos(angle)*hook;heel.z=z-sin(angle)*hook;
     pin.phase=local;pin.clock=frame.clock;return angle
    }
   }
   // Save the midpoint on the sampled surface. Using both claws leaves the
   // load response free to spread the individual hooks without lateral drift.
   pin.origin.set(x,floor(x,z),z).applyMatrix4(frame.toWorld);
   pin.direction.set(side*cos(angle),0,sin(angle)).transformDirection(frame.toWorld);
   pin.phase=local;pin.clock=frame.clock;
   heel.x=side*x-cos(angle)*hook;heel.z=z-sin(angle)*hook;
   return angle
  }
  const focusFoot=new T.Vector3();
  let tuck=0,prev;
  function update(t=0,pose='rest',phase=0,held=false,ground,amount=1,carry,fight,sense){
   const inspectEye=!!sense?.inspectEye;
   if(inspectEye)sense=undefined;
   const dt=prev===undefined?.5:min(.125,max(0,t-prev));prev=t;
   // The lift fraction stays responsive even with the habitat clock paused.
   tuck=carry??mix(tuck,+!!held,1-Math.exp(-dt*(held?13:10)));
   const rest=pose==='rest',climb=pose==='climb',dig=pose==='dig',tight=pose==='squeeze';
   const swimming=pose==='swim'&&water,sniff=pose==='sniff',step=strides[pose]||0;
   // Ring controls are normalized. Local -Z faces the rival, +X is the
   // beetle's right. Floor is sampled in body space, including actor tilt.
   const brace=sat(fight?.brace??0),drive=sat(fight?.drive??0);
   const air=sat(fight?.air??0),dodge=max(-1,min(1,fight?.dodge??0));
   const motion=!fight&&sense?.motion,act=motion?.action,progress=motion?.progress||0;
   const intensity=motion?.intensity||0;
   const startled=act==='startle'||act==='recover'?intensity:0;
   const shelter=act==='shelter'?intensity:0;
   const probe=act==='probe'?intensity:0,withdraw=act==='withdraw'?intensity:0;
   const taste=act==='taste'?intensity:0,feed=act==='feed'?intensity:0;
   const strength=step?sat(amount)*(1-tuck)*(1-air)*(1-.89*startled):0;
   const baseFold=tuck+(1-tuck)*(fight ? .08*air : rest?.71:tight?.57:0);
   const recoil=startled*(motion?.alert?.56:motion?.timidity?.94:.793);
   const fold=baseFold+(1-baseFold)*max(recoil,.56*shelter);
   const f=phase-Math.floor(phase),m=tau*f,seed=(Number(b.id)||1)*.318;
   const floor=typeof ground==='function'?ground:()=>-.34;
   for(const mesh of batches)mesh.count=0;
   const targets=fight?.targets,frame=!fight&&!tuck&&sense?.frame;
   for(const side of [-1,1]){
    for(let n=0;n<3;n++){
     index=0;
     const front=n===0,rear=n===2,paddle=water&&rear,thick=frog&&rear;
     // Only one foreleg probes beyond the log while five feet support it.
     const beat=progress*2-(side===motion?.lead?0:1);
     const feel=front?probe*sin(PI*sat(beat))**2:0;
     const retract=front?withdraw+recoil*.76*(1-.19*n):0;
     const grasp=front?feed*(.84+.16*sin(PI*progress*8+side)):0;
     const curlIn=recoil*(front?1:n===1?.79:.65)+shelter*.15;
     // Solver samples are indexed left front/mid/hind, then right. A missing
     // array keeps gait animation, null releases just that leg into the air.
     const target=targets?.[side<0?n:3+n];
     const airborne=target===null?1:target?0:air;
     const floorY=target?floor(target.x,target.z):0;
     const contact=target?1-smooth((target.y-floorY)/.08):0;
     let pressure=contact*(.24+.49*brace+.27*drive);
     const baseX=w*[.429*foreSocket,.474,.548][n],baseZ=[-.485,-.042,.285][n];
     const anchor=v(side*baseX,[-.112,-.153,-.143][n],baseZ);
     const hip=v(side*(baseX+.122*scale),anchor.y-.035,baseZ+(n-1)*.055);
     const tremor=sin(t*(3.65-.78*old)+side*2.36+n*1.65+seed);
     hip.x+=side*(.032*feel-.056*curlIn);
     hip.y+=.056*feel-.018*grasp+.034*curlIn;
     hip.z+=.079*curlIn*(1-n)-.067*feel-.018*grasp;
     // Replant alternating support tripods as weight shifts into a brace.
     // Sample the load itself so scrubbing a strike gives the same pose.
     const late=(side>0)!==(n===1);
     const load=smooth((brace-(late?.434:.027))/.419);
     const transfer=target?0:4*load*(1-load)*(1-airborne);
     const planted=(target?brace:load)*(1-airborne),push=drive*(1-airborne);
     const flail=t*(14.2+.83*n)+side*2.36+n*1.71+seed;
     const reachOut=sin(flail)*airborne,escape=(.51+.49*cos(flail))*airborne;
     const shift=side*dodge*(1-airborne);
     const offset=f+(frame?frame.extra:0)+(side>0?.5:0)+(n===1?.5:0)-(dig&&rear?.2:0);
     const local=offset-Math.floor(offset),support=climb?.64:tight?.69:dig?.48:.6+.145*planted;
     const u=sat((local-support)/(1-support)),lift=targets?0:sin(PI*u)**2*strength;
     // During contact the foot moves backwards at exactly the rate of body
     // travel. The recovery blends in with matching velocity at both ends.
     const gait=local-support*.5-smooth(u);
     const travel=(motion?.backward?-1:1)*(targets?0:frame&&frame.stride!=null?min(step,frame.stride)*gait:step*gait*strength*(1-.5*planted));
     const rake=dig?smooth(local/.42)*(1-smooth((local-.5)/.5))*strength:0;
     let x=w+([.235,.552,.322][n]+stretch)*leg;
     let z=([-1.138,.064,1.077][n]+(n-1)*stretch)*leg+travel;
     let angle=[-1.118,.516,1.799][n];
     if(climb||frame?.branch){
      // Let each tripod step onto the narrowing trunk before its toes curl.
      const grip=frame?.branch?frame.grip:1;
      x=mix(x,min(.775,x*(front?.9:rear?.87:.77)),grip);angle+=grip*(front?-.39:rear?-.16:.19)
     }
     if(dig&&front){
      x=w+.09+rake*(shovel?.44:.335)-lift*.1;
      z=-1.205+rake*.41+.05*lift;
      angle=-1.82+1.47*rake
     }else if(dig&&rear){x+=.045*rake;z+=.16*rake-.08}
     if(tight&&front)z-=.078*(.5-.5*side*cos(m))*strength;
     if(swimming&&!rear){x=w+(front?.161:.336)+.082*sin(tau*local)*strength;z=(front?-.865:.22)+travel*.267}
     if(fight){
      // Spread the stance, load the rear feet and step toward the dodge.
      // When lifted, stagger each limb's search for purchase independently.
      x+=braceWidth[n]*planted+(rear?.059:-.028)*push;
      x+=shift*(.11+.083*lift)+.117*reachOut-.113*escape;
      z+=(n-1)*(.073*planted+.086*push)+.072*push+.069*shift*(n-1);
      z+=.22*escape*(1-n)+.123*reachOut;
      angle+=.134*shift+reachOut*.81+planted*(front?.16:rear?-.18:0)+transfer*(front?.19:-.12)
     }
     x=mix(x,w+(n===1?.18:.048)+.06*tremor*tuck,fold);
     z=mix(z,baseZ+(n-1)*.48+.058*tuck*tremor,fold)+travel*fold;
     x+=lift*(front?.07:-.046);
     x-=feel*(.185+.083*sin(PI*beat*2))+.165*curlIn+.101*grasp;
     z+=.184*retract-.337*feel-.026*grasp+.139*curlIn*(1-n);
     angle+=.47*feel*sin(PI*beat*2)-.38*retract+.26*grasp+.48*curlIn*(n-1);
     const reach=leg*((front?.925:rear?.957:.873)+stretch+(w-.527)*.48+(rhinoceros?.038:0)+(thick?(b.sex==='M'?.293:.128):0));
     const length=leg*(lady?.17:quick?.315:rhinoceros?.289:stag?.259:.242)*(1-fold*.193);
     angle+=lift*.24+fold*(front?-.57:.61);
     // As a planted leg approaches full extension, let the tarsus swivel
     // towards the line of tension before straightening the knee.
     const hook=.0685*scale;
     if(frame&&feel+withdraw+curlIn+grasp<.001){
      const pin=pins[side<0?n:3+n],turn=-frame.turn*gait;
      const centre=v(x*cos(turn)+side*z*sin(turn),0,z*cos(turn)-side*x*sin(turn));
      angle=plant(pin,frame,local,side,angle-side*turn,centre,hook,u,floor);
      x=centre.x;z=centre.z;
      pressure=step?.58*sat(sin(PI*min(1,local/support))):.36
     }else if(sense)pins[side<0?n:3+n].clock=-1;
     if(target){
      const dx=side*(target.x-hip.x),dz=target.z-hip.z;
      const tension=smooth((hypot(dx,dz)-.61*reach)/(.49*reach));
      const twist=Math.atan2(dz*cos(angle)-dx*sin(angle),dx*cos(angle)+dz*sin(angle));
      angle+=max(-1.38,min(1.38,twist))*(.22+.78*tension)
     }
     let tx=side*cos(angle),tz=sin(angle);
     const stepY=lift*(dig?.104:climb?.189:.153)*(1-.66*planted+.2*abs(shift))+transfer*(front?.075:.059)*(1-lift);
     const hanging=-.55+.06*tremor+.06*sin(t*1.72+side+n);
     function height(X,Z){
      const g=floor(X,Z);
      if(target)return target.y+g-floorY;
      const feelY=feel*(.144+.162*cos(PI*beat));
      const hFloor=mix(g,-.332,feel);
      const y=(swimming?-.19+.053*sin(tau*local)*strength:hFloor+stepY)
        +feed*.042*(front?1:0)+feelY+.087*retract+.059*curlIn;
      return mix(mix(y,hanging,tuck),-.597+.306*escape-.063*reachOut,airborne)
     }
     let ax=side*x-tx*length,az=z-tz*length;
     if(target){
      const span=paddle?.26:length+hook;
      ax=target.x-tx*span;az=target.z-tz*span
     }
     const heel=(front&&shovel?.078:.062)*scale*(1-.17*pressure);
     let ankle=v(ax,height(ax,az)+heel,az);
     const knee=v(0,0,0);
     let thrust=0,edgeOn=0;
     if(paddle&&!fight){
      thrust=smooth((f-.045)/.408)*(1-smooth((f-.576)/.424));
      edgeOn=sin(PI*sat((f-.49)/.51))**2;
      const power=mix(.48,thrust,strength),draw=edgeOn*strength;
      const swing=sin(m+.13*side)*strength;
      knee.set(side*(w+.15-.084*power-.038*draw),-.092+.062*swing,.318+.2*power);
      ankle.set(side*(w+.442-.269*power-.167*draw),-.108+.052*swing+.136*draw-.27*tuck,.47+.448*power-.048*draw);
      ankle.x-=side*.274*recoil;ankle.z+=.083*recoil;knee.y+=.086*recoil;
      const azimuth=.86+1.012*power-.16*swing+.32*tuck+.42*recoil;
      tx=side*cos(azimuth);tz=sin(azimuth)
     }else{
      // Two-sphere intersection for a hinged femur/tibia. Use an outward,
      // raised pole for front and hind knees and a forward pole for middle legs.
      const D=v(0,0,0).subVectors(ankle,hip),d=max(.0001,D.length());D.multiplyScalar(1/d);
      const flex=lift+.81*feel+.41*curlIn-.29*pressure;
      const pole=edgeNormal(D,side*((n===1?.43:.98)-.09*flex),(n===1?.776:.668)+.172*flex,(front?-.102:rear?.129:-.701)+.086*flex*(n-1));
      const upper=reach*(thick?.531:.474),lower=reach-upper;
      // Keep the pole finite even if a recovery target passes the hip.
      const chord=max(abs(upper-lower)+.002,d);
      const along=(chord*chord+upper*upper-lower*lower)/(2*chord);
      const radius=sqrt(max(.0012,upper*upper-along*along));
      knee.copy(hip).addScaledVector(D,along).addScaledVector(pole,radius);
      // On curved bark a knee can come close to the substrate during a tuck.
      knee.y=max(knee.y,mix(floor(knee.x,knee.z),-.84,airborne)+.089)
     }
     const r=(front&&shovel?.078:thick?(b.sex==='M'?.204:.133):paddle?.083:rhinoceros?.071:.059)*scale;
     const w2=(front&&shovel?(herc?.101:.095):front&&stag?(flat?.072:.066):thick?.071:paddle?.077:rhinoceros?.065:.05)*scale;
     const axis=v(0,0,0).subVectors(ankle,knee).normalize();
     // Keep the toothed edge on the outside of the leg even when the knee
     // passes directly above the ankle. Use the same edge to orient its setae.
     const out=edgeNormal(axis,side*(front?.93:rear?.97:.61),front?-.224:.084,front?.052:rear?.18:.72);
     const fem=v(0,0,0).subVectors(knee,hip).normalize();
     const femDepth=r*(thick?.93:.831),shinDepth=w2*(front&&shovel?.515:.708);
     // Slightly overlap the trochanter and socket instead of isolated balls.
     bone(hub,at(anchor,hip,-.14),at(anchor,hip,1.12),.083*scale,root,.076*scale);
     bone(hub,at(anchor,hip,.63),at(hip,knee,.175),r*.827,shade,r*.74);
     bone(thigh,hip,knee,r,thick?0x165555:sp==='miyama'?0xffffff:shell,femDepth);
     comb(thighBristles,fem,side,r,femDepth,sp==='elephant'?1.56:.91);
     if(thick){
      // A recurved tooth sits under the femur, moving with the knee.
      const edge=edgeNormal(fem,-side*.4,-1,.15);
      const root=at(hip,knee,.715).addScaledVector(edge,.58*r);
      const end=at(hip,knee,.91).addScaledVector(edge,1.29*r);
      bone(spurs,root,end,.247*r,shade,.187*r)
     }
     bone(hub,at(hip,knee,.923),at(knee,ankle,.073),min(r,w2)*.463,jointTint,r*.341);
     // Paired condyles flank the dark hinge membrane. Follow the knee's
     // actual plane as it flexes, even on the inside leg of a tight turn.
     const hinge=v(0,0,0).crossVectors(fem,axis);
     if(hinge.lengthSq()<.001)hinge.copy(out);else hinge.normalize();
     const cap=min(r,w2);
     for(const sign of [-1,1]){
      const a=at(hip,knee,.934).addScaledVector(hinge,sign*.37*cap);
      const d=at(knee,ankle,.068).addScaledVector(hinge,sign*.28*cap);
      bone(hub,a,d,.37*cap,condyle,.31*cap)
     }
     const bend=.5-.5*axis.dot(fem),inside=v(0,0,0).subVectors(axis,fem).multiplyScalar(.19*cap);
     const cushion=at(hip,knee,.873).add(inside),endFold=at(knee,ankle,.121).add(inside);
     // Flexion shortens the exposed pleats and bulges their middle.
     bone(folds,cushion,endFold,cap*(.494+.201*bend),membrane,cap*(.358+.202*bend));
     bone(shaft,knee,ankle,w2,blade,shinDepth,out);
     comb(shinBristles,axis,side,w2,shinDepth,scale);
     bone(hub,at(knee,ankle,.955),at(knee,ankle,1.053),w2*.598,sheen,w2*.437,out);
     // Broader spade teeth in scarabs and an extended saw edge on
     // rainbow stags. A worn edge loses length unevenly per individual.
     const teeth=front?bladeTeeth[sp]??(lady?0:1):stag||thread||lady?1:2;
     for(let j=0;j<teeth;j++){
      const u1=(j+.5)/teeth;
      const k=front&&shovel?(teeth===3?[.398,.634,.839][j]:[.57,.839][j]):rainbow&&front?.139+.788*u1:.292+.62*u1;
      const a=at(knee,ankle,k).addScaledVector(out,w2*(.32+.389*u1));
      const tip=front&&j===teeth-1;
      const along=tip?(shovel?.961:1.04):.31+.481*u1;
      const worn=1-wear*(.139+.258*sin(seed+j*2.34+n*.82+side)**2);
      const size=(lady?.046:front&&shovel?.154:rainbow&&front?.086:front?.095:stag?.065:.078);
      const L=size*(.58+.445*u1+(tip?.092:0))*scale*worn;
      const d=v(0,0,0).copy(a).addScaledVector(out,L*(.97-.17*u1)).addScaledVector(axis,L*along);
      d.y=max(d.y+.12*L,height(d.x,d.z)+.017);
      const dir=v(0,0,0).subVectors(d,a).normalize();
      const edge=edgeNormal(dir,-axis.x,-axis.y,-axis.z);
      const base=L*(front&&shovel?.518:rainbow&&front?.328:.284);
      bone(spurs,a,d,base,thorn,L*.18,edge)
     }
     if(!paddle)for(const sign of [-1,1]){
      if(front&&(stag||shovel)&&sign===1)continue;
      const a=at(knee,ankle,.915).addScaledVector(out,w2*(sign<0?-.444:.51));
      const L=(sign<0?.129:.093)*(front&&shovel?1.13:lady?.52:1)*scale;
      const d=v(0,0,0).copy(a).addScaledVector(axis,L*.56).addScaledVector(out,sign*L*.59);
      d.x+=tx*L*.368;d.z+=tz*L*.368;d.y=max(d.y,height(d.x,d.z)+.008);
      bone(spurs,a,d,.021*scale,sign<0?thorn:shade,.015*scale)
     }
     if(paddle){
      // Diving beetles feather both oars simultaneously. Hairs spread under
      // load and turn almost edge-on when the rear tarsi return underneath.
      const feather=edgeOn*strength,span=target?.26:(fight ? .26 : .56)-.108*tuck;
      const end=v(ankle.x+span*tx,ankle.y+.047*sin(m)*strength+.104*feather,ankle.z+span*tz);
      if(fight)end.y=height(end.x,end.z)+.037;
      const radius=.1*(1-.66*feather);
      bone(frond,ankle,end,radius,0x60331e,.033);
      for(let j=0;j<5;j++){
       const a=at(ankle,end,j*.2),d=at(ankle,end,(j+1)*.2);
       bone(toes,a,d,radius*(.36+.58*sin((j+.5)*PI/5)),j===4?amber:shade,.037)
      }
      for(let j=0;j<27;j++){
       const k=(j+.8)/28,sgn=j%2?-1:1;
       const width=sin(k*PI)**.55*sgn;
       const p=at(ankle,end,k,side*tz*width*radius*.79,0,-side*tx*width*radius*.79);
       const len=width*(.098-.08*feather);
       bone(hair,p,v(p.x+side*tz*len+tx*.065,p.y+.018-.04*feather,p.z-side*tx*len+tz*.065),.005,amber)
      }
      continue
     }
     if(water&&front&&b.sex!=='F'){
      const a=at(ankle,knee,.018),d=v(a.x+tx*.137,a.y,a.z+tz*.137);
      bone(frond,a,d,.086,0xba7842,.044)
     }
     // Five articulated tarsomeres and paired, back-curved terminal claws.
     // Sample ground per phalanx so none of the climbing toes bridge the bark.
     let prevPoint=ankle;
     for(let j=1;j<=5;j++){
      const u1=pads[j-1];
      const curl=side*(.018+.025*lift+.04*fold+.019*escape+.016*pressure+.046*retract+.039*feel)*sin(u1*PI);
      const xx=ax+tx*length*u1+tz*curl,zz=az+tz*length*u1-tx*curl;
      const rise=sin(PI*u1),endY=.028*scale;
      const y=height(xx,zz)+mix(heel,endY,u1)-.015*rise+.014*lift*rise-.04*(tuck+escape+.72*curlIn+.51*feel)*rise;
      const p=v(xx,y,zz),pad=padded&&j<(lady?3:4);
      const size=scale*(.0265-j*.00153)*(pad?1.47:1);
      if(j===1)bone(folds,at(knee,ankle,.968),at(prevPoint,p,.471),size*1.17,membrane,size*.952);
      bone(toes,prevPoint,p,size,j===5?shade:toeTint,size*(pad?.655:.855));
      // Flattened leaf beetle and longhorn pads cleave at their tips.
      // On a landing the ventral brush spreads against the surface.
      if(j<5){
       const a=at(prevPoint,p,.838),end=at(prevPoint,p,1.085);
       bone(hub,a,end,size*.867,jointTint,size*.721);
       for(const dir of [-1,1]){
        const dx=dir*tz,dz=-dir*tx;
        if(pad){
         const root=at(prevPoint,p,.123,dx*size*.233,-size*.23,dz*size*.233);
         const d=at(prevPoint,p,1.097,dx*size*.894,-size*.36,dz*size*.894);
         bone(frond,root,d,size*.691,sole,size*.297)
        }
        for(let n=0;n<2;n++){
         const i=(pad?.651:.37)+.17*n;
         const root=at(prevPoint,p,.354+.324*n,dx*size*i,-size*.422,dz*size*i);
         const k=.46+.33*pressure;
         const d=v(root.x+(tx*.775+dx*k)*size,root.y-size*.847,root.z+(tz*.775+dz*k)*size);
         d.y=max(d.y,height(d.x,d.z)+.002);
         bone(hair,root,d,.00209*scale,n?amber:sole)
        }
       }
      }
      if(j===5)bone(hub,at(prevPoint,p,.728),at(prevPoint,p,1.159),size*1.19,sheen,size*.79);
      for(const sign of [-1,1]){
       const end=sign*size;
       const base=at(prevPoint,p,.727,.586*end*tz,.379*size,-.586*end*tx);
       const point=v(base.x+.028*tx+end*tz,base.y+.004,base.z+.028*tz-end*tx);
       bone(hair,base,point,.00254*scale,j===5?amber:0x935d35)
      }
      prevPoint=p
     }
     if(front&&side<0)focusFoot.copy(prevPoint);
     // Both claws splay under pressure. Sample opposite sides of the
     // slope symmetrically so their midpoint stays exactly on the anchor.
     const width=scale*((lady?.022:stag?.038:.034)+.013*lift+.016*airborne+.011*pressure+.015*tuck);
     const slope=target ? .5*(floor(target.x+tz*width,target.z-tx*width)-floor(target.x-tz*width,target.z+tx*width)) : 0;
     for(const dir of [-1,1]){
      const reach=target?hook:(dir<0?.065:.072)*scale;
      const ex=prevPoint.x+tx*reach+tz*dir*width,ez=prevPoint.z+tz*reach-tx*dir*width;
      const tip=v(ex,target?target.y+dir*slope:height(ex,ez)+.001,ez);
      if(sense){
       const foot=sense.feet[side<0?n:3+n];
       if(dir<0)foot.copy(tip);else foot.lerp(tip,.5)
      }
      const axis=v(0,0,0).subVectors(tip,prevPoint).normalize();
      const crest=edgeNormal(axis,0,1,0);
      const knuckle=at(prevPoint,tip,.179,0,.012*scale,0);
      bone(hub,at(prevPoint,knuckle,-.513),knuckle,.0148*scale,condyle,.012*scale);
      const radius=(rhinoceros?.0194:lady?.0139:stag?.0183:.0169)*scale;
      bone(claws,prevPoint,tip,radius,claw,radius*.621,crest)
     }
    }
    index=0;
    // The long basal scape articulates separately from the flagellum.
    // Sweep frequency, lateral offset and distal lag differ between sides.
    const origin=v(side*hx,hy,hz),wave=t*(sniff?3.19:2.285)+side*1.26+seed;
    const flick=sin(wave)+.31*sin(wave*2.119+side);
    const inspect=fight ? .17+.22*air-.098*brace : sniff?.435:rest?.066:.18;
    // In the habitat each side folds at its own socket. Long flagella move
    // through a smaller angle so they don't sweep through the abdomen.
    const indexSide=side<0?0:1,brush=sense?sense.touch[indexSide]:0;
    const foldBack=inspectEye?0:fold*.92+(dig?.45:swimming?.64:0)+.31*brace+.21*drive-.18*side*dodge+brush*(long?.246:.635);
    const holdAway=inspectEye?.06:.076*air*sin(t*15+side*.87)+brush*(lady?.04:.094);
    const tap=(taste+.67*feed)*(.5+.5*sin(progress*PI*(act==='taste'?4:9)+side*1.571));
    const listen=.62*taste+.39*feed+.47*probe;
    const scan=inspectEye?(stag?.63:.34)+.063*flick:(long?.83:stag?1.26:thread?.62:1.09)+inspect*flick+.86*foldBack;
    const aim=mix(scan,(long?.59:stag?.73:.66)+.21*flick,listen)+.33*recoil;
    const L=(stag?.263:long?.254:lady?.077:rhinoceros?.204:.171)*(1-fold*.14);
    const elbow=v(origin.x+side*L*sin(aim),origin.y+(.066+.045*cos(wave))*L*4+holdAway-.142*tap+.059*recoil,origin.z-L*cos(aim));
    bone(fan,at(origin,elbow,-.102),at(origin,elbow,.215),.029,dark,.021);
    bone(scape,origin,elbow,long?.033:.024,shade);
    bone(fan,at(origin,elbow,.846),at(origin,elbow,1.064),long?.027:.021,jointTint,.018);
    let tip=elbow;
    const count=long||sp==='bomb'?10:thread?9:6;
    for(let i=0;i<count;i++){
     const k=(i+1)/count;
     const sweep=sin(wave-k*.89)*inspect;
     const scanAngle=inspectEye?(long?.63+k*1.43:stag?.043:.306)+.147*sweep:long?1.796+1.418*k+.25*sweep+.49*foldBack:
      (stag?.01:thread?.52:.54)+sweep+sin(k*PI)*.16+1.57*foldBack;
     const a=mix(scanAngle,(long?.83+1.21*k:.26)+.105*sweep,listen);
     const len=long?(.242-.063*k)*(b.sex==='M'?1.12:.82):water?.041:quick?.083:frog?.079:thread?.065:lady?.017:stag?.038:rhinoceros?.035:.03;
     const r=long?.021-.008*k:thread?.014-.006*k:.014+.004*k;
     const tip2=v(tip.x+side*sin(a)*len,tip.y+len*((long?.36:.2)*cos(k*PI)+.14*sin(wave-k*1.7)-tap*(long?.142:.715)+.12*probe),tip.z-cos(a)*len);
     if(long){
      const band=at(tip,tip2,.68);
      bone(scape,tip,band,r,0x9ab2c8);
      bone(scape,band,tip2,r*(i>=1&&i<=5?1.53:1.14),0x171621);
      // Dark tufts at the outer ends of the longhorn's proximal antennomeres.
      if(i>=1&&i<=5)for(let j=0;j<12;j++){
       const p=at(band,tip2,.075+j*.067),k=j*2.399+.63*i;
       const w=(.064-.004*i)*(.76+.24*sin(j*.279));
       const tip=v(p.x+side*(w*cos(a)*sin(k)+.035*sin(a)),p.y+w*cos(k),p.z+w*sin(a)*sin(k)-.035*cos(a));
       bone(hairs,p,tip,.0076,0x211d27)
      }
     }else bone(scape,tip,tip2,r,sp==='bomb'?(i===1||i===2?dark:shell):i%3===0?shade:shell);
     if(jewel&&i>1){
      const d=v(tip2.x+side*.017,tip2.y+.007,tip2.z-.004);
      bone(fan,at(tip,tip2,.35),d,.0093,edge,.0081)
     }
     if(!long&&!sensory){
      const h=at(tip,tip2,.795,side*r*.531,.007,0);
      bone(hairs,h,v(h.x+side*.011,h.y+.017,h.z-.012),.00178,amber)
     }
     if(sense&&i===2)sense.shaft[indexSide].copy(tip2);
     tip=tip2
    }
    if(sense)sense.tips[indexSide].copy(tip);
    if(sensory){
     const leaves=stag?4:3;
     const fanOpen=(.255+.29*sniff+.092*sin(wave))*(inspectEye?.87:1-fold*.66)*(1-.36*brace)*(1-.41*drive)*(1-.67*brush);
     for(let j=0;j<leaves;j++){
      const u=j/(leaves-1),length=(.116-.029*u)*(stag?1:rhinoceros?.974:.88);
      const a=v(tip.x+side*.019*j,tip.y+(u-.5)*.021,tip.z-.011*j);
      const angle=(stag?.43:.37)+fanOpen*(u-.5)*(stag?2.78:1.71);
      const end=v(a.x+side*length*sin(angle),a.y+length*(.12+(u-.5)*.34),a.z-length*cos(angle));
      if(j)bone(scape,tip,a,.014,shade);
      const foldEdge=edgeNormal(v(0,0,0).subVectors(end,a).normalize(),0,1,0);
      bone(fan,a,end,shovel?.0234:.017,j===0?shade:shell,shovel?.0088:.0122,foldEdge);
      if(sense&&j===1)sense.tips[indexSide].copy(end);
      for(let i=0;i<8;i++){
       const h=at(a,end,.208+.099*i,0,.011,0);
       bone(hairs,h,v(h.x+side*(.007+.004*cos(i)),h.y+.018+.008*sin(i),h.z-.011),.00175,amber)
      }
     }
    }else if(lady){
     for(let k=0;k<3;k++){
      const d=v(tip.x+side*.009,tip.y+.003,tip.z-.022);
      bone(fan,tip,d,k===1?.021:.017,k===2?shade:shell);tip=d
     }
    }
   }
   for(const mesh of batches){
    mesh.visible=mesh.count>0;
    mesh.instanceMatrix.needsUpdate=true;
    if(first&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
   first=false
  }
  update(0,'sniff',0,false);
  prev=undefined;
  return {group,update,focusFoot}
 }
 return {create,stance}
})();
