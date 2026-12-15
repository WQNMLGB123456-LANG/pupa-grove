// Six local dioramas. World up is +Y. Keep the whole combat strip at Y=0.
// Decorative geometry is merged by material, including the plants and rock piles.
const ringart15=(()=>{
 const {PI,abs,sin,cos,min,max,sqrt,floor,pow}=Math,tau=2*PI;
 // Backdrop, sun, floor, edge, foliage, motes. These are sRGB colours.
 const palette=[
  ['#132e29','#6c8d46','#dfe29b','#fff2b2','#995d33','#593722','#80a235','#ffeca8'],
  ['#0c2e31','#3a7a74','#9ccab8','#d2fcf5','#4b6a70','#344d46','#659f44','#d4fbfa'],
  ['#300f17','#ae3418','#f19c38','#ffe4a1','#994829','#462515','#e6440a','#ffb842'],
  ['#0e1c36','#345487','#79add3','#d9f6ff','#3b70a5','#396584','#8ae2fa','#d0fdff'],
  ['#0a0b26','#37326c','#7a539e','#a4ffe6','#413854','#272045','#3ba99c','#88ffea'],
  ['#6c3523','#e07538','#f6b35b','#fff0b4','#c17b39','#8f522a','#ce962b','#ffd993']
 ];
 function create(T,venueIndex=0){
  const i=palette[venueIndex]?Number(venueIndex):0;
  const oak=i===0,falls=i===1,fire=i===2,ice=i===3,spore=i===4,sand=i===5;
  const [deep,mid,haze,sun,bed,base,leaf,glint]=palette[i];
  const group=new T.Group();group.name='Ring '+i;
  let seed=15241771+i*310577;
  function rnd(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
  const r=(a,b)=>a+rnd()*(b-a),pick=a=>a[floor(rnd()*a.length)];
  const C=(c,f=1)=>new T.Color(c).multiplyScalar(f);
  function paper(w,h=w){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   return c.getContext('2d')
  }
  function image(g){
   const m=new T.CanvasTexture(g.canvas);
   m.colorSpace=T.SRGBColorSpace;return m
  }
  function fill(g,color){
   g.fillStyle=color;g.fillRect(0,0,g.canvas.width,g.canvas.height)
  }
  function spots(grad,stops){
   stops.forEach((c,k)=>grad.addColorStop(k/(stops.length-1),c));return grad
  }
  function bloom(g,x,y,radius,hue){
   const grad=g.createRadialGradient(x,y,0,x,y,radius);
   grad.addColorStop(0,hue);grad.addColorStop(1,hue.slice(0,7)+'00');g.fillStyle=grad;
   g.fillRect(x-radius,y-radius,radius*2,radius*2)
  }
  function disk(g,x,y,rad,color){
   g.beginPath();g.arc(x,y,rad,0,tau);g.fillStyle=color;g.fill()
  }
  function line(g,xy,width,col,cap='round'){
   g.beginPath();g.moveTo(xy[0],xy[1]);
   for(let j=2;j<xy.length;j+=2)g.lineTo(xy[j],xy[j+1]);
   g.lineWidth=width;g.lineJoin='round';g.lineCap=cap;g.strokeStyle=col;g.stroke()
  }
  // Interpolate individual noise octaves in Canvas rather than calculating a
  // large multi-octave noise field for each new match on a phone.
  function grit(g,layers){
   g.save();g.globalCompositeOperation='overlay';
   for(const [size,alpha,ratio=1] of layers){
    const h=max(1,floor(size*ratio)),p=paper(size,h),im=p.createImageData(size,h),d=im.data;
    for(let n=0;n<d.length;n+=4){d[n]=d[n+1]=d[n+2]=rnd()*255;d[n+3]=255}
    p.putImageData(im,0,0);g.globalAlpha=alpha;
    g.drawImage(p.canvas,0,0,g.canvas.width,g.canvas.height)
   }
   g.restore()
  }
  function distance(){
   const W=960,H=420,g=paper(W,H),f=paper(W,H);
   const sx=fire||ice?676:291,sy=64;
   fill(g,spots(g.createLinearGradient(0,0,0,H*.77),[ice?deep:haze,ice?haze:mid,deep]));
   if(sand||ice){
    bloom(g,sx,sy,149,sun);
    disk(g,sx,sy,ice?29:52,sun);
    for(let l=0;l<5;l++){
     const offset=1.2+l*3.4;
     g.beginPath();g.moveTo(-5,H);
     for(let x=0;x<=W+6;x+=4){
      let y=84+l*38+24*sin(x*.012+offset)+17*sin(x*.0192+offset);
      if(ice)y+=17*sin(.060*x+offset)+r(-4,4);
      g.lineTo(x,y)
     }
     g.lineTo(W,H);g.closePath();g.fillStyle=spots(g.createLinearGradient(0,69+l*38,0,210+l*38),
      [l===0?haze:l%2?mid:deep,l<3?haze:mid]);g.fill()
    }
    if(sand)for(const [X,h] of [[803,80],[892,121],[122,90],[158,56]]){
     const x=X+h*.16,Z=151-h;
     line(g,[X,173,X+.01*h,142,X+.06*h,99,x,Z],h*.065,'#57231899');
     for(let n=0;n<10;n++){
      const w=h*r(.16,.59)*(n%2?1:-1),a=r(.1,.53)*h;
      for(let k=0;k<45;k++){
       const t=k/45,j=x+w*t,l=Z-a*t*(1-t)*2.4+.12*t*h;
       line(g,[j,l,j+w*.16,l+r(.045,.16)*h*sin(t*PI)],1.47,'#6326219c')
      }
     }
    }
    if(ice)for(let k=0;k<135;k++){
     const x=r(0,W),y=r(145,225),height=r(29,102);
     g.fillStyle=pick([deep,'#21365a','#142f4a']);
     for(let n=0;n<4;n++){
      const b=y-n*.18*height,w=.15*height*(1-n*.17);
      g.beginPath();g.moveTo(x-w,b);g.lineTo(x,b-height*.44);g.lineTo(x+w,b);g.fill()
     }
    }
   }else{
    for(let l=0;l<3;l++){
     const dark=l===0?mid:deep;
     g.globalAlpha=.44+.2*l;
     for(let k=0;k<19;k++){
      const x=r(-120,W+120),width=r(7,28)+l*5,lean=r(-60,60);
      if(abs(x-sx)<69+53*l)continue;
      line(g,[x+lean,-30,x+lean*.38,113,x,264],width,dark);
      const y=r(30,97);
      line(g,[x+lean*.38,y+32,x+r(-92,92),0],width*.37,dark)
     }
     for(let k=0;k<54;k++){
      const x=r(0,W),y=r(-20,280),col=pick([dark,mid,leaf,haze]);
      if(abs(x-sx)<108)continue;
      for(let n=0;n<12;n++)disk(g,x+r(-44,44),y+r(-33,33),r(2,18),col+'99')
     }
    }
    g.globalAlpha=1;
    if(falls){
     for(const [x,w] of [[135,66],[231,43],[280,88],[712,39],[770,71]]){
      for(let k=0;k<w;k++){
       const a=x+r(0,w);
       line(g,[a,-3,a+5,105,a+r(0,24),r(165,207)],r(1,6),pick(['#b8ffef70','#51888968','#e8ffff74']))
      }
      bloom(g,x+w*.5,184,w*1.88,'#e0ffffb9');
      for(let j=0;j<21;j++){
       const a=x+r(0,w),y=r(-35,105);
       line(g,[a,y,a+r(-3,4),y+41,a+r(1,7),y+95],r(.5,4),j%2?'#275a699a':'#faffffad')
      }
     }
    }
    // Sun shafts deliberately sit behind the out-of-focus canopy.
    if(!spore)for(let k=0;k<12;k++){
     const x=r(-142,142),w=r(8,60);
     g.beginPath();g.moveTo(sx+x,-40);g.lineTo(sx+x+w,-40);
     g.lineTo(sx+2*x+1.74*w+192,285);g.lineTo(sx+2*x+192,285);
     g.fillStyle=sun+'21';g.fill()
    }
    bloom(g,sx,sy,251,sun+(spore?'45':'cb'))
   }
   // Two focal distances soften the silhouettes, while the points of light
   // keep a circular aperture. The gradient still works without Canvas filters.
   f.filter=falls?'blur(3px)':sand||ice?'blur(4px)':'blur(7px)';f.drawImage(g.canvas,-20,-12,W+40,H+24);f.filter='none';
   // A second, closer depth plane: overhanging pinnate leaves at the edges.
   if(oak||falls||fire||spore){
    const state=seed;
    g.clearRect(0,0,W,H);
    for(let k=0;k<12;k++){
     const side=k%2,origin=side?W+13:-11,dx=(side?-1:1)*r(102,260),lift=r(-50,80),sy=r(28,280);
     const col=pick([deep,leaf,mid])+'8c';
     for(let j=0;j<18;j++){
      const t=j/18,x=origin+dx*t,y=sy+lift*t-42*sin(t*PI);
      const len=(1-.63*t)*sin(t*PI)*r(32,54);
      for(const dir of [-1,1]){
       const a=(side?-1:1)*len*.59,b=dir*len+.2*lift*t;
       g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+a*.5-12,y+b*.34,x+a,y+b);
       g.quadraticCurveTo(x+a*.5+12,y+b*.47,x,y);g.fillStyle=col;g.fill()
      }
     }
    }
    f.filter='blur(4px)';f.drawImage(g.canvas,0,0);f.filter='none';seed=state
   }
   f.globalCompositeOperation='screen';
   for(let k=0;k<(sand?40:132);k++){
    const x=r(0,W),y=r(-4,201),radius=r(2,19);
    const tone=pick([sun,haze,spore?'#43eed9':sun]);
    disk(f,x,y,radius,tone+pick(['1f','13','24','0e','0a']));
    bloom(f,x,y,radius*1.44,tone+'21')
   }
   f.globalCompositeOperation='source-over';
   fill(f,spots(f.createLinearGradient(0,30,0,247),[deep+'08',deep+'54',deep+'ed']));
   fill(f,spots(f.createRadialGradient(466,85,99,466,110,520),[deep+'00',deep+'25','#02100994']));
   // Frame the horn tips against the lit middle of the clearing.
   f.save();f.translate(W*.48,H*.306);f.scale(1,.53);
   bloom(f,0,0,202,sun+(spore?'29':'3b'));f.restore();
   if(spore){
    bloom(f,98,143,78,'#78fbd33f');bloom(f,864,113,78,'#c795ff47')
   }
   return image(f)
  }
  function growth(g,n){
   // Ray flecks and heartwood eccentricity: growth is not concentric with the cut.
   const cx=n*(oak?.436:.52),cy=n*.473;
   const veins=[];
   const at=(angle,radius)=>{
    const v=angle,f=.59+radius*.0018;
    const u=radius+f*(9*sin(3*v+.004*radius)+4.3*sin(11*v)+2.18*sin(22*v-.009*radius)+1.22*sin(52*v)+r(-.75,.75));
    return [cx+u*cos(v),cy+u*sin(v)]
   };
   bloom(g,cx,cy,n*.39,fire?'#3b0e099d':'#53291685');
   for(let d=7;d<n*.62;d+=r(6.2,16)){
    const xy=[],rim=[],tint=[],count=max(24,floor(d*.98)),a=r(0,tau);
    for(let k=0;k<=count;k++){
     const v=a+k*tau/count;
     xy.push(...at(v,d));rim.push(...at(v,d-1.5));tint.push(...at(v,d-4.3))
    }
    veins.push([xy,rim]);
    line(g,tint,r(3,10),'#ffc4802f');
    line(g,rim,r(.55,2.2),'#ffe5b656');
    line(g,xy,r(1.1,3.41),pick(['#2d0c065a','#4b280c81','#321a0c70']));
    line(g,xy,.84,'#25171055')
   }
   for(let k=0;k<2900;k++){
    const a=r(0,tau),d=r(1,485),m=r(2,32);
    line(g,[cx+d*cos(a),cy+d*sin(a),cx+(d+m)*cos(a),cy+(d+m)*sin(a)],
      r(.46,1.66),pick(['#ffe7bb61','#3b1c124a','#2f140b38','#47251156']))
   }
   for(let k=0;k<270;k++){
    const x=r(30,n-30),y=r(0,n);
    line(g,[x,y,x+r(13,175),y+r(-2,1)],r(.6,1.5),'#fff3d82b')
   }
   return ()=>{
    // Thin, interrupted latewood streaks remain legible beneath cast light.
    const state=seed;
    for(const [xy,rim] of veins){
     const density=r(1.31,2.59);
     line(g,xy,density,'#48200b52');line(g,rim,1.25,'#f4b06552');
     for(let j=0;j<xy.length;j+=2*floor(r(2,17))){
      const x=xy[j],y=xy[j+1],p=floor(r(2,11));
      if(j+p*2>xy.length)break;
      line(g,xy.slice(j,j+p*2),r(.5,2.72),'#311c145d');
      g.fillStyle='#270c0666';g.fillRect(x,y,r(1.24,2.7),r(.84,2.36))
     }
    }
    for(let k=0;k<1260;k++){
     const a=r(0,tau),d=r(1,n*.48),m=r(.3,8);
     line(g,[cx+d*cos(a),cy+d*sin(a),cx+(d+m)*cos(a),cy+(d+m)*sin(a)],
      r(.6,2),pick(['#ffe5b25c','#390d0770','#41231a55']))
    }
    seed=state
   }
  }
  function fractured(g,n){
   const wood=oak||fire;
   const count=ice?18:wood?23:13;
   for(let j=0;j<count;j++){
    let a=j*tau/count+r(-.11,.11);
    const len=(wood?(j%5===0?r(.23,.35):r(.035,.16)):r(.09,.55))*n;
    const weight=(wood?3.14:1.67)*len/n+.2;
    let x=n*(.5+cos(a)*.49),y=n*(.5+sin(a)*.49);
    const light=ice?'#f0ffffc1':'#ffe8ae9c';
    const dark=ice?'#124687af':wood?'#210d09c4':'#10152495';
    let b=a;
    for(let d=0;d<len;){
     const t=1-d/len,w=weight*(.34+4*t)*(wood?1.26:ice?.65:.92),l=wood?r(3,12):r(13,67);
     b=(b+a)*.5+r(-.59,.59);
     const X=x-l*cos(b),Y=y-l*sin(b),p=[x,y,X,Y];
     line(g,p,2.1*w,dark.slice(0,7)+'37');
     line(g,[x+.34*w,y+.51*w,X+.34*w,Y+.51*w],w*1.26,light);
     line(g,p,w,ice?'#a8efffda':dark);
     if(wood)line(g,p,w*.77,'#140b06f0');
     if(rnd()<.115){
      const branch=b+.64;
      line(g,[x,y,x-cos(branch)*35,y-sin(branch)*35],w*.52,ice?light:dark)
     }
     x=X;y=Y;d+=l
    }
   }
  }
  function floorMap(){
   const wood=oak||fire,n=wood?1024:768,g=paper(n);
   fill(g,bed);
   let accent;
   if(wood)accent=growth(g,n);
   else if(sand){
    for(let y=-50;y<840;y+=r(12,24)){
     const crest=[],trough=[];
     for(let x=0;x<=n;x+=4){
      const z=y+20*sin(.017*x+y*.008)+6*cos(.030*x)+x*.05+r(-.59,.59);
      crest.push(x,z);trough.push(x,z+6)
     }
     line(g,trough,9,'#914c2239');line(g,crest,4,'#ffd48d78')
    }
   }else{
    for(let k=0;k<228;k++){
     const x=r(-150,n),y=r(0,n),w=r(6,96),z=r(1,18);
     g.save();g.translate(x,y);g.rotate(.13*sin(y*.023)-.19);
     g.scale(1,z/w);bloom(g,0,0,w,pick([deep+'b1',haze+'9a',sun+'50']));g.restore()
    }
   }

   const flecks=spore?['#6bd7e489','#e994ff73','#213232b5']:['#0b0a0b46','#fcf6d356','#030b122c'];
   for(let k=0;k<(spore?9200:3900);k++){
    const x=r(0,n),y=r(0,n);
    g.fillStyle=pick(flecks);g.fillRect(x,y,r(.65,wood?2.7:4.5),r(.4,1.9))
   }
   // Joint shadow cast by leaves overhead, opening into a pool of warm light.
   if(wood||falls){
    for(const [x,y,rad] of [[.04,.17,.53],[.76,.79,.4],[.68,.08,.44],[.14,.71,.22]]){
     bloom(g,n*x,n*y,n*rad,wood?'#38281d77':deep+'7b');
     for(let k=0;k<41;k++){
      const u=x+r(-rad,rad),v=y+r(-rad,rad);
      bloom(g,n*u,n*v,n*r(.037,.16),rnd()<.75?(wood?'#2e1f1737':deep+'4a'):sun+'62')
     }
    }
    bloom(g,n*.4,n*.48,n*.27,sun+'31')
   }
   grit(g,wood?[[10,.22],[59,.18],[176,.17],[371,.18],[703,.35]]:
     [[7,.36],[18,.27],[61,.28],[142,.23],[496,ice?.15:.34]]);
   // Dapple and ambient occlusion stay fixed to the ring as the camera moves.
   if(!ice&&!sand)for(let k=0;k<136;k++){
    const x=r(0,n),y=r(0,n);
    if(abs(x/n-.5)<.33&&abs(y/n-.5)<.18&&rnd()<.65)continue;
    bloom(g,x,y,r(13,77),rnd()<.52?deep+'46':sun+'38')
   }
   fill(g,spots(g.createRadialGradient(n*.48,n*.43,n*.23,n/2,n/2,n*.49),
     [base+'00',base+'08',deep+'48','#110b0baa']));
   if(wood)accent();
   if(!sand&&!spore)fractured(g,n);
   const map=image(g);map.anisotropy=4;
   return map
  }
  // All parts of a material share one draw call.
  function batch(){
   const pos=[],col=[],idx=[],uv=[];
   function put(x,y,z,c,u=x*1.14+y*.68,v=z*.84-y){
    // Lower the rear arc so silhouettes read even with a low tracking shot.
    if(y>0&&z<-2.94){
     const margin=max(0,min(1,(abs(x)-.88)*.57));
     y*=.24+.76*margin*margin*(3-2*margin)
    }
    pos.push(x,y,z);col.push(c.r,c.g,c.b);uv.push(u,v);return col.length/3-1
   }
   function grid(w,h,sample){
    const start=pos.length/3;
    for(let j=0;j<=h;j++)for(let k=0;k<=w;k++){
     sample(k/w,j/h,k,j);
     if(k&&j){
      const d=start+j*(w+1)+k,a=d-w-2,b=a+1,c=d-1;
      idx.push(a,b,c,b,d,c)
     }
    }
   }
   function finish(name,vars={},basic=false){
    if(!idx.length)return;
    const geo=new T.BufferGeometry();
    geo.setIndex(idx);
    for(const [a,values,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(a,new T.Float32BufferAttribute(values,n));
    geo.computeVertexNormals();
    const material=basic?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,...vars}):
     new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9,...vars});
    const mesh=new T.Mesh(geo,material);
    mesh.name=name;mesh.receiveShadow=!basic;group.add(mesh)
   }
   return {grid,put,finish}
  }
  const crown=batch(),rim=batch(),garden=batch(),bright=batch(),sky=distance(),map=floorMap();
  const isWood=oak||fire;
  const rough=[.81,.51,.76,.39,.84,.92][i];
  const top=map.image.getContext('2d');
  function shadow(x,z,w,alpha='d1'){
   const n=map.image.width;
   bloom(top,n*(.5+x/10.2),n*(.5+z/10.2),w*n/10.2,'#080e0c'+alpha)
  }
  function detailMap(bark){
   const g=paper(256);
   fill(g,bark?'#b7b3a5':'#b2b6ac');
   grit(g,bark?[[40,.58,.23],[122,.46,.34],[256,.43,.72]]:
    [[12,.36],[25,.41],[78,.4],[198,.56]]);
   if(bark)for(let j=0;j<180;j++){
    const x=r(-3,255),y=r(-14,241),h=r(8,56),a=r(-4,3);
    const points=[x,y,x+a,y+.2*h,x+a-1,y+.52*h,x+2*a,y+.78*h,x+1,y+h];
    line(g,points,r(1,6),'#312a2666');
    line(g,points,r(.42,1.2),'#1f140dbd')
   }
   const mat=image(g);mat.wrapS=mat.wrapT=T.RepeatWrapping;
   return mat
  }
  function edge(a){
   return 4.78+.061*sin(a*5+1.2)+.052*sin(9*a)+.035*sin(21*a)+.022*sin(a*34+1)
  }
  function stage(){
   // Subdivide the non-flat portion of the arena to follow the same
   // height field as the feet. The scored circle and its bevel are unchanged.
   const bands=[...Array.from({length:39},(_,j)=>.936*j/38),.98,1],seg=208;
   crown.grid(seg,bands.length-1,(u,v,k,j)=>{
    const a=u*tau,t=bands[j],d=(edge(a)-.045)*t,x=cos(a)*d,z=sin(a)*d;
    const tone=C(0xffffff,j<39?1:j===39?.94:.62);
    if(j===39&&isWood)tone.multiply(C(0xffd799,1.49));
    const y=j===40?-.054:j===39?.004:foothold18.height(i,x,z);
    crown.put(x,y,z,tone,.5+x/10.2,.5-z/10.2)
   });
   crown.finish('Playing surface',{map,bumpMap:map,bumpScale:isWood?.123:ice?.026:.076,roughness:rough,metalness:ice?.21:.02});
   // A flared edge broken into ridges, with deep grooves between bark scales.
   const levels=[-.034,.012,-.02,-.13,-.32,-.59,-.83,-1.19,-1.68,-2.45];
   rim.grid(seg,levels.length-1,(u,v,k,j)=>{
    const a=u*tau,f=.47*sin(a*35+v*1.1)+.27*cos(69*a-1.9*v)+.21*sin(91*a+2.1*v);
    const d=edge(a)+(j===0?-.115:j===1?-.049:j===2?.025:.086)+f*(j<3?.036:.19)+v*v*(isWood?.35:.062);
    const y=levels[j]+(j>=3?r(-.054,.054):j===1?.016*sin(28*a):0);
    const value=(.72+.58*f+.23*rnd())*(j<2?1.25:j>=6?.45:1);
    const color=j===0?C(base,.61):C(j===1?bed:base,value);
    rim.put(cos(a)*d,y,sin(a)*d,color.multiplyScalar(1.45),u*13,v*1.3)
   });
   const bark=detailMap(isWood);
   rim.finish('Rough edge',{roughness:rough,map:bark,bumpMap:bark,bumpScale:.217});
  }
  // Solid chips, moss cushions and rock fragments.
  function crumb(x,y,z,w,h,col,n=5,length=w,irregular=.2){
   const levels=[.76,1,.8,0],rotation=r(0,tau),q=r(.6,.88);
   const shear=r(-.3,.35);
   const uneven=Array.from({length:n},()=>r(-.14,.12)),tipx=shear*w*.7;
   if(y<.01&&w>.04)shadow(x+.13*w,z-.07*w,1.91*w,w>.1?'f7':'e5');
   const shape=Array.from({length:n},()=>r(1-irregular,1+irregular));
   garden.grid(n,3,(u,v,k,j)=>{
    const a=rotation+tau*u,d=shape[k%n]*levels[j];
    const up=[-.24,.21,q,1][j];
    const l=col.clone().multiplyScalar((.23+up*1.02)*r(.8,1.29));
    garden.put(x+w*d*cos(a)+tipx*up,y+h*(up+(j===2?uneven[k%n]:0)),z+length*d*sin(a),l)
   })
  }
  function frond(x,y,z,a,h,tint,long){
   // Each leaf is folded along a raised central vein.
   const dx=cos(a),dz=sin(a),rise=r(.6,1.1),extent=h*r(.58,1.1),n=7;
   const stem=(u,l=0,side=0)=>[x+extent*u*dx-dz*l,y+h*rise*(1.64*u-.82*u*u)+side,z+extent*u*dz+dx*l];
   garden.grid(2,n,(u,t,k)=>{
    const width=sin(t*PI)*h*(long?.05:.009)+.003;
    garden.put(...stem(t,(2*u-1)*width,k===1?width*.52:0),tint.clone().multiplyScalar(.29+.67*t+.3*k))
   });
   if(long)return;
   for(let j=0;j<9;j++)for(const sign of [-1,1]){
    const t=.12+j*.093,l=h*.19*sin((t+.1)*PI)*r(.76,1.18);
    garden.grid(2,2,(u,v,k)=>{
     const w=sin(v*PI)*.046*(.4+l*4);
     garden.put(...stem(t+.146*v+w*(2*u-1),sign*(.002+l*v),-v*v*l*.34+(k===1?.013:0)),
      tint.clone().multiplyScalar(.24+.4*t+.43*v+(k===1?.18:0)))
    })
   }
  }
  function creeper(x,z,h){
   const rotation=r(0,tau);
   for(let j=0;j<6;j++){
    const a=rotation+2.4*j,dx=cos(a),dz=sin(a),w=h*r(.12,.33),length=h*r(.4,.96);
    const height=h*r(.28,.95),green=C(pick(['#89b654','#688833','#789e30','#658121']),r(.64,1.42));
    garden.grid(2,6,(u,v,k)=>{
     const half=w*pow(max(0,sin(v*v*PI)),.7),reach=v*length;
     const lift=height*(1.16*v-.28*v*v)+(k===1?0:half*.38);
     garden.put(x+dx*reach-dz*half*(2*u-1),lift,z+dz*reach+dx*half*(2*u-1),
      green.clone().multiplyScalar((k===1?1.3:k===0?.83:1.12)*(.34+.87*v)))
    })
   }
  }
  function foliage(x,z,s){
   shadow(x,z,s*.66);
   const n=floor(6+6*s);
   for(let k=0;k<n;k++){
    const a=tau*k/n+.5,d=r(.02,.16);
    frond(x+cos(a)*d,-.02,z+sin(a)*d,a,s*r(.35,1.25),
     C(leaf,r(.43,1.4)).lerp(C(sand?'#ffa34c':'#d1f655'),r(0,.12)),sand||k>2)
   }
  }
  function maple(x,z,a,h){
   // Seven distinctly pointed lobes with alternating folds.
   shadow(x,z,h*1.33,'a5');
   const c=C(pick(['#d63309','#ff7c21','#b61f0f','#ed520f','#ac310d']),r(.7,1.22));
   for(let j=-3;j<=3;j++){
    const theta=a+j*.68,w=h*(1-.094*abs(j));
    garden.grid(2,4,(u,v,k,m)=>{
     const dist=v*w,across=(u-.5)*w*[0,.4,.28,.21,0][m];
     garden.put(x+dist*cos(theta)+across*sin(theta),.025+h*(.17*v*v+.03*cos(theta*5)+(k===1?.07:0)),
      z+dist*sin(theta)-across*cos(theta),c.clone().multiplyScalar(k===1?1.3:.71))
    })
   }
  }
  function mushrooms(x,z,h){
   shadow(x,z,h*.57);
   if(spore){
    const n=map.image.width;
    bloom(top,n*(.5+x/10.2),n*(.5+z/10.2),h*n*.12,'#41fce683')
   }
   for(let j=0;j<4;j++){
    const a=r(0,tau),d=j===0?0:r(.19,.46)*h;
    const X=x+d*cos(a),Z=z+d*sin(a),H=h*[1,.62,.46,.34][j],w=H*r(.29,.45),twist=r(-.23,.23);
    const tone=C(spore?(j%2?'#52ecdb':'#b986ff'):'#b5581a');
    const rimColor=C(spore?'#9df8fe':'#f6dd86',spore?1.45:.84);
    garden.grid(8,3,(u,v)=>{
     const radius=H*(.052+.029*cos(v*tau));
     garden.put(X+cos(tau*u)*radius+twist*H*v,.015+v*H*.73,Z+sin(tau*u)*radius,
      C(spore?'#70d7fe':'#e6c494',.15+v*.8))
    });
    const cap=spore?bright:garden;
    cap.grid(14,6,(u,v,k,m)=>{
     const b=u*tau,radius=w*[0,.84,1,.92,.69,.4,0][m];
     const y=H*([.67,.63,.66,.76,.89,.97,1][m]+.02*sin(b*5)*radius/w);
     const col=(m<3?rimColor:tone).clone().multiplyScalar([.16,.7,1.58,.46,.7,1,1.47][m]*r(.81,1.15));
     cap.put(X+twist*H+radius*cos(b),y,Z+radius*sin(b),col)
    })
   }
  }
  function roots(){
   for(let j=0;j<6;j++){
    const angle=j*tau/6,size=r(.115,.238);
    garden.grid(10,19,(u,v,k,m)=>{
     const a=angle+v*1.47,rad=4.38+.14*cos(12*v+j)+.03*sin(v*24+j);
     const f=sin(PI*v),radius=size*f*(.95+.17*cos(5*u*tau+4*v));
     const d=rad+radius*cos(tau*u),y=-.04+.22*f+radius*sin(tau*u);
     garden.put(cos(a)*d,y,sin(a)*d,C(k%3?base:'#824c31',r(.43,1.15)))
    })
   }
  }
  function crystal(x,z,h){
   const t=r(-.31,.31);
   garden.grid(5,3,(u,v,k,j)=>{
    const a=u*tau,d=h*[.22,.21,.17,.002][j],up=h*[-.04,.25,.76,1][j];
    garden.put(x+d*cos(a)+t*up,up,z+d*sin(a),C(j>1?'#b8eafe':'#6199db',r(.35,1.16)))
   })
  }
  function gardenEdge(){
   if(fire)roots();
   // Keep the combat path and the foreground arc free of tall silhouettes.
   for(let n=0;n<(fire?58:37);n++){
    const a=-r(.14,PI-.14),d=r(4.23,4.59),x=cos(a)*d,z=sin(a)*d;
    const scale=(.79+.23*abs(cos(a)))*r(.24,.6);
    if(falls||sand||ice){
     crumb(x,0,z,scale*.88,scale*(sand?.35:ice?.78:.61),C(base,r(.71,1.61)),7,scale*.58,.25);
     if(falls)for(let k=0;k<4;k++){
      const s=scale*r(.13,.56);
      crumb(x+r(-.24,.26),0,z+r(-.31,.28),s,s*r(.48,.84),C(base,r(.92,1.66)),6,s*.73)
     }
     if(ice&&n%3===0)for(let m=0;m<3;m++)crystal(x+.14*m,z,scale*r(.69,1.45))
    }else if(!fire){
     const shade=C(leaf,r(.23,.64));
     crumb(x,0,z,scale*.86,scale*.41,shade,7,scale*.62);
     for(let k=0;k<9;k++){
      const az=r(0,tau),q=r(.12,.87),size=scale*r(.096,.27);
      crumb(x+cos(az)*scale*q,scale*(1-q)*.38,z+sin(az)*q*scale*.7,
       size,size*r(.5,1.1),C(leaf,r(.39,1.26)),5,size)
     }
    }
    if(oak||spore){
     // Independent stems give moss clumps a ragged, soft silvery silhouette.
     for(let k=0;k<76;k++){
      const az=r(0,tau),q=sqrt(rnd()),X=x+cos(az)*scale*q*.9,Z=z+sin(az)*scale*q*.63;
      const Y=scale*sqrt(1-q*q)*r(.26,.43),dx=r(-.042,.042),dz=r(-.041,.041),s=r(.041,.11);
      const col=C(leaf,r(.48,1.16));
      garden.grid(1,1,(u,v)=>{
       garden.put(X+dx*v+(u-.5)*(.034-.031*v),Y+v*s,Z+dz*v,col.clone().multiplyScalar(.38+v*1.87))
      })
     }
    }
    if(fire)maple(x,z,a,r(.23,.51));
    if((oak||falls||sand)&&n%7===0)foliage(x,z,r(.43,sand?.86:1.03))
   }
   if(oak||spore){
    for(const side of [-1,1]){
     mushrooms(side*3.87,-2.05,spore?1.06:side===1?.72:.54);
     if(spore){
      mushrooms(side*2.67,-3.35,.61);
      mushrooms(side*4.41,-1.43,.41)
     }else foliage(side*3.32,-2.63,.93)
    }
   }
   for(let n=0;n<180;n++){
    const a=r(0,tau),d=r(3.78,4.75),x=cos(a)*d,z=sin(a)*d;
    if(abs(z)<1.33)continue;
    const size=r(.014,.093);
    if(fire&&n%6===0)maple(x,z,a,r(.14,.35));
    else crumb(x,.004,z,size,size*r(.21,.61),C(pick([bed,base,haze]),r(.45,.91)),4,size*r(.68,1.52))
   }
   if(oak||falls){
    // Three scales at the boundary: receding silhouettes, curling leaves
    // over the bark and isolated moss sporangia against the light.
    for(const side of [-1,1]){
     creeper(side*4.23,-1.56,.48);
     creeper(side*3.58,-2.77,.59);
     creeper(side*2.2,-3.77,.395);
     for(let j=0;j<13;j++){
      const x=side*r(1.36,4.19),z=-sqrt(4.36**2-x*x);
      const tint=C(pick(['#27744b','#598b1e','#9ea327','#70862b']),r(.37,1.32));
      const h=r(.12,.54),bend=side*r(.014,.13);
      garden.grid(1,3,(u,v)=>{
       garden.put(x+bend*v*v+(u-.5)*.014,v*h,z,tint)
      });
      crumb(x+bend,h,z,.023,.051,C('#d28532',r(.69,1.17)),4,.024)
     }
     for(let j=0;j<9;j++){
      const x=side*r(1.2,3.8),z=-sqrt(4.14**2-x*x);
      frond(x,0,z,r(0,tau),r(.13,.51),C(pick(['#557b2c','#247950','#699435'])),true)
     }
    }
   }
   const grain=detailMap(fire);
   garden.finish('Edge details',{roughness:ice?.31:.87,map:grain,bumpMap:grain,bumpScale:fire?.19:.106});
   bright.finish('Luminous caps',{},true)
  }
  stage();gardenEdge();
  // Backlit spray, drifting pollen, snow and spores share a single soft sprite.
  const count=spore?78:ice||falls?74:37,mote=paper(48),geom=new T.BufferGeometry();
  const particlePos=new T.BufferAttribute(new Float32Array(count*3),3);
  particlePos.setUsage(T.DynamicDrawUsage);geom.setAttribute('position',particlePos);
  const particles=Array.from({length:count},()=>[r(-6,6),r(0,3.78),r(-4.88,-1.5),r(.41,1.14)]);
  const ink=new T.BufferAttribute(new Float32Array(count*3),3);
  ink.setUsage(T.DynamicDrawUsage);geom.setAttribute('color',ink);
  const radial=spots(mote.createRadialGradient(24,24,0,24,24,24),['#ffffffe6','#ffffff96','#ffffff28','#ffffff00']);
  fill(mote,radial);
  const points=new T.Points(geom,new T.PointsMaterial({color:glint,map:image(mote),vertexColors:true,size:spore?.324:ice?.21:falls?.104:.165,
   transparent:true,opacity:spore?.93:.73,depthWrite:false,blending:T.AdditiveBlending}));
  points.name='Motes';points.frustumCulled=false;group.add(points);
  function update(t=0){
   for(let j=0;j<count;j++){
    const [x,y,z,f]=particles[j],phase=f*t+j*2.73;
    const h=(y+t*f*(ice?.45:falls?1.47:.18))%3.78;
    const power=.19+.8*pow(.5+.5*cos(phase*2.1),2);
    ink.setXYZ(j,power,power,power);
    particlePos.setXYZ(j,x+.24*sin(phase)+.04*cos(phase*2.67),
     (ice||falls?3.78-h:h)+.075*cos(phase*1.7),z+.13*sin(phase*.83))
   }
   particlePos.needsUpdate=ink.needsUpdate=true
  }
  update(0);return {group,sky,update}
 }
 return {create}
})();
