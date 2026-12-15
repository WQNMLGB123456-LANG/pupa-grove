// The coordinates below are shared with the animal's path planner. No model,
// material or image data lives outside the individual terrarium.
const grove14=(()=>{
 function create(T,water=false){
  const {PI,sin,cos,hypot,abs,pow,min,max,floor,sqrt}=Math,TAU=2*PI;
  const V=(x,y,z)=>new T.Vector3(x,y,z),C=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);
  const up=V(0,1,0),group=new T.Group(),radius=8.2;
  group.name=water?'溪潭水底':'朽木林床';
  let seed=water?4177:8162;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rand(),pick=a=>a[floor(rand()*a.length)],clamp=t=>min(1,max(0,t));
  const smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const hollow={x:-3.6,y:1.27,z:-1,endZ:-5.45,radius:1.3};
  // An eased approach keeps a long horn from striking the bark as the front
  // legs reach the branch. The parabola and straight portion share a tangent.
  const ramp=.48,slope=3.4/(1-ramp*.5);
  function branch(t){
   const rise=t<ramp?max(0,t)**2/(2*ramp):t-ramp*.5;
   return V(t*4,slope*rise,2-t*5)
  }
  function height(x,z){
   const r=hypot(x,z);
   const n=.028*sin(.94*x+1.71*z)+.021*cos(2.1*x-1.37*z)+.013*sin(3.3*z+.8*x);
   const rim=smooth((r-5.45)/2.64);
   const centre=water?1:smooth(hypot(x,z-2)/1.85);
   return (n-.012)*centre+rim*(.11+.11*sin(1.36*z+1.92*x)+.06*cos(x*4+z*3))
  }
  // Only the load-bearing triangles are indexed: soil, the climbing limb
  // and the inside of the hollow. Vertical rays through the bore must never
  // pick the roof. A slanting local -Y ray on a branch can cross several bins.
  const cells=new Map(),bin=x=>floor(x*3);
  function register(pos,a,b,c){
   const x=pos[a],y=pos[a+1],z=pos[a+2];
   const bx=pos[b]-x,by=pos[b+1]-y,bz=pos[b+2]-z;
   const cx=pos[c]-x,cy=pos[c+1]-y,cz=pos[c+2]-z;
   const det=bx*cz-bz*cx;
   if(abs(det)<1e-9)return;
   const m=cz/det,n=-cx/det,r=-bz/det,s=bx/det;
   const face={x,y,z,m,n,r,s,sx:by*m+cy*r,sz:by*n+cy*s,stamp:-1};
   for(let i=bin(min(x,pos[b],pos[c]));i<=bin(max(x,pos[b],pos[c]));i++)
    for(let j=bin(min(z,pos[b+2],pos[c+2]));j<=bin(max(z,pos[b+2],pos[c+2]));j++){
     const k=i+j*128;
     if(!cells.has(k))cells.set(k,[]);
     cells.get(k).push(face)
    }
  }
  const unit=V(),lastBase=V(),lastForward=V(),footFrame={toWorld:new T.Matrix4(),toLocal:new T.Matrix4(),clock:0};
  let sample=0,reference;
  function contactHeight(x,z){
   const e=footFrame.toWorld.elements;
   const ox=e[12]+e[0]*x+e[8]*z,oy=e[13]+e[1]*x+e[9]*z,oz=e[14]+e[2]*x+e[10]*z;
   const dx=e[4],dy=e[5],dz=e[6],id=++sample;
   const u=bin(ox-dx),v=bin(ox),w=bin(oz-dz),h=bin(oz);
   let top=-1;
   for(let j=min(w,h);j<=max(w,h);j++)for(let i=min(u,v);i<=max(u,v);i++){
    const list=cells.get(j*128+i);if(!list)continue;
    for(let k=0;k<list.length;k++){
     const t=list[k];if(t.stamp===id)continue;
     t.stamp=id;
     const slope=dy-dx*t.sx-dz*t.sz;
     if(abs(slope)<.03)continue;
     const a=ox-t.x,b=oz-t.z;
     const y=(t.y-oy+a*t.sx+b*t.sz)/slope;
     if(y<=top||y>0)continue;
     const X=a+dx*y,Z=b+dz*y;
     const f=t.m*X+t.n*Z,g=t.r*X+t.s*Z;
     if(f>=-1e-6&&g>=-1e-6&&f+g<=1.000001)top=y
    }
   }
   // Out-of-reach ledges use the path's curved reference while the leg
   // searches for its next foothold. Keep the knee clear of the body.
   return top===-1?reference(x,z):min(-.07,top)
  }
  function footing(p){
   sense.motion=p;
   reference=p.ground;
   if(water||p.earth||p.buried){sense.frame=null;return p.ground}
   // A turn in place covers little ground at the thorax but sweeps a
   // substantial arc at the claws. Increase cadence and aim into the bend.
   const f=footFrame,dt=p.clock-f.clock;
   if(!sense.frame||dt<0||dt>.24){
    f.turn=0;f.extra=0;f.stride=null
   }else if(dt>0){
    const turn=Math.asin(min(1,max(-1,lastForward.z*p.fwd.x-lastForward.x*p.fwd.z)));
    const beat=(p.phase-f.phase+1)%1,extra=1.36*abs(turn);
    f.extra=(f.extra+extra)%1;
    f.turn=turn/max(.001,beat+extra);
    f.stride=lastBase.distanceTo(p.base)/(p.scale*max(.001,beat+extra))
   }
   f.phase=p.phase;lastBase.copy(p.base);lastForward.copy(p.fwd);
   footFrame.toWorld.compose(p.position,p.rotation,unit.setScalar(p.scale));
   footFrame.toLocal.copy(footFrame.toWorld).invert();
   f.branch=p.branch;
   if(p.branch){
    const e=f.toWorld.elements;
    f.acrossX=e[0]*branchRight.x+e[2]*branchRight.z;
    f.acrossZ=e[8]*branchRight.x+e[10]*branchRight.z;
    const arc=p.arc||0;
    f.grip=smooth(arc/.14);
    f.width=.758*(1.18-.27*arc+.045*sin(arc*10))
   }
   footFrame.clock=p.clock;sense.frame=footFrame;
   return contactHeight
  }
  // A handful of indexed batches replaces thousands of separate plants,
  // chips and stones. The palette is linear in the vertex buffers.
  function batch(){
   const pos=[],col=[],uv=[],idx=[];
   function add(p,c,u=0,v=0){
    // Bake soft patches of canopy shadow in world space, across adjacent batches.
    const x=p.x-p.y*.53,z=p.z+p.y*.22,r=hypot(p.x,p.z);
    const leaves=.52*sin(1.89*x+z)+.32*sin(x*3.7-5.7*z)+.21*cos(7.9*x+3*z)+.16*cos(6.3*x-11.7*z);
    const sun=water?.87+.1*leaves:.46+.52*smooth((leaves+.37)*1.38);
    const k=(1-.35*smooth((r-5)/3.2))*sun;
    pos.push(p.x,p.y,p.z);col.push(c.r*k,c.g*k,c.b*k);uv.push(u,v);return pos.length/3-1
   }
   function grid(w,h,sample,reverse=false,support=false){
    const start=pos.length/3;
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     sample(i/w,j/h,i,j);
     if(i&&j){
      const d=start+j*(w+1)+i,a=d-w-2,b=a+1,c=d-1;
      if(support){
       register(pos,3*a,3*b,3*c);register(pos,3*b,3*c,3*d)
      }
      if(reverse)idx.push(a,b,c,b,d,c);else idx.push(a,c,b,b,c,d)
     }
    }
   }
   function bake(name,map=null,bump=0,shadow=true){
    if(!idx.length)return;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map,roughness:.94});
    if(bump){mat.bumpMap=map;mat.bumpScale=bump}
    const mesh=new T.Mesh(geo,mat);
    mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=true;group.add(mesh);
    return mesh
   }
   return {add,grid,bake}
  }
  function bitmap(n,base){
   const a=document.createElement('canvas');a.width=a.height=n;
   const c=a.getContext('2d');
   c.fillStyle=base;c.fillRect(0,0,n,n);return c
  }
  function texture(c){
   const t=new T.CanvasTexture(c.canvas);
   t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
   return t
  }
  // Fractal grain with a separate high-frequency layer. Canvas interpolation
  // keeps texture generation modest even on an offline phone.
  function grain(c,sizes){
   const n=c.canvas.width;
   c.save();c.globalCompositeOperation='overlay';
   for(const [s,opacity] of sizes){
    const g=bitmap(s,'black'),im=g.createImageData(s,s),v=im.data;
    for(let k=0;k<v.length;k+=4){v[k]=v[k+1]=v[k+2]=rand()*255;v[k+3]=255}
    g.putImageData(im,0,0);c.globalAlpha=opacity;c.drawImage(g.canvas,0,0,n,n)
   }
   c.restore()
  }
  function line(c,points,color,w=1){
   c.beginPath();c.moveTo(...points[0]);
   for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
   c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function earthMap(){
   const c=bitmap(1024,water?'#777767':'#503b2a');
   grain(c,[[9,.24],[29,.16],[130,.23],[512,.21]]);
   // Fallen needles, shell grit, wood fibres and the dark underside of crumbs.
   const colors=water?['#ceb890','#ada184','#59543e','#544e3d','#8d9073']:['#ad7744','#5b3c24','#362317','#271b12','#a98854','#806839'];
   for(let i=0;i<7000;i++){
    const x=rand()*1024,y=rand()*1024,r=range(.45,3.8),w=water?r*1.4:r*range(1,4);
    c.save();c.translate(x,y);c.rotate(rand()*PI);c.globalAlpha=range(.28,.72);
    c.fillStyle='#18130c';c.fillRect(-w/2+.4,1,w,r);
    c.fillStyle=pick(colors);c.fillRect(-w/2,0,w,r);c.restore()
   }
   grain(c,[[1024,.35]]);return texture(c)
  }
  function barkMap(){
   const c=bitmap(768,'#725038');
   grain(c,[[18,.33],[90,.29]]);
   c.lineJoin='round';
   for(let i=0;i<1100;i++){
    const x=rand()*768,y=range(-150,768),length=range(19,179),r=range(1.2,10);
    const p=[],q=[];
    for(let j=0;j<12;j++){
     const b=y+j*length/11,a=x+4.1*sin(b*.019+x*.02)+2.8*sin(b*.035+x*.01)+range(-1.1,1.1);
     p.push([a,b]);q.push([a+sin(j*PI/11)*r,b])
    }
    line(c,p,'rgba(29,16,9,.46)',range(.7,3.5));
    line(c,q,pick(['#bf9a7166','#d3af814d','#42291c80','#8e7e5b6e']),range(.8,2.8));
    if(i%4===0){
     c.beginPath();c.moveTo(...p[0]);for(const v of p)c.lineTo(...v);
     for(const v of q.reverse())c.lineTo(...v);c.fillStyle=pick(['#271c137d','#b4956739','#29241955']);c.fill()
    }
   }
   grain(c,[[86,.22],[280,.29],[768,.45]]);return texture(c)
  }
  function ringsMap(){
   const c=bitmap(512,'#bc9060');
   for(let i=0;i<53;i++){
    const r=i*5.3,pts=[];
    for(let j=0;j<=130;j++){
     const a=j*TAU/130,d=r*(1+.04*sin(3*a)+.015*cos(7*a+i*.09))+.8*rand();
     pts.push([250+cos(a)*d,240+sin(a)*d])
    }
    line(c,pts,i%4?'#68432670':'#5c3c2485',range(1,3))
   }
   for(let i=0;i<17;i++){
    const a=rand()*TAU,pts=[];
    for(let j=0;j<16;j++){
     const r=270-j*(i%5?4:12),b=a+.025*sin(j*1.7);
     pts.push([256+r*cos(b),256+r*sin(b)])
    }
    line(c,pts,'#342215bb',range(1.8,5.2))
   }
   grain(c,[[21,.27],[98,.35],[512,.38]]);return texture(c)
  }
  const earth=earthMap(),stone=batch(),crumbs=batch(),foliage=batch(),fronds=batch(),moss=batch();
  const bark=batch(),cuts=batch(),ground=batch(),sides=batch(),fungi=batch();
  ground.grid(112,33,(u,v)=>{
   const r=radius*v,x=cos(u*TAU)*r,z=sin(u*TAU)*r;
   // Baked contact shade survives small-screen configurations without shadow maps.
   const toLog=hypot(x-hollow.x,z-max(hollow.endZ,min(hollow.z,z)));
   const t=clamp((4*x-5*(z-2))/41),toFoot=hypot(x-4*t,z-2+5*t);
   const shade=water?1:(.18+.82*smooth((toLog-.28)/2.24))*(.31+.69*smooth(toFoot/2.38));
   const tone=(1-.25*smooth((r-5.45)/2.6))*shade*(1+.05*cos(x*2-z));
   ground.add(V(x,height(x,z),z),C(water?0xd3f9ff:0xffffff,tone),x/10+.3,z/10+.5)
  },true,!water);
  ground.bake('土壤表层',earth,.10,false);
  sides.grid(112,9,(u,v)=>{
   const a=u*TAU,r=radius-.08*v+.035*sin(a*28+v*8)*sin(v*PI);
   const x=cos(a)*r,z=sin(a)*r;
   const y=height(x,z)*(1-v)-v*1.13;
   sides.add(V(x,y,z),C(0xffe7cc,(.85-.57*v)*(.93+.1*cos(v*21+sin(a*4)))),u*5,v*.13)
  });
  sides.bake('腐殖剖面',earth,.14);
  const base=new T.Mesh(new T.CylinderGeometry(8.16,7.96,.31,112),new T.MeshStandardMaterial({color:0x31291f,roughness:.67}));
  base.name='底盘';base.position.y=-1.255;base.receiveShadow=true;group.add(base);
  function lump(dst,o,rx,ry,rz,color,detail=5){
   const rot=rand()*TAU,c=cos(rot),s=sin(rot),phase=rand()*TAU;
   dst.grid(detail,detail>7?5:3,(u,v)=>{
    const a=u*TAU,d=sin(PI*v)*(1+.091*sin(3*a+phase)+.09*cos(4*a+5*v));
    const x=d*rx*cos(a),z=d*rz*sin(a);
    const p=V(o.x+x*c-z*s,o.y-ry*cos(PI*v),o.z+z*c+x*s);
    dst.add(p,color.clone().multiplyScalar(.66+.34*v),p.x*.72+p.y*.12,p.z*.73+p.y*.34)
   })
  }
  function stem(dst,a,b,r,s,tintA,tintB=tintA,n=5){
   const axis=b.clone().sub(a).normalize();
   const x=axis.clone().cross(abs(axis.y)>.92?V(1,0,0):up).normalize(),y=x.clone().cross(axis);
   dst.grid(n,1,(u,v)=>{
    const d=v?s:r;
    const p=(v?b:a).clone().addScaledVector(x,d*sin(u*TAU)).addScaledVector(y,d*cos(u*TAU));
    dst.add(p,v?tintB:tintA,u,v)
   },true,dst===bark)
  }
  // The climbing line is the surface, not the shaft of the branch. Both
  // cylinders have axial bark fissures and individually broken end grain.
  const rule=V(4,slope,-5).normalize();
  const branchUp=up.clone().addScaledVector(rule,-rule.y).normalize(),branchRight=rule.clone().cross(branchUp);
  function log(open){
   const side=open?V(1,0,0):branchRight,top=open?up:branchUp;
   function surface(u,v,inner=false){
    const a=TAU*u,c=cos(a),s=sin(a),seam=sin(11*a+v*3)+.52*sin(a*23-v*4)+.28*cos(a*33+v*16);
    const ragged=(pow(1-v,10)-pow(v,10))*(.038*seam+.12*cos(5*a)+.046*sin(a*21));
    if(open){
     const r=inner?hollow.radius+.069+.012*seam:1.8+.11*sin(a*4+1.6*v)+.063*seam+.035*cos(a*7-3*v);
     return V(hollow.x+r*c,hollow.y+r*s,hollow.z+(hollow.endZ-hollow.z)*v+ragged)
    }
    const t=-.055+1.228*v+.013*ragged;
    const d=1.18-.27*t+.045*sin(t*10);
    const r=inner?0:d+(.042*seam+.055*sin(a*5+v*7))*(1-s*s*.92);
    return branch(t).addScaledVector(top,s*r-d).addScaledVector(side,c*r)
   }
   const n=80;
   bark.grid(n,25,(u,v)=>{
    const a=u*TAU,p=surface(u,v),k=.69+.13*sin(a)+.11*cos(a*19+v*7)+.07*sin(a*7+v*3);
    bark.add(p,C(open?0xbab2a1:0xffffff,k),u*(open?2:1.5),v*(open?.9:1.48))
   },false,!open);
   if(open)bark.grid(n,13,(u,v)=>{
    // Interior wood absorbs light progressively, while both ends stay open.
    const tone=.09+.39*pow(abs(2*v-1),3);
    bark.add(surface(u,v,true),C(0xffdfc4,tone),u*1.6,v)
   },true,true);
   for(const end of [0,1]){
    if(!open&&!end)continue;
    cuts.grid(n,5,(u,v)=>{
     const a=u*TAU,p=surface(u,end,true).lerp(surface(u,end),v);
     const r=open?.36+v*.13:v*.49;
     const k=v>.91?.32:open?.48+.4*v:.82;
     cuts.add(p,C(open?0xd9c4a0:0xfdeedb,k),.5+cos(a)*r,.5+sin(a)*r)
    },!end)
   }
   return surface
  }
  const mossTips=[];
  function tuft(p,scale=1){
   mossTips.push({p,r:.315*scale});
   const hex=pick([0x718133,0x697d27,0x869437,0x566c29,0x485920]);
   lump(moss,p,.34*scale,.12*scale,.31*scale,C(hex),7);
   for(let i=0;i<19;i++){
    const a=rand()*TAU,d=rand()*.31*scale,r=range(.042,.104)*scale;
    const o=p.clone().add(V(d*sin(a),.085*scale-.16*d,d*cos(a)));
    lump(moss,o,r,r*range(.59,.93),r*.9,C(hex,range(.63,1.46)),4);
    if(i%2===0){
     const tip=o.clone().add(V(.025*cos(i),r*1.6,.027*sin(i)));
     stem(moss,o,tip,.016,.002,C(hex),C(0xb8bf51),3)
    }
   }
  }
  function bracket(p,a,w){
   // Shelves project from the wood with a scalloped outer lip and pale underside.
   const bands=[0x70452e,0x9f6434,0x6f3e24,0xd28b40,0xc58844,0xffdfa4,0xd9bb8a];
   fungi.grid(14,6,(u,v,i,j)=>{
    const b=a+(u-.5)*3.24,d=w*(.9+.13*sin(5.5*u)+.042*cos(41*u))*min(1,v*1.2);
    const q=V(p.x+cos(b)*d,p.y+w*(.15*sin(v*PI)+.14*cos(4*u)-.13*v-(j===6?.09:0)),p.z+sin(b)*d);
    fungi.add(q,C(bands[j]))
   })
  }
  if(!water){
   const cave=log(true),bough=log(false);
   for(const [x,y,z] of [[-5.25,2.05,-2],[-2.03,1.72,-2.36],[-2.1,2.03,-2.32],[-5.23,1.86,-2.35],[-2.23,2.26,-3.99]]){
    bracket(V(x,y,z),x<-3?2.8:.32,range(.39,.71))
   }
   for(let i=0;i<27;i++){
    const t=range(.03,.97),u=i<16?range(.07,.44):pick([range(.06,.112),range(.36,.43)]);
    tuft((i<16?cave:bough)(u,t),range(.58,1.21))
   }
   for(let i=0;i<9;i++){
    const t=range(.47,.88),a=pick([.08,.429]),k=a<.1?1:-1,start=bough(a,t);
    const r=range(.085,.19),end=start.clone().add(V(k*r*4,.08+r*2,-r*3));
    stem(bark,start.clone().addScaledVector(branchRight,-k*.15),end,r,r*.73,C(0xb9a48d),C(0xd5c5b0),8);
    lump(cuts,end,r*.75,.065,r*.75,C(0xe3b990))
   }
   bark.bake('朽木与枝干',barkMap(),.14);
   cuts.bake('年轮与断枝',ringsMap(),.065);
   fungi.bake('层生木菌')
  }
  // A feeding station sits clear of the return paths. Change the visible
  // portion when the specimen changes without creating new textures.
  const dish=V(-3.28,0,5.09);dish.y=height(dish.x,dish.z)+.026;
  const cup=batch(),gel=batch(),leaf=batch(),protein=batch();
  const lip=[[.012,-.094],[.45,-.095],[.532,-.044],[.558,.045],[.539,.082],[.49,.091],[.47,.067],[.433,.022],[.012,.019]];
  cup.grid(48,lip.length-1,(u,v,i,j)=>{
   const a=u*TAU,[r,h]=lip[j],flute=.009*sin(21*a)*r;
   cup.add(V(dish.x+(r+flute)*cos(a),dish.y+h,dish.z+(r+flute)*sin(a)),
    C([0x563b28,0x6d503e,0xac7948,0x936038,0xebc58f,0xffdda2,0xc89460,0x714930,0x422a20][j],.95+.08*cos(8*a)))
  });
  cup.bake('食碟 · 木缘');
  gel.grid(36,10,(u,v)=>{
   const a=u*TAU,r=.451*cos(v*1.56);
   gel.add(V(dish.x+r*cos(a),dish.y+.031+sin(v*1.56)*(.159+.018*sin(4*a)*r),dish.z+r*sin(a)),
    C(0xff9b27,.84+.47*v+.12*sin(5*a)*r))
  });
  const preserve=gel.bake('食碟 · 果冻');preserve.material.roughness=.145;
  for(let n=0;n<3;n++){
   const a=n*1.43+.17;
   leaf.grid(8,13,(u,v)=>{
    const x=.46*(2*v-1),z=(2*u-1)*.223*pow(sin(PI*v),.65);
    const y=.083+.035*n+.041*sin(PI*v)+abs(z)*.32+.009*cos(v*37+abs(z)*16);
    leaf.add(V(dish.x+x*cos(a)-z*sin(a),dish.y+y,dish.z+x*sin(a)+z*cos(a)),
      C(u===.5?0xcbda69:n===1?0x77bb38:0x64a034,.86+.21*cos(v*24+abs(z)*10)))
   });
   for(let j=0;j<12;j++){
    const k=(j/11-.5)*.47,x=k+.15*n-.12,z=.135*cos(j*.43)+.124*n-.166;
    lump(protein,V(dish.x+x,dish.y+.121+.056*n,dish.z+z),.048,.046,.067,C(j===11?0x843713:0xd99048,.94+.12*(j%3)),7)
   }
  }
  const greens=leaf.bake('食碟 · 鲜叶'),prey=protein.bake('食碟 · 虫食');
  function provision(type,full){
   greens.visible=full&&type==='叶食';prey.visible=full&&type==='虫食';
   preserve.visible=full&&!greens.visible&&!prey.visible
  }
  provision(water?'虫食':'果冻',true);
  // Keep the central approach, burrowing patch and hollow free of big obstacles.
  function allowed(x,z,r=.1){
   if(hypot(x,z)>8.03-r||hypot(x-dish.x,z-dish.z)<.86+r)return false;
   if(water)return true;
   if(x<-1.78+r&&x>-5.5-r&&z<-.73+r&&z>-5.65-r)return false;
   if(hypot(x-3.5,z-3.3)<2.05+r||hypot(x,z-2)<1.45+r)return false;
   if(r>.13&&(hypot(x-5.62,z-2.36)<1.12+r||hypot(x-5.7,z-.3)<.88+r))return false;
   const a=clamp((4*x-5*(z-2))/41);
   return hypot(x-4*a,z-2+5*a)>1.03+r
  }
  function point(r0=0,r1=7.85){
   const a=rand()*TAU,r=sqrt(range(r0*r0,r1*r1)),x=cos(a)*r,z=sin(a)*r;
   return V(x,height(x,z),z)
  }
  const rockColors=water?[0x837361,0x626667,0xab9f88,0x767267,0x9c7b5b,0xc6b595]:[0x716853,0x7c786d,0x6a5a45,0x524b3f,0x848176];
  for(let i=0;i<(water?410:148);i++){
   const p=point(i%4?4.28:.5),rad=range(.04,.18)*(i%6?1:2.1);
   if(!allowed(p.x,p.z,rad))continue;
   lump(stone,p,rad,rad*range(.32,.94),rad*range(.69,1.32),C(pick(rockColors)),rad>.21?8:5)
  }
  for(let i=0;i<24;i++){
   const p=point(6.3,7.64),r=range(.18,.51);
   if(!allowed(p.x,p.z,r))continue;
   lump(stone,p,r*1.23,r*range(.52,1.4),r,C(pick(rockColors)),10);
   if(i%2===0&&!water)tuft(p.clone().add(V(.24,.07,.18)),range(.6,1.41))
  }
  for(let i=0;i<310;i++){
   const p=point(),r=range(.016,.072);
   if(!allowed(p.x,p.z))continue;
   lump(crumbs,p,r*1.4,r*.7,r,C(water?pick(rockColors):pick([0x5e3922,0x462616,0x987046,0x342718,0x857453])),4)
  }
  const grainMap=bitmap(256,'#bfc0bd');
  grain(grainMap,[[7,.37],[35,.28],[124,.46],[256,.62]]);
  stone.bake('卵石',texture(grainMap),.08);crumbs.bake('砂砾',null,0,false);
  function leafMap(){
   const c=bitmap(256,'#dedbc6');
   line(c,[[128,0],[128,256]],'#79583e66',7);line(c,[[126,0],[126,256]],'#fffde9eb',3);
   for(const sign of [-1,1]){
    for(let i=0;i<17;i++){
     const y=range(.6,1.25)*6+i*17,b=range(40,82);
     line(c,[[128,y],[128+44*sign,y-b*.18],[128+110*sign,y-b*.63],[128+127*sign,y-b]],'#9978524c',3);
     line(c,[[128,y+1],[128+44*sign,y+2-b*.18],[128+110*sign,y+2-b*.63],[128+127*sign,y+1-b]],'#fffdebab',1.6)
    }
   }
   grain(c,[[23,.28],[128,.36],[256,.27]]);return texture(c)
  }
  function blade(p,a,len,w,rise,arch,tint,n=10){
   const x=cos(a),z=sin(a),tilt=range(-.45,.45),bend=range(-.34,.34)*w;
   foliage.grid(2,n,(u,v,i,j)=>{
    const d=sin(PI*v),offset=w*(2*u-1)*pow(d,.79)*(1.19-.39*v)*(j%2?.87:1);
    const k=offset+d*bend,dx=len*v,dy=rise*v+arch*d+abs(offset)*.18+tilt*offset+.135*offset*sin(v*9);
    const q=V(p.x+x*dx-z*k,p.y+dy,p.z+z*dx+x*k);
    foliage.add(q,tint.clone().multiplyScalar((i===1?1.12:.85)*(.71+.48*v)),.04+u*.92,.03+v*.94)
   })
  }
  function fern(p,scale){
   const r=rand()*TAU;
   for(let i=0;i<6;i++){
    const a=i*2.4+r,x=cos(a),z=sin(a),len=range(.78,1.35)*scale;
    const h=range(.54,.92)*scale;
    const at=t=>V(p.x+len*t*x,p.y+h*t+.38*len*sin(PI*t),p.z+len*t*z);
    const green=C(pick([0x718c30,0x59822f,0x628a30,0x55742a,0x71943c]));
    for(let j=0;j<5;j++)stem(fronds,at(j/5),at((j+1)/5),.014*scale,.012*scale,C(0x96ae47),C(0x7e9947),3);
    for(let j=0;j<10;j++){
     const v=.16+.082*j,o=at(v),len=.35*scale*pow(sin(v*PI),.74);
     for(const side of [-1,1]){
      const a0=a+side*(1.24-v*.67),l=len*range(.83,1.08);
      blade(o,a0,l,.055*scale*(1.17-.34*v),l*(.23-v*.41),l*.12,green,3)
     }
    }
    blade(at(.95),a,.22*scale,.057*scale,-.07*scale,.02*scale,green,4)
   }
  }
  // One draw call for loose leaves. Their origins are centred under the
  // midrib, so a step near a tip spins the blade as well as translating it.
  const loose=[],pose=new T.Object3D();
  let leaves;
  function litter(map){
   const sites=[
    [-.64,2.44],[.53,2.61],[-1.47,3.74],[-2.31,2.54],[-3.44,2.99],
    [-3.12,1.28],[-4.12,.34],[-3.83,-.35],[-2.69,3.9],
    [.81,3.82],[1.67,4.67],[2.33,3.63],[3.38,4.08],[3.04,3.06],
    [3.87,2.71],[4.28,3.88],[5.21,2.28],[6.02,1.31],[5.15,.21],
    [5.91,-.63],[4.7,1.16],[3.24,2.32],[2.17,1.91],[1.13,2.86]
   ];
   const pos=[],uv=[],idx=[],colors=[];
   for(let j=0;j<=14;j++){
    const t=j/14,d=sin(PI*t);
    for(let i=-2;i<=2;i++){
     const x=.5*i*d**.68*(1.21-.42*t)*(j%2?.88:1);
     const curl=.047*d+.073*abs(x)+.039*x*sin(8*t)+.092*t**4;
     pos.push(x+.13*d,curl+(i===0?.012*d:0),t-.5);
     uv.push(.5+.23*i,.015+t*.97);
     const shade=(1.04-.225*abs(i))*(.79+.14*t+.076*sin(2*j+i));
     colors.push(shade,.98*shade,.91*shade);
     const k=pos.length/3-1;
     if(i>-2&&j)idx.push(k-6,k-1,k-5,k-5,k-1,k)
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.setIndex(idx);geo.computeVertexNormals();
   leaves=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide,roughness:.95}),sites.length);
   leaves.name='可拨动的落叶';leaves.receiveShadow=true;leaves.frustumCulled=false;
   leaves.instanceMatrix.setUsage(T.DynamicDrawUsage);
   leaves.raycast=()=>{}; // A fluttering blade must never interfere with picking.
   group.add(leaves);
   for(const [x,z] of sites){
    const i=loose.length,len=range(.46,.86),w=len*range(.19,.287);
    const q={i,x,z,w,len,angle:rand()*TAU,vx:0,vz:0,vy:0,spin:0,y:0,blocked:0,moving:false};
    loose.push(q);
    leaves.setColorAt(i,C(pick([0xad6425,0x966128,0xc28535,0x953d1d,0x84702f]),range(.73,.97)));
    place(q)
   }
  }
  function place(q){
   q.floor=height(q.x,q.z);
   pose.position.set(q.x,q.floor+.025+q.y,q.z);
   pose.scale.set(q.w,1,q.len);
   pose.rotation.set(-.027+q.y*1.07,q.angle,q.spin*.064,'YXZ');
   pose.updateMatrix();leaves.setMatrixAt(q.i,pose.matrix)
  }
  let ripple=null,drift=null,origin=null;
  if(!water){
   const dry=[0xb4772b,0xb58139,0x866132,0x884221,0x786025,0xb5933d,0x6f4f25];
   for(let i=0;i<103;i++){
    const p=point(2.22),w=range(.11,.32),a=rand()*TAU;
    if(!allowed(p.x,p.z,.27))continue;
    const v=V(cos(a),0,sin(a)),q=p.clone().addScaledVector(v,w*3.33);
    p.y+=.07;
    blade(p,a,w*3.33,w,height(q.x,q.z)-p.y+.133,range(.018,.09),C(pick(dry)),13);
    stem(fronds,p,p.clone().addScaledVector(v,-.18),.018,.009,C(0x7b4c26),C(0x86582c),4)
   }
   for(const [x,z,len] of [[-6.36,-2.3,1.03],[-5.81,1.51,1.2],[-1.67,-5.34,1.19],[1.44,-6.12,1.38],[5.95,-1.72,1.41],[6.94,3.21,.69],[-4.12,5,.66],[.5,6.19,.53]]){
    fern(V(x,height(x,z),z),len)
   }
   for(let i=0;i<21;i++){
    const p=point(6.23,7.56);
    if(!allowed(p.x,p.z,.2))continue;
    tuft(p,.83);
    for(let j=0;j<6;j++)blade(p,rand()*TAU,range(.36,.84),range(.09,.19),range(.12,.65),range(.03,.21),C(pick([0x668324,0x576b25,0x40601d,0x7e953f])))
   }
   const greenMap=bitmap(256,'#a9c47a');
   grain(greenMap,[[28,.46],[250,.81]]);
   moss.bake('苔藓',texture(greenMap),.05);
   const map=leafMap();
   fronds.bake('叶柄');foliage.bake('蕨叶与落叶',map,.043);litter(map)
  }else{
   // Individual ribbons have anchored roots and independently bending tips.
   // Keep a clear centre for swimming and for the ascent to the surface.
   for(let i=0;i<31;i++){
    const p=point(5.29,7.49),scale=p.z>3?range(.5,1.3):range(.9,2.82);
    for(let j=0;j<10;j++){
     const a=j*2.4+i*1.7,x=cos(a),z=sin(a),w=range(.059,.21),s=rand()*TAU;
     const h=scale*range(.52,1.05),spread=range(.13,.93),tint=C(pick([0x617c30,0x6d9645,0x32714b,0x427f47,0x86a533,0x4a8a4a]));
     foliage.grid(2,12,(u,v)=>{
      const d=w*(u*2-1)*pow(sin(PI*v),.59),k=.09+v*spread+v*sin(s+v*10)*.21;
      const q=V(p.x+x*k-z*d,p.y+h*v+abs(d)*.42,p.z+z*k+x*d);
      foliage.add(q,tint.clone().multiplyScalar(.38+.76*v),u,v)
     })
    }
   }
   drift=foliage.bake('沉水植物',leafMap(),.025);
   origin=drift.geometry.attributes.position.array.slice();
   // A looping caustic net, generated once, slides over the floor. Its tint
   // and anisotropic drift differ from the ripples at the waterline.
   const c=bitmap(512,'black'),nodes=[],im=c.createImageData(512,512),n=7;
   for(let i=0;i<n*n;i++)nodes.push([range(.12,.88),range(.12,.88)]);
   for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const u=x/512*TAU,v=y/512*TAU;
    const fx=x*n/512+.32*sin(v*2+cos(u*2))+.11*sin(v*5-u*3);
    const fy=y*n/512+.27*cos(3*u-v)+.1*cos(5*v+3*u);
    let first=9,second=9;
    for(let i=floor(fx)-1;i<=floor(fx)+1;i++)for(let j=floor(fy)-1;j<=floor(fy)+1;j++){
     const q=nodes[(i+n)%n+n*((j+n)%n)],d=(fx-i-q[0])**2+(fy-j-q[1])**2;
     if(d<first){second=first;first=d}else if(d<second)second=d
    }
    const d=sqrt(second)-sqrt(first),light=(.77+.23*sin(5*v-2*u))*(155/(1+350*d*d)+103/(1+32*d*d));
    const k=4*(x+512*y);im.data[k]=im.data[k+1]=im.data[k+2]=light;im.data[k+3]=255
   }
   c.putImageData(im,0,0);
   ripple=texture(c);ripple.repeat.set(2.2,2.65);
   const glint=new T.Mesh(group.children[0].geometry,new T.MeshBasicMaterial({map:ripple,color:0xa2f4df,transparent:true,
    opacity:.22,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
   glint.name='池底折光';glint.position.y=.006;group.add(glint)
  }
  let previous=-1;
  function update(t){
   if(!water||!Number.isFinite(t)||abs(t-previous)<1/30)return;
   previous=t;
   ripple.offset.set(.062*sin(t*.53)+t*.024,.048*cos(t*.77));
   const att=drift.geometry.attributes.position,arr=att.array;
   for(let i=0;i<arr.length;i+=3){
    const x=origin[i],y=max(0,origin[i+1]),z=origin[i+2];
    arr[i]=x+.098*y*sin(t*1.31+y*.87+x*.52+z*.66);
    arr[i+2]=z+.054*y*cos(t*1.74+x*.53+y)
   }
   att.needsUpdate=true
  }
  // The rig gives us two points on each articulated antenna in head space
  // and each pair of claw tips in body space. Keep them out of saved animal data.
  const pair=()=>[V(),V()];
  const sense={frame:null,tips:pair(),shaft:pair(),touch:[0,0],feet:Array.from({length:6},()=>V()),landed:0};
  let planted=0,clock=-1;
  function reset(){
   planted=0;clock=-1;sense.frame=null;sense.motion=null;sense.landed=0;sense.touch.fill(0);
   // Switching terrestrial specimens preserves disturbed leaves but the new
   // route starts its own clock. Don't carry a cooldown across that boundary.
   for(const q of loose)q.blocked=0
  }
  function interact(p,head,low=false){
   const dt=clock<0?0:min(.24,p.clock-clock);
   sense.landed=0;
   if(clock===p.clock)return;
   clock=p.clock;
   head.updateMatrix();
   const world=q=>q.multiplyScalar(p.scale).applyQuaternion(p.rotation).add(p.position);
   let active=0;
   for(let n=0;n<6;n++){
    const q=sense.feet[n];
    if(q.y<(sense.frame?contactHeight:p.ground)(q.x,q.z)+.039)active|=1<<n;
    world(q)
   }
   if(dt>0&&!p.buried&&p.amount>.23)sense.landed=active&~planted;
   planted=active;
   for(let i=0;i<2;i++){
    const tip=world(sense.tips[i].applyMatrix4(head.matrix));
    const shaft=world(sense.shaft[i].applyMatrix4(head.matrix));
    let near=0;
    if(!p.buried){
     if(!water){
      // Approach to the lip of the hollow. Both depth and radial distance
      // matter, otherwise an animal passing beside the log would react.
      if(tip.z<hollow.z+.22&&tip.z>hollow.endZ){
       const radius=hypot(tip.x-hollow.x,tip.y-hollow.y);
       near=max(near,1-abs(radius-hollow.radius)/.52)
      }
      if(p.earth)near=max(near,1-abs(tip.y-height(tip.x,tip.z))/.33);
      for(const m of mossTips){
       if(abs(m.p.x-tip.x)>2)continue;
       const d=min(m.p.distanceToSquared(tip),m.p.distanceToSquared(shaft));
       if(d<(m.r+.31)**2)near=max(near,1-(sqrt(d)-m.r)/.31)
      }
     }else{
      // Sample the actual swaying water-plant geometry at blade height.
      const a=drift.geometry.attributes.position.array;
      for(let k=3*(9*3+1);k<a.length;k+=3*39*(low?4:2)){
       const dx=a[k]-tip.x,dz=a[k+2]-tip.z;
       if(abs(dx)>.47||abs(dz)>.47)continue;
       near=max(near,1-(dx*dx+dz*dz+(a[k+1]-tip.y)**2)/.212)
      }
     }
    }
    sense.touch[i]=max(sense.touch[i]*Math.exp(-dt*5.6),smooth(near))
   }
   if(water)return;
   let dirty=false;
   for(const q of loose){
    if(!p.buried&&!p.branch&&p.clock>=q.blocked&&abs(p.base.x-q.x)<3&&abs(p.base.z-q.z)<3){
     const sa=sin(q.angle),ca=cos(q.angle);
     let src=null,effort=0,twist=0;
     for(let n=0;n<8;n++){
      const tip=n>=6;
      if(!tip&&(!(active&(1<<n))||p.amount<.23))continue;
      const a=tip?sense.tips[n-6]:sense.feet[n];
      const x=a.x-q.x,z=a.z-q.z;
      if(abs(x)>.88||abs(z)>.88)continue;
      const u=(x*ca-z*sa)/(q.w+(tip?.23:.127)),v=(x*sa+z*ca)/(q.len*.5+(tip?.18:.1));
      const d=u*u+v*v,gap=abs(a.y-q.floor-.093-q.y);
      if(d>=1||gap>(tip?.44:.14))continue;
      if(tip){
       const i=n-6;
       sense.touch[i]=max(sense.touch[i],smooth(1.53-d*.65-gap*1.66));
       if(gap>.145)continue
      }
      const kick=(tip?.12:.55+.45*p.amount)*(1-.43*d);
      if(kick>effort){src=a;effort=kick;twist=v}
     }
     if(src&&dt>0){
      const force=effort*p.scale;
      q.vx=(.71*p.fwd.x+2.08*(q.x-src.x))*force;
      q.vz=(.71*p.fwd.z+2.08*(q.z-src.z))*force;
      q.vy=force*(.65+.71*abs(twist));
      q.spin=(twist*4.7+(q.i%2?1:-1)*1.74)*force;
      q.blocked=p.clock+.49;q.moving=true
     }
    }
    if(!q.moving||dt<=0)continue;
    // Substep instead of launching a leaf through the soil after a slow frame.
    const steps=Math.ceil(dt/.037),step=dt/steps;
    for(let i=0;i<steps;i++){
     q.x+=q.vx*step;q.z+=q.vz*step;q.angle+=q.spin*step;
     q.vy-=7.7*step;q.y+=step*q.vy;
     if(q.y<0){q.y=0;q.vy=0}
     const friction=Math.exp(-step*(q.y>0?2.8:10));
     q.vx*=friction;q.vz*=friction;q.spin*=friction
    }
    q.moving=q.y>0||abs(q.vx)+abs(q.vz)+abs(q.spin)>.02;
    place(q);dirty=true
   }
   if(dirty)leaves.instanceMatrix.needsUpdate=true
  }
  return {group,update,height,branch,hollow,sense,footing,interact,reset,dish,provision}
 }
 return {create}
})();
