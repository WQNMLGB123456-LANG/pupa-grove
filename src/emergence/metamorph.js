// Live macro view. Stage reconstructions use the beetle's own species and sex.
// Body plates, limbs, chorion, moult and substrate are independent render layers.
const broodFilm=(()=>{
const {sin,cos,PI,abs,max,min,sqrt,atan2,hypot,round,floor}=Math,TAU=2*PI;
const unit=n=>max(0,min(1,n)),ease=(n,a=0,b=1)=>{const u=unit((n-a)/(b-a));return u*u*(3-2*u)}, lerp=(a,b,u)=>a+(b-a)*u;
const randgen=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
const paper=(w=1200,h=636)=>{let el=document.createElement("canvas");el.width=w;el.height=h;return el};
const ellipse=(g,x,y,w,h,col,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=col;g.fill()};
const stops=(grad,colors)=>{colors.forEach((c,i)=>Array.isArray(c)?grad.addColorStop(c[0],c[1]):grad.addColorStop(i/(colors.length-1),c));return grad};
const lin=(g,x,y,w,h,...colors)=>stops(g.createLinearGradient(x,y,w,h),colors);
const rad=(g,x,y,a,w,h,r,...colors)=>stops(g.createRadialGradient(x,y,a,w,h,r),colors);
function path(g,coords,f,s,thick=1){
 const p=typeof coords==='string'?new Path2D(coords):coords;
 if(f){g.fillStyle=f;g.fill(p)}
 if(s){g.strokeStyle=s;g.lineWidth=thick;g.stroke(p)}
}
const stroke=(g,color,width,...xy)=>{
 g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);
 g.strokeStyle=color;g.lineWidth=width;g.stroke()
};
function bean(g,x,y,w,h,cols,angle=0,dx=-.32,dy=-.5) {
 g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h);
 ellipse(g,0,0,1,1,rad(g,dx,dy,.04,0,0,1.06,...cols));
 g.restore()
}

