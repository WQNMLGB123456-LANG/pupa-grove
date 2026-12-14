const venues=[
 ['晨光橡桩',0,2,'粗糙的年轮稳住足尖，利于正面发力。'],
 ['飞瀑青岩',2,4,'水雾沾湿岩面，容易滑步，难以蓄力。'],
 ['枫火古根',3,1,'盘曲的树根能卡住对手，也让防守失去支点。'],
 ['霜月冰湖',1,3,'伏低身子才能站稳，冰面上难以咬住对手。'],
 ['萤光菌谷',4,5,'松软的菌毯方便借力，也会吸收冲击。'],
 ['流金沙洲',5,0,'细沙拖住步伐，奇招反而更容易奏效。']
].map(([name,up,down,story])=>{
 const names=['猛推','架守','侧闪','钳制','蓄力','专属技'];
 return {name,up,down,story,plus:names[up]+'角力 +8',minus:names[down]+'角力 −6'}
});
const venueArt=(()=>{
 const cache=[];
 function paint(i){
 const c=document.createElement('canvas'),W=c.width=1440,H=c.height=480,tau=Math.PI*2;
 let p=c.getContext('2d');
 const {sin,cos,pow,floor,abs,min,max,sqrt}=Math;
 let seed=37643+761*i;
 const r=(a=1)=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296*a,
 choose=arr=>arr[floor(r(arr.length))],h=(a,b,t)=>a+(b-a)*t;
 const fade=(g,colors)=>{colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));return g};
 const vert=(y,Y,...colors)=>fade(p.createLinearGradient(0,y,0,Y),colors);
 const hue=(x,y,z,...colors)=>fade(p.createRadialGradient(x,y,0,x,y,z),colors);
 const rect=(col,x=0,y=0,w=W,a=H)=>{p.fillStyle=col;p.fillRect(x,y,w,a)};
 const oval=(x,y,w,a,col,t=0)=>{p.beginPath();p.ellipse(x,y,w,a,t,0,tau);p.fillStyle=col;p.fill()};
 const stroke=(col,w=1)=>{p.lineWidth=w;p.strokeStyle=col;p.stroke()};
 const line=(x,y,X,Y,col,w)=>{p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);stroke(col,w)};
 const path=(pts,col,w)=>{p.beginPath();p.moveTo(pts[0],pts[1]);for(let j=2;j<pts.length;j+=2)p.lineTo(pts[j],pts[j+1]);if(w)stroke(col,w);else{p.closePath();p.fillStyle=col;p.fill()}};
 const glow=(x,y,z,tint)=>rect(hue(x,y,z,tint,tint.slice(0,7)+'00'),x-z,y-z,2*z,2*z);
 const fog=(x,y,w,a,col)=>{p.save();p.translate(x,y);p.scale(1,a/w);glow(0,0,w,col);p.restore()};
 const wood=i===0,falls=i===1,autumn=i===2,ice=i===3,spores=i===4,sand=i===5;
 const sunX=[459,805,894,998,605,388][i],sunY=[15,12,28,40,16,37][i];
 const sky=[
 ['#fdde8e','#bfd080','#71883f','#223923','#101c0d'],
 ['#bedae0','#8bc4b9','#4f8682','#19525a','#0a302e'],
 ['#ef8e49','#ffcb70','#c56935','#622c21','#30141a'],
 ['#142541','#547bb1','#a6d8e7','#428597','#1b445b'],
 ['#14102b','#43316e','#885ca6','#34235c','#181529'],
 ['#e47946','#ffc56a','#e3913d','#a34323','#462528']
 ][i];
 const foliage=wood?['#09281e','#164330','#316938','#73a336','#b5c554','#e4ee87']:autumn?['#32111c','#701f19','#b83116','#e45019','#ff922b','#ffe08e']:spores?['#120c2d','#282059','#21456b','#1b8189','#54d5be','#a1ffe1']:['#092322','#15423c','#2f7667','#69a665','#a6d87b','#ddf2a4'];
 rect(vert(0,0.5*H,...sky));
 // Depth planes beyond the ring.
 function peaks(t,col,rough){
   const pts=[-15,260];
   let f=r(97);
   for(let x=-15;x<W+25;x+=7)pts.push(x,t+rough*(sin(x*.014+f)*18+cos(x*.029-f)*12+9*sin(x*.043+f)+r(11)-6));
   pts.push(W+25,260);path(pts,col)
 }
 if(ice||sand){
  if(ice)for(let n=0;n<150;n++)oval(r(W),r(83),.5+r(.8),.7,'#d1f3ffc8');
  glow(sunX,sunY,ice?92:158,ice?'#d9efffa6':'#fff9bbdf');
  oval(sunX,sunY,ice?26:34,ice?26:34,ice?'#e7f7ff':'#fff8cb');
  if(ice){
   for(let n=0;n<25;n++){const j=r(tau),d=r(21);oval(sunX+d*cos(j),sunY+d*sin(j),1+r(4),1+r(4),'#92b1dc42')}
   peaks(79,'#a5d1eb',1.4);peaks(87,'#547daa',1.28);peaks(99,'#264f78',1.12);
   for(let n=0;n<320;n++){
    const x=r(W),y=134+r(18),z=r(50)+9+abs(x-720)*r(.09);
    for(let l=1;l<6;l++){
      const Y=y-z*(1-l*.18),w=l*z*.04;
      path([x-w,Y,x,Y-z*.43,x+w,Y],n<150?'#315475':'#102c49');
      if(n>220){line(x-w,Y,x,Y-z*.43,'#b5d1e379',1.6);line(x-w,Y,x+.2*w,Y-w*.55,'#b6ddfa84',1)}
    }
   }
  }else{
   for(let n=0;n<5;n++){
    const q=[],u=[];let phase=.8+n*4;
    for(let x=-20;x<1465;x+=8){
      const y=78+n*29+(24+n*2)*sin(.012*x+phase)+12*cos(.017*x-phase);
      q.push(x,y);u.push(x,y+8+sin(x*.024)*6)
    }
    path([...q,1460,260,-20,260],vert(55+n*27,148+n*29,'#ffd372','#c55c2b'));
    path([...u,1460,260,-20,260],vert(52+n*26,150+n*25,['#db794a','#b95b33','#773727','#8a4324','#6b2f23'][n],'#ed873c'));
   }
   for(const [x,y,s] of [[101,126,1.09],[186,123,.62],[1275,113,.81],[1373,115,1.12]]){
    p.save();p.translate(x,y);p.scale(s,s);
    p.beginPath();p.moveTo(-11,8);p.quadraticCurveTo(-5,-31,12,-76);p.lineTo(16,-76);p.quadraticCurveTo(4,-41,1,8);p.closePath();p.fillStyle='#44222a';p.fill();
    for(let j=0;j<15;j++){
     const side=j%2===1?1:-1,dx=side*(23+r(54)),dy=27-r(50),z=20+r(64);
     let last=[14,-76];const tone=choose(['#472329','#592322','#703923']);
     for(let n=1;n<35;n++){
      const t=n/35,f=4*t*(1-t),x=14+dx*t,y=-76+dy*t-f*z*.56;
      const tip=10*f+3;
      line(...last,x,y,tone,2.5-1.7*t);
      line(x,y,x+side*(1-t)*3,y+tip*r(.75)+4,tone,2.9-1.5*t);
      line(x,y,x+side*(2+f*6),y+tip*.4,tone,1.5);
      last=[x,y]
     }
    }
    p.restore()
   }
  }
 }else{
  for(let layer=0;layer<3;layer++){
   const col=[sky[2]+'8d',sky[3]+'bb',sky[4]][layer];
   for(let j=0;j<32;j++){
    const x=r(W),b=5+r(11)*(1+layer);if(abs(x-sunX)<180*layer)continue;
    p.beginPath();p.moveTo(x+b,-35);p.quadraticCurveTo(x+b-r(50),78,x+b*2,225);p.lineTo(x-b*1.6,225);p.lineTo(x-b,0);p.fillStyle=col;p.fill();
    for(let y=0;y<3;y++)line(x,y*30,x+r(180)-90,-10,col,5+layer*3)
   }
   for(let j=0;j<160;j++){
    const x=r(W),y=r(180)-40;if(abs(x-sunX)<110*layer)continue;
    const z=6+r(40);oval(x,y,z,z*.5,col)
   }
  }
  for(let j=0;j<4200;j++){
   const x=r(W),y=r(218)-10;if(abs(x-sunX)<120&&r()<.71)continue;
   const z=1+r(10),col=choose(foliage)+(r()<.18?'91':'42');oval(x,y,z,z*.52,col,r(5));
  }
  if(falls){
   for(const [x,b,d] of [[635,91,18],[745,115,-25],[904,64,12],[260,43,-7],[1187,38,0]]){
     p.save();p.translate(x,0);p.transform(1,0,.1,1,0,0);
     rect(vert(0,165,'#b7e7ee','#a9e4e3','#fffffff5'),0,d,b,170-d);
     for(let j=0;j<b;j++){
       const a=r(b);line(a,d-r(30),a+r(16)-6,165,r()<.6?'#548daa48':'#ffffff81',r(5))
     }
     p.restore();fog(x+b/2,141,b*2,86,'#f4ffffd3');
     for(let j=0;j<62;j++){
      const y=r(109),a=x+r(b)+y*.1;
      line(a,y,a+r(4),y+7+r(24),'#f0fcff91',r(2))
     }
   }
  }
  for(let j=0;j<9;j++){
   let x=sunX-225+r(415),b=r(51)+15;
   path([x-b,0,x,0,x-89-b,248,x-135-b*2,246],vert(0,230,'#fff9bc31','#fff9bc00'))
  }
  glow(sunX,sunY,320,spores?'#a69bff88':falls?'#efffffac':'#ffffa8ec')
 }
 const water=ice||falls;
 rect(vert(114,410,sky[2]+'00',sky[3],sky[4]),0,114,W,H);
 if(water){
  for(let n=0;n<1800;n++){
   const x=r(W),y=132+r(330),z=2+r(55);
   line(x,y,x+z,y+r(2),'#b2efff42',r(2))
  }
 }
 function leaf(x,y,a,z,palette=foliage){
  p.save();p.translate(x,y);p.rotate(a);p.scale(z,z);
  for(const d of [-1,1]){
   p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(10,10*d,31,0);p.quadraticCurveTo(14,-1.9*d,0,0);
   p.fillStyle=fade(p.createLinearGradient(0,0,30,0),d===1?[palette[1],palette[2],palette[3]]:[palette[2],palette[3],palette[4]]);p.fill()
  }
  line(-2,0,26,0,palette[5]+'a6',.7);
  for(let n=1;n<6;n++)for(const d of [-1,1])line(n*4,0,n*4+3,d*(n>3?2:3),palette[5]+'70',.4);
  p.restore()
 }
 function fern(x,y,rot,z){
  p.save();p.translate(x,y);p.rotate(rot);p.scale(z,z);
  for(let n=0;n<19;n++){
   const t=n/19;for(const s of [-1,1])leaf(n*8+s*2,-114*t*(1-t),-1.15+2*t+s*.96,(.65+.83*sin(t*3.2))*(1-t*.73));
  }
  p.beginPath();p.moveTo(0,0);p.quadraticCurveTo(76,-57,152,0);stroke(foliage[4],1.8);
  p.restore()
 }
 function stone(x,y,z){
  const pal=ice?['#142e52','#294775','#4276a5','#71b7d0','#b0e2ef','#d4f6ff']:sand?['#4b211f','#753226','#9c4430','#d36837','#ea8d45','#ffca74']:['#081e1c','#142e2d','#274642','#467065','#779a7b','#b6c678'];
  p.save();p.translate(x,y);p.scale(z,z);p.rotate(.36-r(.7));
  oval(0,9,56,23,'#04131777');
  let last=[48,0];
  for(let j=1;j<=9;j++){
   const a=j*tau/9,sz=.73+r(.42),to=[cos(a)*47*sz,sin(a)*29*sz];
   const level=sin(a-.35)<-.7?4:sin(a-.35)<0?3:sin(a-.35)<.75?2:1;
   path([-10,-9,...last,...to],vert(-24,29,pal[level+1],pal[level],pal[level-1]));
   line(-10,-9,...to,pal[level+1]+'6f',.9);last=to
  }
  for(let j=0;j<28;j++)rect(pal[floor(r(6))]+'70',r(53)-27,r(27)-13,1+r(4),1.5);
  p.restore()
 }
 function shroom(x,y,z,col){
  p.save();p.translate(x,y);p.scale(z,z);p.rotate(r(.5)-.25);
  oval(3,0,46,10,'#0e14197e');
  p.beginPath();p.moveTo(-12,0);p.quadraticCurveTo(-2,-45,-10,-70);p.lineTo(8,-70);p.quadraticCurveTo(6,-37,13,0);p.closePath();p.fillStyle=vert(-66,0,col[1],col[2],col[0]);p.fill();
  oval(0,-54,43,9,col[2]);
  for(let j=0;j<29;j++){const ex=cos(j/28*3.14)*39;line(0,-59,ex,-53+sin(j/28*3.14)*7,col[0]+'89',1)}
  p.beginPath();p.moveTo(-44,-55);p.bezierCurveTo(-37,-83,-11,-97,2,-95);p.bezierCurveTo(22,-92,36,-75,44,-55);p.quadraticCurveTo(0,-62,-44,-55);
  p.fillStyle=hue(-18,-88,55,col[3],col[1],col[0]);p.fill();stroke(col[1],1.5);
  for(let j=0;j<24;j++){
    let Y=-62-r(23);oval((r(2)-1)*(35+(Y+62)*.88),Y,1+r(2.6),1.1+r(1),col[3]+'ca',r(1))
  }
  if(spores)glow(0,-65,75,col[1]+'81');
  p.restore()
 }
 function cluster(x,y,z){
  const palette=spores?choose([['#101a57','#38b6e6','#49fbea','#cbffee'],['#461599','#e361ff','#88ebff','#ffddff']]):['#681818','#d63d1f','#f8dc8a','#fff9c0'];
  shroom(x,y,z,palette);shroom(x+z*36,y+z*5,z*.67,palette);shroom(x-z*29,y+z*12,z*.37,palette)
 }
 for(let j=0;j<58;j++){
  let x=r(W),y=111+r(135);if(abs(x-720)<485)continue;
  if(spores)cluster(x,y,r(.9)+.16);else stone(x,y,.38+r(1.36));
 }
 if(!water&&!sand){
  for(let n=0;n<20;n++)fern(r(W),165+r(45),r(1.54)-2.3,.52+r(.66));
 }
 for(let side of [-1,1]){
  if(spores)cluster(720+side*565,171,1.54);
  if(autumn||wood)cluster(720+side*504,161,.87)
 }
 fog(720,312,753,245,'#0d0718cc');
 // An oblique, relief-shaded playing surface with a distinct material for each clearing.
 const timber=wood||autumn;
 const rock=falls||spores;
 const edge=wood?['#220f07','#613621','#b2703a','#f7d294']:autumn?['#2f0f19','#642317','#ba4e24','#ffc45f']:falls?['#081e26','#133c43','#548575','#c6dd9a']:ice?['#112c54','#265681','#72b2d6','#befaff']:spores?['#0e122f','#2c1f59','#595fac','#6ce1ce']:['#592126','#923d25','#d46d38','#ffce77'];
 const cx=720,cy=259,rx=620,ry=186,depth=timber?61:33;
 oval(cx,cy+depth,rx+4,ry,vert(cy,cy+ry+depth,edge[0],edge[1],edge[0]));
 for(let j=0;j<157;j++){
  let a=j*Math.PI/157,b=a+.026,d=rx+r(11)-4,x=cx+d*cos(a),y=cy+ry*sin(a),X=cx+d*cos(b),Y=cy+ry*sin(b);
  let w=depth+r(6),dx=r(21)-9;
  path([x-2,y-4,X+2,Y-5,X+dx,Y+w,x+dx-3,y+w],vert(y-5,y+w,edge[2],choose(edge.slice(0,3)),edge[0]));
  line(x,y,x+dx,y+w-5,edge[3]+'40',1+r(3));
  if(j%3===2)line(X-2,Y,X+dx-6,Y+w,edge[0]+'a7',1+r(3))
 }
 oval(cx,cy,rx+1,ry+1,edge[3]);
 const colors=[
  [[102,52,26],[197,124,65],[255,218,140]],
  [[23,57,57],[83,132,122],[205,217,173]],
  [[93,34,29],[180,77,38],[248,170,77]],
  [[36,65,119],[86,152,196],[195,240,252]],
  [[30,22,63],[72,61,111],[161,130,192]],
  [[153,65,33],[233,154,72],[255,222,141]]
 ][i];
 const noise=new Float32Array(256*256);for(let j=0;j<noise.length;j++)noise[j]=r()-.5;
 function hash(x,y){
   const X=floor(x),Y=floor(y),u=x-X,v=y-Y,t=Y*256&65280,s=(Y+1)*256&65280,A=X&255,B=(X+1)&255;
   return h(h(noise[t+A],noise[t+B],u),h(noise[s+A],noise[s+B],u),v)
 }
 const tex=document.createElement('canvas');tex.width=1240;tex.height=372;
 const m=tex.getContext('2d'),im=m.createImageData(tex.width,tex.height),pix=im.data;
 const old=new Float32Array(tex.width);
 for(let j=0;j<372;j++){
  const y=j-186,v=y/ry,v2=v*v,X=sqrt(1-v2)*rx;
  let last=0;
  for(let n=-floor(X);n<floor(X);n++){
    const u=n/rx,dist=sqrt(u*u+v2),offset=(j*1240+n+620)*4;
    const a=hash(n*.009,y*.023),b=hash(n*.025,y*.063),c=hash(n*.095,y*.185),e=hash(n*.28,y*.56),dither=r()-.5;
    let relief=.23*a+.165*b+.11*c+.06*e,light=.57+relief;
    if(timber){
      const rad=sqrt((u+.073)**2+(v-.092)**2);
      const g=rad*18+a*.62+b*.32+c*.054+.46*sin(12*u+1.65*v)+.27*sin(14*v+3.6*u);
      const t=g-floor(g);
      relief+=.028*sin(t*6.283)+.064*(1-t);
      light+=(.4-t)*.087+(t<.075?-.104:t<.106?.034:0)+.04*cos(g*3.1)+.14*e+.064*dither;
      if(autumn)light+=.051*sin(n*.141+sin(y*.27)+y*.08)
    }else if(rock){
      relief+=.28*b+.19*c+.11*e;
      light+=a*.29+c*.12+e*.11+.06*dither;
      if(spores)light+=.08*sin((b+.65*a)*13)
    }else if(ice){
      light+=.07*e+.085*c+.10*sin(5*u+4*v)+.075*sin(9*v-3*u)+.043*dither;
      if(abs(hash(.016*n+y*.028,y*.02))<.006)light+=.117
    }else{
      const q=y*.31+sin(n*.036+y*.018)*1.3+a*4+.65*sin(y*.094+n*.017);
      relief+=.14*sin(q);
      light+=.081*sin(q)+.125*dither+.15*e
    }
    const da=relief-last,db=relief-old[n+620];old[n+620]=last=relief;
    light+=min(.19,max(-.2,(da+db)*.79))+.12*(sunX<720?-u:u)-.11*v-.06*dist;
    if(dist>.8)light-=.13*(dist-.8)*5;
    if(dist>.965)light+=.16;
    if(dist>.992)light+=.19;
    light=max(0,min(1,light));
    const A=light<.5?0:1,a0=colors[A],a1=colors[A+1],t=light*2-A;
    for(let k=0;k<3;k++)pix[offset+k]=h(a0[k],a1[k],t);
    pix[offset+3]=255
  }
 }
 m.putImageData(im,0,0);p.drawImage(tex,100,73);
 p.save();p.beginPath();p.ellipse(cx,cy,rx,ry,0,0,tau);p.clip();
 if(!sand)for(let n=0;n<(ice?52:23);n++){
   const t=r(tau),z=ice||rock?.27+r(.49):.53+r(.42);
   const dx=cos(t),dy=sin(t),j=[];
   for(let k=1;k>=z;k-=.024){
    let wobble=sin(k*29+t)*7+r(13)-6;
    j.push(cx+rx*dx*k-wobble*dy,cy+ry*dy*k+wobble*.32*dx)
   }
   p.save();p.translate(1,1.2);path(j,edge[3]+'76',ice?2.8:1.55);p.restore();
   path(j,edge[0]+(ice?'52':'81'),ice?.95:1+r(2))
 }
 if(autumn)for(let n=0;n<23;n++){
  const a=r(tau),q=.69+r(.11);
  p.beginPath();p.moveTo(cx+rx*cos(a),cy+ry*sin(a));p.quadraticCurveTo(cx+.8*rx*cos(a+.15),cy+.82*ry*sin(a+.15),cx+q*rx*cos(a-.08),cy+q*ry*sin(a-.08));stroke('#69231c78',11+r(14));stroke('#ffc77677',2.2)
 }
 if(ice)fog(sunX,197,148,183,'#e2f6ff63');
 for(let n=0;n<850;n++){
   let x=r(W),y=r(H),z=r(3.5)+.6;
   if(spores&&n<240){glow(x,y,7+r(12),'#40ccff3b');oval(x,y,z*.78,z*.58,choose(['#62fff8bf','#e6abf28e']))}
   else oval(x,y,z,z*.45,choose([edge[0]+'53',edge[3]+'52']),-.4+r(.8))
 }
 // Woven boundary and embedded metal pins.
 const ring=(a,b,col,w)=>{p.beginPath();p.ellipse(cx,cy,a,b,0,0,tau);stroke(col,w)};
 ring(576,162,'#1009166d',14);ring(576,162,edge[0],9);ring(576,162,edge[2],6);
 ring(585,168,edge[3]+'97',1.2);ring(560,154,edge[3]+'76',1.4);
 for(let n=0;n<416;n++){
  const a=n*tau/416,x=cx+576*cos(a),y=cy+162*sin(a),angle=Math.atan2(162*cos(a),-576*sin(a));
  oval(x,y,max(2.7,4.55*abs(sin(a))),2.75,ice?'#72d0ed':spores?'#72e4b7':'#e5b875',angle-.41);
  oval(x,y-1.5,2.68,.95,'#fff3cfb8',angle-.35)
 }
 for(let n=0;n<20;n++){
  const a=n*tau/20,x=cx+576*cos(a),y=cy+162*sin(a);
  oval(x,y+2,7.3,5.1,edge[0]);oval(x,y,7.3,5.1,hue(x-2,y-2,8,'#fffdd9','#dbaa63','#613919'));
  oval(x,y,3,2,edge[0])
 }
 for(const s of [-1,1]){
   const x=720+s*531,col=s<0?'#a0efd3':'#ff9977';
   for(let n=0;n<3;n++){
    const dx=s*12*n;
    path([x+dx-6*s,cy-21,x+dx+7*s,cy,x+dx-6*s,cy+21],edge[0]+'a3',7);
    path([x+dx-6*s,cy-22,x+dx+7*s,cy-1,x+dx-6*s,cy+20],col,4)
   }
   for(let n=0;n<9;n++)oval(cx,cy+s*(20+n*15),1.5,3,'#ffeac1a3');
 }
 function diamond(z,col){path([cx,cy-z*.57,cx+z,cy,cx,cy+z*.57,cx-z,cy],col)}
 diamond(23,'#210e1480');diamond(19,'#ffe6aeae');diamond(13,edge[1]);diamond(5,'#ffe6aec9');
 p.restore();
 // A separate near plane casts contact shadows across the edge.
 const base=p,near=document.createElement('canvas');
 near.width=W;near.height=H;p=near.getContext('2d');
 for(let side of [-1,1]){
  const pos=x=>720+side*(720-x);
  for(let n=0;n<48;n++){
    let y=r(265)+225,x=r(100+max(0,y-315)*1.5),z=.3+r(1.1);
    if(ice&&n<20){
     const w=9+r(23),v=25+r(66);
     path([pos(x-w),y,pos(x+w),y,pos(x+12),y-v],vert(y-v,y,'#c7ffff','#1c527a'));
     path([pos(x),y,pos(x+w),y,pos(x+12),y-v],vert(y-v,y,'#448dba','#132f56'))
    }else stone(pos(x),y,z)
  }
  if(!ice){
   if(sand)for(let n=0;n<14;n++){
    const x=pos(r(180)),y=379+r(130);
    for(let j=0;j<20;j++){
     p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+20-j*2,y-r(124),x+77-j*8,y-r(68));stroke(choose(['#f6b840','#814725','#d98336','#613126']),1+r(4))
    }
   }else{
     for(let n=0;n<7;n++)fern(pos(220+r(263)),H+8+r(38),r(2.6)-2.98,.78+r(.8));
     for(let n=0;n<5;n++)fern(pos(r(60)),153+r(185),r(6.28),.88+r(.86));
     for(let n=0;n<4;n++){
       let x=pos(42+r(200)),y=405+r(76);
       for(let j=0;j<17;j++)leaf(x,y,r(tau),1.1+r(2.6))
     }
     if(!falls)cluster(pos(120),424,1.32)
   }
  }
 }
 p=base;
 p.save();p.shadowBlur=21;p.shadowColor='#0c100edb';p.shadowOffsetX=4;p.shadowOffsetY=13;p.drawImage(near,0,0);p.restore();
 if(autumn){
  for(let n=0;n<95;n++){
   const x=r(W),y=r(H);
   if(Math.hypot((x-cx)/rx,(y-cy)/ry)<.92&&r()<.9)continue;
   p.save();p.translate(x,y);p.scale(1,.73);p.rotate(r(tau));
   const z=.24+r(.91);p.scale(z,z);
   for(let a=0;a<6;a++)leaf(0,0,a*.84,z*.91);
   p.restore()
  }
 }
 if(!sand)for(let n=0;n<90;n++){
   const a=r(tau),s=.86+r(.44),x=cx+rx*cos(a)*s,y=cy+ry*sin(a)*s,z=r(3)+.8;
   const light=spores?'#70ffdf':ice||falls?'#d8fbff':'#ffeb80';
   glow(x,y,z*5,light+'84');oval(x,y,z*.59,z*.59,'#fffde0')
 }
 glow(sunX,26,380,spores?'#af6fff40':ice?'#a6ddff38':'#fff39540');
 p.save();p.translate(cx,cy);p.scale(1,.46);
 rect(hue(0,0,855,'#061b2000','#061b2000','#080f237d'),-720,-605,W,1200);p.restore();
 return c
 }
 return i=>cache[i]||(cache[i]=paint(i))
})();

