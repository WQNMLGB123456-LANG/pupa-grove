// Corner bout. Geometry uses CSS pixels for the hit radius and ratios for positions.
const flickGame=(()=>{
 const id=k=>document.getElementById(k);
 const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
 const axes={ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]};
 const tau=Math.PI*2,ox=.265,oy=.5;
 function init(t){
  const difficulty=limit((t.turn-1)/12,0,1);
  t.title='挑角翻身';t.period=560;
  t.flick={phase:Math.random()*tau,cx:.69+Math.random()*.145,cy:.405+Math.random()*.19,
   speed:1.56+1.9*difficulty,difficulty,keys:new Set(),last:0,pointer:null,
   x:.49+.105*Math.random(),y:.18+.64*Math.random(),elapsed:0,flight:.37,fixed:false,over:false};
 }
 function markup(t){
  return '<div class="quick q3"><div class="qIntro"><strong><i>场边</i>挑角翻身</strong>'+
   '<small>金环套青菱，点挑起<span>，</span><br>也可后拉金虫松手发射</small>'+
   '<div class="fkInfo"><b id="qPrompt">瞄准青色菱形</b><span id="qScore"></span></div></div>'+
   '<div class="qScreen"><canvas id="flickBoard" aria-label="将左侧金虫向后拉，或点击青色预判菱形瞄准。方向键微调，回车挑起。"></canvas><i id="qTime" hidden></i><div class="fkGuide11"><span id="yaw11"></span><span id="thrust11"></span><em>◇ 预判</em></div></div>'+
   '<div class="fkActions"><button type="button" id="flickLaunch" title="挑起 · Enter">挑起 <kbd>↵</kbd></button>'+
   '<small>方向键微调<br>回车挑起</small></div></div>'
 }
 function measure(s,canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return false;
  if(w!==s.w||h!==s.h){
   const scale=limit(window.devicePixelRatio||1,2,3);
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
   s.w=w;s.h=h;
   s.r=limit(h*.135,12,18)-s.difficulty*3;
   s.unit=limit(w*.24,58,127);
   s.gainY=(h*.4)/Math.min(40,h*.43)
  }
  return true
 }
 // Both cursors are sampled from one path. An attack travels for 370 ms
 // before the actual opponent reaches the point predicted at launch.
 function at(s,elapsed){
  const a=s.phase+elapsed*s.speed;
  return {x:s.cx+.065*Math.sin(a),y:s.cy+.207*Math.cos(a*1.26)}
 }
 function target(s){
  const enemy=at(s,s.elapsed),future=at(s,s.elapsed+s.flight);
  s.tx=enemy.x;s.ty=enemy.y;s.px=future.x;s.py=future.y
 }
 function assess(s){
  const dx=(s.x-ox)*s.w,dy=(s.y-oy)*s.h,ux=(s.px-ox)*s.w,uy=(s.py-oy)*s.h;
  const len=Math.hypot(ux,uy),reach=Math.hypot(dx,dy);
  const angle=Math.atan2(-dy,dx),target=Math.atan2(-uy,ux);
  const lateral=Math.abs(angle-target)*len,range=Math.abs(len-reach);
  const grade=(n,fall)=>Math.max(0,9-Math.ceil(Math.max(0,n-s.r*.72)/fall));
  const a=grade(lateral,Math.max(4,s.h*.048)),r=grade(range,Math.max(6,s.w*.016));
  return {yaw:Math.round(angle*180/Math.PI),aim:a,force:r,points:a+r,pct:Math.min(100,Math.round(reach/(s.w*(.966-ox))*100)),distance:Math.hypot(dx-ux,dy-uy)}
 }
 function detail(t){
  const p=t.flick.report;
  return p?(p.points===18?'正中！':'')+'方向 '+p.aim+' / 9 · 力度 '+p.force+' / 9':'未出手'
 }
  function aim(s,x,y){s.x=limit(x,.30,.966);s.y=limit(y,.09,.91)}
 function start(t){
  if(!t.step){t.step=1;t.start=t.flick.last=performance.now()}
 }
 function send(t){
  const s=t.flick;if(t.until||s.over)return;
  const now=performance.now();start(t);s.keys.clear();s.pointer=null;s.fixed=true;
  s.report=assess(s);s.distance=s.report.distance;
  s.result=s.report.points;s.fire=s.elapsed;
  t.until=now+t.period;
  const btn=id('flickLaunch');if(btn)btn.disabled=true;
  if(typeof ringSound==='function')ringSound('tap',1)
 }
 function drag(t,e){
  const s=t.flick,p=s.pointer;if(!p||p.id!==e.pointerId)return false;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(p.pull){
   if(!p.drag&&Math.hypot(dx,dy)<4)return true;
   p.drag=true;aim(s,ox-dx/s.unit*(.966-ox),oy-dy*s.gainY/s.h);
  }else{
   const rect=id('flickBoard').getBoundingClientRect();
   aim(s,(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height)
  }
  return true
 }
 function down(t,e){
  const s=t.flick;if(s.over||s.fixed||s.pointer)return false;
  if(e.type==='keydown'){
   if(e.code==='Enter'||e.code==='NumpadEnter'){if(!e.repeat)send(t);return true}
   const vec=axes[e.code];if(!vec)return false;
   if(!e.repeat&&!s.keys.has(e.code)){
    start(t);s.keys.add(e.code);s.last=performance.now();
    aim(s,s.x+vec[0]*3/s.w,s.y+vec[1]*3/s.h)
   }
   return true
  }
  if(e.button!==0||e.isPrimary===false)return false;
  if(e.target.closest('#flickLaunch')){send(t);return true}
  const c=id('flickBoard');if(!c||e.target!==c||!measure(s,c))return false;
  start(t);s.keys.clear();const rect=c.getBoundingClientRect();
  const x=e.clientX-rect.left,y=e.clientY-rect.top;
  s.pointer={id:e.pointerId,x:e.clientX,y:e.clientY,pull:Math.hypot(x-ox*s.w,y-oy*s.h)<Math.max(30,s.h*.32),drag:false};
  if(c.setPointerCapture&&c.hasPointerCapture(e.pointerId)===false){
   try{c.setPointerCapture(e.pointerId)}catch{}
  }
  return drag(t,e)
 }
 function move(t,e){return drag(t,e)}
 function up(t,e){
  const s=t.flick;
  if(e.type==='keyup')return s.keys.delete(e.code);
  const p=s.pointer;if(!p||p.id!==e.pointerId)return false;
  if(e.type==='pointercancel'){s.pointer=null;return true}
  drag(t,e);s.pointer=null;
  if(p.pull&&p.drag)send(t);
  return true
 }
 function stop(t){
  const s=t.flick;
  if(s.over)return;
  s.over=true;s.fixed=true;s.keys.clear();s.pointer=null;
  t.points=s.result||0;t.marks=[t.points];
  if(typeof document!=='undefined')view(t)
 }
 function view(t){
  const c=id('flickBoard');if(!c||!measure(t.flick,c))return;
  tick(t,performance.now())
 }
 function tick(t,now){
  const s=t.flick,c=id('flickBoard');if(!c||!measure(s,c))return;
  const dt=limit((now-s.last)/1000,0,.04);s.last=now;
  if(!s.fixed){
   if(s.keys.size){
    if(!document.hasFocus()||document.hidden)s.keys.clear();
    else for(const key of s.keys){
     const v=axes[key];aim(s,s.x+v[0]*dt*.57,s.y+v[1]*dt*1.04)
    }
   }
   s.elapsed=(s.elapsed||0)+dt;
   target(s)
  }
  const fly=s.over?1:s.fixed?limit(1-(t.until-now)/t.period,0,1):0;
  if(s.fixed){
   const foe=at(s,s.fire+Math.min(s.flight,fly*t.period/1000));s.tx=foe.x;s.ty=foe.y
  }
  const q=s.report||assess(s),near=q.points===18;
  const prompt=s.over?detail(t):s.fixed?'挑起！':near?'正中！松手或挑起':s.pointer?.pull?'松手发射':'瞄准青色菱形';
  const score=s.fixed?'+'+q.points:'';
  const yaw=id('yaw11'),power=id('thrust11');
  yaw.textContent=(q.yaw===0?'正前':q.yaw>0?'左切 ':'右切 ')+Math.abs(q.yaw)+'°';
  power.textContent='力 '+q.pct+'%';
  yaw.classList.toggle('good11',q.aim===9);power.classList.toggle('good11',q.force===9);
    if(id('qPrompt').textContent!==prompt)id('qPrompt').textContent=prompt;
  if(id('qScore').textContent!==score)id('qScore').textContent=score;
  id('flickLaunch').disabled=s.fixed;
  const panel=c.closest('.q3');if(panel)panel.classList.toggle('fkLocked',near&&!s.fixed);
  render(c,s,fly,near)
 }
 function render(canvas,s,flight,near){
  const c=canvas.getContext('2d'),{w,h}=s;
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  const bx=ox*w,by=oy*h,px=s.x*w,py=s.y*h,x=s.tx*w,y=s.ty*h;
  const dragging=s.pointer?.pull&&s.pointer?.drag;
  const tint=near?'#9bf6bc':'#ffda84';
  const vx=bx-(s.x-ox)/(.966-ox)*s.unit,vy=by-(s.y-oy)*h/s.gainY;
  const angle=Math.atan2(py-by,px-bx);
  function line(x1,y1,x2,y2,color,width=1){
   c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function dot(x,y,r,col,stroke=0,a=0,b=tau){
   c.beginPath();c.arc(x,y,r,a,b);
   if(stroke){c.strokeStyle=col;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=col;c.fill()}
  }
  function glow(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
   dot(x,y,r,g)
  }
  function beetle(x,y,theta,gold){
   c.save();c.translate(x,y);c.rotate(theta);c.scale(h/108,h/108);
   const highlight=gold?'#fff3a9':'#ffc08e',mid=gold?'#d79527':'#b74727';
   c.lineCap='round';c.lineJoin='round';
   for(const dir of [-1,1]){
    c.save();c.scale(1,dir);
    for(const [a,b,d] of [[-9,-17,-20],[0,-3,-1],[9,12,20]]){
     c.beginPath();c.moveTo(a,6);c.lineTo(b,13);c.lineTo(d,18);c.lineTo(d+1,20);
     c.lineWidth=3;c.strokeStyle='#091411';c.stroke();c.lineWidth=1.15;c.strokeStyle=highlight;c.stroke()
    }
    c.beginPath();c.moveTo(11,2);c.quadraticCurveTo(23,10,27,1);c.lineTo(22,3);c.lineTo(21,1.4);c.lineTo(14,1);
    c.fillStyle=mid;c.fill();c.strokeStyle=highlight;c.lineWidth=1;c.stroke();c.restore()
   }
   const grad=c.createLinearGradient(0,-11,0,11);
   ['#543416',mid,highlight,mid,'#422309'].forEach((v,i)=>grad.addColorStop(i/4,v));
   for(const [a,b,d] of [[-6,14,10.5],[6,7,9.3],[13,4.8,6]]){
    c.beginPath();c.ellipse(a,0,b,d,0,0,tau);c.fillStyle=grad;c.fill();c.strokeStyle='#261908';c.lineWidth=1.2;c.stroke()
   }
   line(-20,0,0,0,'#6d381b',1);c.restore()
  }
  c.fillStyle='#0c211f';c.fillRect(0,0,w,h);c.lineCap='round';
  glow(w*.6,h*.55,w*.68,'#38705140');
  for(let i=0;i<7;i++)dot(bx,by,w*(i+1)*.09,'#c1e6c61a',.7);
  for(let i=-3;i<=3;i++)line(bx,by,w,h*.5+i*.3*h,'#94d3c511',1);
  for(let i=0;i<14;i++)line(i*w/14+6,h,i*w/14+6,h-4,'#a7bda040');
  const ratio=s.flight/.56,a=limit(flight/ratio,0,1),f=a*a*(3-2*a);
  const shock=limit((flight-ratio)/(1-ratio),0,1);
  glow(x,y,48,'#ff714648');
  const kick=shock*(s.result||0)/18;beetle(x+8+kick*16,y,Math.PI+kick*.7,false);
  dot(x,y,s.r+5,'#ff986d7a',1);
  dot(x,y,s.r,'#ff583185');dot(x,y,s.r,'#ffc7a1',1.2);dot(x,y,3.8,'#fff4d9');dot(x,y,2.2,'#ff613b');
  const leadX=s.px*w,leadY=s.py*h;
  if(!s.fixed){
   c.save();c.setLineDash([3,4]);line(x,y,leadX,leadY,'#aafffcb0',1.5);c.restore();
   const r=s.r*.82;
   glow(leadX,leadY,r*2.5,'#30edcf52');
   c.beginPath();c.moveTo(leadX,leadY-r);c.lineTo(leadX+r,leadY);c.lineTo(leadX,leadY+r);c.lineTo(leadX-r,leadY);c.closePath();
   c.fillStyle='#134639de';c.fill();c.strokeStyle='#83ffe8';c.lineWidth=2;c.stroke();dot(leadX,leadY,3,'#9dffef');
   c.beginPath();c.moveTo(bx,by);c.arc(bx,by,h*.41,0,angle,angle<0);c.lineTo(bx,by);c.fillStyle='#f6de852e';c.fill();
  }
  dot(bx,by,h*.254,'#e4bd643b',1);dot(bx,by,h*.22,'#e8b86622',1);
  if(!s.fixed){
   for(let j=0;j<3;j++){
    const t=(s.elapsed*.74+j*.28)%1,ax=bx-h*.33-t*(bx-h*.44),alpha=.14+.59*(1-t);
    line(ax+5,by-5,ax,by,'rgba(247,196,99,'+alpha+')',2);
    line(ax+5,by+5,ax,by,'rgba(247,196,99,'+alpha+')',2)
   }
   if(dragging){
    line(vx,vy,bx,by-19,'#d6944c',2);line(vx,vy,bx,by+19,'#d6944c',2);
    dot(vx,vy,11,'#ffdd90',2)
   }
   line(bx,by,px,py,tint+'25',6);line(bx,by,px,py,tint,1.5);
   for(let j=0;j<4;j++){
    const v=(s.elapsed*.75+j*.25)%1;
    dot(bx+(px-bx)*v,by+(py-by)*v,2.4,'#fff3c4')
   }
   if(near)glow(px,py,s.r*2.5,'#7bfaa958');
   for(let j=0;j<4;j++){
    const r=j*tau/4;
    dot(px,py,s.r+2,tint,2.4,r+.15,r+1.42);
    line(px+Math.cos(r)*(s.r+5),py+Math.sin(r)*(s.r+5),px+Math.cos(r)*(s.r+9),py+Math.sin(r)*(s.r+9),tint,1.8)
   }
   dot(px,py,2.1,tint);
  }
  const u=bx+(px-bx)*f,v=by+(py-by)*f-Math.sin(a*Math.PI)*8;
  if(flight>0){
   const len=Math.sin(a*Math.PI);
   for(let j=-2;j<=2;j++)line(u-len*(60+j*8),v+j*5,u,v+j*5,tint+'9a',2)
  }
  glow(u,v,37,'#ffd37458');beetle(u,v,angle,true);
  if(shock>0&&s.result>=10){
   glow(u,v,38,tint+'80');
   for(let j=0;j<12;j++){
    const r=tau*j/12,gl=18+13*shock,gl2=gl+5+j%3*4;
    line(u+gl*Math.cos(r),v+gl*Math.sin(r),u+gl2*Math.cos(r),v+gl2*Math.sin(r),tint,1.9)
   }
  }
 }
 return {init,markup,view,tick,down,up,move,stop,detail}
})();
