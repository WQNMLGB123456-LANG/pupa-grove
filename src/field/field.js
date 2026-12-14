function wildTrip(){pupaField.map()}
function catchBug(){pupaField.take()}
function wildBug(c,sp,x,y,size,angle=0,t=0){
 const b=typeof sp==='string'?example(sp):sp;
 c.save();c.translate(x,y);c.rotate(angle);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.shadowColor='rgba(4,9,12,.65)';c.shadowOffsetY=4;c.shadowBlur=4;
 c.drawImage(sprite(b,t/1000,true),-size/2,-size/2,size,size);c.restore()
}
const pupaField=(()=>{
const W=460,H=212,pi=Math.PI,abs=Math.abs,floor=Math.floor,base=[];
const locations=[
 {name:'橡树坡',light:'林间夕照',verb:'潜行兜捕',tag:'潜行',venue:0,desc:'按住画面，让网靠近吸汁的甲虫。触角竖起时立刻松手，等它低头再前进。',pool:['rhino','flat','saw']},
 {name:'石涧',light:'雨后晴溪',verb:'截断退路',tag:'围堵',venue:1,desc:'点一块空石架网，甲虫就沿最短路走一步。封住通往两岸的所有路线，别让它逃到发光的出口。',pool:['bomb','jewel','goliath']},
 {name:'月湾',light:'月下灯影',verb:'提灯引路',tag:'引灯',venue:3,desc:'按住拖动灯笼，让虫跟着光飞入右侧金网。留意风向和蝙蝠，飞得太远就把灯移回虫身旁。',pool:['rain','herc','saw']},
 {name:'菌光朽木',light:'幽林菌落',verb:'刷开蛀道',tag:'寻迹',venue:4,desc:'拖动金环，沿木屑刷开蛀道。少走弯路，留意剩余刷力。「辨认虫迹」可帮刷一段。',pool:['flat','herc','rhino']},
 {name:'山野花甸',light:'高山花海',verb:'辨虫跟拍',tag:'跟拍',venue:5,desc:'比对右上角样本，按住目标跟拍，光圈变绿后松开。等到金圈拍得最清晰。',pool:['jewel','rain','goliath']},
 {name:'雾竹谷',light:'晨雾竹海',verb:'搭桥引虫',tag:'搭桥',venue:2,desc:'点竹节顺时针旋转，把金色通路从甲虫接到竹笼。少转、少求助，评级更高。',pool:['bomb','saw','flat']}
];
let run=null,prize=null,frame=0;

const forestColors=hex=>hex.split(' ').map(c=>'#'+c);
function context(c){
 const box=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
 function oval(x,y,a,b,k){
  for(let i=-Math.round(b);i<=b;i++){
    let m=Math.round(Math.sqrt(Math.max(0,1-i*i/(b*b)))*a);
    box(x-m,y+i,m*2+1,1,k)
  }
 }
 function ln(x,y,a,b,w,k){
  let l=Math.ceil(Math.max(abs(a-x),abs(b-y),1));
  for(let i=0;i<=l;i++)box(x+(a-x)*i/l-w/2,y+(b-y)*i/l-w/2,w,w,k)
 }
 function glow(x,y,d,col){
   let g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,col);g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2)
 }
 return {box,oval,ln,glow}
}
function forest(j){
 if(base[j])return base[j];
 const e=document.createElement('canvas');e.width=W;e.height=H;base[j]=e;
 const c=e.getContext('2d'),{box,oval,ln,glow}=context(c),night=j===2,river=j===1;
 let seed=746+j*121;
 const R=(n=1)=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n,U=n=>floor(R(n)),P=a=>a[U(a.length)];
 const sky=forestColors(['f0a85c f9cc7a fce099 ffe6a7 cddc88 a7c373 7eaf60','76cbce 95dbd6 bcead8 dcf4cf e8efd4 cde4bc b0d5ac','101634 171f47 25346a 41538a 6371a2 8e86a5 d8a49d'][j]);
 const hills=forestColors(['b5b064 899d57 66844a 4e7345 2d543b 244732','88bda6 609e90 437d71 316e5e 285b4b 1c4a3f','4d5e87 354575 22395b 142c4b 142c44 0c2037'][j]);
 const leaves=forestColors(['102b26 183f2b 235b31 437636 6c983c 9fb842 ced555 f8dc74','0e3632 114833 226243 348151 63a754 9acd5d bfe067 ecf98b','0b182d 0d2939 133749 164a4e 1e655d 347c6b 53a778 84bea0'][j]);
 function grad(y,n,arr){for(let i=0;i<=n;i++)box(0,i+y,W,1,arr[Math.min(arr.length-1,floor(i*arr.length/n))])}
 function brush(x,y,d,pal,k){
   const n=Math.ceil(d*1.2);
   for(let l=0;l<n;l++){
     let dx=R(2*d)-d,dy=(R(2)-1)*Math.sqrt(Math.max(0,1-dx*dx/(d*d)))*d*.56;
     oval(x+dx,y+dy,2+R(d*.36),2+R(d*.23),pal[Math.min(pal.length-1,k+(R()<.35?1:0))]);
   }
   for(let i=0;i<d*3;i++){
    let dx=R(2*d)-d,dy=(R(2)-1)*Math.sqrt(Math.max(0,1-dx*dx/(d*d)))*d*.67;
    box(x+dx,y+dy,1+U(4),1+U(3),pal[Math.min(pal.length-1,k+U(3))])
   }
 }
 function pine(x,y,h,k){
   ln(x,y-h,x,y,1,k);
   for(let i=2;i<h;i+=1+R(2)){
     const w=i*.23*R(1.4);ln(x,y-h+i,x-w,y-h+i+w*.48,1+U(2),k);ln(x,y-h+i,x+w,y-h+i+w*.48,1+U(2),k)
   }
 }
 grad(0,115,sky);
 if(night){
   for(let i=0;i<260;i++){
    let x=R(W),y=R(72);box(x,y,1,1,P(['#ffffbe','#8297c4','#9fa9ec']));
    if(R()<.05){ln(x-1,y,x+1,y,1,'#d6e6ee');ln(x,y-2,x,y+2,1,'#d6e6ee');glow(x,y,7,'#a0d6ff67')}
   }
   glow(229,34,60,'#9dbffe8c');oval(229,34,16,16,'#ffeac4');oval(229,33,15,15,'#fffadb');
   for(let i=0;i<6;i++)oval(221+R(17),26+R(16),1+R(2),1+R(1),'#ffeacb')
 }else{
   for(let i=0;i<30;i++){
    let x=R(W),y=R(41);for(let k=0;k<4;k++)oval(x+R(30),y-k,7+R(14),1+R(3),river?'#f0ffdf8c':'#fff0be78')
   }
   let x=river?330:314;glow(x,36,65,'#ffffd9c0');oval(x,36,river?13:20,river?13:20,'#fffbc8')
 }
 for(let k=0;k<5;k++){
  const cuts=[];for(let t=0;t<15;t++)cuts.push(R(12));
  for(let x=0;x<=W;x++){
   const v=x/36,i=floor(v),h=65+k*9+Math.sin(x*.036+k)*5+Math.sin(x*.07+k*5)*3+cuts[i]*(1-v+i)+cuts[i+1]*(v-i)-Math.pow(abs(x-233)*.022,2)*1.5;
   box(x,h,1,146,hills[k]);
   if(R()<.13)pine(x,h,7+R(9+k*3),hills[k])
  }
  if(k===2)box(0,78,460,19,night?'#97bdd313':'#f2f6ad29');
 }
 const bank=night?117:river?85:141;
 if(night||river){
   const stream=night?forestColors('2c556a 204860 1b4055 16394a 153346 0f223c'):forestColors('81d4c1 68c6b5 54b2aa 389c99 238383 176b6a');
   grad(bank,H-bank,stream);
   for(let i=0;i<2400;i++){
    let x=U(W),y=bank+U(H-bank);
    box(x,y,1+U(10),1,night?P(['#abd7e32a','#05193856','#9ac2d824']):P(['#2a746738','#226c5c63','#c1fff534','#e8fff345']));
   }
   for(let i=0;i<190;i++){
     let y=R(H-bank),x=(night?227:330)+(R(2)-1)*(y*.65+12);
     box(x,bank+y,2+R(12),1,night?'#b6daf253':'#c1ffef77')
   }
   for(let q=0;q<2;q++)for(let i=0;i<85;i++){
      let x=q?W-R(204):R(205);
      brush(x,bank-9-R(7),7+R(6),leaves,1+U(2))
   }
   if(river){
     for(let i=0;i<120;i++){
       let x=200+R(64),y=62+R(25);
       box(x,y,1+R(2),90-y,P(['#98e7d4','#a6f3eb','#75cac7','#f5ffee','#66b5ab']));
       oval(x+R(9)-4,88+R(5),3+R(6),1+R(2),'#d8fff3bd')
     }
     for(let i=0;i<120;i++){
       const y=106+R(108),x=R(460);
       oval(x,y,2+R(8),2+R(4),'#103f452f');
     }
   }
 }else{
   for(let i=0;i<100;i++){
     let x=R(460),y=120+R(96);
     oval(x,y,10+R(25),2+R(8),P(['#629245','#466532','#416436','#a2b652','#779d4d']))
   }
   for(let i=0;i<500;i++){
     let x=R(460),y=130+R(85);ln(x,y,x-4+R(8),y-6,1,leaves[2+U(4)])
   }
 }
 function trunk(x,y,d,skew,pal,dark){
   let lx=x+skew;
   for(let yy=0;yy<=y;yy++){
     let q=yy/y,center=x+(1-q)*skew+Math.sin(q*6.1)*d*.12,w=d*(.88+.15*q+Math.pow(q,8)*.32);
     if(yy>0)lx=center;
     box(lx-w,yy,2*w,1,pal[0]);
     for(let z=0;z<23;z++){
       let dx=w*((z-11)/12+Math.sin(q*(4+z%6)+z*5)*.09);
       let key=(z%4===0?0:1)+(z>11?1:0)+(z>16?1:0);
       box(lx+dx,yy,Math.max(1,w*(z%3===0?.11:.07)),1,pal[key])
     }
   }
   for(let z=0;z<d*2;z++){
     const h=floor(R(y-20)),q=1-h/y,dx=x+q*skew+Math.sin((1-q)*6.1)*d*.12+(R(2)-1)*d*.92;
     ln(dx,h,dx+R(4)-2,h+R(17),1,pal[U(4)])
   }
   if(!dark)for(let z=0;z<d*.85;z++){
     let yy=5+R(y-12),q=1-yy/y;
     brush(x+skew*q+P([-.79,.88])*d,yy,2+R(5),leaves,1+U(3))
   }
 }
 const bark=night?forestColors('0b152b 10223a 153648 27425b'):river?forestColors('2c3529 4f4734 735c38 9a7a47'):forestColors('301e21 513027 743f28 ab6638');
 if(!night&&!river){
  for(let i=0;i<12;i++){
    let x=R(460),d=1+R(6);trunk(x,134+R(22),d,R(28)-14,forestColors('37583a 5b7640 627f46 7c9044'),true)
  }
  c.save();c.globalAlpha=.13;
  for(let i=0;i<7;i++){
    c.beginPath();const x=R(440)+80;c.moveTo(x,0);c.lineTo(x+R(10)+7,0);c.lineTo(x-136,213);c.lineTo(x-180,213);c.fillStyle='#fff9b3';c.fill()
  }c.restore()
 }
 for(const q of [-1,1]){
   const sx=q<0?0:460;
   for(let n=0;n<3;n++){
    let x=sx-q*(12+n*17+R(13));
    trunk(x,161+R(42),5+R(13),q*23,bark,n===0)
   }
   for(let k=0;k<80;k++){
    let x=R(155),y=20+R(30)-x*.24;
    brush(sx-q*x,y,7+R(16),leaves,1+U(3));
    if(R()<.12)for(let h=0;h<R(68);h+=2){
      let xx=sx-q*x+Math.sin(h/10)*3;box(xx,y+h,1,3,leaves[1]);if(R()<.56)oval(xx+(U(2)?2:-2),y+h,2,2,leaves[2+U(3)])
    }
   }
   for(let i=0;i<70;i++){
    let x=R(103);brush(sx-q*x,120+x*.63+R(74),5+R(15),leaves,1+U(3))
   }
 }
 if(j===0){
   ln(222,69,143,-5,21,bark[0]);ln(241,35,298,-12,17,bark[0]);
   trunk(231,214,47,-8,forestColors('2e1d20 4c2a1c 733d22 9b552c'),false);
   for(let i=0;i<25;i++){
     let x=212+U(41),y=35+U(128);ln(x,y,x+R(6)-2,y+R(17),1,P(['#db7d3b','#3e221c']))
   }
   for(let x=0;x<460;x+=8)if(x<254||x>349)brush(x,2+R(13),13,leaves,1+U(4));
   for(let i=0;i<4;i++){
     let x=188+i+R(6),y=101+i*9;
     oval(x,y,11-i,4,'#592b21');oval(x,y-1,11-i,3,'#e49a4c');oval(x,y-3,9-i,2,'#bc6031')
   }
   for(let i=0;i<10;i++){
     let x=220+U(30),y=64+U(44);
     oval(x,y,4,8,'#863914');oval(x,y,3,5,'#d56818');oval(x+1,y-2,2,3,'#ffb528');box(x+2,y-3,1,2,'#ffec9e')
   }
   glow(312,42,85,'#fff6a881');
 }
 if(night){
   for(let x=52;x<410;x++){
      let y=10+10*Math.sin((x-52)/358*pi);
      box(x,y,1,2,'#130e25');if(x%7===1)box(x,y+1,2,1,'#836351')
   }
 }
 function fern(x,y,L,s,k){
   for(let d=0;d<L;d++){
      let t=d/L,u=x+s*L*t*.65,v=y-L*(1.35*t-.68*t*t);
      box(u,v,1,2,leaves[k]);
      if(d%4===0){
        let w=(1-t)*L*.2+2;
        ln(u,v,u-s*w*.78,v-w,2,leaves[k]);
        ln(u,v,u+s*w*1.3,v+w*.2,2,leaves[k+1])
      }
   }
 }
 for(let s of [-1,1]){
   for(let i=0;i<85;i++){
     let x=230+s*(230-R(180)),y=219+R(20)-(abs(x-230)>154?R(53):R(18));
     fern(x,y,12+R(34),P([-1,1]),U(5))
   }
   for(let i=0;i<20;i++){
     const x=230+s*(135+R(95)),y=152+R(57);
     ln(x,y,x+s*5,y+9,1,leaves[3]);oval(x,y,2,2,P(night?['#6086ad','#75a1cb']:river?['#fff2ca','#c5b2ff']:['#ffb442','#f58243']));box(x,y,1,1,'#ffffac')
   }
 }
 for(let i=0;i<(night?50:18);i++){
  const x=R(460),y=70+R(132);glow(x,y,5,night?'#b0fa9588':'#fff5b369');box(x,y,1,1,'#fffead')
 }
 let v=c.createRadialGradient(230,106,80,230,106,250);v.addColorStop(0,'#00000000');v.addColorStop(1,'#02161c52');c.fillStyle=v;c.fillRect(0,0,W,H);
 return e
}
function stone(c,i,arrow='',last=false){
 const [x,y]=where(1,i),{oval,ln,box}=context(c);
 oval(x,y+11,34,8,'#1739347a');ln(x-35,y+11,x-23,y+11,1,'#c4ffef');ln(x+24,y+12,x+32,y+12,1,'#c4ffef');
 if(arrow){
   oval(x,y,31,15,'#12433e');oval(x,y,28,14,last?'#ffe085':'#c7dfb3');return
 }
 oval(x,y+1,32,16,'#163937');oval(x,y,30,15,'#40575b');oval(x+2,y-4,28,13,'#728782');
 oval(x+4,y-6,24,10,'#94a194');oval(x+8,y-9,14,5,'#bac1a2');
 for(let k=0;k<11;k++)box(x-18+((i*3+21*k)%37),y-11+(17*k+i*41)%22,1+k%3,1,k%2?'#d2d3b263':'#354f4963');
 for(let k=0;k<8;k++)oval(x-22+Math.sin(i+k)*6,y-7+Math.cos(k*3+i)*4,3+k%2,2,k%3?'#54774b':'#a6bf5f')
}
function lamp(c,i,on=false){
 const [x,y]=where(2,i),{oval,ln,box,glow}=context(c);
 const wood='#2a1821',cord='#8e5342';
 ln(x,10+10*Math.sin((x-52)/358*pi),x,y-27,2,wood);
 for(let n=0;n<7;n++)ln(x-3+n,y+26,x-5+n,y+41+(i+n)%4,2,n%2?'#ed974c':'#a84736');
 box(x-4,y+23,9,9,wood);box(x-5,y+26,11,4,'#ffad44');
 glow(x,y,on?68:43,on?'#ffdc5cfc':'#f58a3666');
 for(let s of [-1,1]){
   oval(x,y+24*s,17,5,wood);
   box(x-16,y+24*s-2,33,4,cord);box(x-14,y+24*s,24,1,'#e49e52')
 }
 oval(x,y,24,26,wood);oval(x,y,22,25,on?'#ffdb47':'#994327');
 oval(x,y,19,24,on?'#fff997':'#cc5a31');oval(x,y,15,23,on?'#ffffce':'#e47b3d');
 for(let h=-18;h<22;h+=6){
   let dx=floor(Math.sqrt(23*23-h*h));box(x-dx,y+h,dx*2+1,1,on?'#fff7a2':'#7e202463')
 }
 if(on){
  glow(x,y,47,'#fffbaeeb');for(let k=0;k<8;k++){
    let a=k*pi*.25;
    ln(x+Math.cos(a)*31,y+Math.sin(a)*31,x+Math.cos(a)*38,y+Math.sin(a)*38,2,'#ffec77')
  }
 }else oval(x,y,10,10,'#671f18a1');
 for(let k=0;k<11;k++)box(x-16+Math.sin(i*5+k)*14,153+k*4,4+4*(k%3),1,on?'#ffcb66':'#d9b87d57')
}