// Warm the cached paintings one at a time, without blocking the opening frame.
if(typeof requestIdleCallback==='function'){
 const prepaint=i=>requestIdleCallback(()=>{
  if(document.hidden||$('modal')?.open)return setTimeout(()=>prepaint(i),1200);
  venueArt(i);if(i<5)setTimeout(()=>prepaint(i+1),210)
 });
 setTimeout(()=>prepaint(0),850)
}
function venueRoll(index,go){
 const v=venues[index];
 if(!v||typeof go!=='function')return;
 const symbols=[[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
 const pose=[[0,0],[0,-90],[90,0],[-90,0],[0,90],[0,180]];
 const die=symbols.map((dots,n)=>`<div class="vrFace" style="transform:rotateY(${-pose[n][1]}deg) rotateX(${-pose[n][0]}deg) translateZ(calc(var(--die) * .493))">${dots.map(dot=>`<i style="grid-area:${1+Math.floor((dot-1)/3)} / ${1+(dot-1)%3}"></i>`).join('')}</div>`).join('');
 modal('相扑 · 赛前掷骰',`<div id="venueRoll" style="--rx:${pose[index][0]}deg;--ry:${pose[index][1]}deg">
 <section class="vrScene">
   <canvas width="1440" height="480" aria-hidden="true" class="vrBG"></canvas>
   <div class="vrShade"></div>
   <div class="vrBurst"></div>
   <div class="vrBox" role="img" aria-label="掷骰中">
     <div class="vrShadow"></div>
     <div class="vrBounce"><div class="vrDie">${die}</div></div>
   </div>
   <div class="vrWaiting">正在抽取赛场</div>
   <div class="vrIntroduction" aria-live="polite" aria-hidden="true">
    <div class="vrTag">掷出 ${index+1} 点　·　场地揭晓</div>
    <strong>${v.name}</strong>
    <div class="vrMods"><b>${v.plus}</b><b>${v.minus}</b></div>
    <p>${v.story}</p>
   </div>
 </section>
 <div class="vrStrip">
 ${venues.map((q,j)=>`<div class="vrThumb" title="${q.plus}，${q.minus}"><canvas width="324" height="108" aria-hidden="true"></canvas><div><span>${j+1}</span>${q.name}</div></div>`).join('')}
 </div>
 <div class="vrFooter"><span>${icon('trophy')}双方受到相同的场地影响</span>
 <button id="venueSkip">跳过动画 ${icon('right')}</button>
 <button id="venueStart" hidden>开始比赛 ${icon('right')}</button>
 </div></div>`,'wide');
 const host=$('venueRoll'),skip=$('venueSkip'),start=$('venueStart'),cards=host.querySelectorAll('.vrThumb');
 let settled=false,used=false,timer;
 const active=()=>host.isConnected&&$('modal').open;
 cards.forEach((card,n)=>{
   const ctx=card.querySelector('canvas').getContext('2d');
   ctx.imageSmoothingQuality='high';ctx.drawImage(venueArt(n),0,0,324,108)
 });
 host.querySelector('.vrBG').getContext('2d').drawImage(venueArt(index),0,0);
 const finish=()=>{
   if(settled||!active())return;
   settled=true;clearTimeout(timer);skip.hidden=true;
   host.classList.add('revealed');cards[index].classList.add('chosen');
   host.querySelector('.vrBox').setAttribute('aria-label','掷出 '+(index+1)+' 点');
   host.querySelector('.vrIntroduction').removeAttribute('aria-hidden');
   start.hidden=false
 };
 skip.onclick=finish;
 start.onclick=()=>{
  if(!settled||!active()||used)return;
  used=true;start.disabled=true;go()
 };
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();
 else {
   host.classList.add('rolling');
   timer=setTimeout(finish,1660)
 }
}


