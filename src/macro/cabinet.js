/* The wooden shelf is the working plane. A jar has a back pane, a raised cork
   platform, an animal layer, litter in front, then a second reflective face. */
const cabinet=(()=>{
 const plates=new Image();plates.src='data:image/png;base64,!atlas4!';
 const cache=new Map();
 const idOf=b=>({rain:b.sex==='F'?3:0,rhino:1,flat:2,bomb:0,herc:1,goliath:3,saw:2,jewel:3})[shapeOf(b)]??b.id%4;
 const dirs=[1.075,.535,-1.26,-1.132];
 function grad(c,x,y,X,Y,...cols){const a=c.createLinearGradient(x,y,X,Y);cols.forEach((m,i)=>a.addColorStop(i/(cols.length-1),m));return a}
 function roundR(c,x,y,w,h,r,f,s,l=1){c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
 function oval(c,x,y,a,b,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,2*Math.PI);c.fill()}
 function tile(w,h){const d=document.createElement('canvas');d.width=w;d.height=h;return d}
 function shadow(c,x,y,w,h,alpha){
  c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(17,10,4,'+alpha+')');g.addColorStop(.65,'rgba(11,6,3,'+(alpha*.81)+')');g.addColorStop(1,'#13080000');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function seed(v){return ()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296)}
 function water(c,x,y,d){
  const a=c.createRadialGradient(x-d/2,y-d/2,.3,x,y,d*1.16);
  a.addColorStop(0,'#ffffff09');a.addColorStop(.65,'#00000043');a.addColorStop(1,'#e2ffeebd');
  oval(c,x,y,d,d*1.18,a);oval(c,x-d*.22,y-d*.6,d*.38,d*.23,'#ffffe8dc')
 }
 function fascia(c,w,h,b,isBottle){
  const r=seed(2143+b.variant),base=h-21;
  c.save();c.beginPath();c.moveTo(0,h);for(let j=0;j<=w+6;j+=4)c.lineTo(j,base+2*Math.sin(j*.07)-r()*6);c.lineTo(w+1,h);c.closePath();c.clip();
  c.fillStyle=grad(c,0,base-10,0,h,'#805436','#38241c','#19120f','#0b0807');c.fillRect(0,base-12,w,40);
  const colors=['#563820','#301c12','#462c16','#a56d37','#1d100e','#1a0e08','#b48246','#7c5831'];
  for(let i=0;i<w*3;i++){let x=r()*w,y=base+r()*31-9;c.globalAlpha=.25+.55*r();oval(c,x,y,r()*4.2,r()*2.7,colors[Math.floor(8*r())])}
  c.restore();
  const edge=grad(c,0,0,w,0,'#040805ce','#e6eddd12','#ffffff00','#ffffff00','#12140f35','#b7dfe388');
  c.fillStyle=edge;c.fillRect(0,0,w,h);c.save();
  c.globalCompositeOperation='screen';
  c.fillStyle=grad(c,2,0,w*.42,0,'#e5fffa11','#efffea16','#aabfcb05','#d6eced00');
  c.beginPath();c.moveTo(8,0);c.lineTo(.67*w,0);c.lineTo(.37*w,.50*h);c.lineTo(8,.72*h);c.fill();
  if(isBottle){
   const gloss=grad(c,0,0,w*.2,0,'#21404812','#e8fbfb5b','#ffffff21','#ffffff00');c.fillStyle=gloss;c.fillRect(0,0,w*.2,h);
   roundR(c,15,43,4,87,2,'#ffffff50');roundR(c,23,40,2,65,1,'#fffede45')
  }else{
   c.fillStyle='#fefeda08';c.fillRect(w*.72,4,w*.10,h*.34);c.fillRect(w*.84,4,w*.09,h*.34);c.fillRect(w*.72,h*.36,w*.10,h*.22)
  }
  c.restore();
  if(b.hum>58)for(let i=0;i<Math.min(54,b.hum-53);i++){let x=(r()<.5?1:-1)*r()*.18*w;if(x<0)x+=w;water(c,x,h*.17+r()*h*.55,.68+r()*(b.hum>73?2.55:1.5))}
 }
 function trim(b,w,h){
  const bottle=!adult(b),dark=!light(),k=[bottle,w,h,b.variant,b.hum>73?2:b.hum>58?1:0,dark].join();
  if(cache.has(k))return cache.get(k);
  const im=tile(w+20,h+30),g=im.getContext('2d');g.translate(10,16);
  const a=bottle?13:0;
  const edge=grad(g,0,0,w,0,'#522e18','#ceb88e','#514230','#211e18','#594b37','#8e7e66','#231d16');
  const r=bottle?30:7;
  g.save();roundR(g,2,15,w-4,h-15,r);g.clip();fascia(g,w,h,b,bottle);g.restore();
  roundR(g,1,14,w-2,h-15,r,null,'#edf7eb9c',2);
  roundR(g,4,17,w-8,h-19,r,null,'#0a100fba',2);
  if(!bottle){
   for(const x of [0,w-11]){
    roundR(g,x,15,11,h-20,3,grad(g,x,0,x+11,0,'#191910','#78979595','#d5f2f18c','#131714b0','#eaf5ec8c','#332d1f'),null)
   }
   roundR(g,-1,h-13,w+2,14,3,grad(g,0,h-13,0,h,'#19150f','#60523e','#352e21','#120f0b','#2f2c25'),'#0e0b08');
   g.fillStyle='#c2d3be65';g.fillRect(15,h-16,w-30,1);
   for(const x of [2,w-20])roundR(g,x,h-12,18,15,2,'#18140b','#564530')
  }else{
   oval(g,w/2,15,w*.453,14,edge);
   roundR(g,12,16,w-24,18,7,grad(g,0,0,w,0,'#564b3e','#fafdde7d','#3c2f23','#d8e6d572','#39362e'));
   roundR(g,12,h-20,w-24,17,8,null,'#cedde253',3)
  }
  if(!bottle){
   g.beginPath();g.moveTo(-3,6);g.lineTo(10,-5);g.lineTo(w-11,-5);g.lineTo(w+3,6);g.fillStyle='#665e4b';g.fill();
   for(let i=14;i<w-13;i+=5){g.fillStyle='#1d1e17';g.fillRect(i,-4,3,7)}
  }else oval(g,w/2,4,w/2-11,9,grad(g,0,0,w,0,'#15151a','#948d73','#4a4839','#cdba98','#2a251a'));
  const h0=bottle?27:20;
  const cap=bottle?grad(g,a,0,w-a,0,'#252c28','#65736b','#3b4942','#252e29','#20261f','#0c110e'):grad(g,0,4,0,24,'#181911','#85867e','#363c37','#1c211c','#0a0c0a','#272219');
  roundR(g,a-3,3,w+6-2*a,h0,bottle?6:3,cap,'#130f0b',1.8);
  for(let j=a+4;j<w-a-5;j+=bottle?4:6){g.fillStyle=bottle?'#13161285':'#070908bc';g.fillRect(j,10,bottle?1.8:3,h0-12);g.fillStyle='#ffefc557';g.fillRect(j+(bottle?1.8:3),10,.9,h0-12)}
  if(!bottle){roundR(g,w*.43,8,w*.14,21,2,'#171915','#6d6554');roundR(g,w*.43+3,10,w*.14-6,14,1,edge,'#14170d');g.fillStyle='#f3d1958e';g.fillRect(w*.45,12,w*.1,1)}
  roundR(g,a+4,5,w-2*a-8,1.5,1,'#fff7d87d');
  cache.set(k,im);if(cache.size>50)cache.delete(cache.keys().next().value);return im
 }
 function rough(b,t,move,d,rotation,x,y,c,lit){
  const shine=Math.sin(rotation-.95)*.83+.14*Math.cos(t*.46+b.id),im=bugHD(b,t,move,shine);
  c.save();c.translate(x,y);c.rotate(rotation);
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.scale(.968,1);
  c.shadowBlur=6;c.shadowOffsetX=2;c.shadowOffsetY=5;c.shadowColor='#160d05e8';c.drawImage(im,-d/2,-d/2,d,d);
  c.shadowBlur=1.7;c.shadowOffsetX=.75;c.shadowOffsetY=1.65;c.shadowColor='#0e0806b8';c.drawImage(im,-d/2,-d/2,d,d);
  c.restore()
 }
 function animal(c,b,t,w,h,j){
  const pace=b.quirk==='谨慎'?.61:b.quirk==='好动'?1.35:1,activity=(light()?.54:1)*pace*(b.energy<45?.48:1);
  if(reduceMotion)t=0;const u=((t*activity+b.id*6.24)%32)/32;
  const turn=(a,z)=>{let k=clamp((u-a)/(z-a),0,1);return k*k*(3-2*k)};
  const go=turn(.07,.33),back=turn(.58,.86),moving=go>0&&go<1||back>0&&back<1||u>.38&&u<.50||u>.87&&u<.99;
  const rad=dirs[j],ln=(go-back-.5)*w*(j===1?.20:.295);
  const angle=rad+Math.PI*(turn(.38,.5)-turn(.87,.99))+.045*Math.sin(t*activity*1.31+b.id)+.11*Math.sin(b.id*2.21);
  // Center the whole animal in the gap between the lid and the brass plate.
  // Preserve travel along the log but shorten the path for the largest adults.
  const scale=clamp(.625+.00195*b.mm+(b.sex==='M'?.091:.038),.64,.885);
  const d=Math.round((h-22)*scale*1.115);
  const x=w*.5+clamp(ln*Math.sin(rad)+Math.sin(angle-rad)*w*.046,-w*.5+10+d*.46,w*.5-10-d*.46);
  const reach=Math.max(4,h*.5-28-d*(.355+Math.abs(Math.cos(angle))*.073));
  const y=h*.495+clamp(-ln*Math.cos(rad)-Math.sin(angle-rad)*h*.022,-reach,reach);
  if(S.studio7.light){
   const wash=c.createRadialGradient(x-14,y-14,8,x,y,d*.62);
   wash.addColorStop(0,'#ffd39150');wash.addColorStop(.62,'#f4c58926');wash.addColorStop(1,'#ffce9000');
   c.fillStyle=wash;c.fillRect(0,0,w,h)
  }
  shadow(c,x+3,y+6,d*.39,d*.25,.59);
  rough(b,t*activity*.56,moving,d,angle,x,y,c,S.studio7.light)
 }
 function tag(c,b,w,h,targ){
  const full=typeof heritage!=='undefined'&&heritage.openNow(b),warn=care(b);
  const x=w/2,tw=Math.min(w-23,clamp(107+19*b.name.length,141,224));
  c.save();c.translate(x,h-9);c.rotate(.008*Math.sin(2*b.id));c.shadowColor='#24180fc2';c.shadowBlur=4;c.shadowOffsetY=2;
  roundR(c,-tw/2,-22,tw,34,4,'#382c1b','#af9059',1.5);c.shadowColor='transparent';
  roundR(c,-tw/2+4,-19,tw-8,28,1,grad(c,-tw/2,-15,tw/2,17,'#b39a6a','#f2e4b3','#ded2aa','#b89958'));
  const r=seed(342+b.id);for(let i=0;i<320;i++){c.fillStyle='#12070411';c.fillRect(-tw/2+4+r()*(tw-8),-19+r()*27,1.6,.75)}
  c.textAlign='left';c.fillStyle='#54351f';c.font='bold 15px Consolas';c.fillText(pad(b.id),-tw*.5+10,0,29);
  c.fillRect(-tw*.5+36,-15,1,20);c.textAlign='center';c.font='bold 19px KaiTi, Microsoft YaHei';c.fillStyle='#281e12';c.fillText((b.star?'★ ':'')+b.name+(adult(b)?' '+sex(b):''),15,1,tw-56);
  c.restore();
  if(full||warn||targ){
   const text=full?'可爆种':targ?spec(b).name:warn,cw=Math.min(w-6,19+text.length*16);
   roundR(c,w-cw-9,29,cw,26,4,full?'#803828ec':(b.stage==='ready'?'#ffdf97eb':targ?'#122f24ef':'#6a391edc'),'#f0d593b2',1.25);
   c.font='bold 16px Microsoft YaHei';c.textAlign='center';c.fillStyle=b.stage==='ready'?'#49290a':'#fff2c9';c.fillText(text,w-9-cw/2,48,cw-11)
  }
  if(targ){c.shadowBlur=12;c.shadowColor='#fbe082';roundR(c,-5,-7,w+10,h+17,9,null,'#ffeba6',2)}
 }
 function paint(c,slot,t,targ,showroom,detail){
  const {b,x,y,w,h}=slot,old=adult(b);
  c.save();c.translate(x,y);
  shadow(c,w*.5,h+1,w*.69,14,.82);shadow(c,w*.55,h+5,w*.58,11,.64);
  c.save();roundR(c,2,15,w-4,h-15,old?7:30);c.clip();
  const j=idOf(b);
  if(old){
   if(plates.naturalWidth){
    const W=plates.naturalWidth*.5,H=plates.naturalHeight*.5;
    c.drawImage(plates,j%2*W+3,Math.floor(j/2)*H+3,W-6,H-6,1,18,w-2,h-28);
   }else c.drawImage(habitat(b),0,18,w,h-30);
   c.fillStyle=grad(c,0,19,0,h,'#091509a5','#1c1b1406','#1a130e10','#13130778');c.fillRect(0,0,w,h);
   animal(c,b,t,w,h,j)
  }else{
   const im=detail(b,t);
   c.drawImage(im,88,0,259,231,2,13,w-4,h-23);
   c.fillStyle=grad(c,0,13,0,h,'#0a0f0ac7','#15120b00','#23160915','#13130779');c.fillRect(0,0,w,h)
  }
  const on=S.studio7.light;
  if(!light()||!on){
   const cold=grad(c,0,0,w,h,'#001931'+(on?'35':'84'),'#102845'+(on?'0d':'54'),'#0f1217'+(on?'2a':'b2'));
   c.fillStyle=cold;c.fillRect(0,0,w,h)
  }
  if(on){
   const gold=c.createRadialGradient(w*.88,17,7,w*.88,17,w*.77);gold.addColorStop(0,'#ffd680'+(x>990?'36':'1c'));gold.addColorStop(1,'#ffc36f00');c.fillStyle=gold;c.fillRect(0,0,w,h)
  }
  c.restore();c.drawImage(trim(b,w,h),-10,-16);
  if(!showroom)tag(c,b,w,h,targ);
  c.restore()
 }
 return {paint}
})();/* Close viewing keeps the same animal and the same cuticle seed as the rack. */
const handLens=(()=>{
 let part=0,lit=0,neutral=false;
 function open(id=0,turn=0){
  if(!turn)part=0;
  const list=S.list.filter(adult),idx=list.findIndex(q=>q.id===id),n=list.length;
  if(!n)return toast('成虫羽化后就能在这里观察。');
  const at=(Math.max(0,idx)+n+turn)%n,b=list[at],v=spec(b);
  const tab=(i,text)=>`<button aria-pressed="${part===i}" data-port="${i}">${text}</button>`;
  modal('微距观察',`<div class="lx8"><div class="lxview8"><canvas id="close8" width="862" height="780" aria-label="${esc(b.name)} 的微距影像"></canvas>
  <div class="lxnotes8"><span>${pad(at+1)}　/　${pad(n)}</span><button id="lxback8">${neutral?'回到栖木':'切换素底'}</button></div>
  <div class="lxtabs8">${tab(0,'全身')}${tab(1,'头胸')}${tab(2,'鞘翅')}${tab(3,'前足')}${tab(4,'面部')}</div></div>
  <div class="lxinfo8">
  <div class="lxnum8">NO. ${String(b.id).padStart(3,'0')}　·　${esc(b.name)}　${sex(b)}</div>
  <h3>${v.name}</h3><i>${v.latin}</i>
  <div class="lxdetail8"><strong>${b.mm}<small> mm</small></strong><span>${esc(morph(b))}<small>${esc(lineLabel(b))}</small></span></div>
  <p id="lxtip8"></p>
  <div class="lxlight8"><label for="lamp8">侧光角度</label><input id="lamp8" type="range" value="${lit}" min="-1" max="1" step=".5"><button id="le8" aria-label="恢复正面光">复位</button></div>
  <div class="lxmove8"><button aria-label="上一只" onclick="handLens.open(${b.id},-1)">${icon('left')} 上一只</button><button aria-label="下一只" onclick="handLens.open(${b.id},1)">下一只 ${icon('right')}</button></div>
  <div class="lxmore8"><button onclick="focusBug(${b.id})">进入饲育箱</button><button onclick="specimenDeck.open(${b.id})">个体卡 ↗</button></div><div class="lxmore8 lxextra8"><button onclick="profile(${b.id})">查看档案</button><button onclick="measure(${b.id})">同尺对比</button></div>
  </div></div>`,'wide');
  const el=$('close8'),c=el.getContext('2d'),w=el.width,h=el.height,back=document.createElement('canvas');back.width=w;back.height=h;
  const g=back.getContext('2d'),an=beetlePlate.anatomy(c,b);
  const lightbox=()=>{if(neutral){
    let a=g.createRadialGradient(w*.31,h*.23,5,w*.4,h*.35,w*.8);a.addColorStop(0,'#ece4d0');a.addColorStop(.75,'#c6bdac');a.addColorStop(1,'#918875');g.fillStyle=a;g.fillRect(0,0,w,h);
    g.fillStyle='#5942260a';for(let i=1;i<=16000;i++)g.fillRect((i*349.71)%w,(i*31.28*i)%h,1.6,.9);
   }else{
    const img=habitat(b),scale=h/img.height;g.drawImage(img,(w-img.width*scale)/2,0,img.width*scale,h);
    const a=g.createRadialGradient(w*.46,h*.41,92,w*.5,h*.4,w*.74);a.addColorStop(0,'#16140406');a.addColorStop(.6,'#040d0750');a.addColorStop(1,'#081008d8');g.fillStyle=a;g.fillRect(0,0,w,h)
   }
  };
  const front=b.sp==='diver'&&b.sex==='M'?'看看前足末端的圆盘。它的轮廓和中、后足差别很大。':
   an.thin?'顺着细长的前足，能看到胫节上的短毛和末端成对的小爪。':
   an.big?'前足胫节宽厚，外缘伸出几枚铲状的齿。顺着刺毛往前看，末端的双爪向内弯曲。':
   '沿前足外缘找锯齿，再看看另一侧的刺毛。细小的跗节一节扣着一节，末端有两枚弯爪。';
  const face=an.stag&&b.sex==='M'&&b.sp!=='gold'?'看看大颚内缘朝内生长的刚毛，再找找两颚之间细小的口须。':
   an.felt?'头胸相接处有一圈暖色短毛。转动侧光，沿着额头观察两侧的复眼。':
   '额头两侧是深色的复眼。试试调整侧光角度，观察头部甲面上的细小刻点。';
  const footY=Math.max(12,an.sy+an.th*.38-22);
  const lowFoot=({lady:6,rosalia:7,diver:6,jewel:3,bomb:4,bright:6,sun:4,rose:4,tiger:4})[b.sp]||0;
  const cameras=[[675,0,55],[1110,0,(an.sy+an.th)*.54],[1250,0,(an.top+an.end)*.5],
   [1780,-clamp(an.w+13,25,34),footY+lowFoot],[2050,0,an.y+4]];
  let last=-800,drag=null,cx=0,cy=0,d=0;
  function select(i){
   part=i;drag=null;[d,cx,cy]=cameras[i];el.classList.toggle('magnified',!!i);
   el.parentElement.querySelectorAll('[data-port]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.port===part));
   $('lxtip8').textContent=[v.habit,v.face,v.back,front,face][part]+(i?' 拖动画面可移动视野。':'');
   lightbox();last=-800
  }
  const angle=()=>neutral?0:part?.095:.51;
  el.onpointerdown=e=>{
   if(!part||drag||e.button!==0)return;
   el.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy}
  };
  el.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const sc=w/el.getBoundingClientRect().width*112/d,dx=(e.clientX-drag.x)*sc,dy=(e.clientY-drag.y)*sc;
   const a=angle(),cs=Math.cos(a),sn=Math.sin(a);
   cx=clamp(drag.cx-dx*cs-dy*sn,-46,46);cy=clamp(drag.cy-dy*cs+dx*sn,6,105);
   last=-800
  };
  el.onlostpointercapture=el.onpointercancel=()=>drag=null;
  const frame=ms=>{
   if($('close8')!==el||!$('modal').open)return;
   requestAnimationFrame(frame);
   if(last>=0&&(part>=3||reduceMotion||ms-last<158)||document.hidden)return;last=ms;
   const fine=part>=3,hi=fine&&el.clientWidth>490;
   const t=reduceMotion||fine?0:ms*.00044;
   c.drawImage(back,0,0);c.save();c.translate(w*.5,h*.48);c.rotate(angle());
   c.translate(-cx*d/112,(56-cy)*d/112);
   const im=beetlePlate(b,t,'',lit,hi?1344:896);
   c.shadowOffsetX=10+lit*12;c.shadowOffsetY=15;c.shadowBlur=neutral?18:22;c.shadowColor=neutral?'#39291286':'#110a02eb';c.drawImage(im,-d/2,-d/2,d,d);
   c.shadowBlur=3;c.shadowOffsetY=4;c.shadowOffsetX=1;c.shadowColor='#100600ad';c.drawImage(im,-d/2,-d/2,d,d);c.restore();
  };
  el.parentElement.querySelectorAll('[data-port]').forEach(x=>x.onclick=()=>select(+x.dataset.port));
  $('lxback8').onclick=e=>{neutral=!neutral;e.currentTarget.textContent=neutral?'回到栖木':'切换素底';lightbox();last=-800};
  $('lamp8').oninput=e=>{lit=+e.currentTarget.value;last=-800};$('le8').onclick=()=>{$('lamp8').value=lit=0;last=-800};
  select(part);requestAnimationFrame(frame);
 }
 return {open}
})();