// Animation proportions in model units, not biological measurements.
// Chamber heading, hindwing opening, aspect, width, antennomere chain,
// leg span, inter-wing lag, pulse interval, late pigmentation delay.
const builds={
 rain:    [-.54,.91,1.49,1.06,17,1,.010,.067, .012],
 flat:    [-.77,.82,1.50,1.13,15,1.03,.013,.074,-.014],
 rhino:   [-.63,1.03,1.73,1.27,12,1.10,.016,.076, .002],
 bomb:    [ .49,.67,1.32,.82,27,1.19,.011,.050,-.034],
 herc:    [-.78,.95,1.77,1.32,14,1.11,.019,.083, .023],
 goliath: [ .63,.68,1.48,1.32,13,1.22,.018,.081, .022],
 saw:     [-.73,.93,1.69,1.03,19,.99,.016,.074,-.018],
 jewel:   [ .43,.69,1.32,.89,12,.87,.009,.049, .014],
 atlas:   [-.89,1.06,1.76,1.35,13,1.09,.019,.090,-.002],
 elephant:[ .72,1.08,1.80,1.33,14,1.18,.021,.091, .025],
 granti:  [-.64,.98,1.71,1.25,13,1.07,.014,.077, .031],
 trident: [ .82,1.10,1.72,1.29,14,1.07,.017,.085, .016],
 giraffe: [-.83,.87,1.74,.96,20,.99,.019,.075,-.007],
 elk:     [ .78,.91,1.56,1.02,17,1.08,.013,.076,-.025],
 metal:   [-.91,.75,1.79,.89,21,.94,.021,.066, .017],
 miyama:  [-.69,.89,1.59,1.04,20,1.17,.023,.076, .000],
 gold:    [ .54,.88,1.44,1.15,15,.96,.012,.059, .018],
 rose:    [-.54,.65,1.53,1.18,13,1.03,.017,.055, .022],
 sun:     [ .54,.63,1.48,1.22,12,.93,.014,.059,-.018],
 fork:    [-.64,.70,1.59,1.16,14,1.13,.015,.072, .009],
 bright:  [ .59,.97,1.42,1.19,13,.97,.014,.055, .029],
 lady:    [ .28,1.14,1.55,1.31,10,.78,.022,.052, .002],
 tiger:   [-.57,.81,1.49,.84,29,1.35,.017,.045, .015],
 rosalia: [-.82,.69,1.29,.78,70,1.19,.015,.072, .028],
 diver:   [ .49,.98,1.46,1.16,20,.98,.013,.069,-.017],
 frog:    [-.51,1.01,1.46,.95,18,.96,.019,.067, .011]
};
function modelFor(b,r){
 const [axis,flare,length,breadth,antenna,stride,lag,pace,tan]=builds[b.sp]||builds.rain;
 const a=anatomy(b),male=b.sex==='M',horn=male&&(a.horn||b.sp==='goliath'||b.sp==='fork'),
  jaws=male&&a.stag,fan=a.horn||a.sh==='goliath'||b.sp==='bright',
  reach=min(90,r.hh*length+3.5),late=(b.id||0)%2?1:-1;
 return {...a,axis,male,horned:horn,jaws,fan,flare,reach,breadth,lag:late*lag,late,pace,tan,
   antenna:b.sp==='rosalia'&&!male?antenna*.77:antenna,stride:stride*(male?1:.96),
   foot:b.sp==='frog'?(male?1:.67):0,thick:b.sp==='elephant'||b.sp==='miyama',
   long:b.sp==='rosalia',swift:b.sp==='tiger',small:b.sp==='lady'||b.sp==='gold'||b.sp==='jewel',
   shell:a.lady?1.24:a.horn||a.sh==='goliath'?1.17:a.slender?.84:1,
   yaw:horn?.076:jaws?.101:b.sp==='rosalia'?.081:.038
 }
}
function pulse(u,a,d){return sin(PI*unit((u-a)/d))**3}
function waves(u,m){
 const count=floor(.403/m.pace),off=m.late*.004;
 let v=0;
 for(let i=0;i<count;i++){
  let amp=.66+.34*cos(i*2.17);
  v+=amp*pulse(u,.009+i*m.pace+off,m.pace*.85)
 }
 return v+.74*pulse(u,.401,.062)+.3*pulse(u,.448,.073)
}
function minute(g,x,y,s,alpha=.87){
 g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha*=alpha;
 ellipse(g,0,0,1,.72,rad(g,-.34,-.14,.05,0,0,1,'#b6713024','#eddeae5d','#4e2d193c','#27151191'),.18);
 ellipse(g,-.32,-.19,.33,.15,'#fffbeac7',-.32);g.restore()
}
const moultCache=new Map();
function cuticle(b){
 const key=[b.id,b.sp,b.sex,b.jaw,b.variant,...Object.values(b.genes||{}),b.line,b.talent].join('|');
 if(moultCache.has(key))return moultCache.get(key);
 const Q=4,N=112*Q,tile=paper(N,N),c=tile.getContext('2d',{willReadFrequently:true});
 c.scale(Q,Q);c.translate(56,0);
 const r=beetlePlate.anatomy(c,b),random=randgen(4316+Number(b.id));
 r.model=modelFor(b,r);
 for(const kind of ['head','jawL','jawR','lowerHorn','thorax','horns','left','right']){
  c.clearRect(-56,0,112,112);r.layer(kind);
  if(['horns','lowerHorn','jawL','jawR'].includes(kind))carapace.joint(c,b);
  else carapace.polish(c,b,r);
  const pix=c.getImageData(0,0,N,N),a=pix.data;
  let xl=N,xr=0,yt=N,yb=0;
  for(let i=3;i<a.length;i+=4)if(a[i]){
   let k=i>>2,x=k%N,y=(k/N)|0;
   xl=min(xl,x);xr=max(xr,x);yt=min(yt,y);yb=max(yb,y)
  }
  if(xr<xl){r[kind]=()=>{};continue}
  const w=xr-xl+1,h=yb-yt+1,el=paper(w,h),d=el.getContext('2d'),v=d.createImageData(w,h),p=v.data,
    pale=new Uint8ClampedArray(w*h*4),mature=new Uint8ClampedArray(w*h*4),wing=kind==='left'||kind==='right';
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const from=((yt+j)*N+xl+i)*4,k=4*(j*w+i);
   if(!(p[k+3]=a[from+3]))continue;
   const x=abs((i+xl)/Q-56),y=(yt+j)/Q,sx=x/r.w,sy=(y-r.top)/r.hh;
   const l=a[from]*.33+a[from+1]*.54+a[from+2]*.13,grain=(random()-.5)*14,
    ridge=sin(68*sx+1.6*sin(4*sy)+sy*sy*4.8),edge=sx+.58*sy**4,
    light=(i+xl)/Q<56?.94:1;
   const ox=((i+xl)/Q-56)/r.tw,oy=(y-r.sy)/r.th;
   const relief=.54*sin(137*sx+2.73*sin(5*sy))+.46*ridge;
   const d=abs(.45+.078*cos(4.08*sy)-sx);
   const q=wing?light*(209+min(14,l*.09)+relief*6.8-77*ease(edge,.685,1.16)-31*(1-ease(x,.2,3.8))
      +30*(1-ease(d,.02,.27))-17*ease(abs(sy-.443),.289,.607))+grain:
    kind==='thorax'?
      171-81*abs(ox)**3-61*(abs(oy-.48)/.56)**3+grain+11*sin(3*ox)+l*.21
       +43*Math.exp(-((ox+.48)**2*15+(oy-.32)**2*29))+17*Math.exp(-((ox-.48)**2*19+(oy-.42)**2*7)):
      76+min(139,l*.83)+grain;
   pale[k]=q*(wing?1.087:1.065);pale[k+1]=q*(wing?.988:.758);pale[k+2]=q*(wing?.798:.526);
   const lag=wing&&r.model.lady&&l<72?.24:0;
   pale[k+3]=round(255*unit(wing?.068+sy*.59+.2*sx+.064*relief+grain*.008+lag:.33+y/183+grain*.01));
   for(let n=0;n<3;n++)mature[k+n]=a[from+n]*.947+l*.031+grain*.46+1.6-n;
  }
  let last=-1;
  r[kind]=(g,u)=>{
   let f=round(256*unit(u));if(f!==last){
    last=f;
    for(let k=0;k<p.length;k+=4)if(p[k+3]){
     let t=unit((f*1.64-pale[k+3]*.64)/256);t=t*t*(3-2*t);
     for(let n=k;n<k+3;n++)p[n]=pale[n]+t*(mature[n]-pale[n]);
    }
    d.putImageData(v,0,0);
   }
   g.drawImage(el,xl/Q-56,yt/Q,w/Q,h/Q)
  }
 }
 delete r.layer;
 if(moultCache.size>=10)moultCache.delete(moultCache.keys().next().value);
 moultCache.set(key,r);return r
}
// A mobile abdomen. The tergites overlap as the contraction wave moves forward.
function tergites(g,r,u,t,exert,fold){
 const {w,top,hh}=r;
 const p=biomix(['#ffeda9','#ebba67','#bf7f42','#89502a','#402514'],['#d7a271','#aa653b','#864224','#502316','#2b140c'],ease(u,.47,.74));
 const seal=ease(u,.654,.81),h=hh*(.96+.053*exert-.12*fold-.16*seal),y=top+1.5;
 bean(g,0,y+.45*h,w*(.828-.18*seal),h*.521,[p[1],p[3],p[4]]);
 for(let i=7;i>=0;i--){
  const f=i/7,Y=y+h*(.87*f+.029*exert*cos(f*4-t*6)),
   X=(1.5*exert+2.35*fold*sin(u*127))*f*f,rx=w*(1-seal*.32)*(.74+.16*sin(PI*f)-.39*f**5-.035*fold),ry=.178*h;
  g.save();g.translate(X,Y);g.scale(rx,ry);
  const rim='M-.94 -.49 Q-.43 -1.22 .94 -.47 Q1 .03 .87 .41 Q.36 1.08 -.85 .48 Q-1 .27 -.94 -.49Z';
  path(g,rim,lin(g,-1,0,1,0,p[3],p[2],p[1],p[0],p[1],p[2],p[4]),'#66351594',.027);
  g.clip(new Path2D(rim));
  path(g,'M-.94 -.55 Q0 .13 .95 -.55L.91 -.89L-.96 -.95','#54271242');
  path(g,'M-.91 .25 Q0 .94 .91 .23',null,'#fff4cc7d',.043);
  for(let s of [-1,1]){
   ellipse(g,.74*s,.17,.062,.115,p[3]);ellipse(g,.74*s,.19,.037,.066,p[4]);
   for(let k=0;k<8;k++){
    let a=s*(.17+k*.089),b=.28-.35*a*a+sin(i*5+k)*.04;
    stroke(g,'#61261130',.018,a,b,a+.02*s,b-.24);
   }
  }
  g.restore();
 }
 bean(g,0,top+1,w*.72,4+hh*.14,[p[1],p[2],p[4]]);
}
function shank(g,x,y,X,Y,w,d,p){
 g.save();g.translate(x,y);g.scale(.24,.24);joint(g,0,0,(X-x)/.24,(Y-y)/.24,w/.24,d/.24,p);g.restore()
}
// The femur and tibia pivot independently. Feet unfold distal segment last.
// A short stroke follows each contraction, then the foot rests on the bed.
// Contoured femur and tibia with a narrow neck at each articulating end.
function legShaft(g,x,y,X,Y,w,d,p,kind,shape){
 const len=hypot(X-x,Y-y),n=kind===0;
 g.save();g.translate(x,y);g.rotate(atan2(Y-y,X-x));
 const shell=new Path2D();
 shell.moveTo(-w*.49,-w*.66);
 shell.bezierCurveTo(.18*len,-w*(n?1.47:1.03),.62*len,-d*(n?1.56:.84),len*.91,-d*.88);
 shell.quadraticCurveTo(len+d*.96,-d*.42,len+d*.34,d*.39);
 shell.quadraticCurveTo(len,d*.87,len*.88,d*.62);
 shell.bezierCurveTo(len*.43,d*1.31,len*.41,w*1.06,-w*.38,w*.55);
 shell.closePath();
 path(g,shell,lin(g,0,-w,0,w,p[4],p[2],p[1],p[0],p[1],p[2],p[4]),p[4],.21);
 g.save();g.clip(shell);
 for(let i=1;i<6;i++){
  const j=i/5-.78,a=i%2?'#150e122f':'#ffeadda1';
  stroke(g,a,.083,0,w*j,len*.37,w*j*.94,len*.83,d*(j+.18),len,d*j)
 }
 stroke(g,'#fff9eb7f',.12,len*.17,-w*.31,len*.33,-w*.26,len*.41,-w*.226);
 for(let i=0;i<(n?23:14);i++){
  const x=(i*.16742%1)*len,y=.64*cos(i*12.111+kind*.71)*lerp(w,d,x/len);
  ellipse(g,x,y,.143,.111,'#170f0d7b');ellipse(g,x-.052,y+.105,.09,.055,'#fffddaab')
 }
 if(shape.aqua&&n)path(g,shell,lin(g,0,-w,0,w,'#6d321257','#ecba4428','#110b0b69'));
 g.restore();
 if(n||shape.thick){
  const N=shape.thick?35:15;
  for(let i=0;i<N;i++){
   const j=.11+i/N*.75,x=len*j,y=lerp(w,d,j)*.9,l=(shape.thick?1.32:.65)*(.81+sin(i*2.477)*.49);
   stroke(g,p[4],.159,x,y*.7,x+.81,y+l*.81,x+1.62,y+1.12*l);
   stroke(g,p[1],.096,x,y*.5,x+.87,y+l*.6,x+1.82,y+.84*l)
  }
 }
 g.restore()
}
function extricate(g,r,b,u,t,s,exert){
 const {leg,sy,th,hw,w,tw,thin}=r,m=r.model,q=thin?(m.aqua?1:.76):1;
 const p=biomix(['#ffe3a3','#dda567','#ab6739','#71411c','#421c0f'],leg.slice(0,5).reverse(),ease(u,.29,.74));
 g.save();g.scale(s,1);
 for(let n=2;n>=0;n--){
  const f=n===0,h=n===2,paddle=h&&m.aqua,arm=f&&m.fan,fat=h&&m.foot;
  const start=.095+.049*n+(s===m.late?.031:0)+(paddle||fat?.03:0)+(m.horned?.008:0),
   v=ease(u,start,start+.114),ext=ease(u,start+.031,start+.17),lift=sin(v*PI),tip=ease(u,start+.066,start+.204);
  const rhythm=m.pace*10,walk=pulse(u,.252+.031*n+(s>0?.05:0),.12)+pulse(u,.812+.033*n+(s>0?.033:0),.107);
  const span=m.stride*(m.lady?.90:1),x=f?tw:w,y=sy+th*(f?.47:h?1.14:.82);
  const flex=.21*exert+.19*walk,ang=(f?-.84:h?.87:-.12)+sin(t/rhythm+n*7+s)*.025;
  const rootX=x*.58,rootY=y,dx=lerp(x*.73,x+(f?8:h?5:6)*span,v)+sin(v*PI)*4-(f?1.8:-1.1)*walk;
  const dy=y+lerp(f?7:h?-1:2,(f?-7:h?(fat?10:7):-.7)*span,v)-2.4*lift+flex*6;
  const a=lerp(f?1.93:2.17,ang+(f?-.27:h?.11:.46),ext)-.32*lift+sin(PI*tip)*.37-walk*.3+(f?1:-1)*flex*.23;
  const L=(f?16:h?(paddle?19:17):13)*span;
  const ax=dx+L*cos(a),ay=dy+L*sin(a);
  g.save();g.globalAlpha*=ease(u,start-.062,start+.038);
  shade(g,dx+1,dy+1,7+(fat?6:0),4+(fat?3:0),.57-.25*lift);
  shade(g,(ax+dx)/2+1,(ay+dy)/2+1,L*.76,2.4,.51-.22*lift,a);
  legShaft(g,rootX,rootY,dx,dy,q*(arm?3.27:2.63),q*(arm?1.95:1.53),p,0,m);
  if(fat){
   // Large femur, central carina and ventral teeth. Reach and girth are sexually dimorphic.
   g.save();g.translate(dx-1,dy+3);g.rotate(.38-.61*ext+lift*.5);
   g.scale(.9+fat*.26,.85+.4*fat);
   const colors=biomix(['#fff2bc','#d99957','#7c421c','#613019','#3d1c10'],['#a2fcf5','#369088','#134e80','#153276','#0b143b'],ease(u,.33,.69));
   const contour='M-11 -8 C-5 -16 7 -13 10 -5 Q14 1 7 11 Q3 16 -2 10 Q-11 5 -11 -8Z';
   path(g,contour,lin(g,-10,0,12,0,colors[4],colors[1],colors[2],colors[1],colors[4]),colors[4],.51);
   g.save();g.clip(new Path2D(contour));
   for(let j=0;j<24;j++){
    const z=j*.84-10;
    path(g,`M${z} -12 q5 8 2.7 22`,null,j%3?'#09182035':'#e2ffd845',.15)
   }
   ellipse(g,3,-2,2.9,5.4,rad(g,2,-4,.3,3,-1,5,'#efffd871','#d1e6bf03'),.21);
   g.restore();
   for(let j=0;j<4;j++){let a=-2.5+2.5*j;path(g,`M${a} 10l1 4.8 1.8 -3.7Z`,colors[3],colors[4],.2)}
   g.restore()
  }
  legShaft(g,dx,dy,ax,ay,q*(paddle?2.05:1.46),q*(arm?2.33:paddle?2.11:1.02),p,1,m);
  bean(g,dx,dy,q*1.2,q*1.32,p,a+.15);
  stroke(g,'#161216a6',.23,dx-.73,dy+.53,dx,dy+.69,dx+.41,dy+.33)
  for(let j=0;j<(arm?4:9);j++){
   const f1=arm?.31+.164*j:.075+j*.09,sign=f?-1:1,X=lerp(dx,ax,f1),Y=lerp(dy,ay,f1);
   if(arm){
    const len=1.07+.6*sin(j*1.16)+f1;
    path(g,`M${X+.23} ${Y-1.2}q2.1 -.4 3.8 -${len}q-1.9 3.9 -4.2 4.7Z`,p[2],p[4],.21);
    stroke(g,'#fff9d68a',.16,X+.8,Y-1.3,X+2.84,Y-len-.19);
   }else{
    stroke(g,p[4],.14,X,Y,X+q*(1.85+.25*sin(j*3.91)),Y+q*sign*1.42);
    stroke(g,p[0],.084,X+.5,Y,X+q*(2.16+.23*cos(j*5.32)),Y+q*sign*1.33)
   }
  }
  let A=ax,B=ay;
  for(let j=0;j<5;j++){
   const ca=lerp(2.1-j*.09,paddle?1.12:f?-(.83+.49*ease(r.sy,20,35)):h?1.33:.28,tip)
    +(.045+.15*lift)*sin(t*3+s+j/3)+.075*j+.62*(1-tip)*(j-1)-walk*.12;
   const L=(paddle?4.1:f?2.3:2.13)*q*span*(1-.04*j),X=A+L*cos(ca),Y=B+L*sin(ca);
   shank(g,A,B,X,Y,(paddle?1.89-.11*j:.67)*q,(paddle?1.56-.14*j:.37)*q,p);
   if(paddle){
    for(let i=0;i<6;i++){
     const baseX=lerp(A,X,i/6),baseY=lerp(B,Y,i/6),f=(4.9+.78*sin(i*3.44+j))*ease(u,.23,.42);
     stroke(g,p[4],.23,baseX,baseY,baseX+2,baseY+.66,baseX+.56*f,baseY+2.23);
     stroke(g,'#fff3cbb9',.105,baseX+.1,baseY,baseX+.57*f,baseY+1.92)
     stroke(g,p[3],.18,baseX,baseY,baseX-2,baseY+1.4,baseX-f,baseY+4.4);
     stroke(g,'#ffd282b8',.14,baseX+.23,baseY,baseX-f+.23,baseY+3.8)
    }
   }else if(f&&m.aqua&&m.male&&j<3)bean(g,A,B,2-j*.3,1.94,p);
   else for(let k=0;k<4;k++)stroke(g,p[1],.128,lerp(A,X,k/4),lerp(B,Y,k/4),X+1.02,Y+.42*k);
   if(!paddle&&j!==4)bean(g,X,Y,.49,.47,p,ca);
   A=X;B=Y;
  }
  for(let d of [-1,1]){
   g.save();g.translate(A,B);g.rotate(f?PI:h?-.32:-.89);g.scale(d*q,q);
   path(g,'M0 0 Q1.8 .5 1.4 2.1 Q1.2 2.6 .48 2.94 Q1.29 1.3 -.2 .76Z',p[3],p[4],.15);
   g.restore()
  }
  g.restore()
 }
 g.restore()
}
// Articulated antenna segments peel out from the head capsule in a wave.
function unfoldAntenna(g,r,u,t,side,push) {
 const {hw,y,leg}=r,m=r.model;
 const p=biomix(['#fff5b3','#dca768','#b27436','#714624','#412215'],leg.slice(0,5).reverse(),ease(u,.29,.65));
 const base=m.long?.154:.104,N=m.long?11:m.fan?9:m.stag?10:11,start=base+(side===m.late?.024:0);
 const v=ease(u,start,start+.17),tap=sin(t*3.22+side*1.76);
 g.save();g.scale(side,1);g.globalAlpha*=ease(u,start-.065,start+.014);
 let x=hw*.77,Y=y+2.45;
 for(let i=0;i<N;i++){
  let k=i/N,stem=!i,f=ease(u,start+k*(m.long?.21:.067),start+.108+k*(m.long?.22:.125));
  const closed=m.long?1.28+k*.63:1.42+k*.69;
  const open=m.long?-.79+2.69*k+.22*sin(t*2+side+k)+.20*sin(u*29+side)-.32*push:
   m.pred?-.06-1.18*k-.26*tap:m.stag?i<2?-.02:-1.29-.29*k+.18*tap:m.fan?-.14-.78*k+.15*tap:-.23-1.33*k+tap*.22;
  const a=lerp(closed,open,f)+sin(PI*f)*.25,
    L=m.antenna*(stem?(m.stag?.45:m.long?.17:.24):(1-(m.stag?.45:m.long?.17:.24))/(N-1)),
    X=x+cos(a)*L,Y2=Y+sin(a)*L;
  const w=stem?.79:m.long?.64:m.lady?.32:.47;
  shank(g,x,Y,X,Y2,w,w*.69,p);
  if(m.long){
   const black=1-ease(i,3,10)*.5;
   shank(g,x,Y,lerp(x,X,.33),lerp(Y,Y2,.33),.69,.58,p);
   if(i>1&&i<8){
    g.save();g.translate(X,Y2);g.rotate(a);g.globalAlpha*=black;
    for(let n=0;n<15;n++){
     let h=sin(n*2.22)*.74;
     stroke(g,p[4],.19,-.3,h,-2.7-h,h*2.12)
    }
    g.restore()
   }
  }else if(i>=N-4&&(m.fan||m.stag)){
   g.save();g.translate(X,Y2);g.rotate(a+1.35+(i-N+3)*.24*v);
   const z=(m.fan?3.52:2.8)*(.79+.21*v)*(i===N-1?.75:1);
   path(g,`M0 -.36 Q${z*.5} -1.2 ${z} -.31 Q${z+.34} .84 0 .45Z`,lin(g,0,-1,0,.8,p[4],p[1],p[3]),p[4],.16);
   g.restore()
  }
  x=X;Y=Y2;
 }
 g.restore()
}
// Each membrane travels on a basal hinge and two transverse creases. Flat
// panels do not shorten in their own plane; the apparent length is cos(pitch).
// A fourth, short tip folds first. Reflectance depends on the local face angle.
const wingVeins=[
 'M0 0 C6 5 11 9 12.6 21 L11 47 Q10 59 5 66',
 'M0 0 L7 14 L9 25 L9 38 L7.5 48 L9 58',
 'M0 0 L3 14 L2 24 L6 32 L5 43 L6.2 53 L4.3 66',
 'M0 0 L-1.4 16 L-6 26 L-4 36 L-6.7 43 L-6.1 60',
 'M-5.7 26 L2 24 L9 25 L13 22 M-4 36 L6 32 L9 38 L13 33',
 'M-6.7 43 L1.3 45 L5 43 L7.5 48 L12 49 M1.3 45 L-.4 55 L3 65',
 'M-6 26 L-9 38 L-10.7 49 M-.4 55 L-6.1 60 M5 43 L-4 36 M6.2 53 L9 58',
 'M-8.4 41 Q-11 50 -10 60 M-6.7 43 L-3 50 L-4 64 M-4 36 L-9 38 L-13 35',
 'M9 38 L5 43 L7.5 48 M-1.4 16 L3 14L7 14 M0 0 L-7 26 L-10.1 28 M7.5 48L9.8 58'
].map(v=>new Path2D(v));
function membrane(g,r,u,t,s){
 const m=r.model,delay=s*m.lag,phase=u-delay;
 const base=ease(phase,.267,.433),fan=ease(phase,.367,.518),tip=ease(phase,.433,.544);
 const fold=ease(phase,.624,.788),hook=ease(phase,.559,.686),curl=ease(phase,.591,.731),
   sweep=ease(phase,.582,.809),lift=sin(hook*PI),tail=ease(phase,.685,.818);
 if(!base||tail>=1)return;
 const flap=.043*sin(phase*75+s)*sin(PI*base)+.021*sin(t*3.55+s)*(1-tail),
   angle=m.flare*(.41+.59*base)*(1-.94*sweep)+flap,
   L=m.reach*base,
   root=.35*PI*(1-base)+.095*sin(PI*sweep)+flap,
   B=root+PI*(1-fan+.95*fold),C=B-PI*(1-tip+.94*curl),D=C+.96*PI*(1-tip+hook),
   hinges=m.lady?[0,24,41,53,66]:m.long?[0,31,46,57,66]:[0,28,47,57,66],
   blade=m.breadth*(1-.4*tail)*(.45+.55*fan),shear=(1-base)*.036+lift*.052;
 g.save();g.scale(s,1);g.translate(r.w*.31,r.top+4);
 g.rotate(-angle);
 const shape=new Path2D(m.lady?
  'M0 0 C8 5 12 13 13 25 L12 48 Q13 61 6 66 C-3 66 -13 57 -14 46 C-16 29 -10 18 -7 16 Z':
  m.long||m.pred?'M0 0 Q12 9 12.8 27 L10.4 48 Q10 60 5.4 66 C-3 64 -8 61 -10 48 Q-11 32 -6 21 Z':
  'M0 0 C6 3 11 7 12.6 17 Q14.4 22 13 33 L12 49 Q10.5 64 5.4 66 C.2 65.6 -4 62.4 -6 60 L-10.7 49 C-14 41 -10 27 -7 22 Q-6 14 0 0 Z');
 const vein=biomix(['#ad7e3a','#7b5327','#705029'],['#61442b','#543f2c','#4d3e26'],ease(u,.41,.54));
 // Cast a shadow under the raised panels, then paint each facet at its
 // accumulated depth. The continuous central leading vein is the joint.
 const bends=[root,B,C,D],sum=[0,0,0];
 for(let i=0;i<4;i++){
  const a=hinges[i],h=hinges[i+1]-a,angle=bends[i];
  const f=cos(angle),depth=sin(angle),proj=f+.065*depth;
  if(abs(proj)>.012){
   g.save();g.translate(sum[0],sum[1]+.065*sum[2]);
   g.transform(blade,0,shear*depth*L/66,proj*L/66,0,0);
   g.translate(0,-a);
   g.beginPath();g.rect(-17,a-.08,34,h+.16);g.clip();
   path(g,shape,lin(g,-14,0,13,0,'#bba15f66','#fff4c364','#d6cfbc77','#93c6b669','#ebd39280','#ffffd698'),vein[2]+'ad',.31);
   g.save();g.clip(shape);
   const light=sin(angle+u*3.18+s*.31);
   path(g,shape,lin(g,-14,0,14,0,'#6085a72d','#e4d3ac0e',light>.28?'#daf8ebb5':'#fffef055','#a680385d','#4b372143'));
   for(let n=-12;n<14;n++){
    const dx=n*.76;
    stroke(g,n%3?'#fffef54c':'#73563426',.12,dx,0,n,26,n*1.2,43,n*.97,66);
   }
   for(let n=0;n<52;n++){
    const y=n*1.14+7.3;
    stroke(g,'#fff3da46',.11,-13,y+1.13,-6,y+sin(n*.31),6,y+sin(n*.31+.78)*1.63,13,y)
   }
   wingVeins.forEach((v,i)=>{
    path(g,v,null,(i<3?vein[0]+'dc':vein[1]+'b5'),i<3?.58:.31);
    g.save();g.translate(-.23,0);path(g,v,null,'#fffde9da',i<3?.19:.11);g.restore()
   });
   for(const n of hinges.slice(1,-1)){
    stroke(g,vein[1]+'91',.27,-14,n-1,-4,n+.7,3,n-1,14,n);
    stroke(g,'#fff3de96',.14,-14,n-1.3,-4,n+.4,3,n-1.3,14,n-.3);
   }
   const glow=s*2+lift*8+sin(t*2)+depth*6;
   path(g,shape,lin(g,-8+glow,20,9+glow,19,'#fffce000','#ffeed843','#f1fffda9','#fff6ec00'));
   if(abs(depth)>.21){g.globalAlpha*=abs(depth)*.44;path(g,shape,depth>0?'#ffefc3':'#8a653d')}
   g.restore();
   for(let j=0;j<19;j++){
    const v=48+j*.9,b=(12-(v-48)**1.37*.126);
    stroke(g,'#865420ad',.12,b,v,b+.54,v+.78)
   }
   g.restore();
  }
  sum[0]+=shear*depth*h*L/66;sum[1]+=f*h*L/66;sum[2]+=depth*h*L/66
 }
 g.restore()
}
// A thin wrinkled moult collects at the tail. Its leading edge puckers as
// each pair of appendages is pulled free, leaving empty leg sheaths.
function husk(g,r,u,t,shadeA,shift,exert,lady){
 const {w,sy,tw}=r,form=r.model;
 const slip=ease(u,.104,.483),crack=ease(u,.034,.181),
  xh=slip*slip*(lady?0:w*.45+shift*.29)*form.late,tail=r.end+shift*(lady?.62:1)+slip*3.2,left=1-slip;
 const T=sy-3+(tail-sy-19)*slip,lip=crack*(1-ease(u,.144,.382)),
  W=lerp((tw+w)*.522,w*(lady?.63:.47),slip),H=tail-T;
 g.save();g.translate(xh,T);
 g.rotate((lady?.037:-.46*form.late)*slip*slip+.019*exert);
 shade(g,0,H,W*.92,5+slip*2,.63);
 const random=randgen(1393),col=biomix(['#fffbd8','#ffebae','#edc37b','#c58747','#783e18'],['#f8dc96','#de9851','#a85228','#743916','#381e11'],shadeA);
 // Uneven edge travelling toward the tail. The split widens from the dorsum.
 const n=84;
 const ripples=f=>sin(f*12)*slip+sin(f*21.411)*(.28+.65*slip);
 const vein=f=>slip*(3.56*sin(f*4.11)+1.126*sin(f*16.39))+.21*sin(f*37.8);

 function outline(i,side){
  let f=i/n,cap=sqrt(max(0,1-(max(0,.12-f)/.127)**2)),h=H*f+slip*.7*sin(f*9.58);
  // A rounded thoracic cap, followed by a flexible waist and mobile abdominal rings.
  const waves=cos(f*PI*16+.5+exert*.28),abs=left*ease(f,.24,.44);
  const outlineWidth=lady?.88+.145*sin(PI*1.42*f)-.51*f**4:form.long||form.slender?.94+.07*sin(PI*1.6*f)-.69*f**4.3:form.horned?.941+.085*sin(PI*1.45*f)-.79*f**5:.946+.066*sin(PI*1.43*f)-.73*f**4.6;
  let outer=W*cap*outlineWidth +abs*(.7*waves-.14*waves*waves)-W*left*.047*pulse(f,.165,.205);
  outer+=slip*(sin(i*1.38+side)*.99+sin(i*.34)*1.34)+.18*sin(i*2.6)*left;
  const gap=lip*(1-ease(f,.11,.77))*outer;
  return [side*outer+ripples(f),side*gap+vein(f),h]
 }
 if(slip>.01){
  g.save();g.scale(slip,slip);
  for(let i=0;i<7;i++){
   g.save();g.rotate(sin(i*14)*.45);
   const a=H*(.11+i*.122);
   let d=new Path2D();d.moveTo(-W*.87,a);d.quadraticCurveTo(1,a+3,W*.72,a);d.lineTo(W*.79,a+.97);d.quadraticCurveTo(1,a+6,-W*.95,a+1.27);d.closePath();
   path(g,d,lin(g,-W,0,W,0,'#c68549b6','#894321b4','#f1b866b4','#783c1cde'),'#3c180c9d',.29);
   g.restore();
  }
  g.restore()
 }
 for(let s of [-1,1]){
  const d=new Path2D();d.moveTo(outline(0,s)[1],0);
  for(let i=0;i<=n;i++){
   let [a,b,y]=outline(i,s);d.lineTo(a,y);
  }
  for(let i=n;i>=0;i--){
   let [a,b,y]=outline(i,s);d.lineTo(b-s*.14,y);
  }
  d.closePath();
  path(g,d,lin(g,0,0,W*s,0,col[2]+'ab',col[1]+'bb',col[0]+'c1',col[2]+'d2',col[4]+'d7'),col[4]+'91',.28);
  g.save();g.clip(d);
    if(lady){
   // Paired dark islands break up as the cast skin contracts on the leaf.
   for(const [j,v] of [[.19,.47],[.35,.29],[.47,.49],[.62,.45],[.76,.42],[.854,.24]]){
    g.save();g.translate(s*W*v,H*j);g.scale(s*W*.21,H*.073);g.rotate(j*.44-.33);
    path(g,'M-.88 -.16 Q-1.09 -1.16 -.21 -.94 Q.51 -.8 1 -.4 Q1.17 .54 .44 .77 Q.21 1 -.18 .66 Q-.64 .82 -.88 -.16Z',rad(g,.14,.2,.04,0,0,1.2,'#150f0be1','#231711cf','#4a2a19b8','#d66a2284'));
    g.restore()
   }
   for(let a=0;a<6;a++)ellipse(g,s*W*(.29+.1*sin(a)),H*(.181+a*.122),W*.062,H*.021,'#21120fbe',s*.34)
  }
  if(left>.02){
   g.save();g.globalAlpha*=left;
   // Smooth, translucent shoulders and overlapping cuticular lamellae.
   const ds=H*(.2+.028*form.shell);
   g.save();g.scale(s,1);
   path(g,`M0 ${ds} Q${W*.34} ${ds+.89} ${W*.63} ${ds-.97} Q${W*.88} ${ds-.46} ${W} ${ds+.2} L${W} ${ds+1.5} Q${W*.17} ${ds+3.15} -.5 ${ds+.93}Z`,col[4]+'76');
   path(g,`M2 1 Q${W*.66} -.21 ${W*.74} ${ds-.73} Q${W*.56} ${ds*.83} .17 ${ds}`,lin(g,0,0,W*.74,0,'#76461c35','#f5bd533c','#fff0c216','#752d1394'));
   for(let j=0;j<23;j++){
    let t=j*.7+sin(j*1.835)*.19;
    stroke(g,col[j%4===0?0:4]+'48',.13,1+t*.17,ds*.12+t*.53,W*.24,ds*.13+t*.59,W*.53,ds*.18+t*.63)
   }
   g.restore();
   for(let j=0;j<6;j++){
    const f=.313+j*.116,[e,m,y]=outline(round(n*f),s),xz=e-m;
    g.save();g.translate(m,y);g.scale(xz,H*.122);
    const p='M-.04 -.16 Q.26 -.05 .62 -.2 Q.8 -.25 1.04 -.29 L1.06 .67 Q.81 .64 .56 .77 Q.3 .95 -.07 .85Z';
    path(g,p,lin(g,0,-.28,0,.911,col[4]+'6a',col[3]+'1c',col[0]+'4f',col[1]+'11',col[4]+'67'));
    path(g,'M-.03 .84 Q.38 .91 .66 .708 T.98 .58',null,col[0]+'cf',.049);
    path(g,'M-.03 .94 Q.48 .99 .69 .78 T1 .68',null,col[4]+'8a',.037);
    ellipse(g,.55,.127,.132,.053,'#fff6cfa3',-.34);
    for(let n=0;n<14;n++){
     let p=random(),dy=.7-.12*p+.075*random();
     stroke(g,col[4]+'4e',.009,p,dy,p+.017,dy-.129,p+.029,dy-.26);
    }
    g.restore();
   }
   const gloss=rad(g,s*W*.45,H*.3,.15,s*W*.46,H*.3,W*.31,'#fffdf98a','#fff2cc45','#fff3d000');
   ellipse(g,s*W*.47,H*.296,W*.32,H*.181,gloss,-s*.19);
   for(let i=0;i<53;i++){
    let X=s*W*(.09+.86*random()),Y=H*random(),S=.12+.32*random();
    minute(g,X,Y,S,.42)
   }
   g.restore()
  }
  for(let j=0;j<16;j++){
   let f=j/16+.02*slip*random(),idx=round(f*n),[x,m,y]=outline(idx,s),z=(x-m)*.5;
   g.save();
   if(j<6)g.globalAlpha*=ease(slip,.16,.34);
   let a=new Path2D();a.moveTo(m,y);a.bezierCurveTo(m+z*.76,y+H*.049+slip*random()*4,m+1.44*z,y+sin(j*5)*3*slip,x,y+sin(j*4+s));
   path(g,a,null,j%2?'#42201282':'#fff6d196',.14+.42*slip);
   for(let i=0;i<8;i++){
    let X=lerp(m,x,random());
    stroke(g,'#44160936',.118,X,y,X+s*1.18,y+.71+random()*1.1)
   }
   g.restore()
  }
  g.restore();
  for(let j=1;j<7;j++){
   const i=28+j*7,[x,m,y]=outline(i,s),xx=x*.82+.18*m,l=1-.53*slip;
   for(let n=0;n<5;n++){
    const off=(n-2)*.44,q=sin(j*2.15+n*.59);
    stroke(g,col[4]+'b3',.19,x-s,y+off,x+s*.67,y+off+.53,x+s*(1.25+q),y+off+1.3);
    stroke(g,col[1]+'ed',.084,x-s,y+off-.07,x+s*.72,y+off+.48,x+s*(1.42+q),y+off+1.29)
   }
   bean(g,xx,y,.63*l,.91*l,[col[0],col[2],col[4]],s*.59);
   ellipse(g,xx+s*.14,y,.29*l,.54*l,col[4],s*.73)
  }
  const hem=new Path2D();hem.moveTo(outline(0,s)[1],0);
  for(let i=0;i<=n*crack;i++){
   const [,m,y]=outline(i,s);
   hem.lineTo(m+sin(i*2)*.46*lip,y)
  }
  path(g,hem,null,col[4]+'cf',.19+1.17*lip);g.save();g.translate(-s*.38,0);path(g,hem,null,col[0]+'e0',.19+.61*lip);g.restore();
  if(left>.01){
   const end=H*(form.long?.48:form.aqua?.39:.29)*left,ax=s*W*.72,ya=H*.116;
   g.save();g.translate(ax,ya);
   g.scale(1,left);
   const l=s*W*.19;
   const sleeve=new Path2D();
   sleeve.moveTo(-l,-2);sleeve.bezierCurveTo(l*.6,-6,l*1.9,2,l*1.37,5);
   sleeve.quadraticCurveTo(l*1.2,end+3,l*.15,end+2);sleeve.quadraticCurveTo(-l*.5,end*.4,-l,-2);
   path(g,sleeve,lin(g,-l,0,l,0,col[3]+'aa',col[0]+'ba',col[2]+'a3'),col[3]+'8d',.25);
   path(g,'M0 1 Q1 5 .4 11',null,'#fff8df8c',.42);
   g.restore()
  }
  for(let j=0;j<3;j++){
   const xx=s*W*(.88+.047*j),y=H*(.16+.132*j),k=1-ease(u,.14+.052*j,.241+.051*j);
   g.save();g.translate(xx,y);g.rotate(s*(-.37+.24*j-.9*(1-k)));
   const h=(form.lady?9:form.long?18:form.aqua&&j===2?21:14)*k+3,ww=(form.foot&&j===2?4.4:1.83)*k+1.2;
   g.scale(ww,h);
   path(g,'M-.2 -.17Q1 -.13 .78 .52L.4 .91Q-.2 1.12 -.75 .95L-.6 .46Z',lin(g,-1,0,.92,0,col[3]+'dc',col[0]+'a5',col[2]+'ab',col[4]+'b7'));
   stroke(g,'#fff4cfb0',.076,.32,.08,.14,.67,-.14,.94);g.restore();
  }
 }
 g.restore()
}
function filmCam(r,u){
 // A broad approach for the tips of the long hindwings, then return to the
 // chamber centre as the abdomen folds them under the covers.
 const m=r.model,a=ease(u,.27,.47)*(1-ease(u,.64,.82)),need=m.reach+r.top-100;
 return {k:1-(.061+.135*ease(need,9,37))*a,up:(17+20*ease(need,9,37))*a};
}
function chrysalis(g,b,t,progress){release(g,b,t,0,progress)}
function ecdysisHead(g,b,r,u,t,push,neck,sway,age){
 const {y,sy,hw,tw,th,top}=r,m=r.model;
 const free=ease(u,.066,.207),set=ease(u,.31,.47),burst=pulse(u,.136,.133);
 const yaw=sway+m.yaw*m.late*(pulse(u,.083,.08)-pulse(u,.142,.095))+m.yaw*.46*sin(t*3.1)*pulse(u,.231,.26);
 g.save();g.translate(0,sy+1);g.rotate(yaw);g.scale(1,neck);g.translate(0,-sy-1);
 shade(g,0,y+4,hw*1.34,11,.67);
 for(const s of [-1,1]){
  const d=s*m.lag;
  unfoldAntenna(g,r,u,t,s,push);
  const pull=ease(u-d,.081,.229),check=sin(t*3+s*.1)*pulse(u-d,.242,.21);
  const arc=m.jaws?.235*(sin(pull*PI)+.81*pulse(u-d,.234,.102))+.07*check-.041*(1-pull)
   :m.swift?.27*burst+.12*check:.114*burst;
  g.save();g.translate(hw*.58*s,y+3);g.rotate(s*arc);g.translate(-hw*.58*s,-y-3);
  r[s>0?'jawR':'jawL'](g,.097*age+.903*ease(u,.177,.538));
  g.restore()
 }
 if(m.horned){
  g.save();g.translate(0,y+3);g.rotate(m.late*(.093*burst-.037*push)+.024*(1-set));
  g.scale(1,lerp(.86,1,free));g.translate(0,-y-3);
  r.lowerHorn(g,.16*age+.84*ease(u,.164,.604));
  g.restore()
 }
 r.head(g,.22*age+.78*ease(u,.111,.535));
 const hood=1-ease(u,.047,.167);
 if(hood>0){
  // The rigid seam opens from the head cap. Left and right remnants curl
  // away from the dark eyes before the elbow of each antenna is lifted.
  g.save();g.translate(0,y+4);g.globalAlpha*=hood;
  for(const s of [-1,1]){
   g.save();g.scale(s,1);g.translate(hw*(1-hood)*.49,(1-hood)*3.7);
   g.rotate(((1-hood)*.67));
   bean(g,hw*.928,1.45,hw*.176,3.05,biomix(['#eedda2','#d69450','#794525'],['#e5b97f','#593523','#180d08'],age),.3);
   ellipse(g,hw*.928-.45,.63,.51,.68,'#fff9d5bc');
   g.scale(hw*.87,6);
   path(g,'M0 -1Q.43 -1.1 .91 -.74 Q1.32 -.38 1.12 .47Q.73 1 -.04 1.02Z',lin(g,.02,0,1,0,'#8e4f2c85','#fedc91be','#e9c280bd','#af682d97','#65331875'),'#7f462777',.023);
   path(g,'M.04 -.79 Q.37 -.96 .88 -.58 M.11 .42 Q.46 .13 .67 .21',null,'#ffecc19a',.04);
   g.restore()
  }
  g.restore()
 }
 g.restore()
}
function throat(g,r,u,effort,neck,lift,sway,maturity){
 const {sy,tw,th,top}=r,m=r.model;
 const hard=ease(u,.319+m.tan,.81+m.tan);
 g.save();g.translate(0,top+1);g.rotate(sway*.26);g.scale(1,.88+.12*lift);g.translate(0,-top-1);
 shade(g,.6,sy+th*.69,tw*1.23,th*.62,.49);
 r.thorax(g,.051*maturity+.949*hard);
 if(m.horned){
  const a=sy+th*.31;
  g.translate(0,a);g.rotate(-sway*.29+.017*effort);
  g.scale(1,lerp(neck,1,.09*lift+.12));g.translate(0,-a);
  r.horns(g,.146*maturity+.854*ease(u,.244,.685))
 }
 g.restore()
}
function release(g,b,t,x,age=1,viewWidth=1200){
 const u=unit(x),r=cuticle(b),{y,sy,th,hw,tw,w,top,hh,end}=r,m=r.model,maturity=ease(age,.08,1);
 const heave=waves(u,m),grip=ease(u,.029,.127)*(1-ease(u,.327,.482)),
  effort=heave+.10*sin(t*2.5+(b.id||0))*(.6+.4*maturity)*(1-ease(u,.48,.78)),
  crawl=(ease(u,.081,.203)*3+ease(u,.203,.287)*3+ease(u,.315,.476)*5-effort*1.4)*(m.lady?1.32:m.slender?1.07:.97),
  lift=ease(u,.071,.267)*.61+ease(u,.274,.473)*.39,
  neck=lerp(m.horned?.67:m.jaws?.79:.73,1,lift)+.041*effort,
  fold=ease(u,.581,.706)*(1-ease(u,.744,.825)),
  tuck=fold*(.81+sin(113*u)*.19),
  sway=(m.lady?.029:.053)*grip*sin((u/m.pace)*PI*1.41)+.027*m.late*pulse(u,.348,.129),
  spread=ease(u,.248,.496)*(1-ease(u,.613,.803));
 const frame=filmCam(r,u),mobile=1-ease(viewWidth,660,821);
 const v=ease(u,.069,.233),clearance=m.swift?.73:m.lady?.87:m.long?.746:m.thick?.82:m.aqua?.752:m.fan?.847:.875,
  opening=ease(u,.32,.506)*(1-ease(u,.601,.737)),
  fit=mobile*(.092+(m.lady?.138:.071)*opening),
  wide=m.jaws||m.horned&&m.k!=='goliath'?.994:m.k==='frog'||m.lady||m.long||m.aqua||m.swift||m.k==='bomb'?1:m.sh==='goliath'?.877:.894;
 const scale=5.48*frame.k*lerp(1,clearance*wide*(1-fit),v),
  offset=lerp((end+sy*.29)*.5+1.5,53,lift);
 const bias=m.jaws||m.horned?.84:-.45;
 g.save();g.translate(0,-frame.up-13*bias*v);
 g.rotate(m.axis+((b.id||1)%5-2)*.017+sway);
 g.scale(scale,scale);g.translate(0,-offset+3.5-crawl*.63);
 // Keep the crumpled skin below the freed feet and membrane. A narrow skin
 // flap remains over the contracting abdomen until it reaches the tail.
 const behind=ease(u,.266,.397);
 if(behind){
  g.save();g.globalAlpha*=behind;
  husk(g,r,u,t,maturity,crawl,effort,m.lady);
  g.restore()
 }
 shade(g,3,(end+y)*.51+5,max(w,tw)*1.54,(end-y)*.69,.79);
 shade(g,1,(end+y)*.51+2,max(w,tw)*1.27,(end-y)*.598,.71);
 for(const s of [-1,1])extricate(g,r,b,u,t,s,effort);
 tergites(g,r,u,t,effort,tuck);
 for(const s of [-1,1])membrane(g,r,u,t,s);
 for(const s of [-1,1]){
  const progress=u-s*m.lag*.56,v=ease(progress,.192,.537),close=ease(progress,m.lady?.531:.606,m.lady?.711:.812),loose=1-close;
  const bulge=sin(v*PI),theta=(.118+.135*bulge+m.flare*(m.sh==='goliath'?.121:.271)*spread+.019*sin(t*5+s))*loose,
    dihedral=(1-v)*1.04+loose*(m.lady?.63:.51),wx=cos(dihedral*.91),wy=.43+.57*v;
  const pivot=w*.59;
  g.save();g.translate(s*pivot,top+1.32*loose);
  g.rotate(-s*theta);g.scale(wx,wy);g.translate(-s*pivot,-top);
  shade(g,s*w*.59,top+hh*.52,w*.682,hh*.616,.56);
  const color=ease(progress,.660+m.tan,.982+m.tan*.47);
  r[s<0?'left':'right'](g,color);
  if(v>.112&&color<.88){
   // Wet glints slide over the normal of each shoulder during rotation.
   const shine=ease(v,.12,.82)*(1-ease(color,.08,.88));
   g.save();g.scale(s,1);g.translate(w*(.47+.076*sin(19*u+s)),top+hh*.29);
   g.globalAlpha*=shine*.64;g.rotate(-.08+.33*loose);
   g.save();g.scale(1,1.61);
   ellipse(g,0,0,w*.205,hh*.218,rad(g,0,0,.1,0,0,w*.22,'#fffef2ff','#fffde694','#e2f6ff00'));
   g.restore();
   stroke(g,'#fffdf5ca',.31,.06,-1,.19,1.5,-.26,5.4);
   minute(g,-w*.18,1.17,.53,.86);minute(g,-w*.195,2.74,.27,.9)
   g.restore()
  }
  g.restore()
 }
 ecdysisHead(g,b,r,u,t,effort,neck,sway,maturity);
 throat(g,r,u,effort,neck,lift,sway,maturity);
 if(behind<1){
  g.save();g.globalAlpha*=1-behind;
  husk(g,r,u,t,maturity,crawl,effort,m.lady);
  g.restore()
 }
 g.restore()
}
function stageFrac(b){
 const i=ticks(b);return i>=5?1:unit((+b.prog||0)/(dur[i]||1))
}
function art(g,b,t,w,h,i,u,lightX=0,lightY=0){
 // Every draw stays within the requested rectangle, even in the album.
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
 g.translate(w/2,h/2);let scale=min(h/636,w/656);g.scale(scale,scale);
 g.imageSmoothingEnabled=true;g.lineJoin=g.lineCap='round';
 const A=anatomy(b),c=i>=4?2:i===0?0:1;
 const bg=substrate(b,c);
 let extent=max(1200,w/scale);
 if(i>=4){
  const cam=filmCam(cuticle(b),i===6?u:0);
  g.save();g.translate(0,-cam.up);const zoom=max(1.77*cam.k,1+cam.up/312);g.scale(zoom,zoom);
  g.drawImage(bg,-extent/2,-318,extent,636);g.restore()
 }else g.drawImage(bg,-extent/2,-318,extent,636);
 if(i===3&&u>.74&&A.sh!=='bomb'&&!A.lady){
  g.save();g.globalAlpha*=ease(u,.74,.99);g.drawImage(substrate(b,2),-extent/2,-318,extent,636);g.restore()
 }
 if(i===0)ovum(g,b,t,u);
 else if(i<=3) {
  if(i===1&&u<.3){
   g.save();g.globalAlpha*=.78*(1-ease(u,0,.3));
   g.translate(73,-17);g.rotate(.38);const oval=lin(g,0,-60,0,74,'#fff1c5','#ffc97d','#fff2b4','#ba7638');
   for(let s of [-1,1]){
    g.scale(s,1);
    path(g,'M102 -96 Q224 4 74 99 L91 69 L78 40 L102 22 L83 11 L98 -13 L78 -42 L101 -52Z',oval);
   }g.restore()
  }
  larva(g,b,t,i,u)
 }else if(i===4){
  chrysalis(g,b,t,u);
  if(u<.44&&!A.lady)shedSkin(g,b,t,u);
 }else if(i===5)chrysalis(g,b,t,1);
 else release(g,b,t,u,1,w/scale);
 if(lightX||lightY){
  g.fillStyle=rad(g,lightX,lightY,12,lightX,lightY,601,'#fff6d937','#ffeab50c','#140e1152');
  g.fillRect(-extent/2,-318,extent,636)
 }
 g.restore()
}
function draw(ctx,b,t=0,w=1200,h=636,fraction){
 if(!ctx||!b||!(w>0&&h>0))return;
 art(ctx,b,t,w,h,max(0,ticks(b)),Number.isFinite(fraction)?unit(fraction):stageFrac(b))
}
function shade(g,x,y,w,h,strength='.8',a=0){
 g.save();g.translate(x,y);g.rotate(a);g.scale(w,h);
 ellipse(g,0,0,1,1,rad(g,0,0,.42,0,0,1,'rgba(10,5,3,'+strength+')','#10090500'));
 g.restore()
}
function anatomy(b){
 const k=b.sp,sh=shapeOf(b),slender=['rosalia','jewel','frog'].includes(k);
 return {k,sh,lady:k==='lady',slender,pred:sh==='bomb',stag:['saw','flat','rain'].includes(sh),horn:['rhino','herc'].includes(sh),
  broad:sh==='goliath'||sh==='herc',wood:slender||['saw','flat','rain'].includes(sh),aqua:k==='diver'};
}
const beds=new Map();
function substrate(b,form) {
 const {wood,aqua,lady}=anatomy(b),key=(lady?'leaf':aqua&&form!==2?'pond':wood?'wood':'soil')+(lady||aqua&&form!==2?'':form);
 if(beds.has(key))return beds.get(key);
 const img=paper(),g=img.getContext('2d'),r=randgen(form*157+247+(wood?41:0));
 g.lineCap=g.lineJoin='round';g.translate(600,318);
 const leaf=key.startsWith('leaf'),pond=key.startsWith('pond'),chamber=form===2;
 const tone=leaf?['#627c31','#4e6824','#263b10','#152415']:pond?['#446849','#295949','#18352c','#091f1b']:wood?['#93613c','#754722','#50301d','#271714']:['#975d33','#754527','#432416','#221514'];
 g.fillStyle=rad(g,-140,-70,10,-32,-20,790,...tone);g.fillRect(-600,-318,1200,636);
 if(leaf||pond){
   for(let i=0;i<2;i++){
    g.save();g.rotate(leaf?-.43:i?.54:-.8);g.translate(0,i===0?100:-440);g.globalAlpha=leaf?.7:.38;
    for(let j=-7;j<=7;j++){
     g.save();g.translate(j*130,0);
     for(let s of [-1,1]){
      g.save();g.scale(1,s);
      path(g,'M-6 0 Q160 105 230 548 Q170 110 7 0Z',leaf?'#b5cc68a0':'#c7d89778');
      for(let k=1;k<10;k++){
       g.save();g.translate(28*k*.86+25,k*39);path(g,'M0 0 Q55 30 120 20',null,'#d3e5a853',1.2);g.restore();
      }
      g.restore()
     }
     g.restore()
    }
    stroke(g,'#233416ad',27,-860,2,860,2);
    stroke(g,lin(g,0,-12,0,12,'#d8e298','#8da13b','#455f1a'),23,-860,0,860,0);g.restore();
   }
   for(let j=0;j<6000;j++){
    const x=r()*1200-600,y=r()*636-318;
    ellipse(g,x,y,1+4*r(),1+7*r(),r()<.5?'#f5f8b60d':'#0e221710',r()*4)
   }
   for(let i=0;i<90;i++){
    const x=(245+350*r())*(r()>.5?1:-1),y=r()*636-318,a=r()**4*23+1;
    ellipse(g,x+1,y+3,a,a*.95,'#03291e77');
    bean(g,x,y,a,a*.96,['#fffff69a','#405b5399','#bdedce77','#f6ffe686']);ellipse(g,x-a*.35,y-a*.43,a*.3,a*.18,'#feffffcd',-.6)
   }
 }else{
   // A bed of bark scales, frass and wood fibres in three focal planes.
   const rock=(x,y,w,h,a,ink)=>{
    g.save();g.translate(x,y);g.rotate(a);
    g.beginPath();let n=5+floor(r()*5);
    for(let j=0;j<n;j++){let th=j/n*TAU,v=1+r()*.46;g.lineTo(w*cos(th)*v,h*sin(th)*v)}
    g.closePath();g.fillStyle=ink;g.fill();g.restore()
   };
   for(let j=0;j<3900;j++){
    const x=r()*1200-600,y=r()*636-318,w=(r()**5*58+3)*(.3+min(1,hypot(x,y)/310)),h=w*(.24+r()*.7);
    rock(x,y,w,h,r()*PI,['#643b1eb8','#180e0cb8','#f4ba6d38','#c27d4b62','#140a076f'][j%5]);
   }
   const slope=chamber?-.57:-.3,W=chamber?228:form?325:196,H=chamber?312:form?233:201;
   g.save();g.rotate(slope);g.scale(W,H);
   ellipse(g,0,0,1.5,1.5,rad(g,.06,.08,.1,0,0,1.5,'#3a1f12b0',[.43,'#291810db'],[.53,'#160c08e0'],[.68,'#3619079c'],[.75,'#c9804f17'],'#42230f00'));
   g.restore();
   for(let j=0;j<2300;j++){
    let x=r()*1200-600,y=r()*636-318;
    const d=hypot((x*cos(slope)+y*sin(slope))/W,(y*cos(slope)-x*sin(slope))/H);
    let a=r()*PI;
    if(d<1.16)a=atan2(y,x)+PI/2+(r()-.5)*.88;
    let size=(.7+r()**3*13)*(.2+min(1.65,d*d*.93)),w=size*(wood?1.8:1.21),h=size*(.22+r()*.49),br=r();
    if(d<.75&&br>.7)continue;
    g.save();g.translate(x,y);g.rotate(a);
    const sh=br<.31?'#1a100ae8':br<.67?'#301707df':'#462818d2',lo=br<.31?'#563322':br<.67?'#8e5530':wood?'#ddae72':'#b07147';
    const top=br<.31?'#865236':br<.67?'#bb7849':wood?'#f4cb8c':'#de9557';
    ellipse(g,1,1+h*.36,w*1.26,h*1.3,'#160d09ac');
    rock(0,0,w,h,0,lin(g,0,-h,0,h,top,lo,lo,sh));
    stroke(g,'#260b0563',.6+size*.08,-w,h*.1,-w*.3,h*.19,w*.87,-h*.1);
    stroke(g,'#f2c6906e',.65+size*.07,-w*.66,-h*.68,w*.4,-h*.75);
    g.restore()
   }
   for(let j=0;j<12700;j++){
    const x=r()*1200-600,y=r()*636-318,q=r()**3*3+.25,bright=r()<.33;
    ellipse(g,x,y,q,q*(.12+r()*.7),bright?'#fbbb7446':'#1c0b0359',r()*TAU)
   }
   for(let j=0;j<1200;j++){
    let x=r()*1200-600,y=r()*636-318;
    const v=hypot(x,y);if(v<205)continue;
    let a=atan2(y,x)+PI/2+(r()-.5)*1.7;
    const dist=5+r()**3*54;
    g.beginPath();g.moveTo(x,y);
    for(let k=1;k<8;k++){a+=(r()-.5)*.46;x+=cos(a)*dist/7;y+=sin(a)*dist/7;g.lineTo(x,y)}
    g.strokeStyle=wood&&j%3===0?'#fff8c185':r()<.6?'#3a150b80':'#ffdb9d52';g.lineWidth=.4+r()*1.4;g.stroke()
   }
   // Radiating white hyphae and moss spores on rotting wood.
   for(let s of [-1,1]){
    g.save();g.scale(s,1);
    for(let n=0;n<(wood?27:7);n++){
     let x=299+r()*186,y=r()*512-251;
     for(let j=0;j<87;j++){
      const a=r()*TAU,u=x+sin(a)*r()**1.7*67,v=y+cos(a)*r()**2*53;
      const d=1+r()**3*5.4;
      ellipse(g,u,v,d,d*.75,wood?'#e7dbac26':'#38381956');
      ellipse(g,u-.6,v-.87,d*.8,d*.38,wood?'#fffad248':'#9a9c4b76',-.72)
     }
     for(let j=0;j<(wood?13:6);j++){
      let a=r()*TAU,u=x,v=y;
      const h=r()*5+2;
      g.beginPath();g.moveTo(x,y);
      for(let i=0;i<10;i++){
       a+=r()-.5;u+=h*cos(a);v+=h*sin(a);g.lineTo(u,v);
       if(i===4&&r()<.7){g.lineTo(u+h*2*cos(a+1),v+h*2*sin(a+1));g.moveTo(u,v)}
      }
      g.strokeStyle=wood?'#fff1c86a':'#82773891';g.lineWidth=.7+r()*.8;g.stroke()
     }
    }
    g.restore()
   }
 }
 g.resetTransform();
 // Preserve crisp foreground fibres, soften the near and far rim.
 const soft=paper(200,106),s=soft.getContext('2d');s.drawImage(img,0,0,200,106);
 const d=g.getImageData(0,0,1200,636),px=d.data,blur=s.getImageData(0,0,200,106).data;
 for(let y=0;y<636;y++){
  const v=y/6,iy=min(104,floor(v)),fy=v-iy;
  for(let x=0;x<1200;x++){
   const u=x/6,ix=min(198,floor(u)),fx=u-ix,i=(y*1200+x)*4,j=(iy*200+ix)*4;
   const w=(x-600)**2/290000+(y-308)**2/161000,unfocused=ease(w,.38,1.21)*.83;
   const grain=(r()+r()-1)*15,f=1-.49*unit(w*.69)+.06*(1-y/310);
   for(let z=0;z<3;z++){
    const k=j+z;
    const b=lerp(lerp(blur[k],blur[k+4],fx),lerp(blur[k+800],blur[k+804],fx),fy);
    px[i+z]=f*lerp(px[i+z],b,unfocused)+grain
   }
  }
 }
 g.putImageData(d,0,0);if(beds.size>=8)beds.delete(beds.keys().next().value);beds.set(key,img);return img
}
const ivory=['#fffce9','#fff3d5','#f1debe','#edd2af','#bd956f','#825334'],
  caramel=['#fff4ad','#ffcf70','#db8f39','#ad5f20','#703518','#3e1b12'],
  brown=['#ebb14f','#c3641e','#8e3c12','#671f0d','#401609','#2b1109'];