function where(j,i){return j===1?[94+(i%7)*45,60+floor(i/7)*32]:[92+i*94,91+(i===0||i===3?0:17)]}
function woodland(c,j,t){
 c.save();c.imageSmoothingEnabled=false;c.drawImage(forest(j),0,0);c.restore();
 const {glow,box}=context(c);
 for(let i=0;i<23;i++){
   const x=230+201*Math.sin(i*1.96+t/11500),y=99+76*Math.sin(i*7.65+t/5100);
   c.globalAlpha=.32+.27*Math.sin(i+t/520);
   if(j===1)box(x,122+y*.48,5,1,'#e2ffed');else{glow(x,y,4,'#fffca09a');box(x,y,1,1,'#fffb99')}
 }c.globalAlpha=1
}
function circle(c,x,y,r,fill,stroke,w=1){
 c.beginPath();c.arc(x,y,r,0,2*pi);
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function line(c,pts,ink,w=1){
 c.strokeStyle=ink;c.lineWidth=w;c.beginPath();
 pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()
}
function labelAt(c,x,y,text,ink='#fff5ce',bg='#082b25e0'){
 c.save();c.font='bold 9px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';
 const w=c.measureText(text).width+17;
 c.fillStyle=bg;c.beginPath();c.roundRect(x-w*.5,y-9,w,18,5);c.fill();
 c.fillStyle=ink;c.fillText(text,x,y+.5);c.restore()
}
function net(c,x,y,r,angle,on){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/31,r/31);
 line(c,[[0,28],[0,158]],'#402c18',7);line(c,[[0,28],[0,158]],'#c68747',4);
 for(let i=29;i<43;i+=3)line(c,[[-3,i],[3,i-.5]],'#ffdfa1',1.7);
 circle(c,0,0,31,'#d6f5dd29','#33281f',4);circle(c,0,0,31,null,on?'#ffe79b':'#dddfce',2);c.clip();
 for(let a of [-1,1])for(let i=-55;i<=55;i+=9)line(c,[[-32,i-a*32],[32,i+a*32]],'#ecffed81',.72);
 c.restore()
}
/*#include src/oak/oak.js*/
/*#include src/stream/stream.js*/
/*#include src/moon/moon.js*/
const games=[oak,stream,moon,wildLog,wildMeadow,wildBamboo];

