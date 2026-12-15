/* Macro atlas. Orthographic dorsal view on a 112-unit square, 4 samples per unit.
   The curved wing covers and thorax are cached separately from moving appendages. */
const spriteCache=new Map();
const beetlePlate=(()=>{
 const frames=new Map(),plates=new Map(),D=448,Q=D/112;
 const {PI,sin,cos,atan2,hypot,min,max,round,abs}=Math;
 const surface=(n=D)=>{const e=document.createElement('canvas');e.width=e.height=n;return e};
 // Charge the enlarged macro plates by area so changing lamps or specimens
 // cannot leave dozens of high-resolution canvases allocated on a phone.
 function keep(m,k,e,n){
  let used=(m.budget||0)+e.width*e.height;
  while(m.size&&used>n*D*D){
   const oldest=m.keys().next().value,q=m.get(oldest);used-=q.width*q.height;m.delete(oldest)
  }
  m.budget=used;m.set(k,e);return e
 }
 function touch(m,k){const e=m.get(k);m.delete(k);m.set(k,e);return e}
 const carbon='070910 14151e 272831 454856 787d89 adb8bf';
 const forest='061420 092937 0a4b4b 15826b 59ab6c b4eabb';
 const copper='160e14 311713 603021 954b26 c48141 ffc886';
 const oxblood='1e0710 421018 7f2019 b03b26 d86b3d ffbd74';
 const skins={
  rain:forest,rhino:copper,flat:carbon,bomb:'070e26 102046 103768 165397 288cbe 93dfe4',
  herc:'231d12 4f4118 7e7634 b7b856 d8d679 fff6be',
  goliath:'1b1013 43231f 683323 954a26 c4703b f7c988',
  saw:'210b11 461519 772414 9c3c1c d0602a f9ac5a',jewel:'051523 033136 006948 22aa70 7bd861 ddfc86',
  A:'231017 631e09 a84607 e88414 ffb637 ffef9e',C:'070f23 07244d 054b7f 007aa8 04bcce b3f6ff',
  P:'140e24 31183f 59227a 873fab d785e6 f8cbff',W:'38282a 82685a b59e81 ddcca6 f3eacf fffbe2',
  iron:'0d0b0f 1c1514 2e261e 4a4335 787363 b1a68a',
  orange:'380f0a 6b1908 ab3206 e0580e f9932e ffe29d'
 };
 const colors=s=>s.split(' ').map(v=>'#'+v);
 // Elytral pigments. The first key of each row is shared with the species catalogue.
 Object.assign(skins,{
  atlas:'080b0b 141614 2b2d22 4b4c3a 887e5a cbbb8d',
  elephant:'291707 58350d 855727 bb8544 dcad63 f6d79a',
  granti:'181b24 404953 777e88 b7bdbc dfded2 fff8df',
  trident:'26120e 603212 a96517 e1ab35 f5d667 fff0b3',
  giraffe:'07070c 100f13 241f26 423a3e 64594f a49577',
  elk:'160c0a 2f130f 4a1d14 742b1d 9e5030 d08254',
  metal:'20101a 47212a 73332c b85836 eb9846 f9df9b',
  miyama:'120d0a 27190f 4c301f 785133 9a7847 dfc27d',
  gold:'1e1803 493106 856407 b5970f e9d338 fcfbac',
  rose:'001919 01362a 006243 139151 62c446 ddf678',
  sun:'3c1d05 884309 c07810 f4b618 ffd558 fff4b0',
  fork:'281e0d 67521f a78835 e6c363 ffe594 fffff0',
  bright:'2a1804 734715 b88923 ebba38 fff089 fffbd2',
  lady:'370813 790810 b1120b ec2510 ff4d1b ffb357',
  tiger:'001622 004031 07512d 3f8a29 80b533 c9e078',
  rosalia:'080e19 223145 3f5a79 6e97bd a6c7e3 d9eef9',
  diver:'080d0b 111a19 193330 2a4941 50715d 91af79',
  frog:'0d1327 102f73 074999 086db5 0ed4df aafddf',
  // Eight imaginary game colourways, inherited independently from the species.
  R:'350622 790417 be1026 ef3417 ff9221 fff096',
  T:'043137 006458 23a58a 66d3a5 a8ffdb f1ffe3',
  F:'440e30 9d3466 d8658b f8a5b7 ffe4e5 fffbf5',
  I:'0b2860 1456a0 539de7 93d8ff d4fcff ffffff',
  B:'09091d 110f42 222471 503294 8661df b9bdff',
  U:'1c1051 54299d 943fd3 257bbf 0ae0bc c1ffb4',
  X:'06050d 13101c 271725 39242a 573731 fd9b42',
  Z:'30053c 611388 a72e87 e75a38 f9a545 fff98b'
 });
 // male head, female head, male & female head widths, thorax width, wing width,
 // neck length, thorax length, tail; all measurements are in the same 112 unit frame.
 const forms={
   atlas:[36,16,11,12,23,22,6,22,102],elephant:[33,16,13.4,12,23,24.6,7,22,103],
   granti:[36,17,11.3,12,20.8,22.6,7,19,104],trident:[37,16,10.8,11,22,22.5,6,21,102],
   giraffe:[44,15,16,13.5,16.3,15.4,9,15,105],elk:[35,17,18,12.7,19,18.8,10,16,103],
   metal:[47,15,14,11.2,15.5,14.6,8,13.8,104],miyama:[34,16,17.4,12.8,18.7,17.6,10,16,102],
   gold:[26,16,15.6,12.4,20.5,19.8,9,19,102],rose:[16,16,12,11.6,23.5,25.5,9,23,97],
   sun:[17,17,11,11,22,24.8,8,23,98],fork:[27,16,12,12,21,22,7,19.8,100],
   bright:[15.5,15.5,10,10,22,24.3,6,23,99],lady:[19,19,13.2,13.4,22.1,31,6,17,94],
   tiger:[17,17,13,13.5,12.8,17,10,16,100],rosalia:[14,14,10,10,13,15,10,16,101],
   diver:[13,13,16,16,23,24,9,19.5,102],frog:[17,17,10,10,13.6,18,9,18,98]
 };
 const stagKinds=new Set(['giraffe','elk','metal','miyama','gold']);
 const largeHorn=new Set(['atlas','elephant','granti','trident','fork']);
 const scarabs=new Set(['bright','rose','sun','fork']);

 const sign={
 '赤月':'M2 -5A5 5 0 1 0 4 3Q-1 3 -1 -1Q-1 -4 2 -5ZM3.1 -4.6L3.8 -2.6 5.5 -2 3.8 -1.4 3.1 .4 2.4 -1.4 .6 -2 2.4 -2.6Z',
 '黑曜':'M-5.4 -1L-2.8 -4.5L2.8 -4.5L5.4 -1L0 5ZM-3.9 -1L-.8 3L-2.1 -1ZM1.7 -1L0 3.7L-1.7 -1ZM.8 3L3.9 -1L2.1 -1ZM-1.5 -1.6L1.5 -1.6L0 -3.8Z',
 '极光':'M-5.6 -1.4Q-1.4 -6 1 -3.1Q3 -1 5 -4Q3.7 .1 .4 -1.3Q-1.8 -3.5 -5.6 -1.4ZM-5 2Q-2 -1.7 .9 .1Q3.7 2 5.7 -1.3Q3.3 4 0 1.8Q-1.8 .6 -5 2ZM-4 4.8Q-1.5 2 .5 3Q2 4 3.7 3.5Q2.5 5.7 -.1 4.5Q-2 3.6 -4 4.8Z',
 '白夜':'M0 -5.8Q.6 -.6 5.6 0Q.5 .6 0 5.8Q-.6 .5 -5.6 0Q-.6 -.6 0 -5.8Z',
 '金冠':'M-5.5 -3.1L-2.1 -.7L0 -4.7L2.1 -.7L5.5 -3.1L4.3 2.3L-4.3 2.3ZM-4.1 3.2L4.1 3.2L4.1 4.7L-4.1 4.7Z',
 '月牙':'M2.2 -4.3A4.7 4.7 0 1 0 4.3 2Q-1.4 3.5 -1.9 -.9Q-2 -3.4 2.2 -4.3Z',
 '星芒':'M0 -5.4L1.1 -1.5 4.9 0 1.2 1.3 0 5.3 -1.2 1.3 -4.9 0 -1.2 -1.4Z',
 '山纹':'M-4.7 2.9L-.1 -4.5 2.1 -1 3.4 -2.7 5 2.9 3.5 2.9 3 -0.1 2.1 1.1 0 -1.7 -2.2 1.5 -.2 .6 1.4 3Z',
 '双环':'M-1.75 -3.2A3.3 3.3 0 1 1 -1.77 -3.2M1.75 -3.2A3.3 3.3 0 1 1 1.73 -3.2',
 '叶脉':'M-3.5 2.2Q-5.3 -4.3 4.6 -4.5Q4.8 4.2 -2.1 3.5L-4.2 5 -5 4.1 -2 1 .4 1.1 -.6 .2 2.9 -2.7 -.4 -.6 -1.4 -2.2 -1.6 .1Z',
 '日轮':'M0 -4.1A4.1 4.1 0 1 1 -.01 -4.1 M0 -1.1A1.1 1.1 0 1 1 -.01 -1.1'
 };
 function paint(c,b,phase,pose,shine,torso){
  const {sp,sex,genes:g={}}=b,Q=c.canvas.width/112;
  const R=sp==='rain',F=sp==='flat',S=sp==='saw',D=sp==='rhino',H=sp==='herc',G=sp==='goliath',B=sp==='bomb',J=sp==='jewel',M=sex==='M';
  const cfg=forms[sp],stag2=stagKinds.has(sp),horn2=largeHorn.has(sp),scarab=scarabs.has(sp);
  const felt=sp==='elephant'||sp==='miyama',fly=sp==='lady',swift=sp==='tiger',diving=sp==='diver',longhorn=sp==='rosalia',frog=sp==='frog',granite=sp==='granti';
  const big=D||H||G||horn2||scarab,stag=R||F||S||stag2,thin=B||J||fly||swift||longhorn||diving||frog;
  const red=g.c==='rr',gold=g.y==='yy',metal=g.g==='gg'?2:g.g==='Gg'?1:0;
  const h=b.genes&&typeof hueKey==='function'?hueKey(b):'N',p=b.genes&&typeof patternKey==='function'?patternKey(b):'N';
  const fantasy='RTFIBUXZ'.includes(h),natural=h==='N'&&!red;
  const off=(b.variant??3)-3,long=(M&&(stag||horn2||H||D))?(b.jaw??5)-5:0;
  const left=colors(carbon),russet=colors(copper),fire=colors(skins.orange);
  const skin=colors(h!=='N'&&skins[h]?skins[h]:red?oxblood:H&&!M?skins.iron:skins[sp]||carbon);
  const neck=fly||sp==='elk'||sp==='trident'||granite&&M?carbon:sp==='fork'||frog?skins.rose:swift?'140810 413626 4b492a 177a50 57b170 c2f69d':null;
  const crown=B?fire:H||G?left:cfg&&neck?colors(neck):skin;
  const leg=B||sp==='fork'?fire:R||J?colors(forest):D||S||diving?russet:sp==='metal'||frog||sp==='gold'?skin:swift?colors(skins.metal):red?colors(oxblood):left;
  const iridescent=R&&h==='N',ink='#0e0d0b',m=phase*PI/5,walk=pose==='walk',lash=pose==='strike',block=pose==='guard';
  const sniff=pose==='sniff',rest=pose==='rest',groom=pose==='groom',alert=pose==='alert',eat=pose==='eat';
  const climb=pose==='climb',dig=pose==='dig',squeeze=pose==='squeeze',swim=pose==='swim';
  const moving=climb||dig||squeeze||swim;
  const mix=(a,z,t)=>a+(z-a)*t,unit=x=>max(0,min(1,x));
  const bite=.5+.5*cos(m*2-.4),startle=.5+.5*cos(m),tucked=rest?1:squeeze?.79:swim?.52:eat?.28:0;
  const smooth=t=>{const p=unit(t);return p*p*(3-2*p)};
  // The broad hind paddles push together, then turn edgewise on the recovery.
  const power=swim?smooth((phase-.6)/3.9)*(1-smooth((phase-5.6)/4.4)):0;
  const feather=swim?sin(PI*unit((phase-5)/4.9))**2:0;
  // The two forelegs clean one feeler at a time. Keep a short overlap at handoff.
  const stroke=s=>groom?unit((.34+s*cos(m))*.94):0;
  const contacts=[null,null];
  const y=cfg?cfg[M?0:1]+long*.82:M?(H?42:D?36:S?40:F?32:R?31:G?25:J?13:20)+long*.9:J?14:B?19:18;
  const hw=cfg?cfg[M?2:3]:(M?(B?9:F?17.9:H?10:S?14:G?12:R?13:J?12:12):B?8.6:J?12.3:F?13.2:11.6);
  const tw=(cfg?cfg[4]:B?9.7:F?20.2:D?21:H?18.9:G?22.9:J?15.4:S?17.6:18.6)+off*.24;
  const w=(cfg?cfg[5]:B?16.4:F?19:D?23:H?21:G?24.9:J?16.6:S?17:R?19.4:18)+(M?0:.5)+off*.44;
  const sy=y+(cfg?cfg[6]:B?11:J?7:H||D?7:9),th=(cfg?cfg[7]:B?18.7:J?17.4:H?20:G?23:F?17.5:D?21:19.5)+(M?0:1);
  const top=sy+th-3.6,end=cfg?cfg[8]-(M?0:horn2||stag2?6:0):M?(B?99:J?103:F?101:S?104:102):(J?103:B?99:96),hh=end-top;

  const bg=()=>c.save(),back=()=>c.restore(),tr=(x,y)=>c.translate(x,y),sc=(x,y)=>c.scale(x,y);
  function grad(a,v){for(let j=0;j<v.length;j++){let t=v[j];if(typeof t==='string')a.addColorStop(j/(v.length-1),t);else a.addColorStop(t[0],t[1])}return a}
  function lin(x,y,X,Y,...v){return grad(c.createLinearGradient(x,y,X,Y),v)}
  function rad(x,y,r,...v){return grad(c.createRadialGradient(x,y,0,x,y,r),v)}
  function art(d,fill,stroke,size=1){
   const a=typeof d==='string'?new Path2D(d):d;
   if(fill){c.fillStyle=fill;c.fill(a)}
   if(stroke){c.lineWidth=stroke===ink||stroke==='#080d0f'||stroke==='#0e1019'?size*.46:size;c.strokeStyle=stroke;c.stroke(a)}
   return a
  }
  function line(d,color,size=.4){return art(d,null,color,size)}
  function oval(x,y,w,h,col,tilt=0){c.beginPath();c.ellipse(x,y,w,h,tilt,0,PI*2);c.fillStyle=col;c.fill()}
  function fade(x,y,a,b,tilt,...v){
   bg();tr(x,y);c.rotate(tilt);sc(a,b);c.fillStyle=rad(0,0,1,...v);c.fillRect(-1,-1,2,2);back()
  }
  function sides(f){for(const s of [-1,1]){bg();sc(s,1);f(s);back()}}
  function shellLight(x,y,rx,ry,angle,soft=false){
   fade(x,y,rx*1.8,ry*1.66,angle,'#fcfff121','#e3f6ff00');
  }
  let seed=(Number(b.id)||0)+off+91823;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function holes(x,y,r){
   oval(x,y+r*.61,r,r*.78,'#fffccd53');oval(x,y,r,r*.89,'#07051073')
  }
  function crest(){
   let d=sign[b.line];if(!d)return;
   bg();tr(0,sy+th*.66);sc(.46,.39);
   const ring=['日轮','双环'].includes(b.line);
   c.globalAlpha=.23;art(d,ring?null:'#d1c384','#c7ae6b',ring?1.35:.23);
   const tiny=new Path2D(d);c.clip(tiny);c.globalAlpha=.34;
   for(let i=0;i<44;i++)oval(sin(i*2.15)*5,cos(i*3.76)*4.6,.32,.39,i%3?'#190e0c':'#cabb85');
   back()
  }
  c.lineCap='round';c.lineJoin='round';
  // Setae on the articulating parts live in their local coordinates.
  // Their distribution is tied to the specimen and remains fixed while walking.
  function brush(n,tag,emit,tone=0){
   carapace.down(c,(((b.id||4)*37139+(b.variant||0)*1051+tag*4127)|0),n,emit,tone)
  }
  function toothRow(L,w,front,kind,s){
   const broad=big&&front;
   const n=front?(broad?3:stag?5:4):big?2:stag?3:2;
   const bias=front?.29:.36;
   for(let j=0;j<n;j++){
    const f=(j+.46)/n,x=L*(bias+(.94-bias)*f)+.19*sin(j*3.15+s);
    const span=(.5+.5*f)*w*(broad?1.06:front?.92:.82);
    const edge=w*(.33+.25*f),size=(!front&&j===0?.67:1)*span;
    const x1=x+size*(broad?.68:.78),y1=edge+size*(broad?.86:.81);
    const pad=min(size*.56,L*(1-bias)/n*.62);
    const t=new Path2D();
    t.moveTo(x-pad,.14);t.bezierCurveTo(x-pad*.62,edge,x+.2,y1-.2,x1,y1);
    t.quadraticCurveTo(x+pad,edge*.74,x+pad*1.29,-.14);t.closePath();
    const shade=lin(x-pad,edge,x1,y1,leg[1],leg[2],'#2b2018','#856546','#351c10');
    art(t,shade,'#120d08e1',.26);
    bg();c.clip(t);
    line('M'+(x-pad*.67)+' '+(.7*edge)+'Q'+x+' '+(.93*y1)+' '+x1+' '+y1,'#ffe2a5c4',.19);
    line('M'+(x+.2)+' '+edge+'L'+x1+' '+y1,'#1b1008a1',.24);
    back()
   }
  }
  function tibialSpur(L,w,front,s){
   // Terminal spur and comb at the tibia–tarsus joint.
   bg();tr(L-.2,-w*.24);sc(w*.26,w*.26);
   const len=front?3.8:4.35;
   const spur='M-1.35 -.27 C-.1 -1.6 1.48 -1.88 '+len+' -2.51 Q1.9 -.96 .18 1Z';
   art(spur,lin(-1,0,len,-2,leg[1],'#8e5825','#efd196','#3e2813'),'#21140f',.19);
   line('M-.22 -.72L'+(len-.41)+' -2.28','#ffe5b2c5',.16);
   if(!front){
    art('M-.12 1.42Q2.2 1.53 3.97 2.84 Q1.48 2.76 -.17 2.35Z',lin(0,1,4,3,leg[0],'#a96634','#d69d69'),'#251109',.2)
   }
   back();
   brush(front?20:13,s+Math.floor(L*.02)+39,(u,r,tip)=>{
    const angle=.86-u*1.76;
    const len=(.66+r()*.78)*(front?1.78:1.38);
    tip(L-.34,u*w-w*.5,cos(angle)*len,-sin(angle)*len,.11+r()*.15,.12*(u-.5))
   },big?1:0)
  }
  function palps(s){
   // Tiny palps and the pair of brushes nested under the labrum.
   const nibble=eat?bite:dig?.49*bite:squeeze?.25*startle:0;
   bg();tr(0,y+.82-nibble*1.72+(rest?.81:0));sc(hw/14,1+.19*nibble);
   const wave=eat?sin(m*2+s*.5)*.36+.10:rest?-.19:sin(m+s)*.17;
   c.rotate(wave);
   art('M.13 2.4Q.55 -1.6 2 -2.8L4.2 -2Q3.88 .08 2.91 1.74Z',lin(.25,.88,4,-1,'#281a0e','#aa7441','#2a150c'),ink,.46);
   brush(42,s*142+12,(u,r,tip)=>{
    const x=.21+3.1*u,yy=-1.24-sin(PI*u)*.48;
    tip(x,yy,.31*(r()-.5)+u*.46,-(.48+r()**2*1.9+1.05*sin(PI*u)),.11+r()*.09,.12-u*.22)
   },1);
   bg();tr(3.18,-.6);c.rotate(.36+s*wave*.36-.51*nibble);
   art('M-.48 1L-.53 -1.8Q-.18 -2 .42 -1.72L.57 -.1Z',lin(-.5,0,.52,0,ink,'#c38a4d',leg[0]),ink,.34);
   oval(-.14,-1.98,.48,.62,'#332219',.47);
   oval(-.95,-2.72,.49,1.05,lin(-1.52,-3,-.62,-2,'#0e0e0b','#967345','#190e08'),-.91);
   line('M-1.53 -3.28l.92 .66','#eac887b3',.16);
   back();back()
  }

  function newAntenna(s){
   const reach=stroke(s),fan=sin(m+1.27*s),quiet=rest?.12:1;
   const a=sin(m+.45*s)*quiet,curl=sin(.44*s+m)*2.0*quiet;
   if(longhorn){
    let px=hw*.64,py=y+2;
    const g=M?1:.72,path=[];
    let tx=px,ty=py,xmax=px,ymin=py;
    // Preserve the arc of the eleven articulated sections. Perspective shortens
    // the whole sweep at its greatest reach instead of flattening any one link.
    for(let j=1;j<=11;j++){
     const h=j/11;
     const sway=sniff?.22*sin(m+s*1.38-h*1.54):alert?-.125*startle:
       rest?.41:squeeze?.48+.13*s*cos(m-h):dig?.30+.12*sin(m+s):climb?.12*sin(m+s*1.2-h*1.45):reach*.25+curl*.028;
     tx+=9.1*cos(h*2.05+.02+sway);
     ty+=g*11.3*sin(h*2.1-.74+sway);
     xmax=max(xmax,tx);ymin=min(ymin,ty);
     path.push([tx,ty])
    }
    const qx=min(1,(52.7-px)/(xmax-px)),qy=min(1,(py-4.2)/(py-ymin));
    for(let j=1;j<=11;j++){
     const xx=hw*.64+(path[j-1][0]-hw*.64)*qx;
     const yy=y+2+(path[j-1][1]-y-2)*qy;
     if(j===3)contacts[+(s>0)]={x:xx,y:yy};
     const f='M'+px+' '+py+'L'+xx+' '+yy;
     const width=2.62-j*.125;
     line(f,ink,width+.61);line(f,'#b4cee8',width);
     line('M'+(px+(xx-px)*.58)+' '+(py+(yy-py)*.58)+'L'+xx+' '+yy,ink,width+.4);
     if([3,4,5].includes(j)){
      oval(xx,yy,3.05,1.96,ink,atan2(yy-py,xx-px));
      for(let k=-2;k<3;k++)line('M'+xx+' '+yy+'l'+(k*1.2+1)+' '+(2+k*.4),ink,.5)
     }
     px=xx;py=yy
    }return true
   }
   if(!fly&&!frog&&!swift&&!diving)return false;
   let x=hw*.68,yy=y+3,tx=fly?16:swift?37:diving?34:26,ty=fly?11:swift?8:diving?7:9;
   tx+=a*2+(sniff?fan*4.75:alert?3.1:0);
   ty+=curl+(sniff?3.6*fan:0);
   tx=mix(tx,hw+5,tucked*.88);
   ty=mix(ty,y+9,tucked);
   if(squeeze||dig||swim){
    const probe=squeeze?(1-s*cos(m))*.5:0;
    tx=mix(tx,hw+(swim?8:6)+probe*3,.83);
    ty=mix(ty,y+(swim?9:dig?3:5)-probe*11.4,.92)
   }else if(climb){tx+=fan*1.8;ty-=2.4}
   tx=mix(tx,fly?21:min(31,hw+15),reach);
   ty=max(fly||diving?4.4:6.3,mix(ty,y-2+sin(m*s)*1.4,reach));
   contacts[+(s>0)]={x:tx,y:ty};
   const n=fly?6:10;
   for(let j=1;j<=n;j++){
    let t=j/n,px=hw*.68+t*(tx-hw*.68),py=y+3+t*(ty-y-3)-(diving?-1:4)*sin(t*PI);
    py=max(3.2,py+(sniff?sin(m+s-t*2.5)*2*t*(1-t):0));
    const d='M'+x+' '+yy+'L'+px+' '+py;
    line(d,ink,1.35);line(d,diving?'#ceb871':frog?'#37c6cc':'#996956',.61);
    oval(px,py,(fly&&j>n-2?1.38:.82),fly?1:.81,leg[1],.5);
    if(frog)oval(px-.1,py-.21,.4,.23,'#d1ecf8');x=px;yy=py
   }return true
  }
  function oar(ax,ay,gait,s){
   let x=35+gait*3-10*tucked,y=min(84,ay+22+gait*4-4*tucked);
   let kneeY=ay+8,angle=gait*.21+.25*tucked;
   if(swim){
    // Distal motion lags the knee. Narrow the fan of swimming hairs during
    // recovery and unfold the paddle as it reaches outside the shell again.
    const lead=sin(m+.21*s);
    ax=27.8-5.9*power-2.1*feather;
    kneeY=ay+.9+11.4*power+1.3*lead;
    x=38.2-6.4*power-7.9*feather+.42*lead;
    y=ay+9.1+21.1*power-2.3*feather;
    angle=-.235+.748*power+.135*feather-.081*lead
   }
   shank(10,ay,ax,kneeY,6.3,0,1);
   shank(ax,kneeY,x,y,5.5,3,1);
   bg();tr(x,y);c.rotate(angle);
   if(swim)sc(1-.53*feather,1);
   for(let j=0;j<19;j++){
    const yy=j*1.1;
    const fin=swim?1+.29*sin(PI*power)-.67*feather:1;
    line('M'+(.25*yy)+' '+yy+'l'+(5-abs(yy*.33-3.5))*fin+' 3','#d3ac63bf',.3);
    if(swim)line('M'+(.20*yy)+' '+yy+'l'+(-fin*(3.2+sin(j*.28)*1.84))+' 2.7','#e9bc75c9',.25)
   }
   art('M-2.5 1Q-3 14 7.9 25Q7 6 2 0Z',lin(-1,8,5,8,leg[0],leg[3],leg[2],leg[0]),ink,.7);
   for(let i=0;i<4;i++)line('M'+(i*1.65-1)+' '+(i*4.5+5)+'l'+(5-i)+' -1.5','#dda851',.59);
   line('M1 0Q1 14 7 23','#ccab68',M?.40:.32);back()
  }
  function fatFemur(ax,ay,gait,s){
   const phase=sin(m+s*.45)*(walk?.085:rest?.003:.024);
   ax-=tucked*7;
   shank(11,ay,ax,ay+4,4.5,0,s);
   bg();tr(ax,ay+4);c.rotate(-.15+phase+gait*.12+.23*tucked);
   bg();sc(M?1:.67,M?1:.76);
   art('M-12 -7Q-4 -20 8 -12C18 -4 14 11 5 17Q0 22 -4 14Q-11 8 -12 -7Z',lin(-10,8,14,0,'#0c1940','#044482','#02826c','#658d29','#d39226','#71312e','#181052'),ink,.84);
   for(let k=0;k<4;k++){
    line('M'+(-3+k*1.8)+' 12l2.4 5.4',ink,.62)
   }
   shellLight(6,-3,4,8,.19);line('M-7 -9Q11 -14 8 4','#f8fb8a96',.68);
   back();
   art('M1 13Q12 22 7 40Q19 25 6 12Z',lin(2,0,15,0,'#161326','#073867','#2fb59b','#0d342a'),ink,.81);
   line('M5 14Q14 21 10 32','#80ece8',.61);
   for(let j=0;j<4;j++)oval(7-j*.72,39+j*1.72,1.16-j*.11,1.46,'#17212a',.48);
   line('M5 44Q2 46 4 48M5 44Q7 46 5 48',ink,.62);
   back()
  }
  function mandibles(s){
   const tooth=sp==='elk'?colors(skins.elk):sp==='metal'?colors(skins.metal):sp==='gold'?colors(skins.gold):sp==='miyama'?colors(skins.miyama):left;
   const shape={
    giraffe:'M4 -1L7 -14L3 -18L8.2 -17Q10 -23 7 -26L6 -29L2.4 -32Q11 -31 12 -21L14 -5L10 .4Z',
    elk:'M2 -.4L7.75 -13L1 -19L10.5 -17Q13 -23 9 -25L2 -23L8 -28L6 -32Q15 -30 15 -18Q15 -10 12 -2L9 .3Z',
    metal:'M4.5 -.3Q5.5 -6 7 -14L3 -15L7 -16Q8 -24 3 -32Q12 -28 12 -20Q11.5 -9 10 -1Z',
    miyama:'M3 -.2L3 -4L7 -10L.5 -16L7 -15Q12 -20 8 -25L3 -27L6 -29L4 -32Q13 -30 14 -23Q16 -15 11 -1Z',
    gold:'M2.2 0L5 -13L2 -19L6 -18L4 -32Q16 -23 12 -8L10 -.7Z'
   }[sp];
   const d=art(shape,lin(4,-5,15,-3,tooth[1],tooth[3],tooth[4],tooth[2],tooth[0]),ink,.73);
   bg();c.clip(d);
   line(d,'#10101f9a',2.2);line(d,tooth[5]+'ad',.68);
   fade(9.6,-19,2.4,11,.1,'#ffefdb61','#fffff100');
   back();
   if(sp==='metal'||sp==='giraffe'||sp==='miyama'){
    let n=sp==='giraffe'?8:sp==='miyama'?3:6;
    for(let i=0;i<n;i++){
     let x=sp==='miyama'?8.9:sp==='metal'?5.6+i*.33:6+i*.27;
     let yy=sp==='miyama'?-18-i*2.8:-5-i*(sp==='metal'?3.3:2.55);
     let l=sp==='metal'?1.43:i===2?3.14:2.25;
     art('M'+(x+1.65)+' '+(yy+.7)+'l-'+(l+1.75)+' -1.57 1.03 1.41 '+l+' .69Z',tooth[2],ink,.37)
    }
   }
   if(sp==='gold'){
    for(let j=0;j<20;j++)line('M'+(5.3+j*.07)+' '+(-6-.81*j)+'l-'+(1.1+sin(j)*.46)+' -1.55','#f9ca6d',.39)
   }
  }
  function headHorn(){
   const brassy=sp==='elephant'?colors(skins.iron):sp==='fork'?colors(skins.elk):left;
   const src={
    atlas:'M-4 3Q-1 -13 0 -34Q4 -27 3 -17L3 -9L5 3Z',
    trident:'M-4 3Q-1 -9 -3 -16L-2 -31L0 -34Q3 -32 3 -17Q1 -7 4 3Z',
    elephant:'M-6 2Q-2 -8 -3 -23L-8 -34L-1 -29L0 -28L1 -29L8 -34L3 -23Q2 -8 6 2Z',
    fork:'M-4 2L-3 -10Q-14 -16 -15 -34L-11 -32Q-8 -22 0 -20Q8 -22 11 -32L15 -34Q14 -16 3 -10L4 2Z'
   }[sp];
   const shape=art(src,lin(-4,-13,5,-13,brassy[0],brassy[3],brassy[4],brassy[2],brassy[1]),ink,.81);
   bg();c.clip(shape);line(shape,'#08071289',2.4);line(shape,brassy[5]+'9f',.73);
   if(sp==='fork')sides(()=>line('M11 -28Q9 -20 1 -16',brassy[5],.82));
   else line('M-1 -5Q1 -16 0 -26','#fff4e18d',.61);
   back()
  }
  function pairedHorn(){
   const style=sp==='elephant'?colors(skins.iron):left;
   bg();tr(0,sy+th*.3);sc(tw/22,(sy+th*.3-6)/42);
   sides(()=>{
    const src={
     atlas:'M9 0Q19 -19 7 -42Q27 -25 17 0Q13 3 9 0Z',
     elephant:'M11 4Q16 -6 19 -20Q23 -9 18 1Q15 4 11 4Z',
     trident:'M10 1Q18 -18 13 -33Q24 -24 16 1L10 1ZM5 -3Q11 -23 8 -28Q17 -19 10 -3Z'
    }[sp];
    const d=art(src,lin(10,-8,19,-8,style[0],style[3],style[4],style[2],style[1]),ink,.77);
    bg();c.clip(d);line(d,style[0]+'af',1.92);line(d,style[5]+'9b',.5);
    fade(16,-13,2.2,10,.09,'#fffdf090','#fffceb00');back()
   });back()
  }

  function feelers(s){
   if(newAntenna(s))return;
   let reach=sin(m+s*1.8)*(walk?1.9:1.62)+1.43*cos((Number(b.id)||3)*2+s),ax=hw+1,ay=y+4.8;
   let ex=ax+(B?23:J?9:stag?12:8)+reach*(block?-.2:1.2);
   let ey=max(4.95,ay-(B?16:J?13:stag?14:9)+reach*(1.4+s*.4)+(block?4:lash?-2:0));
   // Sweep the antenna around its socket. The tips fold toward the thorax at rest.
   const u=stroke(s),wave=sin(m+s*1.32);
   if(sniff||alert||rest||eat||groom){
    const a=sniff?.49*wave:alert?-.13-.12*startle:rest?.91+.024*wave:eat?.29+.075*wave:0;
    const dx=ex-ax,dy=ey-ay;
    ex=ax+(dx*cos(a)-dy*sin(a))*(1-.23*tucked);
    ey=ay+(dx*sin(a)+dy*cos(a));
    if(rest){ex=hw+(B?12:7)+.21*wave;ey=ay+(B?10:3.15)+.22*wave}
    ex=mix(ex,ax+(B?16:stag?10:8),u);
    ey=mix(ey,y-4.4+sin(m*s)*2,u);
    ex=max(hw+4,min(47,ex));
    ey=max(stag||big?5.45:4.8,ey)
   }
   if(moving){
    const probe=squeeze?(1-s*cos(m))*.5:0;
    if(climb){ex-=.85;ey-=1.95+1.2*wave}
    else{
     ex=hw+(dig?8.3:6.1)+1.65*wave-probe;
     ey=y+(swim?6.1:dig?1.7:3.2)+wave*1.4-probe*12.6
    }
    ey=max(stag||big?5.7:4.9,ey)
   }
   contacts[+(s>0)]={x:ex-1.14,y:ey+1.6};
   const d='M'+(ax-3)+' '+ay+'Q'+(ex-2)+' '+(ay+1)+' '+(ex-1.4)+' '+(ey+5)+'L'+ex+' '+ey;
   line(d,ink,1.13);line(d,leg[2],.59);
   const n=B?12:6;
   for(let i=0;i<n;i++){
    const t=1-i/n,px=(ax-3)*t*t+2*t*(1-t)*(ex-2)+(1-t)**2*(ex-1.4);
    const py=ay*t*t+2*t*(1-t)*(ay+1)+(1-t)**2*(ey+5);
    oval(px,py,.8,.71,leg[1]);oval(px-.15,py-.42,.47,.17,leg[4])
   }
   for(let i=0;i<4;i++){
    const xx=ex-i*.35,yy=ey+i*1.28;
    if(stag||big){
      // Fan-shaped lamellae with sensilla anchored to the outer edge.
      const dx=big?2.63-i*.2:4.75-i*.62,dy=3.1-.35*i+(sniff?.51*wave*(1.5-i):0),L=hypot(dx,dy);
      bg();tr(xx,yy+.45);c.rotate(atan2(-dy,-dx));sc(L/5,big?1.25:1);
      art('M-.36 -.05 Q-.42 -.82 1 -.63 C3 -.53 4.93 -1.32 5.36 -.32 C5.77 .57 4.25 .58 2.96 .71 Q.1 1.22 -.36 -.05Z',
       lin(0,-.77,0,.86,leg[0],leg[2],leg[3],leg[1],leg[0]),ink,.62);
      line('M.2 .42Q1.02 .48 4.95 -.16',leg[4]+'94',.13);
      if(!i)brush(19,213+s,(u,r,tip)=>tip(.44+4.53*u,.43,.14+r()*.42,.3+r()*.85,.116,.12),big?1:0);
      back()
    }else{
     oval(xx,yy,.78,.94,leg[2]);oval(xx-.15,yy-.24,.51,.36,leg[4])
    }
   }
  }
  function shank(ax,ay,bx,by,w,kind,s){
   const L=hypot(bx-ax,by-ay);w*=thinner(kind);function thinner(k){return k===0?.89:k===1?.94:.84}
   bg();tr(ax,ay);c.rotate(atan2(by-ay,bx-ax));
   const front=kind===1,thigh=kind===0;
   const Z=front?1:-1;if(!thigh)sc(1,Z);
   if(!thigh&&!thin)toothRow(L,w,front,kind,s);
   const shape=thigh?'M0 0Q0 -1.9 2 -2.3C4 -3.3 9 -3.2 13 -1.3Q16 .5 13 1.55C9 3.1 3 2.25 1 1.8Z':'M-.48 0 Q0 -1.45 2 -1 Q7 -.6 11 -1.6 L14 -2.25 Q15 .37 14 2.7 Q10 1.4 6 1.4 Q0 1.9 -.48 0Z';
   bg();sc(L/14,w/(thigh?4.9:3.9));
   let ramp=[leg[0],leg[1],leg[2],leg[3],leg[1],leg[1],leg[0]];if((by-ay)*s*(thigh?1:Z)<0)ramp.reverse();
   art(shape,lin(-.4,-2.6,.42,2.7,...ramp),ink,.66);
   line(thigh?'M2.3 -1.45 Q6 -2.22 10 -.91':'M2 -.45 Q8 .6 12 -1',leg[5]+'6f',.21);
   for(let i=0;i<13;i++){
    let rx=2+rnd()*10,ry=rnd()*2-1;
    if(thigh||!thin)holes(rx,ry,.12)
   }
   back();
   // Pelecotropic combs grow out of the tibial edge. Softer hairs emerge
   // behind the femur and cross over one another when the knee flexes.
   if(thigh){
    const dir=by>ay?1:-1;
    brush(thin?18:big?52:39,kind*151+s*2,(u,r,tip)=>{
     const x=L*(.44+.52*u);
     const shaft=w*(.53-.36*u*u);
     tip(x,dir*(shaft-r()*.25),.17+r()*1.94,dir*(.3+r()*1.5),.07+r()*.16,-dir*.12)
    },big?1:0)
   }else{
    brush(thin?16:front?51:32,s*33+kind,(u,r,tip)=>{
     const x=L*(.15+.80*u),len=(thin?.64:front?1.24:.92)*(.59+r()**1.36*1.42);
     const root=-w*(.18+.29*u*u);
     tip(x,root+r()*.3,len*(.6+r()*.54),-len*(.37+r()*.82),.1+r()*.15,.12-r()*.28)
    },big?1:0);
    for(let j=0;j<(thin?2:front?6:4);j++){
     const t=(j+.5)/(thin?2:front?6:4),x=L*(.24+.76*t),y=-w*(.14+.22*t*t);
     const len=(thin?1.32:front?2.61:2.04)*(.76+.26*t+.16*cos(5.13*j+s));
     bg();tr(x,y);
     const path='M-.32 .19Q.23 -.79 '+(len*.8)+' '+(-len)+'Q.67 -.42 .32 .29Z';
     art(path,lin(0,0,len,-len,'#26190d','#a76832','#ffe1a7'),'#20140b',.12);
     oval(0,0,.26,.18,leg[0]);back()
    }
    if(!thin)tibialSpur(L,w,front,s)
   }
   oval(L,0,w*.4,w*.39,ink);oval(L-.12,-w*.08,w*.35,w*.26,leg[2]);
   oval(L-.22,-w*.23,w*.19,w*.06,leg[5]);
   back()
  }
  // Two projected links. Keep the coxa attached to the body and the wrist
  // on its planted track while the knee follows the bend of this leg.
  function knee(y0,x1,y1,x2,y2,x,y,lift){
   const dx=x-8,dy=y-y0,d=max(.001,hypot(dx,dy));
   const a=hypot(x1-8,y1-y0)*(1-.09*lift);
   const b=hypot(x2-x1,y2-y1)*(1-.12*lift);
   const R=min(a+b-.12,max(abs(a-b)+.12,d));
   const u=(R*R+a*a-b*b)/(2*R),v=Math.sqrt(max(0,a*a-u*u));
   const bend=(x1-8)*(y2-y0)-(x2-8)*(y1-y0)<0?1:-1;
   return [8+(dx*u-dy*v*bend)/d,y0+(dy*u+dx*v*bend)/d]
  }
  function limbs(s,only=-1){
   if(only<1)feelers(s);
   const sidewave=sin(m+s*1.1)*.36;
   for(let n=0;n<3;n++){
    if(only>=0&&n!==only)continue;
    const front=n===0,backleg=n===2;
    const offset=sin((Number(b.id)||3)*.69+s*1.812+n*1.78);
    // Alternating tripods: front and rear pull together, opposite middle joins.
    // Six frames of contact, then four to lift, recover and set the tarsus down.
    const step=((m/(2*PI)+(s>0?.5:0)+n*.5+offset*.015)+1)%1;
    // A digging hind leg reaches its thrust two frames after the ipsilateral rake.
    const local=dig&&backleg?(step+.8)%1:step;
    const support=climb?.64:squeeze?.69:dig?.48:.6;
    const swing=unit((local-support)/(1-support));
    const lift=walk||moving?sin(PI*swing)**2:0;
    const stride=walk||moving?(local<support?2*local/support-1:cos(PI*swing)):0;
    const idle=sin(m+(s>0?PI:0)+PI*n+offset*.2)*(rest?.003:.036);
    const gait=idle+offset*.68,rise=(rest?0:max(0,cos(m+n*PI))*.057)+sin(n*4.1+s+(Number(b.id)||3));
    const oy=sy+th*(front?.38:backleg?1.31:.92);
    if(diving&&backleg){oar(26,oy,gait+stride*.89,s);continue}
    if(frog&&backleg){fatFemur(23-(climb?2:0),oy,gait+stride*(squeeze?.66:.98),s);continue}
    const ox=fly?22:swift?23:longhorn?18:min(28,w+(J?2:thin?6:3));
    let b1x=ox+(front?3:backleg?0:-.6)+rise*1.4;
    let b1y=oy+(front?-7.9:backleg?6.7:-1.1)+gait*1.95+s*1.12;
    let b2x=b1x+(front?8.68:backleg?7.6:10.7)+rise*1.3-(block?4:0);
    let b2y=b1y+(front?-14:backleg?15.2:8.3)+gait*3+sidewave*(walk||rest?0:1)+(lash&&front?-5:block&&front?3:0);
    if(fly){b2x-=2.5;b2y+=front?8:backleg?2:6}
    if(swift){b2x+=4;b2y+=front?4:backleg?9:2}
    if(diving){b2x-=5;b2y+=front?5:4}
    if(J){b2x-=5;b2y+=(front?5:backleg?0:-2)}
    if(B&&front)b2y+=3.62;
    if(big&&backleg)b2x-=3.5;
    b2y=min(98.1,max(12.2,b2y+offset*1.8));b2x=min(40,b2x+offset*1.72+(front?1.56:0));
    const wipe=front?stroke(s):0;
    let toe=(front?-1.42:backleg?1.22:.57)+offset*.37;
    if(walk||rest||wipe||alert||eat||sniff||moving){
     let x=b2x,y2=b2y;
     if(walk){
      const span=swift?5.3:fly?2.8:big?3.8:4.4;
      // A planted foot moves rearward by a constant amount per frame. On the
      // recovery stroke the tarsus draws inward and the claws curl off the bark.
      y2+=span*stride;
      x-=lift*(front?3.1:backleg?3.4:4.6);
      toe+=lift*(front?.34:backleg?-.43:.43)
     }else if(climb){
      // Claws bear inward against the branch. Front feet reach up before
      // closing their grip; the hind pair extends and releases behind.
      const radius=fly?27:big?26.3:thin?21.6:24.3;
      x=mix(x,radius+(front?2.7:backleg?.4:2)+offset,.72)+lift*(front?4.4:3.6);
      y2+=stride*(fly?5.3:6.3)+(front?-3.7:backleg?1.1:0);
      toe=front?-2.27+lift*.78:backleg?2.03-lift*.67:1.85-lift*.98;
     }else if(dig){
      // Brace on the middle legs, rake beneath the head, then throw the
      // substrate outward. Serrated forelegs engage the heaviest stroke.
      const scrape=smooth(local/.43)*(1-smooth((local-.49)/.49));
      if(front){
       const amp=big?1.1:stag?.99:thin?.87:.96;
       x=mix(x,hw+8.5,.78)+(scrape*14-lift*4.2)*amp;
       y2=oy-(big?24.4:21.9)+(scrape*15.8-2.8+lift*2.1)*amp;
       toe=-2.04+scrape*1.48+lift*.25;
      }else if(backleg){
       x-=3.3-scrape*4.1+3*lift;
       y2+=scrape*11.6-5.1;
       toe=.83+.89*scrape
      }else{
       x+=1.1-lift*2.3;y2+=stride*2.5;toe+=.24
      }
     }else if(squeeze){
      // Probe the gap one side at a time, keeping the other side folded.
      const reach=front?.5-.5*s*cos(m):0;
      x=mix(x,max(hw+3.4,w+1.4)+(backleg?.2:2.6),.9)-lift*1.6;
      y2=oy+(y2-oy)*.86+stride*3.45-reach*5.2;
      toe=front?-1.95+reach*.52:backleg?1.92:1.62-lift*.37
     }else if(swim){
      // The small legs steer. Only the broader hind pair gives a full stroke.
      x=8+(x-8)*(backleg?.88:.73)-lift*2.35;
      y2+=stride*(backleg?7.2:3.3)+(front?6.8:0);
      toe=front?-1.59+stride*.29:backleg?1.4+stride*.33:1.13+stride*.26
     }else if(rest){
      x=8+(x-8)*.61;
      y2=oy+(y2-oy)*.68;
      toe=front?-2.39:backleg?1.89:1.56;
     }else if(wipe){
      const contact=contacts[+(s>0)];
      if(contact){
       const wristX=contact.x+8.35,wristY=contact.y+3.7+2.4*sin(m*s);
       x=mix(x,wristX,wipe);y2=mix(y2,wristY,wipe);
       toe=mix(toe,-2.87+.24*sin(m*s),wipe)
      }
     }else if(alert){
      x+=(front?3:2)+1.8*startle;
      y2+=front?-3.9-startle:backleg?2.1:0;
      toe+=front?.46:backleg?-.31:.12
     }else if(front&&eat){
      x-=6.8+.88*bite;
      y2-=1.3*bite;
      toe-=.61
     }else if(front&&sniff){
      const tap=.5+.5*sin(m+1.47*s);
      x+=2.81*tap;y2-=4.1*tap;toe-=tap*.26
     }
     x=max(12,min(40.5,x));y2=max(10,min(98.1,y2));
     const [kx,ky]=knee(oy,b1x,b1y,b2x,b2y,x,y2,lift);
     // Foreshortening when a leg is raised or tucked under the thorax.
     const amount=rest?.44:walk?.63:alert?.44:wipe?.72*wipe:climb?.7:dig?.62:squeeze?.51:swim?.63:.52;
     b1x=mix(b1x,kx,amount)-(rest?5:squeeze?4.4:swim?3.1:0);b1y=mix(b1y,ky,amount);
     b2x=x;b2y=y2
    }
    shank(8,oy,b1x,b1y,(thin?3.1:G?6.2:5.25),0,s);
    shank(b1x,b1y,b2x,b2y,(thin?2:front&&big?5.55:front?4.18:3.31),n+1,s);
    if(sp==='miyama')oval(b1x*.82,b1y-1,3.02,1.33,'#db932fbd',front?-.2:.16);
    if(diving&&front&&M){oval(b2x,b2y,4.3,4.5,'#150f14');oval(b2x,b2y,3.76,3.75,lin(b2x-4,b2y,b2x+4,b2y,leg[1],leg[4],leg[2]));}
    let a=toe,ex=b2x,ey=b2y;
    for(let j=0;j<5;j++){
     const curl=climb?(1-lift)*(front?-.12:.135):squeeze?(front?.041:.074):0;
     const L=(5-j)*.18+(thin?1.56:1.42),dir=a+((front?.115:backleg?-.128:-.147)+curl)*j+gait*.13;
     let xx=ex+cos(dir)*L,yy=ey+sin(dir)*L;
     yy=min(107.1,max(4.9,yy));xx=min(50.5,xx);
     const joint=atan2(yy-ey,xx-ex),r=(thin?.57:.74)*(1-j*.066);
     bg();tr(ex,ey);c.rotate(joint);const dl=hypot(yy-ey,xx-ex);
     if(dl>.3){
      const foot='M-.23 0Q-.44 '+(-r)+' '+(dl*.2)+' '+(-r*.61)+' L'+(dl*.79)+' '+(-r*1.11)+' Q'+(dl+.53)+' 0 '+(dl*.8)+' '+(r*1.05)+'L.23 '+(r*.6)+'Z';
      art(foot,lin(0,-r,0,r,leg[0],leg[3],leg[2],leg[0]),'#0f0f11',.16);
      line('M.13 '+(-r*.46)+'l'+dl*.60+' -.07',leg[5]+'ca',.18);
      if(j<4)for(let h=0;h<3;h++){
       const side=front?-1:1;
       line('M'+(dl*.42+h*.25)+' '+(r*.54*side)+'l'+(.34+.13*h)+' '+((.6+.21*sin(h+j))*side),h%2?'#eed3a6ce':'#804f25dd',.135)
      }
     }
     back();oval(ex,ey,r*.65,r*.66,leg[1]);oval(ex-.07,ey-r*.36,r*.41,r*.19,leg[4]);
     ex=xx;ey=yy
    }
    const grip=climb?(front?-.87:.87)*(1-lift):0;
    bg();tr(ex,ey);c.rotate(a+(front?.52:backleg?-.58:-.76)+gait*.13+grip);
    sc(thin?.78:1,thin?.83:1);
    oval(0,0,.65,.68,'#100b09');
    for(const side of [-1,1]){
     bg();sc(1,side);c.rotate(side===1?.08:-.22);
     const toe='M-.39 .21 C.67 .95 2.47 2.18 3.84 .91 Q2.5 1.13 1.41 .14 Q.44 -.52 -.39 .21Z';
     art(toe,lin(.2,0,3.9,.58,leg[1],'#856445','#d8964f','#e0b179'),'#110d0a',.19);
     line('M.41 .41Q2.13 1.76 3.34 1.1','#ffeac780',.16);back()
    }
    line('M.36 0Q1.58 .34 2.58 -.2','#754f2e',.21);
    back()
   }
  }
  function tint(){
   let bands=red?['#562344','#b42640','#fd6f31','#f3953e','#9d3330','#5d2131']:
    metal===2?['#481b59','#793879','#d85555','#dca840','#8ec45b','#199e86','#185069']:
    off%2?['#460d28','#ac2e32','#d9642c','#cb952a','#719f2e','#189455','#076a60','#122d38']:
    ['#42172b','#902740','#cd5025','#d18f21','#95a631','#36873f','#046855','#08363b'];
   return bands
  }
  function wingForm(){
   if(fly)return 'M.1 .5 Q7 -2 13 2 Q20 8 20 24 Q20 41 9.8 47.6Q5 50 1.2 49.4L.1 48Z';
   if(scarab&&sp!=='bright')return 'M.1 0Q8 -.7 17.4 .9Q21 2.9 18.2 11.3C17.3 16 21 18.1 19.2 29Q17.6 42.4 13.9 46.5Q8.6 50 3.7 49.6Q.1 49 .1 45Z';
   if(diving||sp==='bright')return 'M.1 0Q14 -1.1 18.6 .7C22 10 19 28 15.7 34C13.2 39 5.1 49.8 1.2 49.8Q.1 49.7 .1 47Z';
   if(longhorn)return 'M.1 .5 Q13 -2 18.7 2Q21 5 18 24L14 46Q12 50.8 1 49Q.1 49 .1 47Z';
   if(swift)return 'M.1 0Q10 -1 16 2Q19 4 18.6 13C23 38 18 45 9 49Q7 50 .4 50Z';
   if(frog)return 'M.1 .1Q13 -2 17 3L19 5Q16 10 19 19Q23 37 15.4 46Q11 50 1.1 49Q.1 49 .1 47Z';
   if(stag2&&sp!=='gold')return 'M.1 .1Q12 -1 17.6 1.3Q20 2 19.2 10L19.8 26Q19.5 42.6 14.5 46.1Q11.1 49.4 1.2 49Q.1 49 .1 47Z';
  }
  function enamel(s,base){
   const spectrum=(...r)=>lin(.5,7,20,11,...r);
   if(natural){
    if(sp==='bright')return spectrum('#915219','#fff6a1','#ce8917','#fee563','#fffed7','#edbd30','#98700e','#ffda32','#843917');
    if(sp==='metal')return spectrum('#48201c','#7d3736','#c36741','#f7b250','#d86e32','#77322e','#452523');
    if(sp==='gold')return spectrum('#36460e','#699b18','#d1be2a','#f4e946','#dea127','#638d21','#236651');
    if(sp==='rose')return spectrum('#011824','#1d865d','#51bf55','#a9d449','#22ae68','#108968','#064544');
    if(frog)return spectrum('#261043','#6230ad','#1369bd','#0089bd','#08b4aa','#10b174','#647e1b');
    if(fly)return spectrum('#9a1b0c','#ed1807','#ff3c17','#f9421c','#d3130d','#740615');
   }
   if(h==='Z')return lin(0,0,12,44,'#ad1844','#ff4a3a','#ffc20c','#b8eb3d','#03cf96','#1089cb','#5a43d5','#9723a5');
   if(h==='U')return lin(2,3,13,48,'#280c6d','#6927d3','#1e87bf','#00facc','#59fec2','#2288bd','#751ba7');
   if(h==='B')return lin(2,0,15,44,'#120929','#321766','#743aab','#162571','#1453af','#0a174a');
   if(h==='R')return lin(-1,6,21,0,'#7e0a18','#ee1726','#ff5920','#ffc52a','#f73e19','#ca1825','#610f21');
   if(h==='X')return spectrum('#442635','#281c2e','#21161f','#321e25','#38222d','#160c19','#351723');
   return base
  }
  function colorshift(s){
   if(h==='B'){
    fade(9,26,18,6,-.94,'#ff81efb3','#c953d768','#d734dc00');
    fade(10,24,12,3,-.91,'#fcbfff8f','#5bdbeb6d','#43dbf600');
    for(let i=0;i<90;i++){
     const x=19*rnd(),y=49*rnd();
     const r=i%17===2?.56:.12+rnd()*.18;
     if(r>.5){
      fade(x,y,2.64,2.64,0,'#7fffffbe','#8dd8fc00');
      art('M'+x+' '+(y-1.95)+'l.28 1.7 1.04 .22 -1.05 .18 -.27 1.94 -.25 -1.91 -1.1 -.21 1.12 -.24Z','#fffbd6')
     }
     oval(x,y,r,r,i%4===1?'#b5fdfc':'#ffffed')
    }
   }
   if(h==='U'){
    for(let i=0;i<26;i++){
     let x=rnd()*18,y=16+x*.65;
     line('M'+x+' '+y+'l2 '+(-rnd()*12),i%2?'#69f6e849':'#caffbf54',.36)
    }
    art('M0 28Q5 16 11 22T21 19L22 22Q16 28 11 24T0 30Z','#caffd265')
   }
   if(h==='X'){
    for(let d of ['M8 1L4 10L12 17L10 23L16 34L7 42L6 50','M11 16L17 14L19 7','M1 13L4 10','M10 23L3 26L.5 30','M16 34L19 29','M12 38L9 34L7 35','M6 44L1 42','M17 14L17.5 21L21 25']){
     line(d,'#fe22062e',3);line(d,'#f04016',1.15);line(d,'#ffdd37',.53)
    }
    for(let j=0;j<11;j++)fade(19*rnd(),46*rnd(),1.9,2.4,0,'#ff8527bd','#ff490000');
   }
   if(h==='I'||h==='F'||h==='T'){
    const tint=h==='I'?'#f3ffffd9':h==='T'?'#cefff2a1':'#fff5eeef';
    for(let i=0;i<10;i++){
     let x=2+rnd()*14,y=6+rnd()*36;
     bg();tr(x,y);c.rotate(rnd()*3);
     if(h==='I')art('M0 -2L.85 -.2L0 2L-.85 -.2Z',tint);
     if(h==='F')art('M0 1.7C-2 -.4 -1.1 -2 0 -1C1.5 -2 1.5 .3 0 1.7Z',tint);
     if(h==='T')oval(0,0,.47,1.47,tint);
     back()
    }
   }
   if(h==='R')art('M.5 44Q9 33 5 18Q17 28 13 7Q22 31 13 42C16 15 10 42 10 26Q13 40 .5 44Z','#ffcf45b8');
   if(fantasy)line('M1.5 45Q18 43 18.2 10',h==='X'?'#ff741d':skin[5]+'be',.57)
  }
  function velvet(density,alpha='#ffdf9894'){
   for(let i=0;i<density;i++){
    const x=rnd()*20,y=rnd()*49,dx=.19*sin(y*.13)+.035*x-.4;
    line('M'+x+' '+y+'l'+dx+' '+(.39+rnd()*.87),i%3===2?'#2c1a105e':alpha,.16+rnd()*.12)
   }
  }
  function marks(s){
   const deep='#0c0812',cream='#fff2c1';
   if(granite){
    for(let i=0;i<24;i++){
     const r=.32+1.41*rnd()**2;
     oval(1+rnd()*17,3+rnd()*42,r,r*(.81+rnd()*.46),'#140f16',rnd()*3)
    }
   }
   if(sp==='elephant')velvet(770);
   if(sp==='miyama'&&M)velvet(375,'#e8c68074');
   if(sp==='trident'){
    art('M.1 0H1.4L.68 44L.1 48ZM17 0C17 6 21 29 15 44L20 37L23 1Z','#452014');
    line('M5 3Q8 23 5 43','#d9a36583',.78)
   }
   if(sp==='gold')line('M2 49Q17 49 20 7','#fd9f32',1.4);
   if(sp==='rose'){
    for(let [x,y,w] of [[14,16,3],[4,20,7],[10,25,5],[3,29,6],[8,37,7],[14,31,3],[5,42,4]]){
     let a=x+rnd()-.5,b=y+rnd()*2;
     art('M'+a+' '+b+'l'+w+' -.87 -2 1 .42 .7 -1.7 -.2 -1.4 .78Z','#fffae3cc')
    }
    line('M15 5Q12 14 13 25Q13 34 9 42','#0e433465',1.62)
   }
   if(sp==='sun'){
    bg();if(h!=='N')c.globalAlpha=.59;
    art('M0 2Q9 4 15.8 1L18 10L16 22Q13 29 8.5 22Q6 19 0 20ZM0 29Q3 32 8 30Q17 25 17 36Q15 45 4 45L0 43Z',lin(2,3,18,10,'#301629','#4a261f','#25121a','#692411','#4c170d'),deep,.53);
    line('M2 27Q10 24 17 29','#ffd06c80',.68);back()
   }
   if(sp==='fork'){
    const emerald=natural?lin(0,0,19,0,'#053c33','#089c62','#79ca42','#116135','#1e3e24'):'#002637c9';
    art('M0 0L5.4 0Q3 9 5 25Q4 43 1 50L0 50ZM8 2Q12 1 15 4L14 13Q10 36 9 44L6 49Q9 31 8 2Z',emerald);
    oval(16.4,5.4,2.7,3.9,deep,.34);oval(12,42,3,3.6,deep,.56)
   }
   if(sp==='bright'){
    art('M0 14Q9 23 20 14L20 18Q10 27 0 17Z','#4b2d0348');
    line('M.8 14.7Q13 19.8 20 14','#fffcef94',.59);
    fade(12,24,6,16,.18,'#ffedd347','#ffed9900')
   }
   if(fly){
    for(const [x,y,a,d] of [[0,6.8,3.2,5.0],[11.8,12.2,3.15,4.4],[6.4,28.6,3.56,5.3],[15.3,32.4,2.4,4.45]]){
     oval(x,y,a,d,deep,.01);oval(x-.48,y-.82,a*.61,d*.53,'#33395253',.08)
    }
    art('M1 0L5.7 1Q5 5 3 5Q2 3 1 0Z',cream)
   }
   if(longhorn){
    art('M.8 18Q10 23 19 16L19 25Q10 30 .5 25Z',deep,'#f0efe8b0',.45);
    oval(10,8.2,4.1,3,deep,-.18);oval(8.2,39,3.3,3.2,deep,.18);
    line('M17 4L13 42','#d0ecff99',.53)
   }
   if(swift){
    line('M14 1Q24 22 17 39Q14 46 3 49','#cc652a',1.38);
    for(let [x,y] of [[14,4],[17,13],[17,24],[16,34],[11,44],[6.5,23]]){
     oval(x,y,2.42,2.8,'#69261e9e',.32);oval(x,y,1.61,1.7,cream,.26)
    }
    for(let j=0;j<86;j++)holes(19*rnd(),46*rnd(),.3)
   }
   if(diving){
    if(!M)for(let j=0;j<9;j++){
     let x=1.6+j*1.8;
     line('M'+x+' 4q.55 11 -.8 24','#07110eff',.67);line('M'+(x+.36)+' 4q.55 11 -.8 24','#dbd7a08f',.24)
    }
    line('M17 0C21 23 13 42 .4 49','#fddd67',1.9);
    line('M15.85 1C19 23 13 41 .4 49','#72511e',.4)
   }
   if(frog)line('M16 3Q15 9 18 18Q22 42 11 48','#ffca28d8',1)
  }

  function wing(s){
   bg();tr(0,top);sc(w/20,hh/50);
   const d=wingForm()||(J?'M.1 0Q12 -1.3 17.8 1.7C22 7 18 30 13.1 36Q5.2 48 .85 49.7Q-.2 50 .12 46Z':
    F||S?'M.1 0 Q11 -1.35 17.8 1.3C20 2 20.3 9 20.1 18 C20.4 38 18 44.9 13.4 47.5Q6.7 50 1.4 49.3Q.2 49 .1 47Z':
    B?'M.12 .1Q12 -1 16.45 3.4 C21 9 22.1 34 18.72 42Q16.6 49 4 49.6Q.3 49.7 .16 47.8Z':
    'M.1 .1 Q10 -1.5 16.8 2.7 C20.1 4.4 21 18.2 19.7 28.4C18.5 42.1 12.8 49.2 2 49.75Q.36 49.9 .12 47.5Z');
   let base=lin(0,0,20,0,[0,skin[1]],[.065,skin[2]],[.25,skin[3]],[.48,skin[4]],[.72,skin[3]],[.91,skin[2]],[1,skin[0]]);
   if(iridescent) base=lin(20.3,23,1.1+shine*1.85,14,...tint());
   if(J&&h==='N'&&!red)base=lin(0,0,19,3,'#02464f','#07836f','#36c460','#78d64c','#0c926e','#07404a');
   base=enamel(s,base);
   const shape=art(d,base,'#080d0f',1.14);bg();c.clip(shape);
   if(fantasy)colorshift(s);if(cfg)marks(s);
   if(J){
    art('M7 1C9 13 6 37 .8 49 C8 41 13 20 12.1 0Z',lin(1,25,11,26,'#7c174a','#41224c','#b6324b','#922333'),'#e0bf4777',.31);
    line('M16 1C22 18 12 41 1 49','#ffc7469f',1.2)
   }
   if(H&&M){
    for(let j=0;j<12;j++){
     let xx=3+rnd()*13.8,yy=5+rnd()*36.5,r=.28+rnd()**2*1.22;
     oval(xx,yy,r,r*(.74+rnd()*.75),'#181622',rnd()*3)
    }
   }
   if(G){art('M3 0L20.5 1L20 29Q19 12 17 7Q11 5 3 0Z','#190f0f');art('M7 47Q13 46 18 38 L17 46 8 51Z','#ebe2c9')}
   if(h!=='N'&&red)line(d,'#8d2926',3.05);
   const pattern='AWFIT'.includes(h)||H&&M&&h==='N'?'#472029':h==='X'?'#ff8d2a':h==='B'||h==='U'?'#d9fff8':'#ffefb6';
   bg();c.globalAlpha=.52; if(p==='S'){
    for(const [x,y,r] of [[6,11,2.3],[14,18,2.7],[7,26,2.4],[13,34,2],[5,40,1.65]]){const a=new Path2D();for(let i=0;i<20;i++){const t=i*PI/10,R=r*(.53+.25*rnd());a.lineTo(x+cos(t)*R,y+sin(t)*R*1.26)}a.closePath();art(a,pattern)}
   }
   if(p==='D'){
    art('M1 25Q4 28 7.6 22L7.3 29Q4 31 2 30Z M10 19Q14 12 19 13L18.9 18Q13 19 10 24Z M2 36C9 37 10 30 18 30L17 33Q10 35 6 40L2 40Z',pattern)
   }
   if(p==='L')art('M4 2C7 5 7 22 2.5 44C7 42 13 13 9 1Z M14 3C15 14 14 22 11 34Q18 26 16.5 5Z',pattern);
   if(p==='V'){
    art('M2 10C11 6 8 17 21 9Q18 15 10 15C9 21 16 16 17 22Q10 20 8 23Q1 26 3 19Q7 21 7 17Q9 13 2 10Z M12 25Q24 30 16 39Q18 32 9 33C11 37 9 42 3 42Q7 39 5 35Q1 30 9 28Q17 31 12 25Z',pattern)
   }
   back();if(gold){
    art('M12 5C18 17 6 21 11 33Q4 28 10 18Q14 13 12 5Z','#fed465','#aa7023',.24);
    oval(6,36,1.88,2.16,'#ffda61')
   }
   if(b.talent==='鎏金')line(d,lin(0,0,0,50,'#ac6308','#ffe554','#f59b0c','#fff09d','#e3ac2e'),2.88);
   if(typeof pedigree13!=='undefined')pedigree13.paint(c,b);
   // Parallel grooves, with staggered punctures and scattered granular pits.
   const lines=fly||longhorn||sp==='bright'||felt?0:J?10:B?9:H?5:G?10:S?8:7;
   for(let j=0;j<lines;j++){
    let X=1.2+17.3*(j+.66)/lines,T=44-j*.39;
    const path='M'+X+' 4Q'+(X+1.1)+' 30 '+(X-(J?7:3.4))+' '+T;
    line(path,J||B?'#0a131958':'#0b161127',J||B?.45:.31);
    line(path,'#fff9e721',.14);
    let count=J||B?27:20;
    for(let k=1;k<count;k++){
     let u=(k+rnd()*.5)/count;
     let x=X+2*(1-u)*u*1.1-u*u*(J?7:3.4),y=4+52*u*(1-u)+(T-4)*u*u;
     holes(x+rnd()*.28,y,(.10+rnd()*.13)*(J||B||S?1.43:.87))
    }
   }
   for(let i=0;i<167;i++){
    const x=rnd()*20,yy=4+rnd()*43;
    if(i%8)oval(x,yy,.052+rnd()*.105,.15, i%3?'#07070c39':'#fffcdd43');
    else holes(x,yy,rnd()*.21)
   }
   // Rounded edge, occlusion under thorax, reflected sky and uneven highlight.
   c.fillStyle=lin(0,0,0,50,[0,'#080606ed'],[.13,'#1011163c'],[.36,'#12161b00'],[.57,'#080c1321'],[.84,'#0807105c'],[1,'#070715cf']);c.fillRect(-1,-1,22,53);
   if(s===1){c.fillStyle='#080e182c';c.fillRect(-1,-1,22,53)}
   fade(10,26,14,24,0,metal?'#23d0a625':'#fff8b412','#28240c00');
   line(shape,'#10090673',1.05);line(shape,'#efddcf35',.41);
   line('M.7 2L.84 47','#ffeeca59',.27);
   line('M1.25 4L1.22 41','#19082157',.4);
   fade(6.1,46,11,1.42,-.46,'#ffdda636','#fed28400');
   if(metal)fade(7,35,4.2,15,.24,metal===2?'#79ffc545':'#a9eeec12','#86faca00');
   for(let i=0;i<12;i++){let x=5+12*rnd(),yy=8+31*rnd();line('M'+x+' '+yy+'l'+(rnd()-.5)+' '+(rnd()*3-1),'#fff5d325',.12)}
   back();line(shape,'#0e1019',.7);back()
  }
  function shield(){
   bg();tr(0,sy);sc(tw/20,th/20);
   const shape=diving||fly?'M-14 0Q-18 2 -20 18Q-7 21 0 20Q7 21 20 18Q18 2 14 0Z':
    longhorn?'M-13 0Q-19 4 -17 7L-22 11L-17 13L-14 19Q0 21 14 19L17 13L22 11L17 7Q19 4 13 0Z':
    swift||frog?'M-14 0Q-22 4 -16 10L-15 19Q0 21 15 19L16 10Q22 4 14 0Z':
    B?'M-7 0Q-23 2 -16 10Q-11 17 -17 19 Q0 22 17 19Q11 17 16 10Q23 2 7 0Z':
    F||S||stag2?'M-11 0L-16 -1Q-21 3 -19.4 9L-20 13L-16.8 18.4Q0 21.5 16.8 18.4L20 13L19.4 9Q21 3 16 -1L11 0Z':
    'M-10 .2L-13 -.6C-16 .3 -21 7 -19.5 15.7Q-19.8 20 -13.4 19.4Q0 20.1 13.4 19.4Q19.8 20 19.5 15.7C21 7 16 .3 13 -.6L10 .2Z';
   const d=art(shape,iridescent?rad(-3,4,23,...(red?tint():['#166f65','#439845','#b3ae25','#c56725','#812b29','#502036','#17504c'])):lin(-20,9,20,9,crown[1],crown[3],crown[4],crown[3],crown[2],crown[1]),ink,1.15);
   bg();c.clip(d);
   sides(s=>{
    if(iridescent)fade(20,11,8.4,18,.1,red?'#e64b24cc':'#bb273cb1','#ffea4212','#ffe12b00');
    if(fly)art('M5 0L22 0L20 19L16 14L14 6L8 7Z','#fff9e7');
    if(longhorn)oval(.2,5.4,6.8,4.43,'#060716',0);
    if(diving){line(d,'#ffce5a',3.26);line('M17.4 3L18.5 17','#fff0a3',2.3)}
    if(sp==='sun'){
     art('M-.5 2L8 1Q12 4 14 12Q11 19 0 15Z','#331a14');
     oval(15,7,1.5,2.4,'#391c14',-.21)
    }
    if(felt)for(let i=0;i<210;i++){
     let x=rnd()*20,y=rnd()*20;
     line('M'+x+' '+y+'l.19 .87','#f7d59b81',.21)
    }
    if(J)art('M7 0Q5 9 7 22L12 22Q8 11 10 0Z','#b6344c');
    if(G){
     art('M3 .2L6 0Q6 11 10 15Q5 13 3 .2ZM10 -1L18 0Q23 9 17 16L12 21L6 21Q16 13 10 -1Z M16 9L19 12L18 18L15 18Z','#fff7df');
     art('M14 1Q19 4 19 10L15 15Q18 8 14 1Z',left[1])
    }
    fade(12.6,14.5,2.5,4.5,.52,'#0b091873','#05051000');
    line('M15 3 Q18.9 9 17 16','#10091466',.69);
    line('M15.75 3 Q19.2 9 17.5 15','#d8fff140',.22)
   });
   for(let i=0;i<220;i++)holes(rnd()*39-19.5,rnd()*19,.08+rnd()*.186);
   c.fillStyle=lin(0,0,0,20,[0,'#080e16a8'],[.23,'#0a0d100a'],[.58,'#18101406'],[.93,'#0d0c108d'],[1,'#101119d0']);c.fillRect(-21,-2,42,24);
   line(d,'#0c0b1377',1.37);line(d,'#c6b19780',.27);
   line('M-15 18.65Q-1 20.1 15 18.6','#f3e8b648',.21);
   back();back();
   art('M-3 '+(sy+th-.57)+'q3 7.6 6 0q-3 1 -6 0Z',crown[2],ink,.48)
  }
  function head(){
   bg();tr(0,y);sc(hw/14,J?.76:1);
   if(sp==='miyama'&&M)sides(()=>{
    art('M8 2L13 1Q16 -1 18.7 4L19 10L23 11Q21 14 15 15L7 12Z',lin(10,1,21,14,skin[1],skin[3],skin[2],ink),ink,.9);
    line('M14 2Q17 6 16 12L21 12','#e4bc859b',.7)
   });
   const d=art('M-13 7Q-15 1 -12 -.48Q-9 1 -6 -.91L-4 .16L-2 -1Q0 .21 2 -1L4 .16L6 -.91Q9 1 12 -.48Q15 1 13 7L11 14L-11 14Z',
    iridescent?lin(-13,1,14,6,...(red?tint():['#09201b','#255543','#799136','#bc7c21','#367b3d','#124938','#0f3438'])):lin(-14,3,14,2,crown[1],crown[3],crown[2],crown[3],crown[1]),ink,.88);
   bg();c.clip(d);
   sides(()=>{
    if(fly)art('M6 1L9 1L10 4L6 4Z','#fef7db');
    if(diving)art('M3 .1L12 -.2L14 5Q6 4 3 0Z','#efa832');
    if(G)art('M6 -1Q11 4 5 12L10 12L13 0Z','#ede2c7');
    line('M2 2Q3 7 10 9','#0f081295',.72);line('M2 1.5Q3 6 10 8.45','#d2eda338',.17)
   });
   if(stag||big){
    sides(()=>{art('M1 0L6 -.6Q7 1 9 1Q8 3.1 8.4 4.2Q6.7 4.6 4 3.2Q1.6 3.2 1 0Z','#0e110e7a');
     line('M1.1 1.2Q3.8 4.1 8.8 4.6','#cfba734f',.35);line('M2 2L6 5Q8 6.3 10 5.9','#170e09bd',.43);
     for(let i=0;i<11;i++){let a=i*.39+3;line('M'+a+' 1.3l.2 '+sin(a),'#25100677',.19)}
    });fade(0,0,6.5,2.73,0,'#080a0ac9','#08070500')
   }
   for(let i=0;i<150;i++)holes(rnd()*27-13.5,rnd()*12,.12+rnd()*.17);
   shellLight(-7,3.4,4.2,2.5,-.1);fade(7.3,3,4,3,.2,'#f9efdb6d','#e3ffdf00');back();
   sides(s=>{
    const a=swift?4.4:fly?1.72:J?3.65:B?3.3:2.39;
    oval(13,5,a+.35,4.2,ink,.14);
    oval(13,5,a,3.9,rad(13-s*.44,4,3.62,'#454849','#162126','#070611'),.11);
    for(let i=0;i<126;i++){let x=(i%9-4+((i/9|0)%2)*.42)*a*.204,yy=(i/9|0)*.48-3.13;if(x*x/a/a+yy*yy/12<=1)oval(13+x,5+yy,.142,.13,'#d9edeb28')}
    oval(13.43,3.11,.68,.31,'#ecfffbcd',-.42);oval(13.81,3.7,.23,.15,'#fffce8aa');
    if(stag)art('M10 3.8Q13.4 4.1 14.6 5.4L10 6Z',crown[2],ink,.25);
    if(stag||big)brush(felt?76:big?48:35,201+s,(u,r,tip)=>{
     const x=5+7*u,y=1.3+u*1.36+r()*.67;
     tip(x,y,.19+r()*.86,-.46-r()*(felt?2.1:1.39),.075+r()*.13,.12)
    },felt||big?1:0)
   });
   back()
  }
  function plates(){
   oval(0,top+hh*.3,w*.86,hh*.44,ink);
   sides(wing);head();shield();crest()
  }
  function jaws(s){
   if(stag||swift||B||big||eat)palps(s);
   bg();tr(0,y+4);sc(hw/14,1);
   const gap=squeeze?-.022+.013*sin(m):dig?.022+.078*bite:swim?-.018:alert?(stag?.255:.20)+.10*startle:
    eat?(stag&&M?-.034+.102*bite:-.047+.18*bite):rest?-.034:
    groom?.015+.05*stroke(s):lash?.18:block?-.044:sin(m)*.014+s*.008;
   tr(8,0);c.rotate(gap);tr(-8,0);
   const L=y-1+long*.22;
   if(M&&stag){
    sc(1,L/32);
    if(stag2){
     mandibles(s);
     if(sp!=='gold')brush(sp==='miyama'?62:34,351+s,(u,r,tip)=>{
      const gap=sp==='miyama'?3.88:sp==='elk'?2.8:4.18;
      const x=gap+2.28*u,y=-2-u*8;
      tip(x+.72,y,-.8-r()*1.76,-r()*.85,.15+r()*.08,.09)
     },1);back();return
    }
    const src=S?'M4 -1Q10 -4 11 -12C13 -19 10 -26 2 -32C16 -29 20 -14 12 -.6L9 1Z':
     F?'M3 -2C5 -5 5 -10 4.1 -12.4Q3.8 -13 1 -15L6.2 -15.4L8 -17Q10.3 -26.4 2.1 -31.8C7.6 -31 13.8 -25 13.5 -17Q13.5 -6 11.6 -2Z':
     'M4 0Q6 -6 6 -10L2 -15L6.5 -13.5C9.4 -19 7.8 -26 3.4 -31.2Q14 -25 12.4 -11Q12 -5 10 .2Z';
    const tooth=R?colors('080f0b 0a1917 15312a 265446 617e62 94a39a'):S?russet:leg;
    const jawPlate=art(src,lin(6,-1,14,0,tooth[0],tooth[2],tooth[3],tooth[1],tooth[0]),ink,.8);
    if(S||F){
     const teeth=S?6:1;
     for(let i=0;i<teeth;i++){
      const y=-8-i*(S?3.15:3),x=10.8-.1*i-.115*i*i;
      const l=i===2?7.35:i===5?2.78:3.84;
      art('M'+x+' '+(y+1.6)+'Q'+(x-l*.4)+' '+(y-1)+' '+(x-l)+' '+(y-2)+'Q'+(x+2)+' '+(y-2)+' '+(x+1.7)+' '+y,tooth[1],ink,.45);
      line('M'+(x+.8)+' '+(y-1)+'L'+(x-l+1.28)+' '+(y-1.59),tooth[4],.23)
     }
    }
    bg();c.clip(jawPlate);line(S?'M4.5 -30Q18 -21 11 -4':'M6 -30Q16 -24 10 -3',lin(0,-30,0,-4,tooth[2],tooth[4],tooth[2],tooth[1]),.42);
    line(S?'M6 -29Q18 -21 12 -5':'M5.6 -31Q17 -24 11 -2',tooth[2],.42);
    fade(10.85,-22,1.23,4.5,-.31,'#e3f1fb84','#fff9d500');
    for(let i=0;i<56;i++){const X=5+rnd()*6,Y=-3-rnd()*12;if(X<6&&Y<-10)continue;holes(X,Y,.055+rnd()*.104)}
    back();
    brush(S?25:64,s+118,(u,r,tip)=>{
     const x=R?4.49+1.64*u:F?3.86+1.1*sin(u*2.81):5.7+5*u,
        y=-3-u*7,len=.73+r()**2*2.76;
     tip(x+.41,y,-len,len*(r()*.52-.66),.1+r()*.12,.19*r(),r()*.92)
    },1)
   }else if(swift){
    art('M2 -1Q11 -7 .2 -14Q14 -13 8 1Z',lin(0,-14,10,2,'#291a11','#f1df99','#754622'),ink,.63);
    art('M5 -4L.6 -10L7 -8Z','#fff3bb',ink,.44)
   }else if(!big&&!J&&!fly&&!diving){
    art('M2 -2Q7 -7 .73 -11Q11 -10 8 0Z',lin(1,-6,10,0,left[1],leg[3],left[0]),ink,.62);
    line('M3 -10Q7 -9 7 -5',leg[5],.39)
   }
   if(!big&&!fly&&!diving){
    art('M1 -1L2.6 -4Q2 -6 .9 -6L3.8 -7L5 -2Z',leg[1],ink,.48);
    line('M1.8 -2L2.7 -4L1.4 -6',leg[4],.37)
   }else if(!M){
    art('M0 -2L0 -5Q5.6 -6.3 7 -2Z',crown[1],ink,.47);
    line('M1 -4.4L4 -4.4',crown[4],.33)
   }
   back()
  }
  function horn(){
   bg();tr(0,y+3);
   const L=y-2;sc(1,L/34);
   if(horn2&&!granite)headHorn();
   else if(D){
    bg();sc(1,lash?1.06:1);
    art('M-5 2Q-2 -10 -3 -19L-7 -23Q-14 -27 -13.2 -34L-8 -28L-6.1 -33.2L-4 -26L0 -23L4 -26L6.1 -33.2L8 -28L13.2 -34Q14 -27 7 -23L3 -19Q2 -10 5 2Z',lin(-6,-10,6,-11,'#0e0808','#26150f','#533523','#291b18','#0b0908'),ink,.9);
    sides(()=>{
     line('M12 -31L7 -25L1.2 -20',russet[3],.33);line('M5.9 -30L6.1 -26.1',russet[3],.28);
     line('M1 -18L1.8 -4',russet[1],.27)
    });
    line('M-2 -18Q-1.7 -7 -3 0',lin(0,-18,0,0,'#e8bb8f43','#c2b0a4','#efc29458'),.39);
    fade(-4.2,-24,4,.88,.63,'#fff8e5b3','#ffffda00');
    back();
   }else if(G){
    sc(1,.91);
    art('M-4 2L-2.4 -13Q-11 -21 -10.5 -31Q-4 -20 0 -19Q4 -20 10.5 -31Q11 -21 2.4 -13L4 2Z',lin(-4,-10,4,-10,left[0],left[3],left[2],left[0]),ink,.87);
    sides(()=>line('M9 -26Q6 -20 1 -16L1.8 -3',left[4],.56))
   }else if(H||granite){
    bg();c.rotate(lash?.089:.02);
    art('M3 0Q12 -12 6 -28Q12 -26 11 -17L12 -16L10 -10Q9 -3 6 2Z',lin(4,-24,12,-24,left[1],left[3],left[1]),ink,.82);
    line('M7 -26Q11 -20 9 -13',left[5],.42);
    art('M9 -20L6 -21L9 -18ZM8 -13L5 -14L8 -11Z',left[1],ink,.46);
    back()
   }
   back()
  }
  function thoracic(){
   bg();tr(0,sy+th*.32);
   if(D){
    art('M-3.3 .1L-1.9 -10Q-5 -13 -4 -17L0 -13L4 -17Q5 -13 1.9 -10L3.3 .1Q.4 2.1 -3.3 .1Z',lin(-3,1,4,1,russet[0],russet[2],russet[1],russet[0]),ink,.74);
    line('M-1.3 -10L-1.9 -2',russet[4],.32)
   }
   if(H||granite){
    sc(1,(sy+th*.32-4)/51);
    art('M5 -1Q0 -11.5 -1.7 -25L1.7 -26L-2 -29Q-3 -44 3 -51Q-8 -47 -8 -29Q-8 -8 -5 -1Q-1 1.8 5 -1Z',lin(-9,-18,1,-19,left[0],left[3],left[2],left[1],left[0]),ink,.85);
    line('M1 -49C-7 -44 -8 -26 -5 -6',lin(0,-50,-1,-4,left[2],left[5],left[4],left[2]),.86);
    line('M-1 -44Q-5 -33 -3 -14',left[3],.28);
    brush(224,321,(u,r,tip)=>{
     const v=u*21.8;
     const x=-1.94+v*.175,yy=v-25;
     tip(x,yy,1.47+sin(u*3.3)*(1.65+r()*1.53),-1.44+r()*.86,.084+r()*.19,.076+r()*.064)
    },1)
   }
   back()
  }
  if(torso==='ecdysis'){
   // Local coordinates match the adult portrait. Each plate has its own attachment point.
   return {y,sy,th,hw,tw,w,top,hh,end,iridescent,shine,natural,felt,leg,thin,big,stag,
    layer(kind){
     if(kind==='legs')sides(limbs);
     if(kind==='fore')sides(s=>limbs(s,0));
     if(kind==='mid')sides(s=>limbs(s,1));
     if(kind==='hind')sides(s=>limbs(s,2));
     if(kind==='head')head();
     if(kind==='jawL'){bg();sc(-1,1);jaws(-1);back()}
     if(kind==='jawR')jaws(1);
     if(kind==='lowerHorn'&&big&&M)horn();
     if(kind==='crown'){sides(jaws);if(big&&M)horn();head()}
     if(kind==='thorax'){shield();crest()}
     if(kind==='horns'){if(M&&(D||H||granite))thoracic();if(M&&horn2&&!granite&&sp!=='fork')pairedHorn()}
     if(kind==='right')wing(1);
     if(kind==='left'){bg();sc(-1,1);wing(-1);back()}
    }};
  }
  bg();sc(Q,Q);tr(56,0);
  if(!torso){plates();back();carapace.polish(c,b,{y,sy,th,hw,tw,w,top,hh,end,shine,iridescent,natural,felt,thin,stag});return}
  sides(limbs);
  sides(jaws);
  if(big&&M)horn();
  carapace.joint(c,b);
  c.drawImage(torso,-56,0,112,112);
  if(!M||!(D||H||granite||horn2&&sp!=='fork')){back();return}
  const base=c; c=surface(c.canvas.width).getContext("2d",{willReadFrequently:true});c.scale(Q,Q);c.translate(56,0);c.lineCap="round";c.lineJoin="round";
  if(M&&(D||H||granite))thoracic();
  if(M&&horn2&&!granite&&sp!=='fork')pairedHorn();
  carapace.joint(c,b,sy+th);base.drawImage(c.canvas,-56,0,112,112);c=base;back()
 }
 function hd(b,t=0,pose='',shine=0,size=D){
  if(b.stage&&b.stage!=='adult')return sprite(b,t,!!pose,shine);
  return frame(b,Math.floor(t*(pose===true||pose==='walk'?12:5)),pose,shine,size)
 }
 // An explicit integer phase keeps every joint in sync with a path or a gesture.
 function frame(b,phase=0,pose='',shine=0,size=D){
  if(b.stage&&b.stage!=='adult')return sprite(b,phase/3,!!pose,shine);
  pose=pose===true?'walk':pose||'';
  phase=((Math.floor(phase)%10)+10)%10;
  const stops=size<=224?1:2,shift=round(max(-1,min(1,shine))*stops)/stops;
  const k=[size,b.id,b.sp,b.sex,b.jaw,b.variant,...Object.values(b.genes||{}),b.line,b.talent,shift].join('|');
  const f=k+'|'+phase+'|'+pose;
  if(frames.has(f))return touch(frames,f);
  let plate;
  if(plates.has(k))plate=touch(plates,k);
  else {plate=surface(size);paint(plate.getContext('2d',{willReadFrequently:true}),b,0,'',shift,null);keep(plates,k,plate,42)}
  const e=surface(size);paint(e.getContext('2d',{willReadFrequently:true}),b,phase,pose,shift,plate);
  return keep(frames,f,e,44)
 }
 hd.frame=frame;
 hd.anatomy=(ctx,b,phase=0,pose='',shine=0)=>paint(ctx,b,phase,pose,shine,'ecdysis');
 return hd
})();
function bugHD(b,t=0,pose='',shine=0){return beetlePlate(b,t,pose,shine)}
function adultArt(c,b,phase=0,walking=false,shine=0){
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.drawImage(bugHD(b,phase/(walking?9:3),walking,shine),0,0,112,112);
 c.restore()
}
function sprite(b,t=0,walking=false,shine=0) {
 const adult=b.stage==='adult',step=adult?Math.floor(t*(walking===true||walking==='walk'?12:5))%10:Math.floor(t*3)%6;
 const key=[b.id,b.sp,b.stage,b.sex,b.jaw,b.variant,...Object.values(b.genes||{}),b.line,b.talent,step,walking,shine].join(':');
 if(spriteCache.has(key))return spriteCache.get(key);
 const el=document.createElement('canvas');el.width=el.height=112;
 const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=adult;
 if(adult){ctx.imageSmoothingQuality='high';ctx.drawImage(bugHD(b,t,walking,shine),0,0,112,112)}
 else drawYoung(ctx,b,step/3);
 if(spriteCache.size>230)spriteCache.delete(spriteCache.keys().next().value);
 spriteCache.set(key,el);return el
}