function joint(g,x,y,X,Y,w,d,palette=caramel){
 const a=atan2(Y-y,X-x),h=hypot(X-x,Y-y);
 g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,-w);
 g.quadraticCurveTo(h*.55,-w*.65-d*.62,h,-d);g.arc(h,0,d,-PI/2,PI/2);
 g.quadraticCurveTo(h*.5,w*.76+d*.38,0,w);g.arc(0,0,w,PI/2,-PI/2);g.closePath();
 g.fillStyle=lin(g,0,-w,0,w,palette[3],palette[1],palette[0],palette[2],palette[3],palette[4]);g.fill();
 g.strokeStyle='#4322108a';g.lineWidth=.7;g.stroke();g.restore()
}

function glint(g,x,y,w,a=0,str=1){
 g.save();g.globalAlpha*=str;
 ellipse(g,x,y,w,w*.45,'#ffedbb47',a);ellipse(g,x,y,w*.71,w*.24,'#fffbe398',a);ellipse(g,x-w*.1,y-.5,w*.31,w*.15,'#ffffffdc',a);g.restore()
}
function larva(g,b,t,instar,frac,embedded=0){
 const {sh,k,slender,lady,pred,broad,horn}=anatomy(b),slim=slender||pred||lady;
 const e=instar-1,v=instar===1?1-ease(frac,0,.36):0,r=randgen(b.id*16+788);
 const pulse=t*(b.quirk==='好动'?2.15:b.quirk==='谨慎'?1.16:1.64)+b.id;
 const bend=sin(pulse)*.5+.5,feed=sin(pulse*2.8),still=instar===3?ease(frac,.75,.96):0;
 const factor=1-(1-embedded)*.04*still;
 let size=(.68+.137*e+.135*frac)*(1+(b.variant-3)*.01)*factor;
 if(slim)size*=.985;
 const K=[],pores=[];
 g.save();g.scale(size,size);
 g.rotate(slim?-.44:-.24+.065*sin(pulse*.52));
 if(!slim)g.translate(-18,7);
 for(let i=0;i<13;i++){
  let drift=sin(pulse*.89-i*.54),u=i/12;
  if(!slim){
   const a=-2.39+u*(4.53+.21*bend+.21*still)-.055*drift;
   K.push([cos(a)*(167+drift*4),sin(a)*(128-4*drift)+cos(a)*7,
     (59+e*6+(broad?7:horn?4:0)+min(i,4)*2.2+(i>8?2:0))*(i===0?.82:i===1?.95:i===12?.86:1)])
  }else{
   const swell=k==='jewel'?(i===0?91:i===1?54:32):k==='rosalia'?(i<2?69:51):lady?(i<4?76:75-i*4):pred?(33+sin(u*PI)*17):57;
   K.push([sin(i*.44+.5)*45+drift*8,(u-.42)*370, (swell+e*2)*(i>10?.82:1)]);
  }
 }
 const [x,y]=K[0],headX=x+(slim?-6:-39)-3*feed,headY=y+(slim?-47:39)+2*feed,headWidth=slim?(k==='jewel'?28:44):52+e*5+(sh==='saw'?7:0);
 shade(g,headX+9,headY+19,headWidth*1.34,headWidth*1.3);
 for(let i=0;i<13;i+=2)shade(g,K[i][0]+9,K[i][1]+18,K[i][2]+36,K[i][2]+44,'.62');
 const hand=(i,side)=>{
  const [u,v,w]=K[i],move=sin(pulse*1.15-i*2.1+side)*11;
  let X=u,Y=v;
  if(slim){X+=side*w*.61;g.save();g.translate(X,Y);g.rotate(-side*PI/2+i*.19)}
  else{X-=side*4;Y+=w*(side>0?.34:.57);g.save();g.translate(X,Y);g.rotate((i-1)*.16+side*.12-.18)}
  const p=pred||lady?brown:caramel;
  const L=pred?1.7:lady?1.22:1;
  g.scale(L,L);
  joint(g,1,0,7,34+move*.3,11,9,p);
  joint(g,7,34+move*.3,-10+move*.57,63,8,5,p);
  joint(g,-10+move*.57,63,-9+move,79,4,2,p);
  path(g,'M'+(-9+move)+' 78q3 10 -6 14 q3 -4 2 -13Z','#472110');
  stroke(g,'#713317',1,-10+move*.3,48,-14+move*.3,51);
  glint(g,4,27,6,.48);g.restore()
 };
 if(!slender)for(let i=2;i>=0;i--)hand(i,-1);
 // The posterior gut is visible through the cuticle. Folds overlap at the
 // compressed side of the curve, with darker seams on the ventral side.
 for(let i=12;i>=0;i--){
  const [x,y,R]=K[i],a=K[max(0,i-1)],d=K[min(12,i+1)];
  const rot=atan2(d[1]-a[1],d[0]-a[0]);
  const len=hypot(d[0]-a[0],d[1]-a[1])/(i===12||!i?1:2),A=len*.87;
  const gut=!slim&&i>=9,hard=lady||pred&&k!=='diver',yellow=still>.45||sh==='saw';
  g.save();g.translate(x,y);g.rotate(rot);
  const p=hard?['#a6a998','#6b706c','#444a50','#2e2e33','#1b1d24','#11131b']:
   gut?(i===9?['#fff9df','#edd9ac','#d7cd9d','#c1af80','#a97547','#79522c']:['#eae1c5','#d1c8a2','#9f9778','#817658','#745433','#502c19']):
   pred?['#e3ca8f','#bf975e','#996937','#7a4d26','#553720','#321e12']:
   yellow?['#fff8da','#ffe9b7','#edd299','#ddb778','#b58148','#82522d']:ivory;
  // Lower pleat connecting adjacent segments
  bean(g,0,0,A*1.36,R*.92,[p[2],p[2],p[3],p[4],p[5]],0,0,-.7);
  const tail=i===12,aLen=tail?A*1.4:A;
  const offx=(-.38*cos(rot)-.64*sin(rot)),offy=(.38*sin(rot)-.64*cos(rot));
  const cap=new Path2D();cap.moveTo(-aLen*.87,-R*.19);
  cap.bezierCurveTo(-aLen*1.24,-R*.84,-aLen*.46,-R*1.1,aLen*.13,-R);
  cap.bezierCurveTo(aLen*1.02,-R*.94,aLen*1.22,-R*.65,aLen*.9,-R*.14);
  cap.bezierCurveTo(aLen*(tail?1.35:1.02),R*.69,aLen*.5,R*1.03,0,R*.99);
  cap.bezierCurveTo(-aLen*.6,R,-aLen*1.21,R*.46,-aLen*.87,-R*.19);cap.closePath();
  g.save();g.clip(cap);g.scale(aLen,R);
  g.fillStyle=rad(g,offx*.57,offy*.67,.04,-.04,0,1.15,...p);g.fillRect(-2,-2,4,4);
  if(gut){
   for(let j=0;j<52;j++)ellipse(g,(r()-.4)*1.87,(r()-.5)*1.56,.01+r()*.071,.02+r()*.033,r()<.66?'#42312830':'#fff5b222');
  }
  const lightFront=unit((-sin(rot)+cos(rot))*.45+.54);
  g.globalAlpha*=.56;
  for(let j=0;j<2;j++){
   const pos=.04+j*.51;
   g.save();g.translate(pos,0);
   path(g,'M-.13 -.98 C.12 -.72 .22 -.53 -.04 -.15 Q-.2 .12 .09 .44 Q-.25 .1 -.1 -.2 C.05 -.6 .04 -.67 -.13 -.98','#6632155a');
   path(g,'M-.15 -.93 C.06 -.68 .06 -.52 -.09 -.2 Q-.18 -.01 -.03 .31 Q-.22 .03 -.17 -.2 C-.05 -.53 -.04 -.62 -.15 -.93','#fffef58e');
   g.restore()
  }
  g.restore();
  if(!slim&&i>2&&!tail){
   for(let j=0;j<8;j++){
    const xx=(r()-.5)*A*1.28,yy=-R*(.72+r()*.28),d=5+r()*13;
    g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+2,yy-5,xx+6+r()*5,yy-d);
    g.lineWidth=.45+r()*.86;g.strokeStyle=r()>.33?'#815126ae':'#ffdeb4a1';g.stroke();
   }
  }
  if(!hard&&i<11&&(i>2||!i)&&!slender){
   const q=slim?R*.62:-R*.05,j=A*.03;
   pores.push([x+j*cos(rot)-q*sin(rot),y+j*sin(rot)+q*cos(rot),rot]);
  }
  if(hard){
   for(let s of [-1,1]){
    if(lady&&(i===0||i===3||i===7))bean(g,0,s*R*.56,A*.64,R*.32,['#ffd16d','#dc7928','#a23b12','#532412']);
    for(let j=0;j<3;j++)bean(g,A*(j*.45-.3),s*R*.56,4.6,4.4,['#cbc8ac','#5c5c55','#25292a','#060910']);
   }
  }
  if(k==='jewel'&&!i){bean(g,-10,0,18,71,caramel);stroke(g,'#794520',2,-15,0,9,0)}
  const xx=offx*A*.52,yy=offy*R*.84;
  glint(g,xx,yy,6+r()*8,1.53,.38+lightFront*.3);
  glint(g,xx+6,yy-9,3,.78,.56);
  for(let j=0;j<26;j++)ellipse(g,(r()-.5)*A*1.5,(r()-.5)*R*1.4,r()*1.8+.3,.6,r()<.6?'#ffffff4f':'#79431734',r()*PI);
  g.restore()
 }
 for(const [x,y,a] of pores){
  g.save();g.translate(x,y);g.rotate(a);
  path(g,'M-12 7 Q-6 13 6 11 Q18 7 16 1',null,'#6b351640',1.75);
  path(g,'M-12 -5 Q-6 -10 10 -9',null,'#fff9e0bf',1.5);
  bean(g,0,0,7.7,5.7,['#ffedd0','#f4d990','#c08446','#a95c2b'],.29);
  ellipse(g,1,-.2,4.4,3.2,'#833f1f',.48);ellipse(g,1,0,2.4,1.5,'#4c2912',.4);
  glint(g,-1,-2,3,.58,.8);
  for(let n=0;n<5;n++){
   const dx=-7+r()*15,dy=-19+r()*7;
   stroke(g,'#b0845f97',.9,dx,dy,dx+2,dy-4,dx+5,dy-7);
  }
  g.restore()
 }
 if(!slender)for(let i=2;i>=0;i--)hand(i,1);
 g.save();g.translate(headX,headY);g.rotate((slim?PI:.43)+.068*feed);
 const H=headWidth/58;g.scale(H,H);
 const head=pred||lady?['#96754f','#634731','#3b2b20','#221c17','#151113']:v>.56?caramel:horn?brown:['#ffcc6b','#e27a23','#ba4e15','#86290d','#5f1f0a','#321609'];
 bean(g,0,0,58,55,head);
 path(g,'M-13 -51 Q-6 -27 -8 -16 Q-10 -2 -43 20 M-8 -16 Q12 9 39 18',null,'#541d129c',2.4);
 path(g,'M-20 -49 Q-10 -28 -12 -18 Q-15 -4 -39 14',null,'#fff5bb65',1.5);
 for(let j=0;j<55;j++){let x=r()*86-43,y=r()*64-35;ellipse(g,x,y,.5+r()*.9,.7,r()>.4?'#6e230770':'#ffce9b64')}
 glint(g,-25,-29,20,-.73);glint(g,-35,-14,9,-1.07);glint(g,-6,-36,5,-.4);
 for(let s of [-1,1]){
  g.save();g.scale(s,1);g.translate(0,-2);
  joint(g,43,15,63,19,4,3.2,brown);
  joint(g,63,19,68,36+3*feed,3.3,1.8,brown);
  bean(g,38,24,8,7,['#fbb04e','#72300f','#421608','#331408']);
  ellipse(g,38,24,4,3,'#291810');glint(g,36,23,3,-.5);
  g.translate(18,35);g.rotate(-.1*feed);
  if(pred)g.scale(.89,1.52);
  path(g,'M-13 0 Q17 -9 19 9 Q21 30 -14 49 Q-5 39 -5 31 L-12 33 L-3 14Z',lin(g,-6,0,9,36,'#a84b18','#5c2613','#281810','#1d1511'),'#331a11',1.4);
  path(g,'M9 4 Q16 17 4 31',null,'#d19d64a6',2);glint(g,9,10,5,1.54);
  g.restore()
 }
 bean(g,0,42,17,11,brown);g.restore();g.restore()
}

