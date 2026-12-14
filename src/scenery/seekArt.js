// Field notebook. The six environments and their perches use the same 1440 × 720 space.
const seekArt=(()=>{
 const W=1440,H=720,cache=[];
 const perches=[
  [[173,208,-1.02],[344,337,.69],[610,122,.48],[539,402,-.25],[348,588,.31],[777,391,1.28],[1010,293,1.36],[1272,205,1.12],[885,626,1.1],[1172,615,1.87]],
  [[157,230,.61],[418,146,1.68],[684,289,-.56],[1015,183,-2.28],[1259,332,-1.27],[364,415,-1.14],[139,570,.93],[613,591,2.08],[905,446,.7],[1172,608,-.33]],
  [[183,209,-.9],[438,111,.45],[396,397,1.65],[659,486,-1.03],[945,555,-1.1],[1238,611,1.12],[713,310,.35],[1254,337,-.96],[248,589,1.2],[1030,367,2.43]],
  [[151,319,1.09],[272,546,-.79],[421,354,-2.02],[593,509,1.69],[705,255,-.54],[881,402,.89],[982,219,.51],[1187,332,-.88],[1230,519,.91]],
  [[152,326,-.39],[384,185,2.37],[642,337,-.87],[878,167,1.65],[1208,251,.92],[352,548,1.34],[805,561,.39],[1188,548,-2.13]],
  [[237,146,.27],[149,492,.16],[437,171,-.32],[544,506,-2.78],[848,136,-.26],[810,347,.22],[770,571,.29],[1152,228,-.32],[1222,514,2.91]]
 ];
 const spots=j=>perches[j].map(p=>p.slice());
 function base(j){
  if(cache[j])return cache[j];
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d'),{cos,sin,min,max,sqrt,floor,ceil,abs,PI,atan2,hypot}=Math,tau=2*PI;
  let seed=761038+7327*j;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296,
     r=(a,b)=>a+rand()*(b-a),pick=a=>a[floor(rand()*a.length)],
     fade=(g,p)=>{p.forEach((k,i)=>g.addColorStop(i/(p.length-1),k));return g},
     lin=(x,y,a,b,...pal)=>fade(c.createLinearGradient(x,y,a,b),pal),
     vert=(y,b,...pal)=>lin(0,y,0,b,...pal),
     radial=(x,y,d,...pal)=>fade(c.createRadialGradient(x,y,0,x,y,d),pal);
  const rc=(col,x=0,y=0,w=W,h=H)=>{c.fillStyle=col;c.fillRect(x,y,w,h)},
    fill=col=>{c.fillStyle=col;c.fill()},
    stroke=(col,w)=>{c.lineWidth=w;c.strokeStyle=col;c.stroke()},
    oval=(x,y,u,v,col,a=0)=>{if(u<1.7&&v<1.9)return rc(col,x-u*.75,y-v*.75,u*1.57,v*1.57);c.beginPath();c.ellipse(x,y,u,v,a,0,tau);fill(col)},
    line=(x,y,X,Y,col,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(col,w)},
    chain=(p,col,w=0)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let a=2;a<p.length;a+=2)c.lineTo(p[a],p[a+1]);if(w)stroke(col,w);else{c.closePath();fill(col)}},
    quad=(x,y,a,b,u,v,col,w=1)=>{c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(a,b,u,v);stroke(col,w)},
    local=(x,y,a=0,w=1,h=w)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(w,h)},
    done=()=>c.restore(),
    glow=(x,y,d,col,h=d)=>{local(x,y,0,1,h/d);rc(radial(0,0,d,col,col.substring(0,7)+'00'),-d,-d,2*d,2*d);done()},
    blur=d=>{const out=document.createElement('canvas');out.width=W;out.height=H;out.getContext('2d').drawImage(canvas,0,0);c.save();c.filter='blur('+d+'px)';c.drawImage(out,-d*2,-d*2,W+4*d,H+4*d);c.restore()};
  c.lineJoin=c.lineCap='round';
  const green=['#092825','#164837','#347145','#72a442','#bada68','#e4f6ac'],
   jade=['#08252a','#124743','#206755','#478b54','#87bf83','#dbef97'],
   ochre=['#362222','#70351a','#a9561f','#dc8828','#f6cb60','#ffffbc'],
   blue=['#0a142e','#0d2644','#15405c','#295575','#438cbc','#a6deeb'],
   teal=['#071b29','#0a383d','#126263','#239977','#6cca9d','#c5f4aa'],
   light=['#1b3229','#366336','#689336','#9dc948','#e6e665','#fffbd3'];
  function blade(x,y,a,l,w,p,curve=0,details=true){
   local(x,y,a);
   for(let s of [-1,1]){
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(l*.24,curve*.92+w*s*1.55,l*.56,curve*1.42+w*s*.94,l,0);
    c.quadraticCurveTo(l*.52,curve*2,0,0);
    fill(lin(0,0,l*.88,w*s,p[0],s<0?p[3]:p[2],s<0?p[4]:p[3]));
    stroke(s<0?p[5]+'85':p[0]+'7a',min(w*.13,1.3))
   }
   if(details&&w>6){
    for(let s of [-1,1])for(let i=.13;i<.8;i+=.105){
     let u=i+.14;
     quad(l*i,curve*i*(1-i)*4,l*(i+.09),curve*i*(1-i)*4+w*s*.23,l*u,curve*u*(1-u)*4+w*s*.84*sin(PI*u),s<0?p[5]+'6b':p[0]+'77',max(.55,w*.035))
    }
    for(let i=0;i<w;i++){
     let t=r(.1,.75);
     oval(l*t,curve*t*(1-t)*4+r(-1,1)*w*.68*sin(PI*t),r(.3,1.8),r(.25,1),pick([p[5]+'34',p[0]+'42']))
    }
   }
   quad(-1,0,l*.52,2*curve,l*.99,0,p[5]+'b8',min(2,w*.12));done()
  }
  function frond(x,y,a,l,p=green,n=14,width=.22,bend=.1){
   const arc=bend*l;
   local(x,y,a);
   quad(0,0,l*.5,arc*2,l,0,p[0],max(2,l*.022));quad(0,0,l*.5,arc*2,l,0,p[4],max(.8,l*.008));
   for(let i=n;i>1;i--)for(let s of [-1,1]){
    const t=(i-.4+s*.18)/n,u=l*(.35+1.18*sqrt(1-t))*width*r(.82,1.05),angle=s*(1.34-.76*t)+Math.atan(4*bend*(1-2*t));
    blade(l*t,4*arc*t*(1-t),angle,u,u*(n>10?.133:.265),p,-u*s*r(.08,.17),n<10)
   }
   blade(l*.93,arc*.23,-3.6*bend,l*.22,l*.043,p);done()
  }
  function tuft(x,y,l,p=green,width=1){
   for(let i=0;i<10;i++){
    let a=r(-1,1)*width-PI/2,L=l*r(.54,1.16);
    blade(x,y,a,L,L*r(.103,.228),i%3?p:jade,L*r(-.17,.17))
   }
  }
  function moss(x,y,u,v,p=green){
   oval(x,y+v*.33,u,v,'#07151085');
   for(let i=0;i<u*1.41;i++){
    const a=r(0,tau),z=sqrt(rand()),X=x+cos(a)*u*z,Y=y+sin(a)*v*z,k=floor(r(0,2.5)+(y-Y)/v*.7+.9),w=r(3,11);
    oval(X,Y,w,w*.73,p[max(0,k-1)]);
    oval(X-1,Y-w*.34,w*.87,w*.53,p[max(1,k)]);
    for(let o=0;o<3;o++)oval(X+r(-w,w),Y-r(.42,1.15)*w,r(.8,2.8),r(.7,2.1),p[min(k+o%3,5)],a)
   }
   for(let i=0;i<u*.23;i++){
    let X=x+r(-u,u)*.84,Y=y-r(.43,1)*v,h=r(6,19);
    quad(X,Y,X-2,Y-h*.58,X+2,Y-h,p[3],1);oval(X+2,Y-h,3.4,1.5,p[4],r(-.95,.09))
   }
  }
  function dew(x,y,z,tint='#aeedd6'){
   oval(x+1,y+2,z*1.06,z*.91,'#041c2169');
   oval(x,y,z,z*.93,vert(y-z,y+z,'#0d302f70','#305c5644',tint+'cd'));
   oval(x-z*.31,y-z*.43,z*.32,z*.16,'#f9fff1ee',-.52);
   oval(x-z*.63,y-z*.11,z*.118,z*.118,'#f3ffffd3')
  }
  function pollen(count,palette,d=3){
   for(let i=0;i<count;i++){
    let x=rand()*W,y=rand()*H,a=pick(palette),k=r(.55,d);
    if(k>d*.8)glow(x,y,k*5.5,a+'74');
    oval(x,y,k,k*.89,a+'da')
   }
  }
  function bokeh(count,pal,limit=.65){
   for(let i=0;i<count;i++){
    const x=r(0,W),y=r(0,H*limit),w=r(3,35),col=pick(pal);
    oval(x,y,w,w,radial(x,y,w,col+'16',col+'3c',col+'04'))
   }
  }
  function woodland(sunX,sky,p){
   rc(vert(0,H,...sky));
   for(let i=0;i<3;i++){
    c.globalAlpha=.36+i*.25;
    for(let m=0;m<13;m++){
     let x=r(-170,W+120),w=r(11,52)*(1+i*.54),X=x+r(-165,150);
     line(x-w,H,X-w,-10,p[1],2*w);line(x-w,H,X-w,0,p[2],w*.39);
     for(let a=0;a<5;a++){
      let Y=r(0,145),xx=X+r(-100,100);
      for(let k=0;k<8;k++)oval(xx+r(-90,96),Y+r(-62,66),r(14,51),r(10,31),pick(p.slice(1,5)),r(-.8,.9))
     }
    }
    for(let h=0;h<182;h++){
     const x=rand()*W,y=H*(.48+i*.13)+75*sin(.004*x)+r(-30,310);
     oval(x,y,r(5,58),r(8,38),pick(p.slice(0,5)),r(-1.4,.62))
    }
   }
   c.globalAlpha=1;blur(8);glow(sunX,97,562,sky[0]+'df');bokeh(160,[sky[0],p[5],p[4]]);
   for(let n=0;n<8;n++){
    let x=sunX+r(-340,220),w=r(10,101),q=r(180,460);
    chain([x,0,x+w,0,x+w-q,H,x-q-w,H],vert(0,H,sky[0]+'29',sky[0]+'00'))
   }
  }


  const redwood=['#241617','#47241c','#63311d','#8e4d28','#b47439','#dc9e59','#f7c87e'],
   drift=['#07152a','#111e36','#1e3046','#354963','#42617a','#6993a4','#aacbdb'],
   chestnut=['#1a1220','#34202a','#552932','#814332','#a95d40','#d78d5f','#eebf84'];
  function wood(x,y,X,Y,A,B,p=redwood){
   const L=hypot(X-x,Y-y),a=atan2(Y-y,X-x),z=r(0,6),knots=[];
   for(let k=0;k<floor(L/140);k++)knots.push([r(44,L-52),r(-.68,.68),r(19,49)]);
   function pos(u,v){
    const w=A+(B-A)*u/L;
    let m=sin(u*.019+v*4+z)*7+sin(u*.048+v*2)*3+sin(u*.012+z)*12+cos(u*.14+v*5)*1.6;
    for(let [i,h,d] of knots){
     const dx=(u-i)/d,dy=(v-h)*w/d*1.68;
     if(abs(dx)<2&&abs(dy)<2)m+=dy*d*.92/(1+dx*dx+dy*dy)
    }
    return v*w+m
   }
   local(x,y,a);
   let shape=[];
   for(let s of [-1,1])for(let i=0;i<=ceil(L/4);i++){
    const u=s<0?i*4:L-i*4;shape.push(u,pos(u,s)+r(-3,3))
   }
   const d=(A+B)/2;
   chain(shape,vert(-d,d,p[0],p[3],p[4],p[3],p[2],p[1],p[0]));c.clip();
   for(let v=-1.15;v<1.14;v+=.103){
    for(let u=-50;u<L;){
     const V=v+r(-.025,.025),len=r(36,212),q=[],edge=[],hi=[];
     for(let i=0;i<=len;i+=6){
      const U=u+i,F=pos(U,V)+r(-1.8,1.8),h=sin(i*PI/len);
      q.push(U,F);edge.unshift(U,F+(.084*d+r(-2,3))*h);hi.push(U,F+2)
     }
     chain([...q,...edge],pick([p[6]+'25',p[0]+'32',p[1]+'36',p[5]+'1e']));
     chain(hi,p[6]+'68',r(1,3.4));chain(q,p[0]+'88',r(1,5));u+=len+r(-20,12)
    }
   }
   for(let i=0;i<d*L*.004;i++){
    let u=r(-58,L),v=r(-1,1),points=[];
    for(let n=0,N=r(2,13);n<N;n++){
     u+=r(4,16);points.push(u,pos(u,v)+r(-1.6,1.6))
    }
    chain(points,pick([p[6]+'42',p[0]+'62',p[0]+'53',p[4]+'59']),r(.6,2.5))
   }
   for(let [i,h,D] of knots){
    const q=pos(i,h);
    for(let k=8;k>0;k--)oval(i,q,D*k/8,D*k/16,pick([p[1],p[3],p[4],p[2]]),-.12);
    oval(i-2,q,D*.39,D*.17,p[0],-.14)
   }
   for(let i=0;i<d*L*.008;i++)oval(r(0,L),r(-d,d),r(1,8),r(.3,1.75),pick([p[6]+'4c',p[0]+'73',p[0]+'53']),r(-.42,.42));
   const oldSeed=seed;
   // Vary the long grain with short split plates of bark catching the light.
   for(let i=0;i<L*.039;i++){
    const u=r(9,L-15),v=r(-.94,.94),len=r(18,101),h=r(2,13),pits=[],ridge=[];
    for(let k=0;k<=8;k++){
     let X=u+len*k/8,Y=pos(X,v)+r(-2,2);
     pits.push(X,Y);ridge.unshift(X,Y+sin(k*PI/8)*h+r(-1,2))
    }
    chain([...pits,...ridge],p[0]+'8c');chain(ridge,p[6]+'4b',1.3);
    if(i%4===0){
     const X=pits[8],Y=pits[9];
     chain([X-8,Y+13,X+3,Y-4,X-4,Y-13,X+13,Y-27],p[0]+'b0',1.3)
    }
   }
   seed=oldSeed;
   for(let i=0;i<L/90;i++)glow(r(0,L),r(-d,d),r(80,240),pick([p[6]+'4e',p[0]+'b0']));
   done()
  }
  function sap(x,y,l){
   glow(x,y,2*l,'#ffad3262');
   for(let i=0;i<12;i++){
    const xx=x+r(-.53,.53)*l,yy=y+r(-.43,.4)*l,k=r(.06,.24)*l,h=r(1,2)*k;
    oval(xx+1,yy+3,k,h,'#36100889');
    oval(xx,yy,k,h,vert(yy-h,yy+h,'#733813','#df6b0f','#feb712','#ffdf62'));
    oval(xx-k*.32,yy-h*.53,k*.25,k*.41,'#fff2b3',.58);oval(xx+k*.38,yy+h*.58,k*.21,k*.16,'#fff2aa')
   }
  }
  function shelf(x,y,w){
   local(x,y,r(-.22,.18));
   oval(0,8,w,w*.34,'#250e1090');
   for(let k=1;k>.08;k-=.083){
     let pts=[];
     for(let i=0;i<=48;i++){
      let a=i*tau/48,jitter=1+.056*sin(8*a)+.061*cos(3*a);
      pts.push(w*k*cos(a)*jitter,w*((k-1)*.27+k*sin(a)*.31*jitter))
     }
     chain(pts,k===1?'#ffe09d':pick(['#bc531c','#cf7428','#ef9f43','#b3481c','#7d3418']))
   }
   done()
  }
  function oak(){
   woodland(994,['#ffecac','#90ac4d','#285635','#182724'],green);
   wood(456,455,-105,-20,147,86);wood(583,458,1513,92,153,104);
   wood(495,806,1544,528,187,92);wood(264,852,722,-140,290,201);
   for(let k=0;k<23;k++){const x=r(631,1450);moss(x,690-.267*(x-500),r(25,58),r(12,31),k%4?green:light)}
   for(let k=0;k<29;k++){const x=r(716,1450);moss(x,314-.33*(x-588),r(16,49),r(7,22),green)}
   for(let k=0;k<16;k++){const y=r(-20,565);moss(411-y*.45,y,r(25,49),r(14,28),green)}
   for(let [x,y,w] of [[690,442,62],[663,479,43],[631,515,56],[742,428,22],[1375,292,49],[1331,330,40],[221,269,41],[260,296,25]])shelf(x,y,w);
   sap(590,267,67);sap(435,477,37);sap(839,307,26);
   line(392,82,297,96,'#47351a',8);line(392,80,297,94,'#d6b55f',2);frond(315,94,-2.9,264,light,8,.27,-.12);frond(1380,264,2.61,274,green,8,.22,-.15);
   frond(135,724,-1.38,358,green);frond(-36,640,-.87,240,light);
   frond(1444,706,-1.88,347,jade);frond(640,784,-1.82,192,green);
   glow(1017,18,260,'#fff1aa94');pollen(72,['#fff3b9','#ffe688']);frond(1474,761,-2.4,231,green,8,.27,-.09)
  }
  function fungi(x,y,z,a,p){
   const [k,g,f]=p;
   local(x,y,a,z);
   glow(0,-76,115,g+'42');
   c.beginPath();c.moveTo(-9,3);c.quadraticCurveTo(4,-30,-4,-80);c.lineTo(3,-80);c.quadraticCurveTo(13,-32,7,3);
   fill(lin(-7,0,9,0,k,g,f,k));
   c.beginPath();c.moveTo(-54,-76);c.bezierCurveTo(-42,-138,34,-153,54,-76);c.quadraticCurveTo(3,-63,-54,-76);
   fill(radial(-21,-121,75,f,g,k));stroke(g,1.6);
   for(let i=0;i<17;i++){let t=r(-1,1),Y=-116+t*t*31;
    oval(t*39,Y+r(-5,9),r(1.3,4),r(.71,2.8),f+'bb',t*.89)}
   oval(0,-75,54,13,vert(-88,-62,k,f,g));stroke(f,1.6);
   for(let i=-48;i<=48;i+=4)quad(i,-75+sqrt(2304-i*i)*.23,i*.59,-74,0,-79,k+'94',1.1);
   glow(0,-69,87,g+'64');glow(-8,-74,50,f+'66',22);done()
  }
  function log(){
   woodland(544,['#5cd1c5','#22515d','#0c2332','#05141d'],teal);rc('#0813255c');
   const cy=['#146077','#32e4d1','#d4fff5'],purple=['#552362','#d782fd','#ffe3ff'],gold=['#8d351a','#ff9049','#fffabc'];
   for(let i=0;i<28;i++)fungi(r(0,W),r(176,356),r(.4,1.15),r(-.37,.37),pick([cy,cy,purple]));
   blur(3);
   wood(-120,485,1225,366,268,249,chestnut);
   const ring=(d,k,w)=>{
    let points=[];
    for(let i=0;i<=220;i++){
     let a=tau*i/220,t=1+.031*sin(5*a-d*.024)+.019*cos(a*8)+.015*sin(a*3)+r(-.006,.006);
     points.push(1193+d*.69*t*cos(a)+d*.13*sin(a),352+d*t*sin(a))
    }
    chain(points,k,w)
   };
   ring(248,'#291a20');ring(234,'#a06442');ring(218,radial(1169,325,243,'#4c2727','#915339','#cb905e'));
   for(let i=9;i<229;i+=r(5,9)){
    ring(i,'#461a1d97',r(1.1,4.1));ring(i+2,'#ffd69580',r(.9,2.1))
   }
   for(let a of [-2.08,-1.5,.03,.93,2.33,2.62]){
    let line=[];
    for(let d=r(86,159);d<231;d+=15)line.push(1193+.69*d*cos(a)+.13*d*sin(a)+r(-5,6),352+d*sin(a)+r(-7,6));
    chain(line,'#391d21',r(3,8))
   }
   for(let i=0;i<33;i++){const x=r(-26,1190);moss(x,206-x*.086+18*sin(.021*x),r(28,64),r(12,36),i%3?teal:jade)}
   for(let i=0;i<22;i++){const x=r(0,1340);moss(x,722-x*.087+sin(x*.013)*22,r(28,78),r(14,35),teal)}
   let split=[-12,478,211,444,309,400,400,445,582,390,659,399,838,310,680,424,611,414,491,469,365,473,254,461,178,491,-12,531];
   chain(split.map((k,i)=>k+10*(i%2)),'#d3a273');chain(split,'#210f1a');
   for(let i=0;i<620;i++){
    let n=floor(rand()*(split.length/2-1))*2,f=rand();
    let X=split[n]+f*(split[n+2]-split[n]),Y=split[n+1]+f*(split[n+3]-split[n+1]);
    line(X,Y+r(-2,6),X+r(5,24),Y-r(-5,8),pick(['#2e1614d8','#5b271fa3','#fcc48694','#c68652ba']),r(.66,3.4));
    if(i%3===0)oval(X+r(-4,14),Y+r(-7,14),r(1.3,4),r(.65,1.7),pick(['#260d0cba','#fad894a9','#ffd58177']),r(-.52,.08))
   }
   for(let i=0;i<120;i++){
    let n=floor(rand()*11)*2;
    line(split[n]+r(-39,36),split[n+1]+r(0,8),split[n]+r(12,71),split[n+1]-r(0,8),'#d7975a7c',r(.6,2.6))
   }
   const resume=seed;
   for(let k=0;k<10;k++)moss(r(1250,1478),r(716,764),r(42,73),r(19,36),k%2?teal:jade);
   for(let k=0;k<12;k++)moss(r(853,961),r(127,159),r(27,58),r(12,28),teal);
   seed=resume;
   for(let [x,y,z,a] of [[71,236,1.4,-.25],[187,212,.83,.08],[402,194,.96,.21],[866,146,1.06,-.16],[934,151,.73,.25],[335,218,.45,-.18],[1335,425,.96,.6],[1322,469,.8,.31],[39,670,1.65,.18],[175,696,.83,-.26],[476,714,1.42,-.19],[534,713,.91,.21],[1038,758,1.55,.21],[976,745,.9,-.22],[1348,741,1.12,.21]])
    fungi(x,y,z,a,pick([cy,cy,cy,purple,gold]));
   for(let k=0;k<12;k++)moss(r(280,872),r(709,754),r(27,63),r(17,28),k%2?teal:jade);
   frond(-16,652,-.84,218,teal);frond(1384,313,-1.76,270,teal);
   pollen(119,['#a2ffe2','#fbdf83','#ddb5ff'],3.4);
   for(let k=0;k<5;k++)moss(r(1302,1361),r(441,473),r(18,34),r(9,17),teal);
  }


  function ripple(x,y,w,h,ink){
   for(let i=0;i<9;i++){
    const a=r(.08,3.12)+PI*(i%2),d=r(.72,1.24);
    c.beginPath();c.ellipse(x,y,w*d,h*d,0,a,a+r(.1,.67));stroke(ink,r(.6,2.2))
   }
  }
  function stone(x,y,u,v,p,wet=1){
   const turn=r(-.24,.22),h=v*.24,form=[];
   for(let n=0;n<14;n++)form.push([r(.83,1.17),r(.84,1.12)]);
   function contour(scale,dy,col){
    const pts=form.map(([w,z],n)=>[u*scale*w*cos(tau*n/14),v*scale*z*sin(tau*n/14)+dy]);
    c.beginPath();let [a,b]=pts[13];c.moveTo((a+pts[0][0])/2,(b+pts[0][1])/2);
    for(let n=0;n<14;n++){
     let [x,y]=pts[n],[u,v]=pts[(n+1)%14];c.quadraticCurveTo(x,y,(x+u)*.5,(y+v)*.5)
    }
    c.closePath();fill(col)
   }
   glow(x+u*.14,y+h*1.8,u*1.54,'#041f27e6',v*1.4);
   local(x,y,turn);
   contour(1,h,vert(-v*.62,v,p[2],p[1],p[0]));
   contour(.99,h*.4,vert(-v*.99,v*.81,p[4],p[2],p[1]));
   contour(.89,-h*.6,lin(-u,-v,u,v,p[3],p[4],p[3],p[2],p[1]));
   if(u>60&&wet){
    c.save();c.clip();
    for(let i=0;i<u*5;i++){
     let xx=r(-u,u),yy=r(-v,v),k=r(.3,2.9);
     oval(xx,yy,k,k*.66,pick(['#2d32285a','#fffbcb54','#544f475a','#e9e1d356']),turn)
    }
    for(let n=0;n<6;n++){
     const a=r(0,tau),pts=[];let xx=cos(a)*u,yy=sin(a)*v;
     for(let o=0;o<7;o++){
      pts.push(xx,yy);xx-=cos(a)*u*.075+r(-9,9);yy-=sin(a)*v*.081+r(-8,8)
     }
     chain(pts.map((a,k)=>a+1.6*(k%2)),'#fff6bc71',1.4);
     chain(pts,p[0]+'7c',r(.55,2.2))
    }
    done();
    for(let n=0;n<12;n++){
     let xx=r(-.67,-.07)*u,yy=r(-.71,-.41)*v;
     oval(xx,yy,r(2,16),r(1,2.3),'#e6f3da73',-.22)
    }
   }
   done();
   if(wet){
    ripple(x,y+.88*v,u*.94,v*.33,'#c6f9e5b7');
    let oldSeed=seed;
    for(let k=0;k<u*.2;k++){
     const t=r(.7,2.4),X=x+cos(t)*u*.99,Y=y+sin(t)*v*1.19,q=r(.6,2.8);
     oval(X,Y,q*1.48,q*.7,'#eafdf9b8')
    }
    seed=oldSeed
   }
  }
  function stream(){
   const palettes=[['#153331','#355454','#63817d','#98a899','#cccdac'],['#162a34','#2c444c','#556d75','#839597','#aabad0'],['#223236','#48524c','#756f61','#a4947d','#c4b897']];
   woodland(749,['#e0ffe6','#87c491','#4d8d77','#265853'],jade);
   rc(vert(91,H,'#80d3bb','#3ab5ac','#168886','#0b6268','#0e4d57'),0,90,W,H);
   for(let i=0;i<54;i++)stone(r(-65,W+65),r(32,106),r(48,144),r(31,88),pick(palettes),0);
   for(let i=0;i<24;i++)moss(r(0,W),r(-10,60),r(30,69),r(8,29),i%2?green:jade);
   for(let i=0;i<320;i++){
    let x=r(547,932),y=r(-10,14)+abs(748-x)*.24,w=r(2,10),Y=r(146,183)+24*sin(x*.023);
    quad(x,y,x+6,y+32,x+11,Y,pick(['#389d9858','#80ded071','#a9f7ed6c','#dbfbea93','#e1fff5d7']),w);
    oval(x+9,Y,r(12,63),r(2,21),'#e0fff35a')
   }
   for(let i=0;i<340;i++)oval(r(529,980),r(99,195),r(1,6),r(1,5),'#ecffffb5');
   blur(2.5);
   for(let i=0;i<800;i++){
    const x=r(0,W),y=r(194,H),w=r(3,23),h=r(.32,.68)*w;
    oval(x,y,w,h,'#002f3c45');oval(x,y-3,w,h,pick(['#3b695a35','#d3d6ab3a','#aed0c33f','#1239364b']))
   }
   for(let i=0;i<150;i++){
    let x=r(-54,W),y=r(103,H+32),w=r(61,172);
    quad(x,y,x+w*.44,y+r(-17,17),x+w,y,pick(['#052c384d','#b7ffd355','#90e6e37d','#c2ffd79b']),r(1,4))
   }
   for(let i=0;i<275;i++)oval(r(0,W),r(121,H),r(4,37),r(.51,2.3),'#e4fff87e');
   for(let i=0;i<34;i++){
    let x=rand()*W,y=r(240,754),w=r(13,54);
    stone(x,y,w,r(.47,.87)*w,pick(palettes))
   }
   let i=0;
   for(let [x,y] of perches[1]){
    const w=[157,139,144,146,157,169,152,146,164,172][i++],h=w*r(.58,.74);
    stone(x,y,w,h,pick(palettes));
    let q=i%2?1:-1;
    const m=x+q*w*r(.45,.75),f=y-h*r(.23,.62);
    if(i!==3&&i!==8){
     moss(m,f,w*r(.21,.35),h*r(.15,.28),i%3?green:light);
     if(i===6||i===4||i===10){
      const stems=[-40,0,19,8,-12];
      for(let n=0;n<5;n++){
       const X=m+stems[n],Y=f-r(34,78);
       quad(m,f,m+r(-12,13),Y+12,X,Y,'#82a53d',2);
       blade(m-2,f,-1.8+r(-1,1),r(18,51),7,green,4,false);
       for(let v=0;v<5;v++)oval(X+cos(v*1.26)*4,Y+sin(v*1.26)*4,6,3.6,'#fffdf0',v*1.26);
       oval(X,Y,3.7,3.7,'#ffca37')
      }
     }
    }
    for(let k=0;k<10;k++){
     let X=x+r(-.66,.61)*w;
     dew(X,y-h*r(.33,.59),r(1.7,6))
    }
    if(i%3===2)blade(x-w*.79,y-.46*h,r(-.44,.18),101,22,ochre,-6)
   }
   for(let i=0;i<8;i++)glow(r(0,W),r(131,H),r(86,201),'#baf9ff54');
   tuft(38,457,173,jade,.84);frond(1405,307,-2.2,286,green);tuft(1440,670,306,green);
   frond(-66,584,-.85,295,jade);tuft(327,766,172,light);frond(876,778,-1.94,156,jade,8);
   pollen(66,['#ffffd2','#ecfff7']);
  }
  function pad(x,y,w,a,flower=false){
   ripple(x,y+8,w*1.23,w*.58,'#c4f6ff69');
   local(x,y,a*.07,1,.68);c.rotate(a);
   oval(0,13,w,w,'#040f22b8');
   c.beginPath();c.moveTo(0,3);c.arc(0,0,w,.28,tau-.22);c.closePath();
   fill(radial(-w*.31,-w*.39,w*1.5,'#479ba1','#226275','#12304e','#07192d'));stroke('#67b7bd',1.5);
   for(let i=.39;i<6;i+=.24){
    let X=w*cos(i),Y=w*sin(i);line(0,0,X*.97,Y*.97,'#95d2d04f',1.7);
    for(let k=.26;k<.8;k+=.2)quad(X*k,Y*k,X*(k+.16),Y*(k+.16),X*(k+.17)-Y*.12,Y*(k+.17)+X*.12,'#8ab9b543',.92);
   }
   for(let i=0;i<9;i++){
    let a=r(.5,6.1),s=w*r(.61,.88);dew(cos(a)*s,sin(a)*s,r(2,8),'#83c6fa')
   }
   done();
   if(flower){
    glow(x,y-16,w,'#8cbdff4f');
    for(let k=0;k<3;k++)for(let i=0;i<10;i++){
     let a=tau*(i+k*.32)/10;
     local(x,y-4*k,0,1,.69);
     const L=w*(.8-k*.18);
     blade(0,0,a,L,L*.23,['#1e4277','#245892','#4e81c2','#7199cf','#b2d1ff','#fffef6'],L*.14,false);
     done()
    }
    oval(x,y-7,14,9,'#f9c277')
   }
  }
  function lake(){
   rc(vert(0,300,'#0c1539','#1f3f77','#695888','#f59d88'));
   for(let k=0;k<320;k++)oval(rand()*W,r(0,225),r(.4,1.8),r(.5,1.9),'#fff5e8be');
   for(let [X,Y] of [[723,87],[1335,37],[1182,92],[656,52]]){
    glow(X,Y,19,'#9dbeff85');line(X-4,Y,X+4,Y,'#e9eeffca',1);line(X,Y-6,X,Y+6,'#e9eeffca',1.4)
   }
   glow(929,89,237,'#7eaaff9b');glow(929,89,102,'#ecfffecb');
   oval(929,89,56,56,vert(29,150,'#edfbff','#f6f7d4','#ffdba5'));
   for(let i=0;i<19;i++){
    const a=r(0,tau)+i*1.21,z=r(11,46);oval(929+cos(a)*z,89+sin(a)*z,r(1,11),r(1,8),'#c399703f',a)
   }
   glow(917,67,60,'#ffffed91')
   for(let k=0;k<4;k++){
    let col=['#474876','#2d3865','#192751','#0c1c3a'][k];
    for(let x=0;x<W;x+=4){
     let y=200+19*k+17*cos(x*.013+k*3)-abs(910-x)*.26+44*sin(.0045*x+k);
     y=max(3,y);
     rc(col,x,y,5,330-y);
     if(k>1){
      const l=r(7,42);line(x,y,x,y-l,col,1.6);
      for(let i=2;i<l;i+=3)line(x-i*.22,y-l+i,x+i*.22,y-l+i-3,col,3)
     }
    }
   }
   rc(vert(225,H,'#445b8a','#244763','#0e2846','#05142c'),0,229,W,H);
   glow(929,247,338,'#a1aafc88',114);
   for(let i=0;i<1750;i++){
    const y=r(229,H+7),x=rand()*W;
    oval(x,y,r(1,46),r(.25,1.8),pick(['#86abf33d','#07183470','#0e2c4960','#47609d42']))
   }
   for(let i=0;i<320;i++){
    let y=r(229,609),w=(y-229)*.42+31;
    oval(929+w*r(-1,1),y,r(3,24),r(.28,1.8),y<330?'#f9ecd19b':'#b2defb84')
   }
   wood(13,446,602,-75,134,76,drift);wood(-78,260,1556,714,167,108,drift);
   for(let i=0;i<31;i++){
    let x=rand()*W; moss(x,151+x*.311+12*sin(x*.031),r(21,56),r(8,15),blue)
   }
   for(let [x,y,w,f] of [[1346,494,75,1],[1256,341,114],[713,310,106],[1030,367,97],[122,534,76,1],[250,595,121],[418,663,90],[472,611,59,1],[1082,677,74,1],[619,585,59]])pad(x,y,w,r(-3,1),f);
   for(let x of [0,1399,47,1501,511]){
    for(let i=0;i<14;i++){
     const X=x+r(-114,124),y=r(472,648)-(x===1399?203:0);
     quad(x,751,x+14,y+36,X,y,'#041423',r(3,9));
     if(i%4===0)oval(X,y,7,37,lin(X-9,y,X+5,y,'#2c5371','#181a33','#0a1022'),(X-x)*.002)
    }
   }
   frond(120,367,-2.13,240,blue);frond(501,-40,.72,216,blue,6);frond(1462,-10,2.65,311,blue,11);
   glow(1010,213,346,'#869cfe33');pollen(84,['#d8ff88','#b3ffdf','#c6fffa'],3.46);
  }


  function meadow(){
   rc(vert(0,373,'#68c4df','#b6e6e4','#f4ecbd'));
   glow(933,57,398,'#fffaddcb');
   for(let i=0;i<42;i++){
    const x=r(-60,W+70),y=r(18,129),w=r(28,121);
    for(let k=0;k<14;k++)oval(x+r(-w,w),y-r(3,12),r(22,63),r(7,19),'#ffffef59')
   }
   for(let i=0;i<14;i++){
    const x=i*132+r(-50,67),y=r(54,157),w=r(172,315),h=y+209,light=pick(['#c5dcd5','#aacece','#95c3c9']);
    chain([x-w,h,x,y,x+w,h],lin(x,y,x,h,light,'#5b827c'));
    chain([x,y,x-w*.27,h-26,x-w,h],lin(x-w,h,x,y,'#66878e','#96aeb7'));
    chain([x,y,x+w*.17,y+36,x+w*.08,y+31,x+w*.073,y+51,x+w*.014,y+27,x-w*.08,y+42,x-w*.035,y+24,x-w*.17,y+35],i%2?'#f5fff7':'#e2f1eb')
   }
   for(let k=0;k<3;k++){
    for(let x=0;x<W;x+=5){
     let y=217+63*k+31*sin(x/255+k*2.6)+14*cos(x/92+1);
     rc(['#748f7c','#a8be6a','#6d964d'][k],x,y,6,H-y);
     if(k===0){
      let z=r(18,72);
      chain([x-10,y+10,x,y-z,x+9,y+11],'#417069')
     }
    }
   }
   rc(vert(307,H,'#bdd75633','#5a8b27ef','#183b25'),0,307,W,H-307);
   for(let i=0;i<3400;i++){
    let x=rand()*W,y=r(251,H+85),k=(y-224)/18;
    line(x,y,x+r(-3,3)*k,y-5*k,pick(['#16603b','#588729','#305732','#8daa32','#adbb35','#729f3f']),r(.63,5));
    if(i%2)oval(x,y-5*k,r(1.2,4)+k*.25,r(1.1,3)+k*.23,pick(['#ffb32b','#f5e478','#fdfbce','#f88660','#ceb2f0','#f7dfbd']))
   }
   blur(4);bokeh(250,['#fbfcd7','#f5d18d','#fff9ca','#ffc991'],1);
   const floral=[
    ['#b07120','#f6ae34','#fbe6a1','#fffde4','#ffffff'],
    ['#791f2f','#cf3545','#ed5b63','#fe957b','#ffd69f'],
    ['#983f17','#e47608','#f8ad15','#ffd137','#fff994'],
    ['#4a3273','#7859ba','#977be3','#c6aff8','#f5eaff'],
    ['#8f3459','#db4a84','#f98fa8','#ffafba','#ffe0e9']
   ];
   function blossom(x,y,l,p,n,s,k=1){
    local(x,y,r(-.47,.48),l/150,l/150*s);
    const shift=rand()*tau;
    for(let a=1;a>=0;a--){
     for(let i=0;i<n;i++){
      const w=245/n*r(.91,1.17)*(a?1:1.13),d=150*r(.89,1.07)*(a?1:.83),
       b=shift+(i+a*.41)*tau/n+r(-.037,.037),shade=.53+.5*sin(b);
      local(0,0,b);
      const G=lin(0,0,d,0,p[0],p[1],p[2],a?p[2]:p[3],p[4]);
      c.beginPath();c.moveTo(10,-.2*w);
      c.bezierCurveTo(d*.55,-w*.24,d*.99,-w*1.72,d,-w*.53);
      c.bezierCurveTo(d+.035*d,-w*.4,d*.98,-w*.16,d*.98,0);
      c.bezierCurveTo(d*1.06,w*.72,d*.94,w*.9,d*.83,w*.97);
      c.bezierCurveTo(d*.64,w*.94,d*.44,w*.31,10,.2*w);c.closePath();fill(G);
      stroke(a?p[1]+'52':p[4]+'af',1.27);
      c.clip();
      rc(vert(-w,w,'#ffffff16','#36220a00',p[0]+(shade>.6?'3c':'67')),0,-1.5*w,d*1.13,w*3);
      for(let o=-3;o<=3;o++){
       quad(d*r(.18,.38),0,d*.73,o*w*.23,d*r(.85,1.02),o*w*.36,pick([p[4]+'84',p[0]+'40','#fffff755']),r(.7,1.9))
      }
      done()
     }
    }
    const seed=k===2?45:k===3?32:39;
    glow(3,4,seed*1.74,'#70310cbf');
    oval(0,0,seed,seed,radial(-9,-8,seed+6,k===2?'#6d4116':'#ffd339','#b9690c','#743412'));
    for(let i=0;i<365;i++){
     const a=i*2.39996,d=seed*sqrt(i/365),u=d*cos(a),v=d*sin(a),z=r(1.6,3.1);
     oval(u,v+1,z*1.25,z,'#6b270daa');
     oval(u-1,v-.76,z*.97,z*.82,d<seed*.7?(k===2?'#92451e':i%3?'#e78212':'#ffba29'):pick(['#ffd732','#ffb013','#fff389','#fba520']))
    }
    if(l>80)for(let i=0;i<8;i++){
     let a=shift+tau*floor(r(0,n))/n,d=r(63,104);dew(cos(a)*d,sin(a)*d,r(1.5,5.1),'#fffcea')
    }
    done()
   }
   const specs=[[146,0,16,.79],[127,4,11,.73],[179,2,16,.86],[118,0,15,.71],[163,1,10,.76],[188,1,11,.83],[153,0,18,.93],[197,3,17,.8]];
   for(let [x,y] of perches[4]){
    let dx=r(-136,135),mid=x+r(-65,69);
    quad(x+dx,850,mid,y+202,x,y,'#224d2a',13);quad(x+dx-3,850,mid-2,y+202,x-2,y,'#779f51',4);
    frond(x+dx*.41,y+320,-1.14+pick([-.92,.17]),236,green,7,.224)
   }
   for(let i=0;i<31;i++){
    let x=r(-50,W+50),y=r(302,769);
    if(perches[4].some(([X,Y])=>hypot(x-X,y-Y)<144))continue;
    quad(x,y,x-42,y+102,x-28,800,'#376536',5);
    if(i%2)blossom(x,y,r(26,75),pick(floral),11,r(.51,.77));
    else{blade(x,y+12,-2.04,62,20,green,11);blade(x,y+12,-1.08,58,17,light,5)}
   }
   perches[4].forEach(([x,y],i)=>{
    const [l,k,n,s]=specs[i];
    glow(x+6,y+39,l*1.29,'#27371aee');
    blossom(x,y,l,floral[k],n,s,k)
   });
   for(let [x,y,l] of [[52,695,254],[571,806,252],[1009,815,228],[1440,716,284],[105,805,166]])tuft(x,y,l,green);
   pollen(92,['#ffe89f','#fffbbe','#fff2d0']);glow(892,19,332,'#fff8c249')
  }
  function bamboo(){
   const emerald=['#092626','#124334','#306736','#629432','#87ae41','#bdd457','#658b35','#34602b','#102d23'],
    olive=['#102e23','#375826','#759131','#ada63b','#bada43','#cfde6d','#699943','#325a2c','#1f4228'];
   function trunk(x,tilt,R,ends,P,detail=true){
    local(x,360,-Math.atan(tilt));
    const grad=lin(-R,0,R,0,...P);
    let start=-552;
    for(let y of [...ends,960]){
     c.beginPath();c.moveTo(-R,start);c.quadraticCurveTo(-R*.84,(start+y)/2,-R,y);
     c.lineTo(R,y);c.quadraticCurveTo(R*.84,(start+y)/2,R,start);c.closePath();fill(grad);
     c.save();c.clip();
     rc(vert(start,y,'#092411af','#2f391403','#fbffe507','#edfeb826'),-R,start,2*R,y-start);
     for(let i=0;i<(detail?112:13);i++){
      const X=r(-R,R),Y=r(start,y);
      line(X,Y,X+r(-1.1,1.1),r(Y,y),pick(['#071e1c37','#feffd92b','#2d422a2c']),r(.5,detail?2:.75))
     }
     if(detail)for(let i=0;i<188;i++)oval(r(-R,R),r(start,y),r(.6,2.2),r(.7,5.6),pick(['#223b1a36','#f2ffbf49']));
     done();
     if(y<490){
      const Q=R*.13;
      for(let [m,col,w] of [[1.4,'#0d311c',1.29],[.91,'#c1d47a',1.07],[.61,'#4c7837',.9],[.13,'#113a28',1.53],[-.32,grad,.96],[-.61,'#e2eca3',.27]]){
       const v=y+Q*m;
       quad(-R,v,R*.05,v+Q*1.67,R,v-1,col,max(1,Q*w))
      }
      if(detail)for(let i=0;i<11;i++){
       let X=r(-R*.88,R*.88),Y=y+Q*.73*(1-X*X/(R*R));
       line(X,Y,X+r(-3,3),Y-r(3,22),'#ffe5a086',r(.6,1.9))
      }
     }
     start=y
    }
    done()
   }
   function fan(x,y,a,l,p){
    local(x,y,a);
    quad(0,0,l*.41,-l*.21,l,-l*.08,p[0],l*.031);quad(0,-1,l*.41,-l*.21,l,-l*.08,p[3],l*.012);
    for(let i=2;i<13;i++){
     const u=i/13,v=-.42*(1-u)*u-.08*u*u;
     const w=l*r(.35,.56)*(1.14-u*.47),s=i%2===0?-1:1;
     blade(l*u,l*v,(-.33+u*.6)+s*r(.63,1.03),w,w*r(.065,.123),p,s*w*r(-.16,.13));
    }
    done()
   }
   rc(vert(0,H,'#e9ffd2','#bee39e','#538c73','#1b4b49'));
   for(let j=0;j<3;j++){
    for(let i=0;i<19;i++){
     c.globalAlpha=.28+j*.18;
     trunk(r(-100,W+100),r(-.22,.23),r(10,26)*(1+j*.63),[r(-349,-195),r(-110,32),r(136,263),r(324,440)],i%4?emerald:olive,false)
    }
    c.globalAlpha=1;
    for(let k=0;k<6;k++){
     c.globalAlpha=.29;fan(r(0,W),r(0,750),r(0,6.28),r(130,359),pick([green,teal,jade]));c.globalAlpha=1
    }
    rc(vert(119,H,'#dbf7bd12','#d7f2ce52','#6ecaaf26'));
    blur(5)
   }
   glow(944,201,648,'#ecffbfde');bokeh(211,['#fff3b4','#efffec','#d1eabc'],1);
   fan(1108,490,3.1,241,green);fan(49,57,-.52,386,green);fan(789,370,.36,187,light);
   for(const [x,t,R,ends,P]of [[497,.32,73,[-273,-28,255],olive],[1184,.25,81,[-271,3,276],emerald],[808,-.18,91,[-313,-128,92,327],emerald],[182,-.25,85,[-322,-77,228],emerald]]){
    trunk(x,t,R,ends,P);
    for(let i=0;i<34;i++){
     let y=r(-45,754),X=x+(y-360)*t+r(-.72,.72)*R;
     dew(X,y,i%7?r(1.3,4.8):r(5,9),'#effad6')
    }
    for(let y of ends){
     let Y=y/sqrt(1+t*t)+360;
     glow(x+(Y-360)*t,Y-31,R*.94,'#e2ffa038')
    }
   }
   fan(219,276,-.38,203,jade);fan(106,575,-2.04,279,green);fan(604,611,-.36,164,jade);
   fan(844,236,-.62,234,green);fan(1176,363,.13,268,light);fan(1455,-3,2.33,319,jade);
   for(let i=0;i<13;i++){
    let x=r(270,1380),w=r(15,90);
    chain([x,0,x+w,0,x-161-w,H,x-275-w,H],vert(0,H,'#ffffcb26','#e9ffc500'))
   }
   fan(327,793,-1.72,338,jade);fan(922,786,-1.48,299,jade);fan(1382,710,-1.37,361,green);fan(-11,28,.38,168,jade);
   glow(1030,95,342,'#fffcd88b');pollen(43,['#f2ffc0','#ffffff']);
   for(let i=0;i<14;i++){
    let x=r(20,260),y=r(0,40);blade(x,y-52,1.2+r(-.8,.7),r(61,169),r(6,17),jade,17)
   }
  }


  [oak,stream,lake,log,meadow,bamboo][j]();
  const grain=document.createElement('canvas');grain.width=256;grain.height=256;
  const g=grain.getContext('2d'),im=g.createImageData(256,256);
  for(let i=0;i<im.data.length;i+=4){
   im.data[i]=im.data[i+1]=im.data[i+2]=rand()*255;im.data[i+3]=30
  }
  g.putImageData(im,0,0);
  c.save();c.globalCompositeOperation='soft-light';rc(c.createPattern(grain,'repeat'));c.restore();
  rc(radial(720,313,864,'#060f1800','#03101a00','#03101a12','#02091794'));
  cache[j]=canvas;return canvas
 }
 return {base,spots}
})();
