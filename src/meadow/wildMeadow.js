// High meadow. A single cached painted landscape with five live pairs of perches.
const wildMeadow=(()=>{
 const {PI,sin,cos,hypot,min,max,round}=Math, TAU=PI*2;
 const paths=[
  [[42,98],[132,91]],[[183,101],[268,102]],[[320,93],[407,87]],
  [[96,166],[181,158]],[[254,165],[350,155]]
 ];
 const petal=[
  ['#974639','#be5946','#f08451','#ffc475','#ffe09d'],
  ['#af7f43','#dbb278','#fff2ba','#fffee1','#fffdf1'],
  ['#a36323','#e4982d','#febe38','#ffde62','#fff49b'],
  ['#862739','#cd3838','#ef573d','#ff8655','#ffab68']
 ];
 let land;
 function landscape(){
  if(land)return land;
  land=document.createElement('canvas');land.width=920;land.height=424;
  const g=land.getContext('2d');g.scale(2,2);
  let seed=9871;
  function rng(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*n}
  const roll=p=>p[Math.floor(rng(p.length))];
  function oval(x,y,w,h,color,angle=0){
   g.beginPath();g.ellipse(x,y,w,h,angle,0,TAU);g.fillStyle=color;g.fill()
  }
  function path(d,color){
   g.fillStyle=color;g.fill(new Path2D(d))
  }
  function line(x,y,u,v,color,w=.67){
   g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.stroke()
  }
  function grad(a,b,pal){
   let v=g.createLinearGradient(0,a,0,b);pal.forEach((k,i)=>v.addColorStop(i/(pal.length-1),k));return v
  }
  function glow(x,y,r,k){
   let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,k);v.addColorStop(1,k.slice(0,7)+'00');
   g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)
  }
  g.fillStyle=grad(0,78,['#359acf','#6dbfdd','#c4e3dd','#fff3c5']);g.fillRect(0,0,460,212);
  glow(126,22,92,'#fffbba98');glow(126,22,43,'#ffffc887');oval(126,22,11,11,'#fffddd');
  function cloud(x,y,w){
   const clusters=[];
   for(let i=0;i<48;i++){
    let a=rng(2)-1,h=Math.sqrt(1-a*a),k=.75+.2*sin(a*5)+sin(12*a)*.13;
    clusters.push([x+w*a,y-w*(rng(.16)*k*h+.067*h),w*(.025+rng(.125))*h,w*(.015+rng(.13))*k*h]);
   }
   for(let i=0;i<3;i++)for(const [a,b,c,d] of clusters)
    oval(a,b+i*d*.52,c,d,['#fffce1d6','#fff9ddce','#e3efdfbd'][i]);
   for(let i=0;i<55;i++)oval(x+rng(2*w)-w,y+2+rng(5),2+rng(12),rng(1.1),'#fffde595')
  }
  cloud(29,32,71);cloud(279,20,42);cloud(379,42,67);cloud(177,46,40);
  path('M0 64L36 52 42 57 65 43 84 59 114 54 134 58 154 50 171 56 190 31 217 58 228 51 251 62 281 46 318 56 369 42 404 59 439 43 460 50V126H0Z',grad(30,91,['#78a8bb','#c2d8c5']));
  path('M85 88L139 57 151 53 169 59 184 52 202 42 208 43 232 20 239 28 250 33 267 53 282 47 293 50 316 33 336 51 350 55 368 67 400 72V116H87Z',grad(19,104,['#5887a9','#7eaeb4','#bdd6b3']));
  path('M86 91L143 56 151 53 168 59 148 59 143 66ZM135 95L202 42 208 43 232 20 214 52 197 61 189 76 191 63ZM186 81L220 55 207 71 216 69ZM268 74L317 33 303 56 299 53 296 63ZM250 69L282 47 272 61 257 75Z','#b2ced1');
  path('M185 66L206 49 201 60ZM227 51L233 22 237 33 245 48 235 40ZM216 54L236 44 245 63 237 55 222 62ZM313 42L317 34 326 51 314 45Z','#507f9a88');
  path('M183 55L202 42 208 43 232 20 239 28 250 33 261 46 247 38 242 39 236 33 237 44 229 33 218 44 219 38 209 49 205 46 204 51 199 48ZM213 39L232 20 220 35 222 28 233 21 238 29 230 28 222 37ZM299 48L316 33 328 44 320 42 317 39 319 46 313 39 306 48 306 44Z','#fff9e0');
  for(let i=0;i<55;i++){
   const x=175+rng(83),y=27+Math.abs(x-232)*.63+rng(25);
   line(x,y,x-rng(7)+1,y+rng(9),'#e1eae34a',.35+rng(.9))
  }
  const tree=(x,y,h,k)=>{
   line(x,y,x,y-h,k,h*.047);
   for(let i=0;i<10;i++){
    let z=(i+1)/10,r=h*z*(.14+rng(.13)),w=y-h+h*z;
    path('M'+x+' '+(w-h*(.12+.074*z))+'l'+(-r)+' '+(h*.216)+'l'+r+' '+(-h*.077)+'l'+(r*.8)+' '+(h*.074)+'z',k);
    if(h>15){
     for(let side of [-1,1]){
      let dx=side*r;
      for(let s=1;s<=6;s++){
       let q=s/6,a=x+dx*q,b=w-h*.12+h*.157*q;
       line(a,b,a+dx*.26,b+h*(.09+.034*sin(i+s+side)),k,.45+.016*h)
      }
     }
    }
   }
  };
  for(let i=0;i<4;i++){
   const k=['#609da2','#408e88','#297969','#1a584e'][i];
   for(let x=0;x<462;x+=1.3){
    let h=78+12*i-absHill(x,i)+sin(x/58+i*3)*9;
    g.fillStyle=k;g.fillRect(x,h,2,125);
    if(rng()<.35)tree(x,h+1,3+rng(5+i*i*2),k)
   }
   function absHill(x,n){return Math.abs(x-240)*(n+1)*.06+sin(x/17+n)*2}
  }
  glow(227,81,95,'#fff5bd89');
  for(let i=0;i<4;i++){
   let x=279+i*8,y=33+sin(i*.88)*4;
   line(x-2,y-1,x,y,'#22566b');line(x,y,x+2,y-1.4,'#22566b')
  }
  for(let i=0;i<2;i++){
   let x=i*455+4;for(let k=0;k<15;k++)tree(x+(i?-1:1)*rng(36),89+rng(35),20+rng(42)*(1-k*.04),roll(['#163f3f','#144a40','#215642']))
  }
  const top=x=>95-21*cos((x-25)*.013)+6*sin(x*.03);
  const greens=['#418650','#789e41','#538748','#9cba46','#c7d257','#2d6f44','#86a940'];
  g.fillStyle=grad(77,218,['#b6cc64','#dad960','#85b147','#4d9242','#1f5b3e','#123e3e']);
  for(let x=0;x<460;x++){let y=top(x);g.fillRect(x,y,1.2,214-y)}
  for(let i=0;i<1600;i++){
   let x=rng(460),y=top(x)+rng(45),s=(y-48)*.02;
   oval(x,y,rng(5)*s,.1+rng(.99),roll(greens)+'75',sin(x*.011)*.1);
   if(i%2===0)oval(x,y-2,.4+rng(1.4),.2+rng(.8),roll(['#f9efe0','#fbdd63','#f78c43','#ef6846']))
  }
  function shoot(x,y,h,dir,k){
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dir*h*.32,y-h*.76,x+dir*h,y-h);
   g.quadraticCurveTo(x+dir*h*.49,y-h*.8,x+1.45*dir*h*.26,y);g.fillStyle=k;g.fill()
  }
  function bloom(x,y,s,type,a){
   const p=petal[type],n=type===3?6:12;
   g.save();g.translate(x,y);g.rotate(a);g.scale(s,s*.75);
   oval(0,.16,.96,.72,'#092b2644');
   for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    let k=i*TAU/n+j*.26,l=.47-(j*.12),d=cos(k),v=sin(k);
    let w=type===3?.46:.19;
    oval(l*d,l*v,.44+rng(.17),w+rng(.06),p[(v>0?1:2)+j],k);
    oval(l*d-.02,l*v-.06,.46,w*.73,p[(v>0?2:3)+j],k);
    if(s>7)line(d*.24,v*.24,d*.74,v*.74,p[j+1]+'99',.034)
   }
   oval(0,0,.32,.32,type===3?'#502026':'#b06a26');oval(-.026,-.058,.3,.26,type===3?'#59202e':'#feb326');
   for(let i=0;i<16;i++)oval(cos(i)*.238,sin(i)*.21,.038,.044,type===3?'#f5c249':'#ffe362');
   oval(-.034,-.074,.134,.12,type===3?'#402030':'#ffe980');g.restore()
  }
  function plant(x,y,s,k,tilt){
   let z=x+sin(tilt)*s*1.43;
   line(z,y+s*4,x,y,'#2f6136',s*.14);
   line(z-s*.06,y+s*4,x-s*.07,y,'#98b04e',s*.057);
   for(let i of [-1,1]){
    let v=x+(z-x)*.5+s*.49*i,w=y+s*(1.86+i*.34);
    if(s<7){
     oval(v,w,s*.83,s*.24,'#245e3e',i*-.78);
     oval(v,w-s*.07,s*.75,s*.17,'#508d44',i*-.74)
    }else{
     g.save();g.translate(v,w);g.rotate(i*-.74);g.scale(i*s,s);
     path('M-.86 .05Q-.41 -.37 .22 -.18Q.51 -.096 .92 -.051Q.07 .5 -.86 .05','#21573a');
     path('M-.86 .05Q-.41 -.37 .22 -.18Q.51 -.096 .92 -.051Q.48 .08 -.86 .05','#5e9843');
     for(let k=0;k<5;k++)line(-.64+k*.23,.03,-.45+k*.23,-.125,'#b8c95072',.021);
     line(-.72,.042,.77,-.015,'#c8ce5b93',.026);
     g.restore()
    }
   }
   bloom(x,y,s,k,tilt)
  }
  for(let j=0;j<4;j++){
   for(let i=0;i<820;i++){
    const x=rng(460),y=max(top(x)+11,118+26*j+rng(38)),h=2+rng(12+6*j);
    shoot(x,y,h,rng(1.3)-.68,roll(greens)+'ac')
   }
   for(let i=0;i<49;i++){
    const x=rng(460),y=max(top(x)+4,91+j*28+rng(29)),s=1.6+j+rng(1.6+j*1.1);
    plant(x,y,s,roll([0,1,1,2,3]),rng(.9)-.45)
   }
  }
  paths.flat().forEach(([x,y],i)=>plant(x,y,i<6?19:24,[1,3,2,1,3,1,2,1,3,2][i],sin(i*3.8)*.22));
  for(let i=0;i<183;i++){
   let x=rng(460);shoot(x,215+rng(23),rng(29)+13,rng(1.5)-.75,roll(['#113933','#174931','#376932','#224630','#5c8c39']))
  }
  for(let i=0;i<35;i++){
   let x=rng(460);plant(x,198+rng(30),3+rng(7),roll([1,1,2,3]),rng(1.1)-.55)
  }
  for(let k of [[4,128,19,3,.34],[37,167,16,1,.25],[61,205,22,3,-.24],[418,184,24,1,-.37],[459,146,17,2,-.25],[441,219,26,3,.32]])plant(...k);
  glow(126,28,142,'#fffbcd55');
  return land
 }
 const gold=1100,green=600;
 function init(r){
  const look=r.b,alt=pick(/[CP]/.test(look.genes?.h)?['A','W']:['C','P']);
  const similar={...look,id:6102,genes:{...look.genes,h:alt+'N',p:'NN'}};
  const pool=['goliath','rain','jewel','bomb','rhino','flat','saw','herc'].filter(k=>k!==r.sp);
  const beetles=[look,similar];
  for(let k=0;k<3;k++)beetles.push(pool.splice(rand(pool.length),1)[0]);
  const m=r.meadow={shots:3,focus:0,holding:false,last:0,x:-1,y:-1,slot:-1,seen:-1,flash:-800};
  m.bugs=paths.map((pair,i)=>{
   const b=beetles.splice(rand(beetles.length),1)[0],side=rand(2),[x,y]=pair[side];
   return {b,x,y,pair,side,angle:(Math.random()-.5)*1.9,phase:i*1.29,
    stop:300+rand(2500),duration:980+rand(420),fly:0}
  });
  r.hint='花丛里有同种异色的甲虫，认准样本的花色。';r.status='底片 3 / 3'
 }
 function tick(r,t){
  const m=r.meadow,dt=min(90,max(0,t-m.last));m.last=t;
  for(let i=0;i<m.bugs.length;i++){
   const a=m.bugs[i],p=a.pair[a.side],n=a.pair[1-a.side];
   if(t>=a.stop+a.duration){
    a.side=1-a.side;a.stop=t+680+rand(1400);a.duration=960+rand(405);
    a.angle=(Math.random()-.5)*1.8;a.fly=0;a.x=n[0];a.y=n[1]
   }else{
    const u=clamp((t-a.stop)/a.duration,0,1),v=.5-.5*cos(PI*u),f=a.fly=sin(PI*u);
    a.x=p[0]+(n[0]-p[0])*v+sin(t/540+a.phase)*2;
    a.y=p[1]+(n[1]-p[1])*v-f*12+cos(t/459+a.phase)*2;
    a.rot=a.angle*(1-f)+f*(a.side?-1.55:1.55)+sin(t/391+a.phase)*.28
   }
  }
  let dist=24,slot=-1;
  for(let i=0;i<m.bugs.length;i++){
   let a=m.bugs[i],d=hypot(a.x-m.x,a.y-m.y);
   if(d<dist){dist=d;slot=i}
  }
  m.slot=slot;
  if(!m.holding)return;
  if(slot<0){
   m.focus=max(0,m.focus-dt*1.2);
   r.hint='目标移出了镜头，拖动取景圈跟上它。'
  }else{
   if(m.seen!==slot){
    m.seen=slot;m.focus=0;
    m.bugs[slot].stop=min(t+95,m.bugs[slot].stop)
   }
   m.focus=min(gold,m.focus+dt*(hasGear('lens')?1.55:1));
   r.hint=m.focus===gold?'对焦完成，松手按下快门！':m.focus>=green?'已合焦，松手拍摄或等金圈蓄满。':'移动镜头跟上甲虫，保持它在圈内。'
  }
  r.status='对焦 '+round(m.focus/gold*100)+'%　余 '+m.shots+' 张'
 }
 function down(r,x,y,t){
  const m=r.meadow;if(m.holding)return;
  m.last=t;m.holding=true;m.seen=-1;m.x=x;m.y=y;m.focus=0;tick(r,t)
 }
 function move(r,x,y,t){
  const m=r.meadow;m.x=x;m.y=y
 }
 function up(r,x,y,t,cancel){
  const m=r.meadow;if(!m.holding)return;
  m.x=x;m.y=y;tick(r,t);m.holding=false;
  if(!cancel){
   const a=m.bugs[m.slot];
   m.shots--;m.flash=t;
   if(a&&m.focus>=green&&a.b===r.b){
    const q=m.focus===gold?2:m.focus>=810?1:0;
    return r.win(q,'第 '+(3-m.shots)+' 张底片拍到了目标。对焦 '+round(m.focus/gold*100)+'%。')
   }
   const why=!a?'甲虫飞出了画面，拖动取景圈跟住它。':
    m.focus<green?'快门按早了，等光圈变绿再松手。':
    typeof a.b==='string'?'镜头里是'+SP[a.b].name+'。找一找样本中的品种。':'同种甲虫，花色不对。再比一比鞘翅颜色。';
   if(!m.shots)return r.miss('底片用完了。'+why);
   r.hint=why
  }else r.hint='已取消拍摄，不消耗底片。';
  m.focus=0;r.status='底片 '+m.shots+' / 3'
 }
 function draw(c,t,r){
  const m=r.meadow;
  c.save();c.imageSmoothingEnabled=true;
  c.drawImage(landscape(),0,0,460,212);
  if(!r.preview&&!r.done)tick(r,t);
  for(let i=0;i<28;i++){
   let a=i*19.4+t*.00053;
   c.fillStyle='#fffadcbb';c.beginPath();c.arc((i*139.18+t*.011+cos(a)*8)%460,91+i*17%110+sin(a)*21,.48+.44*sin(a*.8),0,TAU);c.fill()
  }
  m.bugs.forEach((a,i)=>{
   let x=a.x,y=a.y,f=a.fly,z=(i<3?40:46)+5*f;
   c.fillStyle='#44211266';c.beginPath();c.ellipse(x+1+f*4,y+3+f*11,z*.22,z*.33,a.rot??a.angle,0,TAU);c.fill();
   if(f>.13){
    c.save();c.translate(x,y);c.rotate(a.rot);
    for(let s of [-1,1]){
     c.fillStyle='#fffbe8b0';c.strokeStyle='#a07b4b';c.lineWidth=.6;c.beginPath();
     c.ellipse(s*z*.25,1,z*.28,z*.11,cos(t*.042)*s*.42,0,TAU);c.fill();c.stroke()
    }
    c.restore()
   }
   wildBug(c,a.b,x,y,z,a.rot??a.angle,t)
  });
  if(r.preview){c.restore();return}
  const shooting=m.holding,a=m.bugs[m.slot],k=m.focus===gold?'#ffd15c':m.focus>=green?'#83ffc1':'#fff8e1';
  function hud(x,w){
   c.fillStyle='#08271fee';c.strokeStyle='#feebbaac';c.lineWidth=.75;
   c.beginPath();c.roundRect(x,6,w,45,5);c.fill();c.stroke()
  }
  function text(x,y,label,color,size=10){
   c.font='bold '+size+'px "Microsoft YaHei",sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(label,x,y)
  }
  hud(344,110);
  wildBug(c,r.b,367,28,41,0,0);
  text(418,24,'目标样本','#ffdb8a');text(418,39,SP[r.sp].name,'#fdf7df',9.5);
  if(shooting){
   hud(6,100);
   if(a)wildBug(c,a.b,28,28,41,0,t);
   text(75,24,a?m.focus===gold?'完美':m.focus>=green?'可松手':'对焦中':'跟丢了',k);
   text(75,40,round(m.focus/gold*100)+'%',k,12)
  }
  if(m.x>=0&&m.x<=460&&m.y>=0&&m.y<=212&&!r.done){
   c.save();c.translate(m.x,m.y);
   c.strokeStyle='#10271de6';c.lineWidth=3.5;c.beginPath();c.arc(0,0,25,0,TAU);c.stroke();
   c.strokeStyle=k;c.lineWidth=.84;c.stroke();
   for(let i=0;i<4;i++){
    c.rotate(PI*.5);c.beginPath();c.moveTo(0,-31);c.lineTo(0,-21);c.lineWidth=3;c.strokeStyle='#13291e';c.stroke();c.lineWidth=1.45;c.strokeStyle=k;c.stroke()
   }
   if(shooting&&m.focus>0){
    c.lineWidth=3.3;c.beginPath();c.arc(0,0,25,-PI/2,TAU*m.focus/gold-PI/2);c.stroke()
   }
   c.restore()
  }
  if(t-m.flash<165){c.globalAlpha=.63*max(0,1-(t-m.flash)/165);c.fillStyle='#fff';c.fillRect(0,0,460,212)}
  c.restore()
 }
 return {init,draw,down,move,up}
})();