function ovum(g,b,t,u){
 const {lady,slender,pred}=anatomy(b),a=sin(t*2+b.id),r=randgen(1400+b.id*3),k=ease(u,.3,.95);
 const width=(lady?68:slender?84:pred?89:104)+k*(lady?4:slender?13:27),
  height=(lady?155:144)+k*10,opening=ease(u,.845,.97),freedom=ease(u,.9,1);
 g.save();g.rotate(-.6+a*k*.016);g.translate(0,k*a*1.2);
 shade(g,6,24,width*1.38,height*1.23,'.84');
 const col=lady?['#fff5b5','#ffe177','#ffb033','#e5770a','#8b3a0c']:['#fffef4','#fffbe6','#f9e6bc','#e3bc82','#bf8854','#8f5934'];
 const embryo=()=>{
  g.save();g.translate(-freedom*64,freedom*28);g.rotate(.35-freedom*.35);
  const s=.68+.31*freedom;
  g.scale(s,s);larva(g,b,t,1,.03,1);g.restore();
 };
 if(opening>0)embryo();
 for(let side of [-1,1]){
  g.save();g.translate(side*opening*127,opening*49);g.rotate(side*opening*.45);
  g.globalAlpha*=1-ease(u,.92,1)*.65;
  g.beginPath();g.moveTo(side*width*1.2,-height*1.2);
  for(let j=0;j<=26;j++)g.lineTo(sin(j*8.5)*6+(j%2?2:-2)+side*(j>17?j-17:0),-height*1.18+height*2.36*j/26);
  g.lineTo(side*width*1.2,height*1.2);g.closePath();
  if(u<.84){ if(side>0){g.restore();continue} }else g.clip();
  bean(g,0,0,width,height,col);
  g.save();g.beginPath();g.ellipse(0,0,width*.99,height*.99,0,0,TAU);g.clip();
  if(k>0){
   g.save();g.globalAlpha*=.48*k**2;embryo();g.restore();
   bean(g,0,0,width,height,['#fffae188','#ffeecc55','#fff7d8a4','#ffa64626','#9e653244']);
  }
  for(let j=0;j<340;j++){
   const x=(r()*2-1)*width,y=(r()*2-1)*height,d=r()**2*2.25+.38;
   ellipse(g,x,y,d,d*.68,r()<.48?'#aa683220':'#fffdef7e',r()*PI)
  }
  g.restore();glint(g,-width*.17,-height*.76,38,.12,.85);
  glint(g,-width*.5,-height*.63,9,-.6,.91);glint(g,width*.16,-height*.73,12,.34,.87);
  g.restore()
 }
 if(u>.758&&opening<.96){
  g.save();g.globalAlpha*=1-opening;
  g.beginPath();let end=4+20*ease(u,.76,.857);
  for(let j=3;j<end;j++)g.lineTo(sin(j*8.5)*6+(j%2?2:-2),-height*1.18+height*2.36*j/26);
  g.strokeStyle='#85502e96';g.lineWidth=1.45;g.stroke();g.restore()
 }
 g.restore()
}
// Loose, pleated larval skin bunches at the posterior end of the pupa.
function shedSkin(g,b,t,u){
 const slide=ease(u,0,.29),fade=1-ease(u,.28,.44),r=randgen(8728+b.id);
 const end=182,begin=-43+slide*240;
 const width=anatomy(b).slender?.74:anatomy(b).pred?.79:1;
 g.save();g.rotate(-.56+(b.id%7-3)*.019);
 g.globalAlpha*=fade*(.87-slide*.32);g.scale(width,1);
 for(let i=7;i>=0;i--){
  const x=sin(t*1.4+i*.41)*3+slide*13,
   y=lerp(begin,end,i/7),w=118-(i*i*1.05)-slide*(7-i)*10,
   h=29-slide*18;
  g.save();g.translate(x,y);g.rotate(sin(i*.9)*slide*.1);
  g.scale(w,h);
  const fold='M-1 -.23 Q-.95 -.62 -.73 -.43 Q-.43 -.16 -.39 -.21 Q-.1 -.49 .09 -.19 Q.37 .09 .59 -.35 Q.88 -.61 1 -.42 Q1.05 .3 .73 .77 Q.45 1.22 -.19 .96 Q-.97 .72 -1 -.23Z';
  path(g,fold,lin(g,-1,0,1,0,'#9e6b42','#f6dba6','#f4d28c','#bc8444','#7a4529'));
  g.strokeStyle='#704319d2';g.lineWidth=.038;g.stroke(new Path2D(fold));
  g.restore();g.save();g.translate(x,y);
  for(let j=0;j<20;j++){
   const X=(r()-.5)*w*1.67,Y=h*(r()-.21)*.98;
   stroke(g,j%2?'#8f4f2587':'#ffefce80',r()*1.4+.53,X,Y,X+1,Y-3,X+3,Y-10)
  }
  for(let s of [-1,1]){
    bean(g,w*.75*s,3,5.5,4,brown,s*.4);
    stroke(g,'#fff3bdac',1.4,w*s*.47,h*.65,w*s*.73,h*.53,w*s*.85,h*.2)
  }
  g.restore()
 }
 g.restore()
}
function biomix(a,b,t){
 return a.map((hex,i)=>'#'+[1,3,5].map(k=>round(lerp(parseInt(hex.slice(k,k+2),16),parseInt(b[i].slice(k,k+2),16),t)).toString(16).padStart(2,'0')).join(''))
}
// Film time is independent of the simulation. Recorded dates come from the save.