const ratings=['成功','出色','完美'];

const pools=[
 ['rhino','flat','saw','atlas','elephant','giraffe','elk','metal'],
 ['bomb','jewel','goliath','diver','tiger','frog','rosalia'],
 ['rain','herc','saw','granti','trident','atlas','diver'],
 ['flat','herc','rhino','elephant','elk','miyama','metal','rosalia'],
 ['jewel','rain','goliath','lady','rose','sun','fork','bright','gold'],
 ['bomb','saw','flat','frog','trident','tiger','miyama','gold','giraffe']
];
locations.forEach((p,i)=>p.pool=pools[i]);
const whereSpecies=k=>locations.filter(p=>p.pool.includes(k)).map(p=>p.name).join(' · ');
const practice=()=>dailyRoom()===0;
let outing=null,detach=null;
function book(){return locations.map((_,i)=>[1,2,3].includes(S.fieldBest?.[i])?S.fieldBest[i]:0)}
function trails(){
 const n=day()-1,j=n%6;
 return [j,...(book().every(Boolean)?[(j+3)%6]:[])].map((k,i)=>({j:k,sp:pools[k][(floor(n/6)+i)%pools[k].length]}))
}
function alive(r){return !!r&&r===run&&r.game===S&&r.time===S.time&&r.el.isConnected&&$('modal').open}
function ready(){return prize&&prize.game===S&&prize.day===day()}
function end(){if(detach)detach();detach=null;cancelAnimationFrame(frame);run=null}
function paint(r){
 const c=r.el.getContext('2d');c.save();c.scale(2,2);
 try{games[r.j].draw(c,r.t,r)}finally{c.restore()}
}
function wildOne(j,sp,rare){
 const next=S.next;let b;
 try{
  for(let i=0;i<25;i++){
   S.next=next;b=makeCatch(sp,rare?1:0,locations[j].name);
   if(rare||rank(b)<2)break
  }
 }finally{S.next=next}
 if(rare){
  if(rand(100)<67)b.genes.h=pick([...fantasyHues])+'N';
  if(rank(b)<2)b.genes.g='gg'
 }else if(rand(100)<45){
  b.genes.h='NN';if(rand(3))b.genes.p='NN'
 }
 if(b.genes.p==='NN'&&b.genes.h==='NN'&&rand(2))b.genes.p=pick(['S','D','V','L'])+'N';
 b.wildQuality=0;return b
}
function mix(items){
 const arr=items.slice();for(let i=arr.length-1;i>0;i--){let j=rand(i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr
}
function specimen(s,b,tracked=false){
 const anchor=s.anchors.shift();if(!anchor)return;
 const [ox,oy,rot]=anchor;
 const size=adult(b)?clamp(47+Math.sqrt(b.mm)*6.35+(b.founder?16:0),65,154):92;
 const a={b,n:s.spots.length,ox,oy,x:ox,y:oy,rot,size,known:false,gone:false,tracked};s.spots.push(a);return a
}
function makeArea(j,sp,tracked){
 const w=weatherAt(),p=locations[j],pool=p.pool,featured=w.boss&&w.boss.j===j&&!hasLeader(w.boss)?w.boss:null;
 const s={j,game:S,time:S.time,spots:[],anchors:mix(seekArt.spots(j)),weather:w,selected:null,t:0,tracked,sp,featured};
 const fav=pool.filter(k=>stockPeak[k]===stockCycle(S.time));
 const count=4+Number(w.nightUV)+Number(j===3&&w.sky==='雷雨后'||j===0&&w.sky==='雨后'||j===4&&w.sunny&&w.bright||w.season==='夏'&&j===0);
 const listing=[];
 if(sp)listing.push(sp);
 for(let i=0;listing.length<count&&i<35;i++){
  let available=pool.filter(k=>!listing.includes(k)&&k!==featured?.sp);
  if(!available.length)available=pool;
  const bonus=[...w.favored,...w.favored,...fav,...(!w.bright?['rain','herc','flat','saw']:['jewel','lady','rose','tiger'])].filter(k=>available.includes(k));
  listing.push(pick([...available,...bonus]))
 }
 if(!sp&&!featured&&rand(100)<44)listing[listing.length-1]=listing[0];
 listing.forEach((k,i)=>{
  const b=wildOne(j,k,tracked&&i===0||rand(100)<w.rare);
  if(i>0&&k===listing[0]&&s.spots[0].b.sex===b.sex){b.sex=b.sex==='M'?'F':'M';b.mm=sizeOf(b)}
  specimen(s,b,tracked&&i===0)
 });
 if(j===0&&w.sky==='雨后'&&!listing.includes('rhino'))specimen(s,wildOne(0,'rhino',false));
 if(j===3&&w.season==='秋'){
  const b=wildOne(j,pick(['rhino','saw','flat']),false);
  Object.assign(b,{stage:'L3',age:0,prog:1,weight:round(spec(b).weight*.5),sexed:true,source:'秋叶下的幼虫 · 菌光朽木',talent:'洞察'});
  b.genes.size=[2,2,2,2,1,rand(3)];delete b.mm;specimen(s,b)
 }
 return s
}
function gear(){
 end();
 modal('野采装备 · 永久升级',`<section class="fd-ui trek-store"><div class="fd-head"><b>可用 ${S.cash} 虫币</b>${button('返回野采','wildTrip()')}</div>
 <div class="trek-grid">${trekTools.map(([k,name,cost,glyph,desc])=>`<article class="trek-item ${hasGear(k)?'equipped':''}"><i>${icon(glyph)}</i><div><b>${name}</b><p>${desc}</p></div>${button(hasGear(k)?'已装备':cost+' 虫币',`pupaField.acquire('${k}')`,hasGear(k)?'':'main',hasGear(k)||S.cash<cost)}</article>`).join('')}</div><div class="fd-caption">购买后自动装备，所有林地通用。装备随存档保存，重新开始会重置。</div></section>`,'wide')
}
function acquire(k){
 const item=trekTools.find(a=>a[0]===k);
 if(!item||hasGear(k)||!funds(item[2])||!document.querySelector('.trek-store'))return;
 S.cash-=item[2];(S.tools??=[]).push(k);
 log(null,`购入${item[1]}，花费 ${item[2]} 虫币。`);render();gear()
}
function bestiary(){
 end();modal('首领手记 · 出没条件',`<section class="fd-ui trek-book">
 <div class="fd-head"><b>已收服 ${sovereigns.filter(hasLeader).length} / 5</b>${button('返回野采','wildTrip()')}</div>
 <div class="fd-caption">在对应时段进入林地，仔细观察三只不同的甲虫，等首领现身。找到它、完成采集，再赢得相扑。每位首领仅收服一次，家纹与特别色可传给同种后代。</div>
 <div class="chiefs">${sovereigns.map(o=>{const b=fieldLeader(o);return `<article>${pic(b,100)}<div><b>${o.line}　·　${spec(b).name}</b><div>${locations[o.j].name}　/　${o.rule}</div><p>${o.talent}　·　${colors[o.h]}${coat[o.p]}　·　${b.mm} mm</p></div>
 ${hasLeader(o)?'<em>已收服</em>':o.test(weatherAt())?button('前往寻找',`pupaField.go(${o.j})`,'main'):`<em>${traceTime(o)}</em>`}</article>`}).join('')}</div>
 <div class="fd-caption">游戏第 1、11、21 天等每隔十天迎来满月夜。一天分为早晚，时段跟随饲育室推进。</div></section>`,'wide')
}
function map(){
 end();if(ready())return show();prize=null;
 const visits=book(),n=visits.filter(Boolean).length,routes=trails(),train=practice(),w=weatherAt(),boss=w.boss&&!hasLeader(w.boss)&&w.boss;
 const next=weatherAt(S.time+1),limit=hasGear('box')?2:1;
 modal('野采 · 林地调查',`<section class="fd-ui fd-map">
  <div class="fd-head trek-head"><div><b>第 ${day()} 天　${clock()}　·　${w.label}</b><span>下个时段　${next.bright?'早':'晚'} · ${next.sky}　/　今日可带回 ${dailyRoom()} 只　/　空箱 ${space()}</span></div><div class="fd-links">${button('首领手记','pupaField.bestiary()')}${button('野采装备 · '+(S.tools?.length||0)+'/6','pupaField.gear()')}</div></div>
  <div class="fd-daily"><div><b>${icon('zoom')}${boss?locations[boss.j].name+' · 首领「'+boss.line+'」':w.season==='秋'?'菌光朽木 · 林下寻幼虫':'今日林讯'}</b><span>${boss?'同一片林地观察三只，首领才会露面。':w.season==='秋'?'落叶下可以找到高潜力的三龄幼虫。':w.note}</span></div>
   <div class="fd-links">${routes.map(({j,sp},i)=>`<button id="fdTrace${i}" onclick="pupaField.go(${j},'${sp}',true)">追踪稀有　${locations[j].name} · ${SP[sp].name} ${icon('right')}</button>`).join('')}</div></div>
  ${train||!space()?`<div class="fd-alert">${train?'今天已带回 '+limit+' 只，仍可自由练习。'+(limit===1?'购入便携采集箱，今天还能带回一只。':''):'主架已满，腾出一格即可接收新甲虫。 '+button('整理饲育架','rackOffice.open("field")','main')+button('扩建','space11.open("field")')}</div>`:''}
  <div class="fd-grid">${locations.map((p,i)=>`<button class="fd-card" onclick="pupaField.go(${i})">
   <div class="fd-hero"><canvas id="fdhero${i}" width="648" height="324"></canvas>
   <em>${pad(i+1)}　${p.pool.length} 种</em>${boss&&boss.j===i?'<i class="boss-hot">✦ 首领出没</i>':visits[i]?`<i>${icon('check')}${ratings[visits[i]-1]}</i>`:''}
   <b>${p.name}</b><strong>${p.verb} ${icon('right')}</strong></div>
   <div class="fd-animals">${[...p.pool].sort((a,b)=>Number(w.favored.includes(b))-Number(w.favored.includes(a))).slice(0,3).map(k=>`<span>${SP[k].name}</span>`).join('')}<span>…</span></div>
   </button>`).join('')}</div>
  <div class="fd-notes">${icon('book')}<b>调查印记　${n} / 6</b><span>${n===6?'每天有两条稀有踪迹。':'集齐后每天多一条稀有踪迹。'}进入林地点击甲虫，观察后再决定捕获哪一只。</span></div></section>`,'wide');
 const cards=locations.map((_,i)=>$('fdhero'+i));let index=0;
 function preview(){if(!cards[index]?.isConnected)return;observeLens.still(cards[index],index,w);if(++index<cards.length)requestAnimationFrame(preview)}preview()
}
function findSpecies(sp){const j=pools.findIndex(a=>a.includes(sp));if(j>=0)go(j,sp)}
function go(j,sp,tracked=false){
 if(ready())return show();end();prize=null;
 const p=locations[j];if(!p)return;
 if(!p.pool.includes(sp))sp=null;
 tracked=tracked&&trails().some(a=>a.j===j&&a.sp===sp);
 outing=makeArea(j,sp,tracked);explore(outing)
}
function station(s){return s&&s===outing&&s.game===S&&s.time===S.time}
function explore(s){
 end();if(!station(s))return map();
 const p=locations[s.j],w=s.weather;
 s.selected=null;s.visible=s.spots.filter(a=>!a.gone).length;
 modal(`林间观察　/　${p.name}`,`<section class="fd-ui seek-shell">
  <div class="fd-head seek-head"><b>${w.label}　·　${s.sp?(s.tracked?'稀有踪迹 · ':'寻找 ')+SP[s.sp].name:p.verb}</b>
  <div class="fd-controls">${button('换地点','wildTrip()')}${button('再探一片',`pupaField.go(${s.j},${s.sp?"'"+s.sp+"'":'null'},${!!s.tracked})`)}</div></div>
  <div class="seek-layout"><div class="seek-habitat"><canvas id="seekStage" width="1440" height="720" aria-label="在画面中移动放大镜，点甲虫观察"></canvas></div>
  <div id="seekInfo"></div></div>
  <div class="seek-message"><span id="seekClue" role="status"></span>${button('观察动静','pupaField.hint()')}</div>
  <div class="seek-found"><div><b id="seekCount"></b><small>点记录比较个体</small></div><div id="seekStrip"></div></div>
  <div class="fd-caption">${w.note} ${w.nightUV?'紫外诱虫灯已开启。':''}单只稀有率 ${w.rare}%。${s.tracked?'本片必有一只追踪目标。':''}${practice()?'采集箱已满，当前为练习。':'今天还能带回 '+dailyRoom()+' 只。'}</div></section>`,'wide');
 updatePanel(s);
 const el=$('seekStage');detach=observeLens.mount(el,s,a=>{
  if(!a){$('seekClue').textContent='这里没有虫。留意会动的足和触角，或点「观察动静」。';return}
  select(a.n)
 },()=>station(s)&&$('modal').open)
}
function paintPortrait(el,b){
 if(!el)return;
 const c=el.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(adult(b)?bugHD(b):sprite(b),0,0,el.width,el.height)
}
function updatePanel(s,msg=''){
 const a=s.selected,records=s.spots.filter(v=>v.known);
 const unseen=s.spots.filter(v=>!v.gone&&!v.known);
 if(!a){
  $('seekInfo').innerHTML=`<div class="seek-empty">${icon('zoom')}<b>在林间找一找</b><p>移动指针或按住拖动，用放大镜查看虫体。点中它，就能查看体长和花色。</p><small>放大 ${hasGear('lens')?'2.7':'1.8'} 倍　·　观察不会惊动甲虫</small></div>`
 }else{
  const b=a.b,g=adult(b),fancy=isFancy(b);
  $('seekInfo').innerHTML=`<div class="seek-card"><div class="seek-photo"><canvas width="320" height="320" id="seekPic"></canvas><em>${b.founder?'首领':a.tracked?'追踪目标':!g?'三龄幼虫':rank(b)>=2?'稀有':'已观察'}</em></div>
   <div class="seek-name"><b>${b.founder?b.line+' · ':''}${spec(b).name} ${sex(b)}</b><i>${spec(b).latin}</i>
   <strong>${g?b.mm+' mm':b.weight+' g'} <small>${g?individual(b):'潜力 '+potential(b.genes)+'/12'}</small></strong>
   <div>${g?morph(b):'秋叶下的三龄幼虫'}</div><div>${familyMark(b)}　·　${b.talent}</div></div>
   ${button(b.founder?'锁定首领':rank(b)>=2?'锁定目标 · 需相扑':'选它 · '+locations[s.j].verb,'pupaField.pursue()','main')}</div>`;
  paintPortrait($('seekPic'),b)
 }
 $('seekCount').textContent='已观察 '+records.length+' / '+s.spots.length;
 const details=b=>b.founder?'首领':!adult(b)?'三龄幼虫':morph(b).replace('特别色·','').split(' · ')[0]+(patternKey(b)==='N'?'':coat[patternKey(b)]);
 const strip=$('seekStrip'),scroll=strip.scrollLeft;
 strip.innerHTML=records.length?records.map(a=>`<button class="seek-token ${s.selected===a?'chosen':''}" onclick="pupaField.select(${a.n})" ${a.gone?'disabled':''}><canvas width="112" height="112" id="seekToken${a.n}"></canvas><span>${spec(a.b).name} ${sex(a.b)}<small>${a.gone?'已离开':adult(a.b)?a.b.mm+' mm':a.b.weight+' g'}　${details(a.b)}</small></span></button>`).join(''):'<span class="seek-nil">找到的甲虫会留在这里，选中任意一只都可以再看。</span>';
 strip.scrollLeft=scroll;
 const sel=strip.querySelector('.chosen');
 if(sel){const rect=sel.getBoundingClientRect(),area=strip.getBoundingClientRect();if(rect.right>area.right)strip.scrollLeft+=rect.right-area.right;else if(rect.left<area.left)strip.scrollLeft-=area.left-rect.left}
 for(const a of records)paintPortrait($('seekToken'+a.n),a.b);
 $('seekClue').textContent=msg||(s.featured&&!s.called?`附近有「${s.featured.line}」出没。再观察 ${3-records.length} 只不同的甲虫。`:s.called&&!s.called.known?'有新动静！寻找出现在金色微光里的首领。':unseen.length?hasGear('shoes')?'静音鞋已装备，出手时不会惊走邻近个体。':'可以多看几只再动手，出手时可能惊走附近的虫。':'已看完这片林地。点记录对比，选一只开始捕获。')
}
function select(n){
 const s=outing;if(!station(s)||!$('seekStage'))return;
 const a=s.spots[n];if(!a||a.gone)return;
 s.selected=a;a.known=true;s.pulse=null;
 if(s.featured&&!s.called&&s.spots.filter(x=>x.known).length>=3){
  s.called=specimen(s,fieldLeader(s.featured));ringSound('victory')
 }
 updatePanel(s)
}
function hint(){
 const s=outing;if(!station(s)||!$('seekStage'))return;
 const a=s.spots.find(x=>!x.gone&&!x.known);
 if(!a){$('seekClue').textContent='附近的甲虫都已经看过了。可以选一只，或者点「再探一片」。';return}
 s.pulse=a;s.pulseTo=s.t+2200;$('seekClue').textContent='那边好像动了一下，看看闪动的圆圈。'
}
function pursue(){
 const s=outing,a=s?.selected;
 if(!station(s)||!$('seekStage')||!a?.known||a.gone)return;
 if(!hasGear('shoes')){
  const near=s.spots.filter(v=>v!==a&&!v.gone&&!v.b.founder&&!v.tracked&&Math.hypot(a.ox-v.ox,a.oy-v.oy)<515);
  if(near.length&&Math.random()<.65){pick(near).gone=true;s.noise=true}else s.noise=false
 }
 capture(s,a)
}
function resume(){
 if(!station(outing))return map();
 if(run?.done&&run.failed)outing.selected.gone=true;
 explore(outing)
}

function retry(){
 if(!station(outing)||!outing.selected||!$('fdstage'))return;
 capture(outing,outing.selected)
}
function capture(s,a){
 end();
 const {j}=s,{b,tracked}=a,{sp}=b,p=locations[j];
 modal(`野采 · ${p.name}　/　${p.verb}${practice()?' · 练习':''}`,`<div class="fd-ui fd-outing">
  <div class="fd-head"><div class="fd-choose">${pic(b,42)}<b>${b.founder?'首领「'+b.line+'」 ':''}${spec(b).name} ${sex(b)}　${adult(b)?b.mm+' mm':'三龄幼虫'}</b><span>${adult(b)?morph(b):'体型潜力 '+potential(b.genes)+'/12'}</span></div>${button('返回林间','pupaField.resume()')}</div>
  <div class="fd-game"><canvas id="fdstage" width="920" height="424" tabindex="0" aria-label="${p.desc}"></canvas></div>
  <div class="fd-bar"><b id="fdstat"></b><div class="fd-controls"><button id="fdassist" class="btn" hidden></button>${button('重新尝试','pupaField.retry()')}</div></div>
  <div id="fdfb" class="fd-fb" role="status"></div>
  <div class="fd-caption">${p.desc} ${rank(b)>=2?'捕获后还需赢得相扑。':''}${s.noise?' 刚才的动静惊走了旁边的一只。':''}</div></div>`,'wide');
 const el=$('fdstage'),game=games[j],r=run={j,el,sp,game:S,day:day(),time:S.time,b,done:false,preview:false,tracked,t:0,dt:0,button:'',status:'',hint:''};

 r.win=(q,text)=>{if(!r.done&&alive(r))win(r,q,text)};
 r.miss=text=>{
  if(r.done||!alive(r))return;
  r.failed=true;r.done=true;r.status='跟丢了';r.hint=text;r.button='';$('fdfb').classList.add('failed');$('fdassist').nextElementSibling.classList.add('main');sync();ringSound('miss')
 };
 let prev=0,pointer=null;
 function sync(){
  if(!alive(r))return;
  const a=$('fdassist');
  for(const [n,v] of [[a,r.button||''],[$('fdstat'),r.status],[$('fdfb'),r.hint]])if(n.textContent!==v)n.textContent=v;
  if(a.hidden!==!r.button)a.hidden=!r.button
 }
 function interact(ev){
  if(!alive(r)||r.done)return;
  const a=el.getBoundingClientRect(),x=(ev.clientX-a.left)*W/a.width,y=(ev.clientY-a.top)*H/a.height;
  const id=ev.pointerId;
  if(ev.type==='pointerdown'){
   if(pointer!==null||ev.button!==0||!ev.isPrimary)return;
   pointer=id;el.setPointerCapture(id);game.down?.(r,x,y,r.t)
  }else if(ev.type==='pointermove'){
   if(id===pointer||pointer===null&&ev.isPrimary)game.move?.(r,x,y,r.t)
  }else if(id===pointer){
   pointer=null;game.up?.(r,x,y,r.t,ev.type!=='pointerup')
  }
  if(ev.cancelable)ev.preventDefault();sync()
 }
 for(const name of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,interact);
 el.oncontextmenu=e=>e.preventDefault();
 $('fdassist').onclick=()=>{if(alive(r)&&!r.done){game.action?.(r,r.t);sync()}};
 function tick(now){
  if(!alive(r)||r.done)return;
  r.dt=document.hidden||!prev?0:clamp(now-prev,0,65);prev=now;
  if(!document.hidden){r.t+=r.dt;paint(r);sync()}
  if(alive(r)&&!r.done)frame=requestAnimationFrame(tick)
 }
 game.init(r);tick(performance.now())
}
function win(r,q,text){
 r.done=true;
 const b=r.b,g=b.genes;const observed=book(),newMark=!practice()&&!observed[r.j];
 b.wildQuality=q;
 if(q){
  const keys=['h','p'].filter(k=>g[k]!=='NN');
  for(const key of (q===2?keys:[pick(keys)]))if(key)g[key]=g[key][0].repeat(2)
 }
 
 if(!practice()&&observed[r.j]<q+1){observed[r.j]=q+1;S.fieldBest=observed;save()}
 const rare=rank(b)>=2;
 prize={b,game:S,day:day(),rare,won:false,text,q,j:r.j,sp:r.sp,tracked:r.tracked,shot:r.el,newMark,tries:0};
 ringSound(rare?'victory':'tap',2);show()
}
function show(){
 if(!ready())return map();
 const {b,rare,won,text,q,j,newMark,tries,shot}=prize,p=locations[j],train=practice(),locked=rare&&!won,v=venues[p.venue];
 const needs=locked?b.founder?'首领现身 · '+b.line:'稀有遭遇':won?'挑战成功':train?'练习成功':'捕获成功';
 modal('野采 · '+needs,`<section class="fd-ui fd-result">
  <div class="fd-win"><div class="fd-caught ${rare?'rare-wild':''}"><canvas id="fdbg" width="920" height="424"></canvas>${pic(b,168)}<b>${p.name}　·　${p.verb}</b></div>
   <div class="fd-ledger"><div class="fd-labels"><b>${ratings[q]}</b><b>${rarity(b)}</b>${newMark?'<b>新印记</b>':''}</div>
    <h3>${spec(b).name} ${sex(b)}</h3><small>${spec(b).latin}</small>
    ${[adult(b)?['体长',b.mm+' mm']:['体重',b.weight+' g'],adult(b)?['花色',morph(b)]:['体型潜力',potential(b.genes)+'/12'],['家纹',lineLabel(b)],['特性',b.talent],['专属技',spec(b).skill]].map(([k,v])=>`<div class="fd-entry"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div></div>
  <div class="fd-caption">${esc(text)} ${q===2?'花色与斑纹均为纯合。':q===1?'一项底色或斑纹基因已纯合。':'花色与斑纹可在繁育中传递。'}</div>
  ${locked?`<div class="fd-alert fd-rare"><b>${tries?'它还在这里，可以换一只再战。':'它摆开了架势！赢下相扑才能收服。'}</b><span>${v.name}　·　${v.plus}　/　${v.minus}</span><span>${b.talent}　${fightTrait(b.talent)}</span></div>`:won?'<div class="fd-alert">挑战成功！可以带走刚才交手的这只甲虫。</div>':''}
  ${train||!space()?`<div class="fd-alert">${train?'今天的采集箱已满，本次可练习。':'主架已满，整理或扩建后可以带走这只。请勿刷新或过夜。'}</div>`:''}
  <div class="fd-actions">${button('放归换地点','pupaField.release(false)')}${button('放归回林间','pupaField.release(true)')}${locked?'<button class="btn main" id="fdChallenge" onclick="pupaField.choose()">选择出战甲虫</button>':train?'':(!space()?button('整理腾位','rackOffice.open("field")','main')+button('扩建','space11.open("field")'):button('带回饲育室','catchBug()','main'))}</div>
  ${rare?'<div class="fd-caption fd-foot">关闭后可从「野采」返回。过夜或刷新页面后，未带回的个体会离开。</div>':''}
  </section>`);
 const c=$('fdbg').getContext('2d');c.drawImage(shot,0,0)
}
/*#include src/capture/capture.js*/
return {holding:()=>ready()&&prize.rare&&!practice(),map,go,show,take,release,choose,fight,gear,acquire,bestiary,select,pursue,hint,retry,resume,whereSpecies,findSpecies}
})();
