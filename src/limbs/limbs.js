// Articulated adult, measured in units of half a body length. Each mesh batches
// one cuticle profile across all six limbs. Only matrices change during gait.
const limbs14=(()=>{
 const {sin,cos,sqrt,PI,min,max,abs,hypot}=Math,tau=2*PI;
 const mix=(a,b,u)=>a+(b-a)*u, sat=v=>min(1,max(0,v));
 const smooth=v=>{const q=sat(v);return q*q*(3-2*q)};
 const strides={walk:.72,climb:.65,squeeze:.34,dig:.24,swim:1.45};
 const pigments={
  rain:0x175754,rhino:0x622f1d,flat:0x302e37,bomb:0xce511a,herc:0x44372a,
  goliath:0x462c26,saw:0x772d20,jewel:0x096450,atlas:0x403a2b,elephant:0x72421d,
  granti:0x463c34,trident:0x7e441f,giraffe:0x382e34,elk:0x683521,metal:0x914422,
  miyama:0x573a25,gold:0x917428,rose:0x19594c,sun:0x63371c,fork:0xa7511d,
  bright:0x785227,lady:0x251c21,tiger:0x9a4e2b,rosalia:0x729bbb,diver:0x69351d,frog:0x076d97
 };
 function create(T,b,width,body){
  const w=width||.527,sp=b.sp,water=sp==='diver',frog=sp==='frog',lady=sp==='lady';
  const long=sp==='rosalia',quick=sp==='tiger',thread=quick||long||sp==='bomb'||water||frog;
  const stag=['rain','flat','saw','giraffe','elk','metal','miyama','gold'].includes(sp);
  const shovel=!stag&&!thread&&!lady&&sp!=='jewel';
  const hue=pigments[sp]||0x47332b,root=sp==='rain'?0x173b32:0x352417;
  const dark=0x24191a,amber=0xc58743,claw=0x32221e,metallic=sp==='rain'||frog||sp==='jewel';
  const shell=new T.Color(hue),edge=shell.clone().lerp(new T.Color(0x100b0a),.65);
  const shade=long?0x263349:metallic?0x183534:edge;
  const scale=(thread?.79:lady?.83:shovel?1.12:1)*(.95+.095*w);
  const group=new T.Group(),feelers=new T.Group();
  group.name='limbs';feelers.name='antennae';
  const head=body&&body.head;
  (head||group).add(feelers);
  const dims=body&&body.antenna?body:typeof chitin14!=='undefined'?chitin14.measure(b):null;
  const [hx,hy,hz]=dims&&dims.antenna||[.51*w,.035,-.243];
  if(!head)feelers.position.set(0,.012,-.66);
  const chitin=new T.MeshStandardMaterial({color:0x9ca1a0,roughness:.38,metalness:metallic?.56:.41,vertexColors:true});
  const fibers=new T.MeshStandardMaterial({roughness:.52,metalness:.14,vertexColors:true});
  const batches=[];
  // Rings specify longitudinal location, radius and pigmentation. The asymmetric
  // tibia widens towards the foot. Tarsi flare slightly at their distal joints.
  function batch(parent,name,count,n,rings,mat=chitin){
   const v=[],colors=[],indices=[];
   for(let i=0;i<rings.length;i++){
    const [u,r,m]=rings[i];
    for(let j=0;j<n;j++){
     const a=tau*j/n;
     v.push(cos(a)*r,u,sin(a)*r);
     colors.push(m,m,m);
     const p=i*n+j,q=i*n+(j+1)%n;
     if(i)indices.push(p-n,p,q-n,p,q,q-n)
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.setIndex(indices);geo.computeVertexNormals();
   const mesh=new T.InstancedMesh(geo,mat,count);
   mesh.name=name;mesh.castShadow=mesh.receiveShadow=mat===chitin;
   mesh.frustumCulled=false;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   parent.add(mesh);batches.push(mesh);return mesh
  }
  const lens=[[0,0,.46],[.09,.59,.75],[.26,.88,.95],[.53,1,1.1],[.79,.83,1],[.94,.47,.7],[1,0,.46]];
  const chaff=[[0,0,.6],[.06,1,.9],[.55,.42,1.17],[1,0,1.3]];
  const links=[[0,0,.34],[.04,.63,.5],[.26,.72,.88],[.74,.88,1.14],[.88,1,1.05],[.98,.72,.48],[1,0,.34]];
  const hub=batch(group,'Coxae and joints',40,10,lens);
  const thigh=batch(group,'Femora',6,14,[[0,0,.48],[.08,.5,.72],[.23,.82,1],[.47,1,1.09],[.71,.89,.92],[.91,.53,.62],[1,0,.34]]);
  const shaft=batch(group,'Tibiae',6,12,[[0,0,.38],[.034,.45,.6],[.16,.5,.94],[.43,.55,.84],[.68,.78,1.02],[.89,1,1.08],[.966,.96,.66],[1,0,.39]]);
  const toes=batch(group,'Tarsomeres',48,8,links);
  const spurs=batch(group,'Tibial teeth and hooks',82,7,chaff);
  const hair=batch(group,'Setae',242,4,chaff,fibers);
  const frond=batch(group,'Pads and swimming blades',22,10,lens);
  const scape=batch(feelers,'Scape and flagellum',52,8,links);
  const fan=batch(feelers,'Antennal clubs',22,9,lens);
  const hairs=batch(feelers,'Sensilla',48,4,chaff,fibers);
  // Construct the bone frame directly to avoid flipping the flat blades as
  // their tips pass behind the knee. Local Y is longitudinal, X is horizontal.
  const M=new T.Matrix4(),color=new T.Color();
  let first=true;
  function bone(mesh,a,d,r,paint,h=r){
   const i=mesh.count++,dx=d.x-a.x,dy=d.y-a.y,dz=d.z-a.z;
   const l=hypot(dx,dy,dz)||.00001,L=hypot(dx,dz);
   const ex=L?dz/L:1,ez=L?-dx/L:0;
   M.set(ex*r,dx,-ez*dy/l*h,a.x, 0,dy,(ez*dx-ex*dz)/l*h,a.y, ez*r,dz,ex*dy/l*h,a.z, 0,0,0,1);
   mesh.setMatrixAt(i,M);
   if(first)mesh.setColorAt(i,color.set(paint))
  }
  // Reuse scratch points. This also keeps an orbiting phone camera free of
  // short-lived Vector3 allocations when the simulation is advancing.
  const pts=[];let index=0;
  function v(x,y,z){const i=index++;return (pts[i]||(pts[i]=new T.Vector3())).set(x,y,z)}
  function at(a,d,u,x=0,y=0,z=0){return v(mix(a.x,d.x,u)+x,mix(a.y,d.y,u)+y,mix(a.z,d.z,u)+z)}
  function joint(p,r,tint,mesh=hub){bone(mesh,v(p.x,p.y-r,p.z),v(p.x,p.y+r,p.z),r,tint)}
  let tuck=0,prev;
  function update(t=0,pose='rest',phase=0,held=false,ground,amount=1,carry){
   const dt=prev===undefined?.5:min(.125,max(0,t-prev));prev=t;
   // The lift fraction stays responsive even with the habitat clock paused.
   tuck=carry??mix(tuck,+!!held,1-Math.exp(-dt*(held?13:10)));
   const rest=pose==='rest',climb=pose==='climb',dig=pose==='dig',tight=pose==='squeeze';
   const swimming=pose==='swim'&&water,sniff=pose==='sniff',step=strides[pose]||0;
   const strength=step?sat(amount)*(1-tuck):0,fold=tuck+(1-tuck)*(rest?.71:tight?.57:0);
   const f=phase-Math.floor(phase),m=tau*f,seed=(Number(b.id)||1)*.318;
   const floor=typeof ground==='function'?ground:()=>-.34;
   for(const mesh of batches)mesh.count=0;
   for(const side of [-1,1]){
    for(let n=0;n<3;n++){
     index=0;
     const front=n===0,rear=n===2,paddle=water&&rear,thick=frog&&rear;
     const baseX=w*[.429,.474,.548][n],baseZ=[-.485,-.042,.285][n];
     const anchor=v(side*baseX,[-.112,-.153,-.143][n],baseZ);
     const hip=v(side*(baseX+.122*scale),anchor.y-.035,baseZ+(n-1)*.055);
     const tremor=sin(t*3.65+side*2.36+n*1.65+seed);
     const offset=f+(side>0?.5:0)+(n===1?.5:0)-(dig&&rear?.2:0);
     const local=offset-Math.floor(offset),support=climb?.64:tight?.69:dig?.48:.6;
     const u=sat((local-support)/(1-support)),lift=sin(PI*u)**2*strength;
     // During contact the foot moves backwards at exactly the rate of body
     // travel. The recovery blends in with matching velocity at both ends.
     const travel=step*(local-support*.5-smooth(u))*strength;
     const rake=dig?smooth(local/.42)*(1-smooth((local-.5)/.5))*strength:0;
     const stretch=quick?.18:long?.097:lady?-.15:sp==='bomb'?.055:0;
     let x=w+[.235,.552,.322][n]+stretch;
     let z=[-1.138,.064,1.077][n]+travel+(n-1)*stretch;
     let angle=[-1.118,.516,1.799][n];
     if(climb){
      x=min(.775,x*(front?.9:rear?.87:.77));angle+=front?-.39:rear?-.16:.19
     }
     if(dig&&front){
      x=w+.09+rake*(shovel?.44:.335)-lift*.1;
      z=-1.205+rake*.41+.05*lift;
      angle=-1.82+1.47*rake
     }else if(dig&&rear){x+=.045*rake;z+=.16*rake-.08}
     if(tight&&front)z-=.078*(.5-.5*side*cos(m))*strength;
     if(swimming&&!rear){x=w+(front?.161:.336)+.082*sin(tau*local)*strength;z=(front?-.865:.22)+travel*.267}
     x=mix(x,w+(n===1?.18:.048)+.06*tremor*tuck,fold);
     z=mix(z,baseZ+(n-1)*.48+.058*tuck*tremor,fold)+travel*fold;
     x+=lift*(front?.07:-.046);
     const length=(lady?.17:quick?.315:.242)*(1-fold*.28);
     angle+=lift*.24+fold*(front?-.57:.61);
     let tx=side*cos(angle),tz=sin(angle);
     const stepY=lift*(dig?.104:climb?.189:.153);
     const hanging=-.55+.06*tremor+.06*sin(t*1.72+side+n);
     function height(X,Z){
      const g=floor(X,Z);
      return mix(swimming?-.19+.053*sin(tau*local)*strength:g+stepY,hanging,tuck)
     }
     let ax=side*x-tx*length,az=z-tz*length;
     let ankle=v(ax,height(ax,az)+.061,az);
     const knee=v(0,0,0);
     let thrust=0,edgeOn=0;
     if(paddle){
      thrust=smooth((f-.045)/.408)*(1-smooth((f-.576)/.424));
      edgeOn=sin(PI*sat((f-.49)/.51))**2;
      const power=mix(.48,thrust,strength),draw=edgeOn*strength;
      const swing=sin(m+.13*side)*strength;
      knee.set(side*(w+.15-.084*power-.038*draw),-.092+.062*swing,.318+.2*power);
      ankle.set(side*(w+.442-.269*power-.167*draw),-.108+.052*swing+.136*draw-.27*tuck,.47+.448*power-.048*draw);
      const azimuth=.86+1.012*power-.16*swing+.32*tuck;
      tx=side*cos(azimuth);tz=sin(azimuth)
     }else{
      // Two-sphere intersection for a hinged femur/tibia. Use an outward,
      // raised pole for front and hind knees and a forward pole for middle legs.
      const D=v(0,0,0).subVectors(ankle,hip),d=max(.0001,D.length());D.multiplyScalar(1/d);
      const pole=v(side*(n===1?.43:.98),n===1?.776:.668,front?-.102:rear?.129:-.701);
      pole.addScaledVector(D,-pole.dot(D)).normalize();
      const reach=(front?.925:rear?.957:.873)+stretch+(w-.527)*.48;
      const upper=reach*(thick?.531:.474),lower=reach-upper;
      const along=(d*d+upper*upper-lower*lower)/(2*d);
      const radius=sqrt(max(.0012,upper*upper-along*along));
      knee.copy(hip).addScaledVector(D,along).addScaledVector(pole,radius);
      // On curved bark a knee can come close to the substrate during a tuck.
      knee.y=max(knee.y,floor(knee.x,knee.z)+.089)
     }
     const r=(front&&shovel?.067:thick?.144:paddle?.083:.059)*scale;
     const w2=(front&&shovel?.091:front&&stag?.068:thick?.071:paddle?.077:.052)*scale;
     bone(hub,anchor,hip,.084*scale,root);
     joint(hip,.048*scale,shade);
     bone(thigh,hip,knee,r,thick?0x077fc2:hue,r*(thick?.93:.86));
     joint(knee,.033*scale,shade);
     bone(shaft,knee,ankle,w2,hue,w2*(front&&shovel?.55:.75));
     joint(ankle,.028*scale,shade);
     const axis=v(0,0,0).subVectors(ankle,knee).normalize();
     const out=v(axis.z,0,-axis.x).normalize();
     out.multiplyScalar(front?-side:side);
     // Dense serrations on stag tibiae, a broad three-toothed spade in scarabs.
     const teeth=thread?1:front?(shovel?3:stag?5:2):2;
     for(let j=0;j<teeth;j++){
      const u1=(j+.5)/teeth,k=.35+.57*u1,o=w2*(.46+.34*u1);
      const a=at(knee,ankle,k).addScaledVector(out,o*.68);
      const size=(front&&shovel?.127:front?.087:.06)*(.53+.52*u1)*scale;
      const d=v(0,0,0).copy(a).addScaledVector(out,size*.84).addScaledVector(axis,size*.79);
      d.y+=size*.18;
      bone(spurs,a,d,size*(front&&shovel?.342:.243),shade,size*.196)
     }
     // Short, amber setae follow the relief of the femur independently of the shin.
     for(let j=0;j<12;j++){
      const k=.27+j*.051,u=(.45+.46*sin(k*PI))*(j%2?1:-1);
      const a=at(hip,knee,k,0,r*.42,r*u*.845);
      const L=(.021+.021*sin(j*3.91+side+seed)**2)*(sp==='elephant'?1.57:1);
      bone(hair,a,v(a.x+side*L*.62,a.y+L*.52,a.z+L*u),.0028*scale,0xbb8247)
     }
     for(let j=0;j<17;j++){
      const f1=(j+.24)/17,k=.19+f1*.756,L=(.021+.025*sin(j*41+side)**2)*scale;
      const sign=j%2?1:-1,drift=sign*w2*(.42+.43*f1);
      const p=at(knee,ankle,k,0,w2*.181,0).addScaledVector(out,drift*.83);
      const tip=v(0,0,0).copy(p).addScaledVector(out,sign*L*.79).addScaledVector(axis,L*.89);
      tip.y+=L*(.4+.4*sin(j));
      bone(hair,p,tip,.0033*scale,j%4===1?0xd09860:0x8b5a34)
     }
     if(paddle){
      // Diving beetles feather both oars simultaneously. Hairs spread under
      // load and turn almost edge-on when the rear tarsi return underneath.
      const feather=edgeOn*strength,span=.56-.108*tuck;
      const end=v(ankle.x+span*tx,ankle.y+.047*sin(m)*strength+.104*feather,ankle.z+span*tz);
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
      const u1=j/5,curl=side*(.022+.023*lift+.037*fold)*sin(u1*PI);
      const xx=ax+tx*length*u1+tz*curl,zz=az+tz*length*u1-tx*curl;
      const y=height(xx,zz)+.027+.034*(1-u1)+.021*sin(u1*PI)-.047*tuck*sin(u1*PI);
      const p=v(xx,y,zz);
      bone(toes,prevPoint,p,scale*(.031-j*.0019),j===5?shade:hue);
      prevPoint=p
     }
     for(const dir of [-1,1]){
      const xx=prevPoint.x+tx*.056+tz*dir*.023,zz=prevPoint.z+tz*.056-tx*dir*.023;
      const elbow=v(xx,height(xx,zz)+.04,zz);
      const ex=xx+tx*.023+tz*dir*.009,ez=zz+tz*.023-tx*dir*.009;
      const tip=v(ex,height(ex,ez)+.001,ez);
      bone(toes,prevPoint,elbow,.0126*scale,claw);
      bone(spurs,elbow,tip,.0145*scale,0x9a633e)
     }
    }
    index=0;
    // The long basal scape articulates separately from the flagellum.
    // Sweep frequency, lateral offset and distal lag differ between sides.
    const origin=v(side*hx,hy,hz),wave=t*(sniff?3.19:2.285)+side*1.26+seed;
    const flick=sin(wave)+.31*sin(wave*2.119+side);
    const inspect=sniff?.435:rest?.066:.18;
    const foldBack=fold*.92+(dig?.45:swimming?.64:0);
    const aim=(long?.83:stag?1.26:thread?.62:1.09)+inspect*flick+.86*foldBack;
    const L=(stag?.263:long?.254:lady?.106:.171)*(1-fold*.14);
    const elbow=v(origin.x+side*L*sin(aim),origin.y+(.066+.045*cos(wave))*L*4,origin.z-L*cos(aim));
    joint(origin,.032,dark,fan);
    bone(scape,origin,elbow,long?.033:.024,shade);
    joint(elbow,long?.028:.021,hue,fan);
    let tip=elbow;
    const count=long?10:thread?9:6;
    for(let i=0;i<count;i++){
     const k=(i+1)/count;
     const sweep=sin(wave-k*.89)*inspect;
     const a=long?1.45+1.54*k+.25*sweep+.49*foldBack:
      (stag?.01:thread?.52:.54)+sweep+sin(k*PI)*.16+1.57*foldBack;
     const len=long?.207-.06*k:water?.041:quick?.077:thread?.065:lady?.021:stag?.038:.03;
     const r=long?.021-.008*k:thread?.014-.006*k:.014+.004*k;
     const tip2=v(tip.x+side*sin(a)*len,tip.y+len*((long?.36:.2)*cos(k*PI)+.14*sin(wave-k*1.7)),tip.z-cos(a)*len);
     if(long){
      const band=at(tip,tip2,.68);
      bone(scape,tip,band,r,0x93bbd4);
      bone(scape,band,tip2,r*1.16,0x1d1c25)
     }else bone(scape,tip,tip2,r,i%3===0?shade:hue);
     tip=tip2
    }
    if(stag||shovel){
     const leaves=stag?4:3;
     const fanOpen=(.21+.35*sniff+.095*sin(wave))*(1-fold*.86);
     for(let j=0;j<leaves;j++){
      const u=j/(leaves-1),length=(.112-.034*u)*(stag?1:.86);
      const a=v(tip.x+side*.019*j,tip.y+(u-.5)*.021,tip.z-.011*j);
      const angle=.47+fanOpen*(u-.5)*2.32;
      const end=v(a.x+side*length*sin(angle),a.y+length*(.12+(u-.5)*.34),a.z-length*cos(angle));
      if(j)bone(scape,tip,a,.014,shade);
      bone(fan,a,end,shovel?.021:.017,j===0?shade:hue,.011);
      for(let i=0;i<4;i++){
       const h=at(a,end,.38+.17*i,0,.007,0);
       bone(hairs,h,v(h.x+side*.013,h.y+.011+.004*sin(i),h.z-.014),.0026,amber)
      }
     }
    }else if(lady||sp==='jewel'){
     bone(fan,tip,v(tip.x+side*.035,tip.y+.003,tip.z-.054),.027,shade)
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
  return {group,update}
 }
 return {create}
})();