const events=[
 [0,.052,'蛹动','腹节起伏','腹部一阵阵收紧，蛹背上出现一条细线。'],
 [.094,.146,'破壳','背缝裂开','裂口从胸背向后延伸，头和前胸一点点抬起。'],
 [.184,.243,'抽足','逐足挣脱','触角向外舒展。前足先找到支点，中足和后足依次抽出。'],
 [.305,.366,'蜕皮','褪去蛹皮','腹部反复收缩，薄薄的旧皮皱成一团，滑向腹端。'],
 [.436,.561,'展翅','新翅舒展','乳白的鞘翅还很柔软。两侧伸出半透明的后翅，逆光下能看清翅脉。'],
 [.602,.678,'折翅','后翅收拢','膜质后翅从尖端开始折叠，腹部轻轻上收，两片鞘翅逐渐合拢。'],
 [.777,.891,'显色','新甲显色','鞘翅沿中缝合拢，甲面逐渐硬化，色泽与斑纹清晰起来。']
];
const moment=u=>events.findLastIndex(e=>u>=e[0]);
const cuts=[0,5.5,9,13,18,22,24,40.5],
 titles=['卵','一龄','二龄','三龄','蛹','待羽化','成虫'];
function observeMoult(b,u){
 const n=moment(u),{lady,aqua,stag,horn,sh}=anatomy(b),male=b.sex==='M',k=b.sp;
 if(n===0&&lady)return ['贴叶蛹动','靠近腹端的部分仍贴着叶面。深色斑块随腹节一收一放。'];
 if(n===1&&male&&stag)return ['松开大颚','头壳先抬起，两侧大颚错开一点，从旧皮里先后抽出。'];
 if(n===1&&male&&horn)return ['抬角脱出',k==='herc'||k==='granti'?'头角随头部抬起，胸角从前胸伸出。留意两支角之间逐渐张开的空隙。':k==='atlas'||k==='trident'||k==='elephant'?'头角先跟着头部抬起，左右的角随着前胸展开，角根仍贴着背板。':'头端微微转动，分叉的长角一点点从旧皮里抽出。'];
 if(n===2){
  if(k==='rosalia')return ['长触角舒展','先看靠近头部的柄节。接下来的长节逐一转开，外侧还带着一簇簇绒毛。'];
  if(k==='frog')return ['后足屈伸','后足抽出时，粗大的腿节先抬起，胫节才向外摆开。腿节内侧能看到几枚小齿。'];
  if(k==='tiger')return ['长足探地','留意头两侧的触角。细长的前足探向地面，后足稍晚才跟上。'];
  if(aqua)return ['泳足展开',male?'前足末端宽扁。看后足慢慢展开，桨状的跗节两边有细长的游泳毛。':'后足展开时，几节扁平的跗节依次舒展，边缘密生长毛。'];
 }
 if(n===3&&lady)return ['留下一层空壳','前足搭上叶面，腹节一缩一伸，带斑的蛹皮留在腹端后方。'];
 if(n===4&&sh==='goliath')return ['从侧边展翅','乳白的鞘翅只张开一个小角度，膜质后翅从两侧缓慢伸展。'];
 if(n===5&&lady)return ['借鞘翅折叠','先看鞘翅向内扣合，再看腹部轻轻上收，帮助折起的后翅藏进鞘翅下。'];
 if(n===6&&aqua&&!male)return ['纵沟显现','鞘翅颜色慢慢变深，表面浮现出一排平行的纵沟。'];
 if(n===6&&lady)return ['斑点浮现','乳白的鞘翅渐渐有了底色。留意两边和中缝上的斑点逐渐显现。'];
 const [,flare,,width,antenna,stride,lag,pace,tan]=builds[k]||builds.rain;
 if(n===0&&pace<.06)return ['短促的起伏','腹节收紧得快。慢放时，注意一圈圈皱褶的间隔。'];
 if(n===0&&pace>.077)return ['沉缓的收缩','看腹末缓缓内收，蛹壳在下一次收缩前会短暂放松。'];
 if(n===2&&stride>=1.08)return ['前足撑开','前足向外撑开。留意胫节和跗节的弯折，后足还在旧皮旁。'];
 if(n===2&&antenna>17)return ['触角探出','前足向外拨动，两侧触角一节节探出。'];
 if(n===4&&width>=1.21)return ['宽翼铺开','先看靠近胸部的翅根，宽阔的翼面逐渐展开，翅脉向外延伸。'];
 if(n===4&&width<=.99)return ['窄翼伸展','翼尖沿身体两侧伸出。沿细长的翼面，可以看到翅脉的分支。'];
 if(n===4&&flare<.8)return ['斜向展翅','两翼斜向身后伸展。试着把画面停在翼尖展开的一刻。'];
 if(n===5&&lag>=.018)return ['错时收翅','两侧折回的时机略有先后。慢放时看哪侧翼尖先藏到鞘翅下。'];
 if(n===6&&tan>.018)return ['甲色渐深','鞘翅合拢后还要一会儿才显出底色，看看中缝两旁的变化。'];
 if(n===6&&tan<-.014)return ['底色先现','后翅还在收拢时，鞘翅已经开始显色。来回拖动看看变化。'];
 return events[n].slice(3)
}
function chapter(b,i,u){
 const {lady,horn,stag,slender,pred}=anatomy(b);
 if(i===0)return u>.86?['挣开卵膜','卵膜从中间绽开，幼虫缓缓舒展身体。']:u>.56?['初见轮廓','透过薄薄的卵膜，可以看到胚体蜷在里面，偶尔轻微收缩。']:['发育中的卵','留意卵的外形和透光度，胚体的轮廓会慢慢浮现。'];
 if(i===1)return u<.26?['初孵','幼虫从卵膜旁挪开，开始活动。']:['初次探索',spec(b).young];
 if(i===2)return ['幼体增重',slender?'对照上一龄，可以看到身体又拉长了一截。':lady?'橙色斑和深色体节已格外分明。':'留意头部与身体的比例。换到侧光，可以看清体节的起伏。'];
 if(i===3)return u>.76?['准备化蛹',lady?'幼虫活动减少，准备固定身体。':pred?'幼虫的动作逐渐慢了下来。':'幼虫开始静下来，蜷起身子，为化蛹做准备。']:['长到三龄',pred||slender||lady?spec(b).young:'体节随着身体的收缩挤在一起。放大观察，体侧还能看到一排细小的气门。'];
 if(i===4)return u<.17?['蜕去幼皮','幼体的轮廓逐渐隐去，蛹体显现出来。']:['静静化蛹',lady?'蛹体贴在叶面上，背面已有醒目的深色斑块。':b.sex==='M'&&(horn||stag)?(horn?'头端的角逐渐清晰，足折叠在身体两侧。':'向内弯曲的大颚已经成形，留意头端左右的轮廓。'):'足收拢在腹面，体节之间偶尔会有细微的活动。'];
 if(i===5)return ['羽化前夕',lady?'深色斑块越来越清晰了。':'蛹壳颜色逐渐变深，腹部偶尔轻动。现在适合安静地守候。'];
 if(u<.977)return observeMoult(b,u);
 return ['羽化完成',morph(b)]
}
function dateOf(b,i){
 const n=b.history7?.[life[i]];
 if(Number.isInteger(n)&&n>=0&&n<=S.time)return '第 '+(1+floor((n+1)/2))+' 天 · '+(n%2?'清晨':'傍晚');
 return '模拟复原'
}
function stripFor(b,limit){
 return titles.map((v,i)=>`<button class="mfTab" data-step="${i}" aria-label="${v}${i>limit?'，尚未到达':''}" ${i>limit?'disabled':''}><span></span>${v}</button>`).join('')
}
function exportChronicle(b){
 if(!adult(b))return;
 const sheet=document.createElement('canvas'),W=1980,H=1506;sheet.width=W;sheet.height=H
 const c=sheet.getContext('2d')
 c.fillStyle='#112c25';c.fillRect(0,0,W,H)
 const light=c.createRadialGradient(190,140,32,490,210,1550);light.addColorStop(0,'#2c5346');light.addColorStop(1,'#0e241e');c.fillStyle=light;c.fillRect(0,0,W,H);
 const cream='#f7efd9',gold='#edc888',mint='#a6caba';
 const ink=(txt,x,y,font,color,align='left')=>{c.textAlign=align;c.font=font;c.fillStyle=color;c.fillText(txt,x,y)}
 const rule=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const bg=(x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
 const rng=(()=>{let k=481413;return ()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)})();
 for(let i=0;i<108800;i++)rule(rng()*W,rng()*H,1.4,1.4,rng()<.6?'#fffef616':'#000e0c1d')
 for(let i=0;i<2;i++){
  c.save();c.translate(973+i*185,i*93);c.rotate(i?-.44:-1.28);c.strokeStyle='#dce7a636';c.lineWidth=1.5;
  c.beginPath();c.moveTo(0,-179);c.quadraticCurveTo(-38,-33,0,236);c.stroke();
  for(let j=0;j<18;j++)for(let q of [-1,1]){
   c.save();c.translate(-17,-173+23*j);c.scale(q*(.65+rng()*.55),1);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(64,-11,100,-85);c.quadraticCurveTo(6,-43,0,0);c.fillStyle='#9df3c711';c.fill();c.stroke();c.restore()
  }
  c.restore()
 }
 ink('甲虫物语 · 林间杯',63,61,'bold 31px KaiTi,SimSun',gold)
 rule(366,36,1.5,28,'#a8c6a16c')
 ink('成 长 影 像',394,59,'23px "Microsoft YaHei"',mint)
 c.font='bold 62px KaiTi,SimSun';c.fillStyle=cream;c.textAlign='left';c.fillText(b.name+' · 从卵到初展新甲',60,143,1100)
 ink(spec(b).name+(b.sex==='M'?' · 雄虫':' · 雌虫')+' · '+b.mm+' mm',W-68,89,'bold 40px KaiTi,SimSun',cream,'right')
 ink(spec(b).latin,W-68,137,'italic 31px Georgia',gold,'right')
 const size=602,h=390,gap=24;
 const {lady,slender,pred}=anatomy(b);
 const data=[
  [0,.09,'一枚新卵','卵膜透出淡淡的暖光'],[1,.045,'破卵而出','一龄幼虫舒展身体'],
  [2,.48,'二龄增重',lady||slender||pred?'体节的轮廓越发清晰':'体节和气门越发清晰'],[3,.78,'三龄末期','活动渐缓，准备化蛹'],[4,.215,'初化为蛹',lady?'蛹体静静贴在叶面上':'浅色蛹体下还留着旧皮'],
  [5,1,'羽化前夕',lady?'蛹体上布满深色斑块':'蛹壳转深，附肢收拢'],[6,.247,'破蛹抽足','六足陆续脱离旧蛹皮'],[6,.556,'舒展新翅','膜质后翅伸出乳白的鞘翅'],[6,1,'甲面显色','光泽与花纹逐渐浮现']
 ]
 const stage=document.createElement('canvas');stage.width=1200;stage.height=636;
 for(const [j,[i,v,title,subtitle]] of data.entries()){
  const x=63+(j%3)*(size+gap),y=191+Math.floor(j/3)*(h+gap);
  bg(x,y,size,h,16,'#081c18');c.save();c.beginPath();c.roundRect(x,y,size,h,16);c.clip();
  draw(stage.getContext('2d'),{...b,stage:life[i]},.92,1200,636,v);
  c.imageSmoothingQuality='high';c.drawImage(stage,x,y,size,319);
  rule(x,y+319,size,h-319,'#254438');rule(x,y+319,size,1,'#ebcb8a41');
  bg(x+17,y+16,62,43,7,'#14261fc6');ink(String(j+1).padStart(2,'0'),x+48,y+47,'bold 25px Consolas',gold,'center')
  ink(title,x+20,y+364,'bold 31px KaiTi,SimSun',cream)
  ink(subtitle,x+size-20,y+361,'21px "Microsoft YaHei"',mint,'right')
  c.restore();c.strokeStyle='#b3d1a747';c.lineWidth=1.25;c.beginPath();c.roundRect(x,y,size,h,16);c.stroke()
 }
 rule(65,1445,W-130,1,'#a6d0ad47');
 ink('NO. '+pad(b.id)+'    /    '+(b.gen?'第 '+b.gen+' 代':'初代')+'    /    成 长 档 案',65,1482,'20px "Microsoft YaHei"',gold)
 ink('成长过程根据个体资料模拟复原，观察倍率随阶段变化',W-65,1482,'20px "Microsoft YaHei"',mint,'right')
 const a=document.createElement('a');
 a.download='甲虫物语·林间杯_'+pad(b.id)+'_成长九宫格.png';a.href=sheet.toDataURL('image/png');a.click()
}
 function makeFilm(b,btn){
  if(btn.disabled)return;
  const old=btn.innerHTML,cv=paper(1280,800),ctx=cv.getContext('2d'),frames=[];
  let stream,rec,link,hide,raf=0,abandoned=false;
  const reset=()=>{btn.disabled=false;btn.innerHTML=old;cancelAnimationFrame(raf);if(hide)document.removeEventListener('visibilitychange',hide);stream?.getTracks().forEach(x=>x.stop())};
  function fail(){abandoned=true;reset();btn.textContent='无法录制 · 请保存九宫格'}
  try{
    const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mime||!cv.captureStream)return fail();
    stream=cv.captureStream(24);
    rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4500000});
    rec.ondataavailable=e=>{if(e.data?.size)frames.push(e.data)};
    rec.onerror=fail;
    rec.onstop=()=>{
     if(abandoned||!btn.isConnected){reset();return}
     if(!frames.length)return fail();
     link=URL.createObjectURL(new Blob(frames,{type:mime}));
     const a=document.createElement('a');a.href=link;a.download='甲虫物语·林间杯_'+pad(b.id)+'_'+b.name+'_成长延时.'+(mime.includes('mp4')?'mp4':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(link),15000);reset()
    };
    btn.disabled=true;
    const start=performance.now();
    const update=ts=>{
     if(!btn.isConnected||!$('modal').open){abandoned=true;if(rec.state!=='inactive')rec.stop();return}
     const sec=(ts-start)/1000,p=Math.min(cuts[7],Math.max(0,sec-.4)*cuts[7]/16.25),i=Math.max(0,Math.min(6,cuts.findLastIndex(t=>p>=t))),frac=unit((p-cuts[i])/(cuts[i+1]-cuts[i]));
     art(ctx,b,sec,1280,680,i,frac);
     ctx.fillStyle='#0e261f';ctx.fillRect(0,680,1280,120);
     ctx.fillStyle='#ffdb91';ctx.fillRect(0,677,1280*(p/cuts[7]),4);
     ctx.textAlign='left';ctx.font='bold 33px Microsoft YaHei';ctx.fillText(b.name+'　/　'+spec(b).name+'  '+sex(b),40,735,750);
     ctx.fillStyle='#b1c5ad';ctx.font='italic 22px Georgia';ctx.fillText(spec(b).latin+'    ·    No. '+pad(b.id),40,773,660);
     ctx.textAlign='right';ctx.fillStyle='#ffedca';ctx.font='bold 29px Microsoft YaHei';ctx.fillText(chapter(b,i,frac)[0],1240,735,430);
     ctx.fillStyle='#bac7b9';ctx.font='20px Microsoft YaHei';ctx.fillText('甲虫物语 · 林间杯　/　成长影像 · 模拟复原',1240,774);
     btn.textContent='正在录制 '+Math.floor(100*Math.min(1,sec/17.6))+'% · 请勿切页';
     if(sec>=17.6){rec.stop();return}raf=requestAnimationFrame(update)
    };
    hide=()=>{if(document.hidden&&rec.state==='recording'){abandoned=true;cancelAnimationFrame(raf);rec.stop()}};
    document.addEventListener('visibilitychange',hide);update(start);rec.start()
  }catch(e){fail()}
 }

