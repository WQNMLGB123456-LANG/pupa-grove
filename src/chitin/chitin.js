/* Three-dimensional adult carapace. Body lengths are measured along +Z, with
   the head facing -Z. Each surface is made in the coordinate system of its
   articulation; vertex batches share buffers, not materials across specimens. */
const chitin14=(()=>{
 const {PI,sin,cos,abs,max,min,sqrt,pow,exp}=Math,TAU=2*PI;
 const stag=new Set(['rain','flat','saw','metal','giraffe','miyama','elk','gold']);
 const horned=new Set(['rhino','atlas','herc','elephant','granti','trident','fork','goliath']);
 // Half widths of the abdomen, male and female head, and pronotum; dorsal arch.
 const types={
  rain:[.524,.354,.284,.465,.329],flat:[.473,.442,.342,.475,.223],saw:[.459,.338,.277,.433,.244],
  rhino:[.581,.327,.306,.549,.523],herc:[.509,.265,.286,.462,.378],goliath:[.593,.299,.293,.531,.326],
  bomb:[.384,.213,.21,.228,.22],jewel:[.404,.263,.253,.373,.246],
  atlas:[.534,.253,.288,.496,.333],elephant:[.59,.313,.298,.544,.383],granti:[.536,.273,.295,.489,.356],
  trident:[.531,.249,.287,.509,.363],giraffe:[.42,.36,.305,.391,.235],elk:[.478,.402,.304,.457,.264],
  metal:[.407,.327,.262,.371,.219],miyama:[.469,.406,.313,.465,.267],gold:[.47,.361,.298,.455,.279],
  rose:[.576,.266,.263,.511,.311],sun:[.569,.257,.258,.495,.334],fork:[.526,.256,.279,.479,.318],
  bright:[.568,.248,.252,.484,.35],lady:[.74,.276,.278,.526,.494],tiger:[.391,.299,.294,.292,.239],
  rosalia:[.347,.221,.228,.27,.205],diver:[.547,.343,.333,.493,.285],frog:[.423,.25,.249,.321,.255]
 };
 const hue={
  rain:'1e816d',flat:'19181a',saw:'8a3721',rhino:'462117',herc:'a29c53',goliath:'963b23',bomb:'164c79',
  jewel:'228863',atlas:'494634',elephant:'b78342',granti:'bec2b3',trident:'e2a341',giraffe:'2b2429',
  elk:'812e22',metal:'a75030',miyama:'765238',gold:'ccac1f',rose:'188648',sun:'ffbb26',fork:'c9a445',
  bright:'f0ca40',lady:'da1c12',tiger:'528422',rosalia:'779fc1',diver:'293e35',frog:'0878a7',
  A:'ef8c20',C:'0c85af',P:'9450bc',W:'e4d4b8',R:'e72f21',T:'60cfaa',F:'f988ac',I:'92d8ff',B:'5541a6',
  U:'248ee6',X:'36222c',Z:'ee5833'
 };
 const anatomy=sp=>stag.has(sp)?lucanid17:horned.has(sp)?scarab17:coleoptera17;
 function measure(b){
  const [w,h1,h2,t,arch]=anatomy(b.sp).types?.(b.sp)||types[b.sp]||types.rain;
  const proportion=proportion18.read(b),male=b.sex==='M',v=1+((b.variant??3)-3)*.011;
  const hw=(male?h1:h2)*v*proportion.head,tw=t*v*proportion.chest,hh=arch*(b.sp==='lady'?.318:.52)*proportion.head;
  const rhino=b.sp==='rhino',deep=horned.has(b.sp),height=arch*(rhino?male?1:1.025:deep?1.163:stag.has(b.sp)?1.055:1.088);
  return {width:w*v*(male?1:1.022)*proportion.abdomen,hw,tw,hh:rhino?.228*proportion.head:hh,arch:height*proportion.arch,
   antenna:[hw*.81,hh*.10,-.272],proportion}
 }
 // Visual ageing only. Unstamped catalogue specimens have no life clock.
 // Model rebuilds must neither advance the game nor alter an animal's record.
 function condition(b){
  return {...patina19.read(b),bouts:max(0,(b.wins||0)+(b.loss||0))}
 }
 // Smoothly interpolate a sequence of transverse section measurements.
 function spline(a,t){
  const x=min(a.length-1-1e-8,max(0,t*(a.length-1))),i=Math.floor(x),v=x-i;
  const A=a[max(0,i-1)],B=a[i],C=a[i+1],D=a[min(a.length-1,i+2)];
  return B.map((y,k)=>y+.5*v*(C[k]-A[k]+v*(2*A[k]-5*y+4*C[k]-D[k]+v*(3*(y-C[k])+D[k]-A[k]))))
 }
 const bell=(a,b,w)=>exp(-(((a-b)/w)**2));
 function create(T,b){
  const {width:W,hw:H,tw:P,hh,arch:Y,antenna,proportion}=measure(b);
  const group=new T.Group(),head=new T.Group();
  group.name='chitin14';head.name='head14';head.position.set(0,.012,-.66);group.add(head);
  const sp=b.sp,male=b.sex==='M',isStag=stag.has(sp),horn=horned.has(sp)&&male,flat=sp==='flat';
  const rhino=sp==='rhino',dynast=horned.has(sp),hercules=sp==='herc',rain=sp==='rain';
  const api=anatomy(sp),profile=api.profiles?.(b)||{};
  const focus=rhino||rain||flat||hercules,life=condition(b),{fresh,wear,old,scars:rub}=life;
  const g=b.genes||{},h=b.genes&&typeof hueKey==='function'?hueKey(b):'N',pat=b.genes&&typeof patternKey==='function'?patternKey(b):'N';
  const rainbow=sp==='rain'&&h==='N',velvet=sp==='elephant'||sp==='miyama';
  const luminous=rainbow||['bright','gold','rose','jewel','frog','tiger','metal'].includes(sp)||'UBIZ'.includes(h);
  const tint='#'+(hue[h]||(g.c==='rr'?'b83028':hercules&&!male?'241f1b':hue[sp]||hue.rain));
  const crown=profile.crown||(rhino&&h==='N'?(male?'#311911':'#35231e'):sp==='bomb'?'#e66a19':hercules?'#14100f':['granti','goliath','lady','trident','elk'].includes(sp)?'#252024':sp==='fork'?'#187051':tint);
  const belly=sp==='rain'?'#173b32':sp==='bomb'?'#633319':flat?'#25232a':'#352417';
  const {d}=proportion,jaws=[],sides=[-1,1];
  const dark='#181617',bronze='#674331',cuticle=flat?'#27262b':sp==='rain'?'#232727':sp==='saw'||sp==='elk'?'#5a2417':'#332322';
  let seed=(Math.imul(b.id||0,73939133)^(b.variant||0)*7169)>>>0;
  const identity=seed;
  const azimuth=(life.seed%1021)*TAU/1021;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  // Isolated streams keep the same punctures and scars on an older animal.
  function withSeed(key,paint){
   const saved=seed;seed=identity^Math.imul(key,0x9e3779b9);
   paint();seed=saved
  }
  const scars=marks(b);
  const v3=(x,y,z)=>new T.Vector3(x,y,z),cs=new Map();
  function color(c){
   if(c.isColor)return c;
   if(!cs.has(c))cs.set(c,new T.Color(c));return cs.get(c)
  }
  const mix=(x,y,u)=>color(x).clone().lerp(color(y),u);
  const shade=(c,t)=>color(c).clone().multiplyScalar(max(.02,t));
  function material(metalness,roughness,options={}){
   return new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,metalness,roughness,...options})
  }
  // A batch accepts indexed grids, tapered elliptical sweeps and individual
  // bristles. No per-pit or per-hair Object3Ds remain in the scene graph.
  const batches=[];
  function batch(parent,name,mat){
   const pos=[],rgb=[],uv=[],idx=[];
   function vertex(p,c,u=0,v=0){
    const q=color(c);pos.push(p[0],p[1],p[2]);rgb.push(q.r,q.g,q.b);uv.push(u,v)
   }
   function grid(n,m,f,reverse=false){
    let k=pos.length/3;
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++,k++){
     const u=i/n,v=j/m,[p,c,U=u,V=v]=f(u,v,i,j);vertex(p,c,U,V);
     if(i!==n&&j!==m){
      const a=k,b=k+1,c=k+n+1,e=c+1;
      if(reverse)idx.push(a,b,c,b,e,c);else idx.push(a,c,b,b,c,e)
     }
    }
   }
   function oval(p,r,c,n=14,m=8){
    grid(n,m,(u,v)=>{
     const a=TAU*u,z=sin((v-.5)*PI),k=cos((v-.5)*PI);
     return [[p[0]+r[0]*k*sin(a),p[1]+r[1]*k*cos(a),p[2]+r[2]*z],c]
    })
   }
   function sweep(path,c,n=9,m=0,squash=1,section){
    m=m||max(4,3*(path.length-1));let line,side,up,axis,ring;
    const tangent=t=>{const p=spline(path,t-.001),q=spline(path,t+.001);return v3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize()};
    grid(n,m,(u,v,i)=>{
     if(i===0){
      ring=spline(path,v);line=tangent(v);
      if(!axis)axis=abs(line.y)<.92?v3(0,1,0):v3(0,0,1);
      side=v3().crossVectors(axis,line).normalize();up=v3().crossVectors(line,side).normalize();axis=up;
     }
     const a=u*TAU,r=max(.00016,ring[3])*(section?section(a,v):1),x=cos(a)*r,y=sin(a)*r*squash;
     const p=[ring[0]+side.x*x+up.x*y,ring[1]+side.y*x+up.y*y,ring[2]+side.z*x+up.z*y];
     return [p,typeof c==='function'?c(u,v):c]
    },true)
   }
   function hair(p,delta,c,w=.00125){
    // Guard hairs bend in neighbouring tufts. The random terms are tied
    // to their follicles so thinning a patch cannot reshuffle other hairs.
    const [a,b,z]=p,swirl=sin(a*21+z*15+azimuth)+.56*sin(b*41-z*28);
    const hash=sin(a*4311+b*7712+z*2851+azimuth)*3134,noise=hash-Math.floor(hash);
    const bare=wear*min(1,max(0,.46+.36*swirl+.41*abs(a)+.14*old));
    if(noise<.71*bare)return;
    const wav=.44*swirl+.26*sin(hash);
    const length=(.91+.255*cos(hash*4)+.42*noise**6)*(1-bare*.65);
    const [dx,dy,dz]=delta;
    const x=length*(dx+wav*dz),y=length*(dy+.116*dz*cos(hash)),v=length*(dz-wav*dx);
    const i=pos.length/3,k=w*(.57+.68*noise)/max(.000001,sqrt(x*x+v*v));
    const tint=shade(c,(.72+.28*noise+.14*sin(swirl))*(1-.21*old));
    const X=v*k,Z=-x*k;
    vertex([a-X,b,z-Z],shade(tint,.38));vertex([a+X,b,z+Z],shade(tint,.75));
    const q=.52,line=.44+.48*noise;
    const U=a+x*q-v*.071*wav,V=b+y*q+dy*.16,W=z+v*q+x*.071*wav;
    vertex([U-X*.55,V,W-Z*.55],shade(tint,line));vertex([U+X*.55,V,W+Z*.55],tint);
    vertex([a+x,b+y,z+v],shade(tint,1.27));idx.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4)
   }
   batches.push(()=>{
    if(!idx.length)return;
    const geo=new T.BufferGeometry();
    for(const [key,data,size] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(key,new T.Float32BufferAttribute(data,size));
    geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
   });
   return {oval,sweep,hair,grid}
  }
  // Independent texture maps: pigment and micro-relief use the same UV
  // coordinates so the lip of each puncture catches real moving highlights.
  function shell(part){
   const wing=part==='wing',n=wing?768:512,m=wing?768:288;
   const span=wing?40:20;
   function canvas(fill){
    const canvas=document.createElement('canvas');canvas.width=n;canvas.height=m;
    const ctx=canvas.getContext('2d');ctx.scale(n/span,m/50);ctx.fillStyle=fill;ctx.fillRect(0,0,span,50);
    if(wing){ctx.save();ctx.beginPath();ctx.rect(0,0,20,50);ctx.clip()}
    return ctx
   }
   // Pack relief in R and local roughness in G. Both channels mip together.
   const c=canvas(wing?tint:crown),r=canvas('#99c000');
   const oval=(a,x,y,rx,ry,col)=>{a.beginPath();a.ellipse(x,y,rx,ry,0,0,TAU);a.fillStyle=col;a.fill()};
   const path=(a,d,col)=>{a.fillStyle=col;a.fill(new Path2D(d))};
   function line(a,d,col,w){a.lineWidth=w;a.strokeStyle=col;a.stroke(new Path2D(d))}
   function band(list){
    const x=c.createLinearGradient(0,0,20,0);
    list.forEach((v,i)=>x.addColorStop(i/(list.length-1),v));c.fillStyle=x;c.fillRect(0,0,20,50)
   }
   if(rainbow||h==='U'||h==='Z'||h==='B'){
    const ramp=h==='U'?['#3a2067','#9767ed','#306be1','#0b9ead','#4cdeac']:h==='Z'?['#79367d','#b4408b','#ed6940','#eb9b34','#e8cf55']:h==='B'?['#232050','#4944ab','#745bd9','#60358f','#2a233f']:
     g.c==='rr'?['#234953','#6c3a49','#b53222','#e66d28','#a03731','#276243']:
     ['#192928','#097856','#427a21','#b48119','#ae4622','#7d2432','#541f35','#12634c'];
    band(wing?ramp:rainbow?['#133734','#803822','#bf861b','#167a49','#05524a','#167a49','#bf861b','#803822','#133734']:ramp.slice(0,-1).reverse().concat(ramp));
    const pool=c.createRadialGradient(wing?7:10,27,0,wing?8:10,27,20);
    pool.addColorStop(0,h==='N'&&g.c!=='rr'?'#1c796d8c':'#fcf4dd34');pool.addColorStop(1,'#66352800');c.fillStyle=pool;c.fillRect(0,0,20,50)
   }else if(wing){
    if(sp==='bright'&&h==='N')band(['#c59735','#ffe988','#d6a026','#f8d564','#ffef94','#d39a25']);
    if(sp==='rosalia'){
     for(const [x,y,w,h] of [[8,10,4.5,3.8],[10,26,12,4.6],[8,41,5,3.4]]){
      oval(c,x,y,w+.35,h+.39,'#c5d9d9');oval(c,x,y,w,h,'#181921')
     }
    }
    if(sp==='lady')for(const [x,y,w] of [[0,6,3.3],[10,13,3.6],[6,25,3.3],[13,34,3.7]])oval(c,x,y,w,w*1.2,'#101015');
    if(hercules&&male&&h==='N'&&g.c!=='rr'){
     band(['#201917','#928749','#aba764','#9e9658','#897e3a','#2d221e','#151214']);
     line(c,'M.05 0C.7 17 .05 26 .22 53','#211815',.56)
    }
    if(sp==='granti'){
     for(let j=0;j<31;j++){const t=.14+rnd()**3*1.2;oval(c,1+17*rnd(),2+44*rnd(),t,t*(.7+rnd()),'#25201e')}
    }
    if(sp==='diver'||sp==='gold')line(c,'M17 0Q17 22 15 51',sp==='diver'?'#f1c45f':'#ffab28',1.1);
    if(sp==='rose'||sp==='tiger')for(let j=0;j<7;j++){
     const y=6+j*6,x=6+rnd()*6;line(c,'M'+x+' '+y+'q2 -2 3 .1t4 -.8','#f1edd2',sp==='tiger'?1.2:.46)
    }
    if(sp==='sun'||sp==='fork'||sp==='goliath'){
     path(c,'M0 0H20V30C17 10 9 1 1 4L0 19Z',dark);
     if(sp==='sun')path(c,'M3 11Q12 5 13 20T16 37L11 46Q3 32 9 22Q9 19 3 11Z',dark);
     if(sp==='goliath')path(c,'M5 49Q15 46 20 37V50H5Z','#fbf3d7')
    }
   }else if(part==='thorax'){
    if(sp==='goliath')for(const s of sides){
     c.save();c.translate(10,0);c.scale(s,1);
     path(c,'M0 0H2L1 41L4 1L6 0L5 20L9 4L10 12L6 49L4 48L5 21L2 49L0 48Z','#ece8dc');c.restore()
    }
    if(sp==='lady'||sp==='diver')for(const x of [1,19])oval(c,x,18,3.3,13,'#fff6df');
    if(sp==='rosalia'||sp==='sun')oval(c,10,20,3,17,dark);
    if(sp==='diver')line(c,'M0 1H20M0 48H20','#e9c76d',2)
   }
   if(rhino&&h==='N'){
    // Darker rolled margins and fine lengthwise variation in the cuticle.
    const grad=c.createLinearGradient(0,0,20,0);
    const knots=wing?[[0,'#13090488'],[.07,'#3a171226'],[.31,'#a35d381d'],[.57,'#a64c1b21'],[.78,'#210c0761'],[1,'#100703ba']]:
     [[0,'#150a07ae'],[.28,'#1008062a'],[.55,'#97512c1c'],[.78,'#32180340'],[1,'#0b0504ad']];
    for(const [at,col] of knots)grad.addColorStop(at,col);
    c.fillStyle=grad;c.fillRect(0,0,20,50);
    if(wing)for(let j=0;j<600;j++){
     const x=rnd()*18,y=rnd()*48;
     line(c,'M'+x+' '+y+'q.05 1 -.03 '+(.4+rnd()*3.9),j%3?'#e9aa6720':'#190b0a40',.017)
    }
   }
   withSeed(186,()=>api.paint?.({c,r,part,wing,sp,b,male,h,g,tint,crown,dark,oval,path,line,band,rnd,withSeed}));
   if(wing){
    const co='AWFIT'.includes(h)||sp==='herc'&&male?'#452527':h==='X'?'#fd8722':'#fff0c1';
    c.save();c.globalAlpha=.61;
    if(pat==='S')for(const [x,y,w] of [[6,11,2.3],[14,18,2.7],[7,26,2.4],[13,34,2],[5,40,1.65]]){
     c.beginPath();for(let j=0;j<26;j++){const a=TAU*j/26,t=(.52+rnd()*.24)*w;c.lineTo(x+t*cos(a),y+t*1.18*sin(a))}c.fillStyle=co;c.fill()
    }
    if(pat==='D')path(c,'M1 25Q4 28 8 22V29L2 30ZM10 19Q14 12 19 13L19 18Q13 19 10 24ZM2 36Q11 34 18 30L17 33L2 40Z',co);
    if(pat==='L')path(c,'M4 2Q10 8 3 45Q14 10 9 1ZM14 3L12 38L17 5Z',co);
    if(pat==='V')path(c,'M2 10C11 6 8 17 21 9Q16 15 10 15Q15 22 8 23L1 19Q9 18 2 10ZM12 25Q24 30 16 39Q17 30 9 33Q7 41 3 42Q10 36 5 31Z',co);
    c.restore();
    if(g.y==='yy'){path(c,'M12 5C18 17 6 21 11 33Q4 28 10 18Q14 13 12 5Z','#ffd15a');oval(c,6,36,1.6,2,'#ffda61')}
    if(typeof pedigree13!=='undefined')pedigree13.paint(c,b);
    if(b.talent==='鎏金')line(c,'M.34 0V50M17 0L17 50','#ffce55',.54);
    const count=velvet||['bright','lady','rosalia'].includes(sp)?0:sp==='jewel'?10:sp==='bomb'?9:hercules?5:flat&&!male?9:7;
    for(let j=0;j<count;j++){
     const x=1.25+(j+.5)*15/count;
     const L='M'+x+' 1q1 14 -.26 23t-1.2 24';
     const etched=flat&&!male;
     line(c,L,etched?'#100f0c82':'#21140828',etched?.13:.06);line(r,L,etched?'#56eb00':'#7ac400',etched?.15:.068);
     for(let k=0;k<53;k++){
      const y=2+k*.84+rnd()*.22,q=x+.33*sin(y*.124)-max(0,y-22)*.048+rnd()*.11;
      const size=etched?.138:rainbow||hercules?.057:.085;
      oval(c,q,y,size,1.36*size,etched?'#100e09a9':'#100e0940');oval(r,q,y,size,1.35*size,'#3ddd00')
     }
    }
   }else if(part==='thorax'&&b.line){
    const marks={'月牙':'M3 -5A5 5 0 1 0 4 3Q-1 3 -1 -1Q-1 -4 3 -5Z','日轮':'M-4 0A4 4 0 1 0 4 0A4 4 0 1 0 -4 0M-1 0H1','星芒':'M0 -5L1 -1L5 0L1 1L0 5L-1 1L-5 0L-1 -1Z','山纹':'M-5 3L0 -4L2 -1L3 -2L5 3L3 1L2 2L0 -1Z','白夜':'M0 -6Q0 0 6 0Q0 0 0 6Q0 0 -6 0Q0 0 0 -6Z','金冠':'M-5 -3L-2 0L0 -4L2 0L5 -3L4 3H-4Z','叶脉':'M-4 4Q-5 -5 5 -4Q4 4 -4 4L3 -3Z','双环':'M-5 0A3 3 0 1 0 1 0A3 3 0 1 0 -5 0M5 0A3 3 0 1 0 -1 0A3 3 0 1 0 5 0','赤月':'M1 -5A5 5 0 1 0 4 3Q-2 3 1 -5ZM4 -5L5 -2L3 -2Z','黑曜':'M-5 -1L-2 -4H2L5 -1L0 5Z','极光':'M-5 0Q-2 -5 1 -2L5 -4Q3 0 -1 0ZM-5 4Q-2 0 1 2L5 1Q3 4 -1 4Z'};
    const mark=marks[b.line];
    if(typeof mark==='string')for(const a of [c,r]){
     a.save();a.translate(10,30);a.scale(.2,1.27);a.globalAlpha=.48;
     if(['日轮','双环'].includes(b.line))line(a,mark,a===c?'#eecd88':'#eee',.94);
     else path(a,mark,a===c?'#eecd88':'#eee');a.restore()
    }
   }
   if(wing){
    // Keep inherited markings paired, then add independent surface detail.
    for(const ctx of [c,r]){
     ctx.restore();ctx.drawImage(ctx.canvas,0,0,n/2,m,20,0,20,50)
    }
    if(hercules&&male)withSeed(45,()=>{
     // Irregular dark islands, each with a softer oxidised outer margin.
     for(let i=0;i<52;i++){
      const x=(i%2)*20+.96+12.74*rnd(),y=1.7+46.4*rnd(),w=.087+pow(rnd(),3)*.89;
      const length=w*(.75+rnd());
      c.save();c.translate(x,y);c.rotate(rnd()-.5);
      oval(c,0,0,w*1.2,length*1.26,'#51391e83');
      c.beginPath();
      for(let l=0;l<17;l++){
       const a=l*TAU/17,k=.86+.21*rnd();
       c.lineTo(w*cos(a)*k,length*sin(a)*k)
      }
      c.closePath();c.fillStyle='#161311';c.fill();c.restore()
     }
    })
   }
   const key=wing?1:part==='thorax'?2:3;
   withSeed(27*key,()=>{
    const coarse=!male&&(hercules||rhino),count=focus?(wing?8660:3690):wing?4380:1610;
    const scale=coarse?1.32:focus?(wing?.88:.71):1;
    const roundPits=sp==='lady'||sp==='bright'||sp==='diver';
    for(let j=0;j<count;j++){
     const x=span*rnd(),y=50*rnd(),v=rnd();
     const lane=wing?x%20+.51*sin(.2*y):x-10;
     const field=.48*sin(.72*x+azimuth+.36*y)+.32*cos(.9*y+.8*x)+.2*sin(lane*6.31);
     // Irregular fields of pits. The glossier ladybird and swimmer have
     // fine pores, the dorsal margins of rougher shells show broad cups.
     const fine=roundPits?.59:velvet?.54:wing?.91:.73;
     const w=(.018+.093*v**2)*scale*fine*(.94+.51*field+.17*abs(lane)/10);
     const t=w*(wing?1.28+.34*field:4.56+1.45*field);
     if(v>.81){
      oval(c,x,y+t*.31,w*1.11,t*1.19,'#f6e2c029');
      oval(r,x,y+.22*t,w*1.39,t*1.34,'#c3a500')
     }
     oval(c,x,y,w,t,v>.84?'#0b090d71':'#0b090d41');
     oval(r,x,y,w,t,v>.84?'#1cfb00':'#55db00')
    }
    if(focus||!velvet)for(let j=0;j<(focus?1650:600);j++){
     const x=rnd()*span,y=rnd()*50,t=.17+2.5*rnd(),k=(rnd()-.5)*(wing?.31:.96);
     line(r,'M'+x+' '+y+'q'+k+' '+t*.65+' '+k*.71+' '+t,j%3?'#8add00':'#aaac00',.037)
    }
   });
   withSeed(18*key,()=>{
    // Each new scuff is appended to a stable list of glancing marks.
    for(let j=0;j<Math.floor(wear*(wing?68:23));j++){
     const x=wing?.49+(j%2)*20+13.82*rnd():3+14*rnd(),y=4+41*rnd();
     const dx=(rnd()-.5)*(wing?3.6:1.34),dy=(.55+2.1*rnd())*(wing?1:3.3);
     const w=(.018+.035*rnd())*(1+.26*old+.44*rub);
     for(let i=0;i<2;i++){
      const k=i?.27+.47*rnd():1;
      // A shallow wheel-shaped trail with tapered ends and a torn lip.
      const arc=.16*sin(3.1*j+azimuth);
      for(const ctx of [c,r]){
       ctx.beginPath();ctx.moveTo(x+i*.067,y+i*dy*.19);
       ctx.quadraticCurveTo(x+dx*.37+arc+w,y+dy*.47,x+dx*k,y+dy*k);
       ctx.quadraticCurveTo(x+dx*.37+arc-w,y+dy*.47,x+i*.067,y+i*dy*.19);
       ctx.closePath();
       ctx.fillStyle=ctx===c?(i?'#f4e2bf53':'#d1b69686'):(i?'#b5ae00':'#42fb00');
       ctx.fill()
      }
     }
    }
   });
   const texture=(ctx,base)=>{
    const t=new T.CanvasTexture(ctx.canvas);t.flipY=false;t.anisotropy=4;
    if(base)t.colorSpace=T.SRGBColorSpace;return t
   };
   const metal=velvet?.13:luminous?.61:rhino?.17:.29;
   const base=velvet?.67:dynast&&!male?.505:g.g==='gg'?.201:g.g==='Gg'?.267:rhino?(wing?.34:.28):rainbow?.241:flat?.363:.317;
   const relief=texture(r,false);
   const mat=material(metal*(1-.44*fresh),min(1,(base+.082*wear+.12*fresh)/.753),{
    map:texture(c,true),bumpMap:relief,roughnessMap:relief,bumpScale:dynast?(male?.00442:.00481):wing?.00264:.00221
   });
   api.finish?.({mat,sp,b,h,part,wing,male});
   surface18.finish({T,mat,sp,b,part,wing,male,h,life,c,r,span,withSeed,rnd});
   return mat
  }
  const ribs=batch(group,'ventral.sclerites',material(.29,.38));
  const rim=batch(group,'elytra.margins',material(.37,.34+.13*wear));
  const hd=batch(head,'head.ridges',material(.36,.32));
  const hairs=()=>surface18.finishHair(material(.06,.72,{side:T.DoubleSide}),sp);
  const down=batch(group,'setae',hairs()),beard=batch(head,'facial.setae',hairs());
  const plate=batch(group,'elytra',shell('wing')),thorax=batch(group,'pronotum',shell('thorax'));
  const headMat=shell('head'),face=batch(head,'head',headMat);
  // A single underlying membrane closes the neck, sternum and abdomen. Each
  // overlapping sternite rides on it, with lateral folds and recessed coxae.
  const slim=['jewel','frog','rosalia','tiger'].includes(sp);
  const depth=flat?.198:sp==='lady'?.231:dynast?.277:.247;
  // z, half width, ventral depth, bow of the joint toward the tail.
  const cuts=[
   [-.722,H*.891,.139,.008],[-.624,P*.835,.17,.026],[-.308,P*.922,.196,.039],
   [-.164,W*.747,.213,.02],[.113,W*.929,depth*.967,.056],[.343,W*.976,depth,.015],
   [.505,W*(slim?.861:.945),depth*.969,.021],[.651,W*(slim?.745:.869),depth*.876,.025],
   [.781,W*(slim?.553:.754),depth*.711,.027],[.891,W*(slim?.399:.56),depth*.509,.018],
   [.962,W*.297,depth*.271,.008],[.994,.009,.032,0]
  ];
  function under(j,u,v){
   const [z,w,h,k]=spline(cuts,(j+v)/(cuts.length-1)),a=(u-.5)*PI;
   const t=cos(a),l=sin(a),m=sin(PI*v),mid=bell(u,.5,.062),edge=bell(abs(l),.836,.049);
   const shoulder=j===1?.035*m:j===2?.018*m:0;
   const groove=j<5?.011*bell(abs(l),.545,.16)*m:0;
   const y=h*pow(max(0,t),.79);
   return [(w+shoulder)*l,-.014-y-(.009*m+.004*edge)*t+groove+(j<5?.005*mid:0),z+k*t*t]
  }
  const originalSeed=seed;seed=seed^0x329ac31;
  function ventral(){
   const plate=document.createElement('canvas'),height=document.createElement('canvas');
   plate.width=height.width=512;plate.height=height.height=768;
   const c=plate.getContext('2d'),r=height.getContext('2d');
   c.fillStyle='#e4e1d4';r.fillStyle='#aaa';c.fillRect(0,0,512,768);r.fillRect(0,0,512,768);
   function pit(ctx,x,y,w,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,w,w*.827,0,0,TAU);ctx.fill()
   }
   for(let j=0;j<4460;j++){
    const u=rnd(),x=u*512,y=rnd()*768,w=.27+1.34*rnd()**2;
    pit(c,x,y+w*.7,w*1.24,'#ffebb96e');pit(c,x,y,w,'#0d080789');
    pit(r,x,y+w*.39,w*1.45,'#d4d4d4');pit(r,x,y,w,'#494949')
   }
   for(let i=0;i<640;i++){
    const x=rnd()*512,y=rnd()*768;
    c.strokeStyle='#53372f29';c.lineWidth=.4+rnd()*.54;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+7,y-rnd()*3,x+10+11*rnd(),y+.94);c.stroke()
   }
   const map=new T.CanvasTexture(plate),bumpMap=new T.CanvasTexture(height);
   map.flipY=bumpMap.flipY=false;map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=bumpMap.anisotropy=4;
   return material(.33,.428,{map,bumpMap,bumpScale:.00186})
  }
  const segments=batch(group,'ventral.plates',ventral());
  const rimTone=mix(belly,'#b68449',.169),amber='#ba935d',deep=mix(belly,dark,.58);
  for(let j=0;j<cuts.length-1;j++){
   const front=j<5;
   segments.grid(42,9,(u,v)=>{
    const p=under(j,u,v),k=abs(2*u-1),crest=bell(k,.621,.047);
    const line=.65+.35*min(1,v*9,(1-v)*15),flank=bell(k,.69,.035);
    const notch=front?.42*bell(k,.396,.124)*bell(v,.56,.364):0;
    const base=shade(mix(belly,bronze,.061+.114*crest),line*(1.42+.36*flank-.38*k-notch-.34*bell(k,.045,.05)*Number(front)));
    return [p,base,u,(p[2]+.743)/1.754]
   },true);
   const edge=Array.from({length:19},(_,i)=>{
    const p=under(j,.04+i*.92/18,.998);
    return [...p,(front?.0066:.0043)+.0019*sin(i*.72)]
   });
   ribs.sweep(edge,shade(deep,.54),7,30);
   for(const s of sides){
    const narrow=Array.from({length:15},(_,i)=>{
     const p=under(j,.5+s*i*.431/14,.915);
     return [...p,.001+.0034*sin(PI*i/14)]
    });
    rim.sweep(narrow,shade(rimTone,.87),6,18);
    if(j>3&&j<10){
     const [x,y,z]=under(j,.5+s*.301,.472);
     ribs.oval([x,y,z],[.011,.009,.023],rimTone,9,6);
     ribs.oval([x+s*.004,y-.004,z],[.009,.009,.018],dark,9,6)
    }
    const N=j===10?12:front?58:37;
    for(let i=0;i<N;i++){
     const flank=rnd()<.65,u=.5+s*(flank?.207+.161*rnd():rnd()*.268);
     const p=under(j,u,flank?.127+rnd()*.81:.71+rnd()*.24);
     down.hair(p,[s*(.003+rnd()*.014),-.007-rnd()*.014,.009+rnd()*.021],flank?amber:'#99713c',.00103+rnd()*.00097)
    }
    if(front&&j>0){
     // Paired folds of the episternum slope around each leg root.
     for(const delta of [0,.019]){
      const ridge=Array.from({length:9},(_,i)=>{
       const t=i/8,u=.5+s*(.081+.174*t+.041*sin(t*PI)+delta);
       return [...under(j,u,.081+.817*t),(.003+.004*sin(t*PI))*(delta?.78:1)]
      });
      ribs.sweep(ridge,delta?rimTone:deep,7,17)
     }
    }
   }
  }
  for(const side of sides){
   for(const [x,y,z] of [[.226,-.12,-.485],[.25,-.153,-.042],[.289,-.143,.285]]){
    const k=side*x*W/.527*(z<-.2?(profile.foreSocket||1):1);
    ribs.oval([k,y,z],[.103,.072,.117],dark,16,9);
    ribs.oval([k,y-.009,z],[.085,.079,.107],shade(belly,1.25),15,9);
    const socket=Array.from({length:15},(_,i)=>{
     const a=(i/14-.5)*PI*1.41;
     return [k-side*.083*cos(a),y-.069-.017*cos(a),z+.097*sin(a),.004+.01*sin(PI*i/14)]
    });
    ribs.sweep(socket,(u,v)=>mix(deep,rimTone,.45+.25*sin(PI*v)),9,28,.75)
   }
  }
  seed=originalSeed;
  // Two independent convex covers. They turn underneath the abdomen instead
  // of ending in a planar cap. The scutellum occupies the gap at the hinge.
  const tapered=['jewel','frog','rosalia','tiger'].includes(sp),round=sp==='lady';
  const defaultback=rhino?[[-.233,.694,.468],[-.195,.864,.79],[-.135,.947,.898],[.037,.992,.951],
   [.245,1.017,1],[.421,.991,.976],[.624,.911,.865],[.8,.742,.663],[.918,.51,.417],[.981,.275,.185],[1,.016,.029]]:
   rain?[[-.223,.715,.621],[-.183,.843,.801],[-.068,.947,.923],[.159,1,.998],[.339,.999,.994],
    [.572,.92,.908],[.742,.754,.748],[.893,.534,.488],[.974,.276,.25],[1,.018,.047]]:
   flat?[[-.218,.727,.564],[-.193,.899,.774],[-.111,.962,.891],[.131,.979,.969],[.426,.971,.991],
    [.678,.912,.904],[.818,.79,.779],[.912,.637,.532],[.98,.388,.236],[1,.022,.054]]:
   hercules?[[-.223,.683,.561],[-.182,.832,.809],[-.091,.928,.91],[.148,.989,.981],[.324,1,1],
    [.542,.94,.94],[.714,.813,.784],[.867,.592,.581],[.962,.297,.273],[1,.021,.044]]:
    [[-.217,.665,.54],[-.181,.843,.813],[-.084,.942,.923],[.13,round?1:.993,.992],
   [.385,tapered?.94:1,1],[.602,tapered?.821:.933,.918],[.77,tapered?.614:.81,.731],
   [.902,tapered?.41:.602,.494],[.979,tapered?.215:.328,.251],[1,.026,.041]];
  const back=profile.back||defaultback;
  function cover(s,u,v){
   const p=surface(s,u,v);
   return api.deform?.(b,'wing',p,u,v,s)||p
  }
  function surface(s,u,v){
   const [z,r,h]=spline(back,v),a=u*2.08,d=sin(a),k=cos(a);
   const x=W*r*d,furrow=exp(-u*62),groove=bell(u,.069,.011),edge=bell(u,.722,.051);
   const shoulder=bell(u,.52,.109)*bell(v,.271,.107);
   const ridge=focus?h*(.002+.0028*cos(31*u+.64*sin(v*PI)))*bell(u,.377,.279)*sin(PI*v):0;
   if(rhino){
    const crest=.014*bell(u,.19,.165)+.025*shoulder;
    const arc=k>0?pow(k,.994):k*.63;
    const flange=.014*bell(u,.75,.027)-.011*bell(u,.706,.014);
    return [s*(.002*r+x),.004+.009*sin(PI*v)+ridge+h*(Y*arc+crest+flange-.023*furrow-.005*groove),z+.009*v*furrow*r]
   }
   if(focus){
    const curve=k>0?pow(k,flat?.59:rain?.917:.81):k*.79;
    const relief=.019*shoulder+.011*edge-.008*bell(u,.684,.018)+.013*bell(u,.211,.15);
    return [s*(.002*r+x),.007+.013*sin(PI*v)+ridge+h*(Y*curve+relief-.017*furrow-.003*groove),z+.012*v*furrow*r]
   }
   return [s*(.002*r+x),.006+.016*sin(PI*v)+Y*h*(k>0?pow(k,.82):.82*k)
    +h*(.019*bell(u,.251,.16)-.012*furrow-.003*groove+.009*edge),z+.02*v*furrow*r]
  }
  rim.sweep(Array.from({length:27},(_,i)=>{
   const [,y,z]=cover(1,0,i/26);return [0,y-.012,z,.011]
  }),shade(belly,.37),8,42);
  for(const s of sides){
   plate.grid(focus?68:44,focus?58:45,(u,v)=>{
    const p=cover(s,u,v),level=(.45+.55*min(1,u*45))*(.52+.48*min(1,v*21))*(1-.55*max(0,(u-.694)/.306));
    const bend=rain?.093*sin(u*PI)*sin((v-.16)*TAU):0;
    const root=focus?1-.47*bell(v,.097,.066)-.49*bell(u,0,.061)*bell(v,.177,.103):1;
    return [p,shade('#ffffff',level*root),((s<0?0:1)+.002+.996*u+bend)/2,(p[2]+.225)/1.225]
   },s<0);
   for(const [u,r,col] of [[.006,.0042,shade(tint,.35)],[.721,.0061,mix(belly,bronze,.37)],[.778,.0056,shade(belly,.93)]]){
    const steps=28;
    const a=Array.from({length:steps+1},(_,i)=>[...cover(s,u,i/steps),r*sin(.111+i*2.9/steps)]);
    rim.sweep(a,col,7,max(40,steps))
   }
   for(let i=0;i<(velvet?2150:194);i++){
    const u=velvet?.87*rnd():.67+.31*rnd(),v=.047+.894*rnd(),p=cover(s,u,v);
    const l=.018+rnd()*(velvet?.034:.02);
    down.hair(p,[s*l*(.074+u*.61),(.35-u*.31)*l,l],velvet?'#e1ae68':'#a07a4a',velvet?.00188:.00126)
   }
   // Short backward-pointing hairs grow from the rolled edge.
   if(focus)withSeed(91+s,()=>{
    for(let i=0;i<249;i++){
     const u=.68+.088*rnd(),v=.12+.779*rnd(),p=cover(s,u,v),k=.013+.025*rnd();
     down.hair(p,[s*k*.72,k*(.59-rnd()),k],i%4?'#805532':'#c8a164',.00144)
    }
   })
  }
  // Round the inside of the collar, wing roots and neck. The membrane
  // bridges the gap between the upper plates and the segmented underside.
  const lining=mix(crown,belly,.6);
  const inner=[[-.775,.38,.036,.113],[-.68,.70,.057,.176],[-.57,.831,.081,.221],
   [-.39,.913,.086,.243],[-.225,.87,.08,.247],[-.174,.823,.08,.252],[-.083,.917,.092,.274],[.195,.956,.094,.29],
   [.41,.939,.07,.264],[.66,.845,.041,.204],[.82,.609,.015,.141],[.951,.28,.012,.051],[.99,.008,0,.012]];
  rim.grid(36,48,(u,t)=>{
   const [z,w,y,m]=spline(inner,t),a=u*TAU,k=cos(a);
   const upper=(z<-.18?P:W)*surface18.lining(sp,z,k);
   return [[upper*w*sin(a),y*(Y/.43)+k*(k>0?m*Y/.43:min(m,.2)),z],shade(lining,.45+.32*(1+k))]
  });
  rim.oval([0,.015,-.698],[H*.909,min(.189,hh*.87),.145],shade(crown,.37),26,15);
  // A narrow accordion of soft cuticle between the cheeks and pronotum.
  // Keep the leading row on the head and the last row on the shoulders.
  // Compression is local to the folds and never moves the rigid plates.
  function collarMembrane(){
   const hinge=new T.Group();hinge.name='cervical.fold';group.add(hinge);
   const skin=batch(hinge,'neck.membrane',material(.073,.614,{side:T.DoubleSide}));
   const rows=16,columns=28,origin=v3(),offset=v3(),anchor=head.position;
   const phase=azimuth*.24,vein=mix('#211a17','#765339',.04+.231*fresh);
   skin.grid(columns,rows,(u,t)=>{
    const a=u*TAU,k=cos(a),l=sin(a),lip=.5+.5*cos(t*TAU*4+.28*sin(a*3));
    const f=t*t*(3-2*t),pleat=lip*.009*sin(PI*t);
    const w=H*(.846-.052*sin(PI*t))*(1-f)+min(P*.663,H*1.11)*f;
    const x=l*(w+pleat),y=.004+k*((k>0?.64:.81)*hh*(1-f)+.143*f+pleat);
    const z=-.815+.207*t+.018*k+.007*sin(a*4+phase);
    return [[x,y,z],shade(vein,.19+.57*lip+.055*cos(8*a+phase))]
   });
   let rest;
   const last=new T.Quaternion();
   return ()=>{
    const mesh=hinge.children[0];if(!mesh)return;
    const pos=mesh.geometry.attributes.position;
    if(!rest){rest=pos.array.slice();pos.setUsage(T.DynamicDrawUsage)}
    if(last.angleTo(head.quaternion)<.001)return;
    last.copy(head.quaternion);
    for(let row=0;row<rows;row++){
     const v=1-row/rows,weight=v*v*(3-2*v);
     for(let j=0;j<=columns;j++){
      const i=row*(columns+1)+j;
      origin.fromArray(rest,i*3);
      offset.copy(origin).sub(anchor).applyQuaternion(last).add(anchor);
      origin.lerp(offset,weight);
      pos.setXYZ(i,origin.x,origin.y,origin.z)
     }
    }
    pos.needsUpdate=true
   }
  }
  const flexNeck=collarMembrane();
  // Folded lateral membranes link the thorax to the abdomen. Shorter
  // bellows below each sternite remain recessed beneath its curved lip.
  const membrane=mix(belly,'#a26740',.18+.168*fresh);
  for(const s of sides){
   ribs.grid(17,20,(u,t)=>{
    const angle=PI*(.053+.383*u),k=cos(angle),l=sin(angle);
    const fold=.5+.5*cos(4*TAU*t+.41*sin(4*angle));
    const radius=P*.859*(1-t)+W*.875*t+.015*fold-.014*sin(t*PI);
    return [[s*k*radius,-.006-l*(.171+.04*t+.012*fold),-.277+.191*t+.038*l*l],
     shade(membrane,.28+.72*fold)]
   },s<0);
   for(let j=5;j<=9;j++)ribs.grid(10,8,(u,v)=>{
    const a=.5+s*(.19+.295*u);
    const point=under(j,a,.028*(v-.5)),t=sin(PI*v);
    point[1]+=.003-.008*t;
    point[2]+=(v-.5)*.016;
    return [point,shade(membrane,.28+.461*t)]
   },s>0)
  }
  // Nest the scutellum between the elytral roots. Follow the same dorsal
  // profile as the two covers so the plate remains visible on a deep thorax.
  const scutum=(u,v)=>{
   const w=pow(1-.999*v,.763),x=(2*u-1)*(profile.scutumWidth||.108)*w;
   const [_,y,z]=cover(1,.053,(rhino?.114:.109)+.172*v);
   return [x,y-.002+w*(.013-.027*(2*u-1)**2),z]
  };
  rim.grid(18,12,(u,v)=>[scutum(u,v),mix(dark,profile.scutumColor||crown,.18+.63*sin(PI*u))]);
  rim.grid(18,12,(u,v)=>{
   const [x,y,z]=scutum(u,v);
   return [[x,y-.035*(1-v)*sin(PI*u),z],dark]
  },true);
  for(const s of [0,1]){
   rim.sweep(Array.from({length:15},(_,i)=>[...scutum(s,i/14),.005*(1-.74*i/14)]),shade(profile.scutumColor||crown,.53),7,18)
  }
  // The pronotal collar and broad cheek flanges are profiled separately.
  // Their narrow rolled edges throw small shadows onto the exposed membrane.
  const defaultshield=rhino?[[-.784,.494,.383],[-.754,.713,.622],[-.717,.822,.73],[-.63,.927,.936],[-.523,.987,1.048],
   [-.422,1.004,1.094],[-.307,.983,1.068],[-.222,.954,.989],[-.181,.901,.844],[-.146,.663,.411]]:
   flat?[[-.712,.74,.61],[-.679,.929,.783],[-.598,.987,.914],[-.431,1,.971],[-.337,.971,.969],[-.301,.931,.959],
    [-.273,.947,.947],[-.212,.896,.894],[-.181,.847,.801],[-.158,.727,.526]]:
   rain?[[-.736,.58,.548],[-.684,.774,.73],[-.597,.916,.894],[-.451,1,.994],[-.329,.987,.987],
    [-.211,.912,.923],[-.186,.776,.813],[-.16,.646,.54]]:
   hercules?[[-.755,.498,.513],[-.702,.714,.739],[-.614,.893,.93],[-.479,.978,1.038],[-.371,1,1.054],
    [-.235,.947,.977],[-.19,.881,.839],[-.159,.694,.511]]:
   [[-.715,.568,.53],[-.69,.76,.7],[-.605,.935,.893],[-.454,1,.975],[-.32,.974,.965],[-.228,.937,.904],[-.179,.86,.812],[-.157,.701,.487]];
  const defaultskull=flat&&male?[[-.362,.483,.484],[-.328,.784,.681],[-.281,.962,.881],[-.228,.997,1],[-.148,.934,1],
    [-.07,1,.939],[-.011,.986,.826],[.049,.773,.598],[.083,.604,.376]]:
   [[-.348,.371,.519],[-.329,.6,.71],[-.278,.826,.91],[-.218,.96,1],[-.146,.937,.983],[-.069,1,.923],[.014,.807,.76],[.079,.503,.514]];
  const skull=profile.skull||defaultskull,shield=profile.shield||defaultshield;
  function carina(ceph,u,v){
   const p=collar(ceph,u,v);
   return api.deform?.(b,ceph?'head':'thorax',p,u,v)||p
  }
  function collar(ceph,u,v){
   const [z,w,h]=spline(ceph?skull:shield,v),a=(u-.5)*PI*1.32,k=cos(a),l=sin(a);
   const x=(ceph?H:P)*w*l,r=abs(l),t=ceph?hh:Y;
   const lip=bell(r,.977,.033),dimple=bell(r,.58,.137)*bell(v,.431,.249);
   if(rhino){
    const fold=bell(r,.777,.11)*bell(v,.354,.211);
    const arc=k<0?.63*k:pow(k,ceph?.66:.846);
    const base=ceph?.012:.021;
    const boss=ceph?.023*bell(v,.38,.23)*bell(r,.32,.21):
     .056*bell(v,.29,.19)*bell(r,.35,.27)-.021*fold-.021*dimple;
    const roll=.009*bell(r,.955,.027)-.012*bell(r,.92,.023);
    const saddle=ceph||!male?0:.038*bell(v,.29,.22)*bell(r,.451,.107);
    return [x,base+t*h*arc+boss+roll-saddle,z-(ceph?.026:.06)*r*r*bell(v,.258,.19)+(ceph?.007:.031)*bell(v,.106,.123)*bell(r,0,.44)]
   }
   if(focus){
    const arc=k<0?.73*k:pow(k,flat?.419:ceph?.59:.76);
    const edge=bell(r,.918,.044)-.67*bell(r,.857,.049);
    const brow=ceph?.033*bell(v,.34,.22)*bell(r,.61,.235)-.024*bell(v,.29,.191)*bell(r,0,.291):0;
    const collar=ceph?0:.023*bell(v,.139,.117)*bell(r,.785,.195)+.015*bell(v,.884,.071)*bell(r,0,.53);
    const fold=hercules&&!ceph&&male?.045*bell(v,.383,.252)*bell(r,.483,.135):0;
    const bend=ceph?-.049*bell(v,.209,.207)*bell(r,.86,.29):-.058*r*r*bell(v,.141,.167)+.02*bell(v,.15,.099)*bell(r,0,.441);
    const center=flat?.009*bell(r,0,.036)*sin(PI*v):0;
    return [x,t*h*arc+(ceph?0:.019)+brow+collar+.012*lip+.012*edge-.016*dimple-center-fold,z+bend]
   }
   const up=k<0?.79*k:pow(k,ceph?.55:.69);
   const y=t*h*(up+lip*.071-dimple*.093)-.005+(ceph?0:.023);
   return [x,y,z-(ceph?.029:.06)*r*r*bell(v,.21,.18)+(ceph?.012:-.005)*cos(4*PI*u)]
  }
  for(const ceph of [false,true]){
   const owner=ceph?hd:rim,material=ceph?face:thorax,dust=ceph?beard:down;
   material.grid(focus?80:48,focus?48:28,(u,v)=>{
    const light=max(.32,min(1,1.4-3.2*abs(u-.5)**3*4))*(.54+.46*min(1,v*13,(1-v)*17));
    const root=focus?1-.41*bell(v,.049,.078)-.38*bell(v,.918,.061):1;
    const bend=rain?.083*sin(2*PI*u)*sin(PI*v):0;
    return [carina(ceph,u,v),shade('#fff',light*root),u+bend,v]
   });
   // Rolled front and back edges descend to the inner liner. Without these
   // returns the collar is an open visor when seen from the front.
   for(const end of [0,1])owner.grid(48,8,(u,v)=>{
    const [x,y,z]=carina(ceph,u,end),t=v*v*(3-2*v);
    return [[x*(1-.24*t),y*(1-.9*t)-.071*t,z+(end?-1:1)*(.073*t-.008*sin(v*PI))],shade(crown,.66-.47*t)]
   },end===0);
   for(const s of sides){
    const points=Array.from({length:12},(_,i)=>[...carina(ceph,.5+s*.329,i/11),.003+.009*sin(i*PI/11)]);
    owner.sweep(points,mix(belly,crown,.31),8,27,.73);
    for(let j=0;j<(velvet&&!ceph?800:68);j++){
     const u=.5+s*((velvet&&!ceph?0:.28)+rnd()*(velvet&&!ceph?.35:.12));
     dust.hair(carina(ceph,u,.075+.85*rnd()),[s*(.007+.022*rnd()),.006+.013*rnd(),.016+rnd()*.018],velvet?'#cb9b59':'#bd9c6a')
    }
   }
   for(const v of [.06,.922]){
    const points=Array.from({length:19},(_,i)=>[...carina(ceph,.171+i*.658/18,v),.006]);
    owner.sweep(points,shade(crown,.796),8,34,.78)
   }
  }
  hd.oval([0,-.025,-.123],[H*.92,hh*.819,.224],belly,22,12);
  hd.oval([0,-.039,-.267],[H*.76,hh*.62,.101],dark,16,10);
  if(focus){
   // Flattened, bilobed clypeal rim above the mouthparts.
   const lip=(u,v)=>{
    const f=2*u-1,l=abs(f),point=bell(l,.74,.19);
    const x=f*H*(flat?.372:.453)*(1-.12*v);
    return [x,.047+hh*.404*(1-v)-.021*f*f+.012*point*sin(v*PI),-.319-v*(.072+.024*point-.026*l)]
   };
   hd.grid(36,11,(u,v)=>[lip(u,v),mix(crown,dark,.64*v)],true);
   hd.grid(36,6,(u,v)=>{
    const [x,y,z]=lip(u,1);
    return [[x,y-.055*v,z+.038*v**2],shade(cuticle,1-.55*v)]
   },true);
   hd.sweep(Array.from({length:23},(_,i)=>[...lip(i/22,1),.004+.004*sin(PI*i/22)]),shade(cuticle,1.23),8,37)
  }else hd.oval([0,.004,-.342],[H*.397,hh*.355,.063],shade(crown,.71),18,10);
  // Sutures of the gula behind the mouth, with short sensory bristles.
  for(const s of sides){
   const lip=[[.27,.051,.051],[.38,-.006,.073],[.47,-.136,.079],[.35,-.224,.064],[.18,-.292,.039]];
   for(const delta of [0,.009]){
    hd.sweep(lip.map(([x,z,r])=>{
     const k=sqrt(max(.01,1-((z+.123)/.224)**2-(x/.92)**2));
     return [s*(H*x+delta),-.025-hh*.819*k,z,r*.101]
    }),delta?rimTone:deep,7,20)
   }
   for(let i=0;i<72;i++){
    const x=.12+.63*rnd(),z=-.27+rnd()*.263,k=sqrt(max(.01,1-((z+.123)/.224)**2-(x/.92)**2));
    beard.hair([s*H*x,-.025-hh*.819*k,z],[s*.009,-.009-rnd()*.009,-.009-.014*rnd()],amber,.0014)
   }
  }
  const sensoria=sensory18.create({T,b,sp,male,H,hh,head,batch,material,hd,beard,shade,mix,cuticle,crown,bronze,antenna,focus,isStag});
  const jawLengths=lucanid17.lengths;
  let reach=isStag&&male?jawLengths[sp]*(1+d*.202):sp==='tiger'?.282:isStag?.173:.088;
  for(const s of sides){
   hd.oval([s*antenna[0],antenna[1],antenna[2]],[.043,.042,.048],cuticle);
   const hinge=new T.Group();head.add(hinge);hinge.name='mandible'+s;
   const long=isStag&&male,tiger=sp==='tiger',hook=long||tiger;
   const bx=H*(hook?.581:.409),by=hook?-.012:-.04;
   hinge.position.set(s*bx,by,-.287);
   const jaw=batch(hinge,'mandible.chitin',material(rain?.49:.33,(rain?.251:.32)+wear*.055,{bumpMap:headMat.bumpMap,bumpScale:.00089})),brush=batch(hinge,'mandible.setae',hairs());
   jaws.push([hinge,s]);const L=reach+.057,R=hook?min(H*.293,.058+L*.061)*(flat?1.236:1):.053;
   const tip=sp==='rain'?.147:sp==='metal'?.108:hook?.044:.009;
   const arc=sp==='saw'||sp==='elk'?.145:sp==='rain'?.091:long?.063:.025;
   const ctl=flat&&long?[[0,.0,.044,R*.962],[arc*.52,.013,-L*.156,R],[arc,.017,-L*.344,R*.86],
    [arc*.903,.013,-L*.604,R*.728],[arc*.362,.018,-L*.84,R*.549],
    [-bx*.335,.024,-L*.97,R*.337],[-bx+.009,tip,-L,.0006]]:
    [[0,.0,.035,R*.92],[arc*.63,.018,-L*.159,R],[arc,.026,-L*.35,R*.788],
    [arc*.83,tip*.179,-L*.588,R*.55],[arc*.17,tip*.338,-L*.812,R*.444],
    [-bx*.516,tip*.651,-L*.965,R*.265],[-bx+.009,tip,-L,.0006]];
   if(rain&&long){
    ctl[1][1]=.004;ctl[2][1]=.011;ctl[3][1]=.052;ctl[4][1]=.107;ctl[5][1]=.135;
    ctl[5][2]=-.987*L;ctl[5][3]=R*.367
   }
   if(!hook)for(let i=1;i<ctl.length;i++){ctl[i][1]-=.021*i/6;ctl[i][0]*=.845}
   const mandible={b,sp,s,L,R,bx,tip,arc,ctl,jaw,brush,rnd,shade,mix,cuticle,spline};
   if(long)api.jaw?.(mandible);
   const points=ctl.map(([x,y,z,r],j)=>[x*s,y,z,j===ctl.length-1?r+R*.053*wear:r]);
   const keratin=api.keratin?.(b,cuticle,h)??(rain?mix(cuticle,crown,.32):flat?'#181615':cuticle);
   jaw.sweep(points,(u,v)=>{
    const strip=.5+.5*cos(5*TAU*u),tip=v**4*(.117+wear*.27),base=rainbow?mix(keratin,'#923626',.366*strip):keratin;
    const polished=tip*(1+(.78*old+.37*rub)*(.7+.3*cos(3*TAU*u+azimuth)));
    return mix(mix(base,'#a06b3f',.19*fresh),'#ad7851',.009+polished+(flat?.018:.052)*strip)
   },focus?26:20,focus?46:34,flat?.664:.762);
   for(const offset of [-.53,.42]){
    const ridge=Array.from({length:14},(_,i)=>{
     const t=.091+i*.057,[x,y,z,r]=spline(points,t);
     return [x+s*r*offset,y+r*(.652-.063*offset),z,.11*r*sin(PI*i/13)]
    });
    jaw.sweep(ridge,shade(keratin,1.32),6,22,.78)
   }
   jaw.oval([0,0,.002],[R*1.04,R*.76,R],shade(keratin,.79),15,9);
   if(!long||!api.teeth?.({...mandible,points,keratin})){
   const teeth=hook?({rain:3,flat:d<-.4?5:7,saw:8,metal:8,giraffe:10,miyama:5,elk:4,gold:3}[sp]||3):2;
   for(let i=0;i<teeth;i++){
    const t=flat&&long?[.202,.332,.431,.512,.582,.669,.733][i]:.237+(hook?.442:.524)*(i+.03*rnd())/max(1,teeth-1);
    const [x,y,z,r]=spline(points,t),strong=sp==='flat'&&i===1||sp==='rain'&&i===0||sp==='elk'&&i===1;
    const span=strong?.138:hook?.04+.03*rnd():.022;
    const w=min(strong?.063:.034,strong?L*.111:L*.297/teeth,r*.823),q=abs(x+s*bx);
    const offset=min(q*.879,r+span);
    jaw.sweep([[x-s*r*.22,y,z,w*1.07],[x-s*r*.87,y-.003,z-w*.24,w],[x-s*offset,y+.01,z-w*(strong?.93:1.73),.0006]],
     (u,v)=>mix(keratin,'#936139',v**3*(.103+.293*wear)),strong?14:9,strong?10:6,.795)
   }
   if(long&&(sp==='rain'||sp==='elk'||sp==='miyama'||sp==='metal')){
    const [x,y,z,r]=spline(points,.752);
    jaw.sweep([[x,y,z,r*.782],[x-s*r*.838,y+.023,z-.009,r*.659],[x-s*(rain?.087:.064),y+.052,z-.019,.0008]],keratin,12,10)
   }
   }
   for(let i=0;i<(long?75:24);i++){
    const [x,y,z,r]=spline(points,.137+rnd()*.59);
    brush.hair([x-s*r*.878,y+r*.277,z],[-s*(.012+rnd()*.028),rnd()*.012,-.011-rnd()*.012],'#c18f56',.0013)
   }
  }
  // Cephalic horns follow the head. Thoracic horns stay fixed to the
  // pronotum, maintaining a changing pincer gap on Hercules beetles.
  if(horn){
   const bodyHorn=rhino?null:batch(group,'thoracic.horns',material(.261,.239+.068*wear,{bumpMap:headMat.bumpMap,bumpScale:.00056}));
   const K=1+d*.153,base=sp==='fork'?'#9e4220':hercules?'#151110':'#241d1c';
   function spine(part,points){
    const p=points.map(([x,y,z,r],j)=>{
     const Z=z< -1?-1+(z+1)*K:z;
     if(j===points.length-1&&r<.005)r+=wear*.0037;
     reach=max(reach,-1-Z);return [x,y-(part===hd?.012:0),Z+(part===hd?.66:0),r]
    });
    const stem=mix(base,'#b77339',.18*fresh),long=points.length>=5;
    const atlas=sp==='atlas',thoracic=part===bodyHorn;
    const shoulder=mix(atlas?'#373d27':hercules?'#181615':base,'#c48444',fresh*.14);
    const keel=long&&(atlas||hercules)?(a,v)=>{
     const root=bell(v,.165,.18),blade=bell(v,.65,.34);
     const crest=pow(max(0,sin(a)),8);
     return 1+root*((thoracic?.24:.12)+.053*cos(4*a))+
      .077*blade*cos(3*a+.04*sin(8*v))+crest*(thoracic?.087:.054)*sin(PI*v)
    }:null;
    part.sweep(p,(u,v)=>{
     const edge=.5+.5*cos(TAU*3*u+.41*sin(8*v)),strip=.5+.5*cos(18*TAU*u+1.6*v);
     const polish=(.099+.38*wear+.23*old)*v**(7-2*wear);
     const tone=mix(keel?mix(shoulder,stem,min(1,v*2.38)):stem,'#895731',.012+.061*edge**3+.016*strip+polish*(.71+.29*edge));
     return keel?shade(tone,.86+.19*strip+.12*edge):tone
    },long?36:16,max(9,6*(p.length-1)),.866,keel)
   }
   if(sp==='rhino'){
    // A thick upswept shaft, two broad diverging branches and four short
    // terminal prongs. Only the cephalic horn rotates with the head.
    const ker=[],chest=[];
    const taper=1+.104*d,shaft=(part,stations)=>{
     const line=stations.map(([x,y,z,r])=>{
      if(part===ker){
       z=-.87+(z+.87)*taper;
       y=.117+(y-.117)*(1+.061*d);reach=max(reach,-1-z);
       return [x,y-.012,z+.66,r*(1+.054*d)]
      }
      return [x,y,z,r]
     });
     const target=part===ker?ker:chest;
     const samples=4*(line.length-1);
     target.push(Array.from({length:samples+1},(_,i)=>spline(line,i/samples)))
    };
    shaft(ker,[[0,.094,-.834,.166],[0,.215,-.888,.165],[0,.339,-.983,.121],
     [0,.411,-1.123,.098],[0,.472,-1.303,.085],[0,.543,-1.471,.083],[0,.637,-1.617,.102],[0,.688,-1.677,.083],[0,.707,-1.694,.018]],.875);
    shaft(bodyHorn,[[0,.29,-.491,.196],[0,.441,-.581,.172],[0,.564,-.676,.128],[0,.655,-.817,.079],[0,.676,-.895,.064],[0,.684,-.929,.013]],.784);
    for(const s of sides){
     shaft(ker,[[s*.018,.613,-1.59,.087],[s*.092,.672,-1.657,.081],[s*.169,.721,-1.727,.066],
      [s*.223,.781,-1.793,.049],[s*.264,.834,-1.867,.025],[s*.267,.844,-1.883,.0015]],.764);
     shaft(ker,[[s*.137,.712,-1.697,.053],[s*.14,.769,-1.782,.047],[s*.106,.823,-1.861,.029],[s*.074,.853,-1.908,.008],[s*.071,.854,-1.911,.001]],.752);
     shaft(bodyHorn,[[s*.015,.659,-.85,.066],[s*.057,.677,-.917,.047],[s*.093,.687,-.971,.031],[s*.103,.704,-1.029,.003]],.71);
    }
    horn15.solid(T,ker,head,'cephalic.fork',.013086,{...life,d});
    horn15.solid(T,chest,group,'thoracic.horns',.013,life);
   }else if(sp==='herc'){
    const L=.729,tip=.217;
    spine(hd,[[0,.044,-.87,.128],[0,.094,-1.08,.089],[0,.081,-1-L*.561,.063],[0,tip*.68,-1-L*.891,.041],[0,tip,-1-L,.001]]);
    spine(hd,[[0,.07,-1.28,.041],[0,.124,-1.33,.024],[0,.166,-1.325,.001]]);
     const top=[[0,.218,-.454,.173],[0,.399,-.698,.145],[0,.438,-.917,.107],
      [0,.438,-1.145,.097],[0,.418,-1.397,.084],[0,.391,-1.57,.067],[0,.292,-1.832,.049],[0,.167,-1.987,.0007]];
     spine(bodyHorn,top);
     if(hercules){
      for(const side of sides)spine(bodyHorn,[[side*.061,.436,-1.091,.047],[side*.106,.428,-1.157,.03],[side*.116,.418,-1.238,.001]]);
      spine(hd,[[0,.12,-1.536,.034],[0,.169,-1.56,.021],[0,.204,-1.552,.001]])
     }
     for(let n=0;n<(hercules?1510:310);n++){
      let [x,y,z,r]=spline(top,.241+.645*rnd());z=z<-1?-1+(z+1)*K:z;
      const f=rnd()-.5,length=.035+.049*rnd(),fan=r*1.37*f;
      down.hair([x+fan,y-r*.791*sqrt(1-(fan/r)**2),z],[f*.052,-length,-.019-.022*rnd()],
       n%4?'#bf8040':'#e9bd73',.0017+.0014*rnd())
     }
   }else api.horns({sp,hd,bodyHorn,spine,K,down,rnd})
  }
  withSeed(1217,()=>api.detail?.({T,b,sp,male,W,H,P,Y,hh,group,head,batch,material,hd,down,beard,rim,ribs,cover,carina,shade,mix,tint,crown,dark,belly,rnd,spline,bell}));
  batches.forEach(f=>f());
  if(scars.length)abrade(T,group,scars);
  function update(t=0,pose='rest',phase=0,held=false){
   const p=TAU*phase,quiet=pose==='rest',sniff=pose==='sniff',dig=pose==='dig',swim=pose==='swim';
   const squeeze=pose==='squeeze',climb=pose==='climb',cycle=quiet?sin(t*1.73):sin(p);
   const q=held?.31:1;
   head.rotation.x=q*(dig?-.206+.142*cycle:sniff?.121+.074*sin(t*3.713):squeeze?-.078:climb?.118+.031*cycle:quiet?-.044+.011*cycle:.026*cycle);
   head.rotation.y=q*(sniff?.128*sin(t*2.73):quiet?.008*cycle:swim?.038*cos(p):.027*cycle);
   head.rotation.z=q*(sniff?.033*cos(t*3.1):quiet?0:.014*sin(p+.72));
   for(const [node,s] of jaws){
    const gape=held?.069:sniff?.125+.063*sin(t*4.09):dig?.127+.082*cos(2*p+.78):quiet?.009+.006*cycle:swim||squeeze?.005:.061+.027*sin(p+.51);
    node.rotation.y=-s*gape*(isStag&&male?1:.67);node.rotation.x=.012*cycle*q
   }
   flexNeck();sensoria.update(t,pose,phase,held)
  }
  update();
  return {group,head,antenna,update,width:W,length:2+reach,jaws,condition:life,proportion,
   eye:v3(...sensoria.eye),patch:v3(...cover(-1,.316,.477))}
 }
 // Historical saves have no impact locations. Only successful contact
 // records from played matches can change the individual surface.
 const sites={jaw:'大颚',horn:'头角',chest:'胸角',shell:'甲壳',head:'头部'};
 function marks(b){
  return Array.isArray(b.scars17)?b.scars17.slice(-6).filter(a=>a&&Object.hasOwn(sites,a.part)&&
   [a.x,a.y,a.z,a.load].every(v=>Number.isFinite(v)&&Math.abs(v)<=4)):[]
 }
 function markName(m){return sites[m.part]+(m.x<-.04?'左侧':m.x>.04?'右侧':'中部')}
 function record(b,history){
  const hit=history.reduce((best,{physics:p})=>p.strike&&p.high>(best?.high||0)?p:best,null);
  if(!hit||hit.high<14)return '';
  const spot={...hit.strike[0],load:min(1,hit.high/76)};
  b.scars17=marks(b).slice(-5).concat(spot);
  return ' · '+markName(spot)+'留下擦痕'
 }
 function abrade(T,group,marks){
  group.updateMatrixWorld(true);
  const point=new T.Vector3(),impact=new T.Vector3(),target=new T.Vector3();
  const names={jaw:/mandible\.chitin/,horn:/cephalic|head\.ridges|horn/,chest:/thoracic|pronotum/,head:/^head$|head\.ridges/,shell:/elytra|pronotum|ventral\.plates/};
  for(const m of marks){
   impact.set(m.x,m.y,m.z);
   let mesh,best=Infinity;
   group.traverse(o=>{
    if(!o.isMesh||!names[m.part].test(o.name)||!o.geometry.attributes.color)return;
    const attr=o.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
     point.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
     const d=point.distanceToSquared(impact);
     if(d<best){best=d;mesh=o;target.copy(point)}
    }
   });
   if(!mesh||best>.21)continue;
   const {position,color}=mesh.geometry.attributes;
   const size=.034+.048*m.load;
   // A narrow polished ridge and darker groove follow the nearest surface.
   // Vertex colours leave the watertight silhouette and collisions untouched.
   for(let i=0;i<position.count;i++){
    point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld).sub(target);
    const u=point.x*.68+point.y*.67+point.z*.3;
    const q=(point.lengthSq()+5*u*u)/(size*size);
    if(q>=1)continue;
    const k=(1-q)**2*.91,c=u<-.002?.061:1.21;
    color.setXYZ(i,color.getX(i)*(1-k)+c*k,color.getY(i)*(1-k)+c*.65*k,color.getZ(i)*(1-k)+c*.35*k)
   }
   mesh.userData.scuffs=(mesh.userData.scuffs||0)+1
  }
 }
 return {create,measure,condition,marks,record,markName}
})();