function start(id,stage,event){
 const b=get(id)||(!event&&S.archive?.find(v=>v.id===id));if(!b||event&&b.stage!=='ready')return;
 const current=ticks(b),frac=stageFrac(b),first=event?cuts[6]:0,limit=event?6:current;
 const end=event||current===6?cuts[7]:lerp(cuts[current],cuts[current+1],frac);
 const requested=Number.isInteger(stage)?stage:life.indexOf(stage);
 let at=event?first:requested>=0&&requested<current?cuts[requested]:end,
  rate=1,running=event,paused=false,lastFrame=0,lastUpdate=0,playingTime=0,
  px=.5,py=.5,zoom=1,lit=0,finished=false;
 modal((event?'守候羽化':'成长影像')+'　·　'+esc(b.name),`
  <section class="mfPanel">
   <div class="mfHero">
    <div class="mfPreview">
     <canvas id="mfStage" width="1200" height="636" aria-label="${spec(b).name}微距成长动画"></canvas>
     <div class="mfTool"><span id="mfMode"></span><div>${iconbutton('camera','保存这一帧','', 'mfPhoto')}${iconbutton('sun','切换侧光','', 'mfLight')}<button type="button" id="mfZoom" aria-label="切换放大倍率">1×</button></div></div>
     <div id="mfCaption"></div>
    </div>
    <aside class="mfRecord">
      <div><span class="mfSerial">NO. ${pad(id)}　/　${b.gen?'F'+b.gen:'初代'}</span>
      <h3>${spec(b).name}</h3><i>${spec(b).latin}</i></div>
      <div class="mfNow">
       <div><strong>${event?'羽化进度':label(b)}</strong><b id="mfPct">${current<5?round(frac*100)+'%':current===6?b.mm+' mm':'已就绪'}</b></div>
       <div class="mfRail"><span style="width:${frac*100}%"></span></div>
      </div>
      <div class="mfStory">
       <small id="mfDate"></small>
       <b id="mfTitle"></b>
       <p id="mfNote"></p>
      </div>
      ${current===6?'<button class="btn main" title="九个阶段均按个体资料模拟复原" id="mfPoster">'+icon('camera')+'导出成长九宫格</button>':''}
      ${event?'<button class="btn main" id="mfSkip">跳过动画</button>':(current===5&&get(id)?'<button class="btn au" id="mfWatch">守候羽化</button>':'<button class="btn" id="mfCurrent">回到当前阶段</button>')}
    </aside>
   </div>
   <div class="mfControls">
    <button id="mfPlay" type="button"></button>
    <input id="mfScrub" aria-label="成长影像进度" type="range" min="0" max="10000" step="1" value="0">
    <span id="mfTime"></span><button id="mfSpeed" type="button" aria-label="切换播放速度">1×</button>
   </div>
       ${event?'':'<div class="mfSteps">'+stripFor(b,limit)+'</div>'}
    ${limit===6?'<div class="mfMoult"><button class="btn au" type="button" id="mfReplay">重播羽化</button><div class="mfFrames">'+events.map((v,i)=>'<button data-moment="'+i+'" type="button">'+v[2]+'</button>').join('')+'</div></div>':''}
   ${current===6?'<button class="btn" id="mfPair11">羽化对比</button>':''}
   ${current===6&&typeof MediaRecorder!=='undefined'?'<button class="btn" id="mfClip">保存成长短片 · 约 18 秒</button>':''}<div class="mfHelp">${event?'羽化和硬化过程经过延时处理。点选细节可定格，按播放继续，关闭后可稍后再看。':'选择阶段或拖动回看，点画面可放大。日期来自饲育记录，影像按个体资料模拟复原。'}</div>
  </section>`,'wide');
 const box=$('mfStage'),g=box.getContext('2d'),scrub=$('mfScrub'),btn=$('mfPlay'),spot=$('mfZoom'),sw=$('mfSpeed');
 const panel=box.closest('.mfPanel'),all=panel.querySelectorAll('[data-step]'),lightBtn=panel.querySelector('.mfLight');
 const alive=()=>!finished&&box.isConnected&&$('modal').open;
 const settle=()=>{
  if(!alive()||!event||get(id)!==b||b.stage!=='ready')return;
  finished=true;S.focus=id;emerge();
 };
 const write=(el,val)=>{if(el.textContent!==val)el.textContent=val};
 const controls=()=>{
  const canPlay=end-first>.001;
  btn.disabled=!canPlay;scrub.disabled=!canPlay;sw.disabled=!canPlay;
  btn.textContent=!canPlay?'待发育':running?'暂停':at>=end?'回放':'播放';
  btn.setAttribute('aria-label',btn.textContent+'成长影像');
 };
 const redraw=()=>{
   if(!alive())return;
   const j=event?6:min(current,max(0,cuts.findLastIndex(y=>y<=at))),u=unit((at-cuts[j])/(cuts[j+1]-cuts[j]));
   const [title,note]=chapter(b,j,u);
   const state=event?'羽化延时':at>=end?'当前阶段':'成长回放';
   write($('mfMode'),state);write($('mfCaption'),j===6?title:labels[j]);write($('mfDate'),event?'延时观察　·　0'+(moment(u)+1)+' / 07':dateOf(b,j));write($('mfTitle'),title);write($('mfNote'),note);
   for(const v of all){v.classList.toggle('mfSelected',+v.dataset.step===j);v.setAttribute('aria-pressed',String(+v.dataset.step===j))}
   for(const v of shots){
     const selected=j===6&&moment(u)===+v.dataset.moment;
     v.classList.toggle('mfSelected',selected);v.setAttribute('aria-pressed',String(selected))
    }
    if(event){write($('mfPct'),round(100*u)+'%');panel.querySelector('.mfRail span').style.width=(100*u)+'%'}
    const fraction=(at-first)/max(.0001,end-first);
   scrub.value=round(fraction*10000);scrub.style.setProperty('--mf-percent',round(fraction*100)+'%');
   write($('mfTime'),(at-first).toFixed(1)+' / '+(end-first).toFixed(1)+' s');
   g.save();g.translate((1-zoom)*px*1200,(1-zoom)*py*636);g.scale(zoom,zoom);
   art(g,b,playingTime,1200,636,j,u,lit?(px-.5)*840+.01:0,lit?(py-.5)*550+.01:0);
   g.restore();
 };
 const jump=(p,run=false)=>{
  at=clamp(p,first,end);running=run;paused=!run;
  lastFrame=0;lastUpdate=performance.now();controls();redraw()
 };
 const shots=panel.querySelectorAll('[data-moment]');
 for(const v of shots)v.onclick=()=>jump(lerp(cuts[6],cuts[7],events[+v.dataset.moment][1]));
 if($('mfReplay'))$('mfReplay').onclick=()=>jump(cuts[6],true);
 btn.onclick=()=>jump(at>=end?first:at,!running);
 sw.onclick=()=>{rate=rate===1?2:rate===2?.5:1;sw.textContent=rate+'×'};
 scrub.oninput=()=>jump(lerp(first,end,+scrub.value/10000));
 if(event)$('mfSkip').onclick=settle;
 if($('mfPair11'))$('mfPair11').onclick=()=>pair11.open(b.id);
 if($('mfPoster'))$('mfPoster').onclick=()=>exportChronicle(b);
 if($('mfClip'))$('mfClip').onclick=e=>{running=false;paused=true;controls();makeFilm(b,e.currentTarget)};
 if($('mfCurrent'))$('mfCurrent').onclick=()=>{jump(end);paused=false};
 if($('mfWatch'))$('mfWatch').onclick=()=>watch(id);
 for(let v of all)v.onclick=()=>{const i=+v.dataset.step;jump(i===limit?end:cuts[i]);paused=false};
 const move=e=>{
   const r=box.getBoundingClientRect();
   px=unit((e.clientX-r.left)/r.width);py=unit((e.clientY-r.top)/r.height);
 };
 const setZoom=n=>{zoom=n;spot.textContent=zoom+'×';box.classList.toggle('mfCloser',zoom>1);redraw()};
 box.onpointermove=move;box.onclick=e=>{move(e);setZoom(zoom===1?1.8:1)};
 spot.onclick=()=>setZoom(zoom===1?1.8:zoom===1.8?2.6:1);
 lightBtn.onclick=()=>{lit=!lit;lightBtn.classList.toggle('mfActive',lit);lightBtn.setAttribute('aria-pressed',String(lit));redraw()};
 panel.querySelector('.mfPhoto').onclick=()=>{
  const sheet=paper(1200,732),c=sheet.getContext('2d');
  c.fillStyle='#182e25';c.fillRect(0,0,1200,732);c.drawImage(box,0,0);
  c.font='bold 30px "Microsoft YaHei"';c.fillStyle='#f8e9bd';c.fillText(b.name+'　·　'+spec(b).name,36,695,620);
  c.textAlign='right';c.font='24px "Microsoft YaHei"';c.fillText($('mfTitle').textContent+'　/　'+$('mfDate').textContent,1164,694,470);
  const a=document.createElement('a');a.href=sheet.toDataURL('image/png');a.download='甲虫物语·林间杯_'+pad(b.id)+'_'+$('mfTitle').textContent+'.png';a.click()
 };
 const update=ms=>{
   if(!alive())return;
   if(document.hidden){lastUpdate=0;requestAnimationFrame(update);return}
   if(ms-lastFrame>=41){
    const dt=lastUpdate?clamp((ms-lastUpdate)/1000,0,.12):0;lastFrame=lastUpdate=ms;
    if(!paused&&!reduceMotion)playingTime+=dt*(running?rate:1);
    if(running){
      at=min(end,at+dt*rate);
      if(at>=end){running=false;controls();if(event){settle();return}}
    }
    redraw();
   }
   requestAnimationFrame(update)
 };
 controls();redraw();requestAnimationFrame(update)
}
function watch(id=cur()?.id){start(id,'ready',true)}
function larvaOnly(g,b,t=0,w=560,h=560){
 if(!g||!b||!grub(b))return;
 const i=ticks(b),u=stageFrac(b);
 const q=min(w,h)/593/(.68+.137*(i-1)+.135*u);
 g.save();g.translate(w/2,h/2);g.scale(q,q);g.lineJoin=g.lineCap='round';larva(g,b,t,i,u);g.restore()
}
return {observeMoult,events,draw,larva:larvaOnly,open:(id=cur()?.id,stage)=>start(id,stage,false),emerge:watch}
})();
