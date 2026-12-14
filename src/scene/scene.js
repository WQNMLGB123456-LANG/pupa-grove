const backing=new Map(),reduceMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
function habitat(b){let k=b.sp+[adult(b)?'a':['ready','pupa'].includes(b.stage)?'p':'g',light(),[38,57,81,86].filter(v=>b.hum>=v).length].join('.');
 if(backing.has(k))return backing.get(k);
 if(adult(b)){const art=forestFloor(b);if(art){if(backing.size>20)backing.delete(backing.keys().next().value);backing.set(k,art);return art}}
 let e=document.createElement('canvas');e.width=400;e.height=212;
 drawHabitat(e.getContext('2d'),b,light());if(backing.size>=30)backing.delete(backing.keys().next().value);backing.set(k,e);return e
}
let since=0,fx='',lastFrame=0,ptr=0;
const seconds=()=>performance.now()/1000;
function effect(name){fx=name;since=seconds()}
function drawBug(ctx,b,x,y,d,ang,t,walk,sh=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
 const im=adult(b)?(d>500?beetlePlate(b,t,walk,sh,d>1020?1344:896):bugHD(b,t,walk,sh)):sprite(b,t,walk,sh);
 ctx.shadowColor='#170e10bc';ctx.shadowOffsetX=2.5;ctx.shadowOffsetY=8;ctx.shadowBlur=8;
 ctx.drawImage(im,-d/2,-d/2,d,d);ctx.restore()
}
function dish(c,b){
 c.save(); c.translate(308,92);
 function e(x,y,w,h,col){c.fillStyle=col;for(let j=-h;j<=h;j++){let r=Math.round(w*Math.sqrt(1-j*j/(h*h)));c.fillRect(x-r,y+j,2*r+1,1)}}
 e(0,5,24,21,'#2c191678');e(0,2,22,21,'#281b1a');e(0,1,21,20,'#957354');e(0,-1,21,19,'#cead78');e(0,-2,20,18,'#f0da9d');e(0,-2,18,16,'#67503d');e(0,-1,16,14,'#9c7651');
 if(spec(b).food==='虫食'){
   for(let i=0;i<Math.ceil(b.food/21);i++){
     const a=i*2.39,x=Math.round(8*Math.sin(a)),y=Math.round(7*Math.cos(a))-3;
     e(x,y,3,5,'#48271b');e(x,y,2,4,'#ce874d');e(x-1,y-2,1,1,'#ffdb87')
   }
  }else if(spec(b).food==='叶食'&&b.food>0){
   for(let i=0;i<Math.ceil(b.food/22);i++){
      c.save();c.translate(0,-2);c.rotate(i*1.6);e(0,-7,5,8,'#25421e');e(0,-7,4,7,i%2?'#76a748':'#9abb45');e(-2,-9,1,3,'#d4dd7c');c.fillStyle='#e2e790';c.fillRect(0,-14,1,14);c.restore()
   }
 }else if(b.food>0){
   const s=Math.ceil(6+Math.sqrt(b.food/100)*10);
   e(0,-2,s,s-2,'#9c4e27');e(0,-3,s-1,s-3,'#df7c21');e(-1,-4,s-3,s-5,'#ffb735');e(-3,-6,Math.max(3,s-7),Math.max(1,s-9),'#ffd76b');e(-4,-8,3,1,'#fff9c7');e(4,-5,1,1,'#fff4b4')
 }
 c.restore()
}
function pose(b,t){
 const elapsed=t-since,m=b.sp==='bomb'?1.86:b.quirk==='好动'?1.3:b.quirk==='谨慎'?.68:1;
 const sec=reduceMotion?0:elapsed*m*(b.energy<50?.48:1);
 let x=189,y=105,ang=.77,walk=false,d=adult(b)?clamp(145+(b.mm-spec(b).base[+(b.sex==='F')])*1.2,117,159):b.stage==='egg'?85:grub(b)?[0,82,103,132][ticks(b)]:138;
 if(!adult(b))return {x:198,y:105,d,ang:grub(b)?-.35:b.stage==='egg'?.3:.52,walk:false};
 if(b.sp==='bomb')d=110;if(b.sp==='jewel')d=122;
 if(b.sex==='F'&&b.sp!=='bomb')d*=.91;
 if(fx==='tap'){if(elapsed<6.6)return responsePose(elapsed,b,d);effect('');return pose(b,seconds())}
 const eating=fx==='feed'&&elapsed<8;
 if(eating){
   const u=clamp(elapsed/2.3,0,1),f=1-(1-u)**2;
   let goal=288-d*(['rhino','herc'].includes(b.sp)?.16:b.sex==='M'?.22:.3);
   x+=(goal-x)*f;y-=(11+Math.sin(f*Math.PI)*6)*f;ang+=(1.49-ang)*f;walk=u<1;if(!walk)x+=Math.sin(elapsed*6)*1.1
 }else if(light()||heat(b)||wet(b)){
   x=light()?127:167;y=light()?125:110;ang=(wet(b)===-1?-1.62:.88)+Math.sin(sec*.7)*.03;
 }else {
   const T=sec%26;
   const turn=(a,b)=>{let k=clamp((T-a)/(b-a),0,1);return k*k*(3-2*k)};
   ang+=.075*Math.sin(sec*1.53)+Math.PI*(turn(6,9)-turn(18,21))+.24*turn(1,2)-.24*turn(5,8);
   let q=26*turn(1,5)-56*turn(9,16)+30*turn(21,25);
   x+=q;y-=q*.54;walk=(T>1&&T<5)||(T>9&&T<16)||(T>21&&T<25);
   if(walk){ang+=.029*Math.sin(sec*12);x+=Math.sin(sec*13)*.58}
 }
 if(fx==='feed'&&!eating&&elapsed<10){let k=(10-elapsed)/2;x=x*(1-k)+(288-d*(['rhino','herc'].includes(b.sp)?.16:b.sex==='M'?.22:.3))*k;y=y*(1-k)+94*k;ang=ang*(1-k)+1.49*k;walk=true}
 return {x,y,d,ang,walk}
}
function animate(ms){
 requestAnimationFrame(animate);
 if(studio.room()){studio.paint(ms);return}
 if(document.hidden||ms-lastFrame<42||!cur()||$('modal').open)return;
 lastFrame=ms;const c=$('scene').getContext('2d'),b=cur(),t=ms/1000,z=t-since;
 if(!adult(b)&&typeof broodFilm!=="undefined"){c.setTransform(1,0,0,1,0,0);studio.rotate(c,b,t,1200,636);return}
 c.setTransform(3,0,0,3,0,0);c.imageSmoothingEnabled=true;c.drawImage(habitat(b),0,0,400,212);
 if(adult(b))foodBowl(c,b);
 const {x,y,d,ang,walk}=pose(b,t);
 if(fx==='tap'&&z<1.1){c.strokeStyle='rgba(255,247,191,'+(1-z/1.1)+')';c.beginPath();c.arc(tap.x,tap.y,3+z*19,0,2*Math.PI);c.stroke()}
 if(adult(b)&&!reduceMotion)for(let i=0;i<18;i++){
    let X=(i*83+t*1.8)%400,Y=108+Math.cos(t*.44+i*17)*85;
    c.fillStyle=`rgba(255,239,158,${.3+.25*Math.sin(t*1.3+i)})`;c.fillRect(X,Y,i%3?1:1.8,i%3?1:1.8)
 }
 drawBug(c,b,x,y,d,ang,reduceMotion?0:t*(light()&&!walk?.4:1),walk,Math.round(clamp(ptr+Math.sin(ang*2)*.62,-1,1)));
 if(light()&&adult(b)&&!(fx==='feed'&&z<8)){
    const g=c.createRadialGradient(108,112,12,121,116,107);g.addColorStop(0,'#101b18a5');g.addColorStop(1,'#0c271900');c.fillStyle=g;c.fillRect(0,0,240,212)
 }
 if(fx==='mist'&&z<1.5&&!reduceMotion){
    for(let i=0;i<160;i++){
      const xx=(i*73+37*z)%400,yy=(i*31+z*96)%212;
      c.fillStyle=`rgba(222,251,255,${(1-z/1.5)*.86})`;c.fillRect(xx,yy,1,2.8)
    }
 }
 if(b.hum>78||fx==='mist'&&z<5){
    for(let i=0;i<22;i++){let x=(i*87.23)%400,y=(i*43.6)%211;
    c.fillStyle='#b8e8eb53';c.fillRect(x,y,2+i%3,3+i%2);c.fillStyle='#f0fbf4ab';c.fillRect(x,y,1,1)}
 }
}
function showThumb(c,b){
 c.width=300;c.height=178;
 const ctx=c.getContext('2d');if(!adult(b)&&typeof broodFilm!=='undefined'){broodFilm.draw(ctx,b,0,c.width,c.height);return}ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
 ctx.drawImage(habitat(b),0,0,300,178);
 ctx.fillStyle='#08160e44';ctx.fillRect(0,0,300,178);
  drawBug(ctx,b,151,92,adult(b)?b.sp==='bomb'?143:166:grub(b)?145:160,.55,0,false);
}
function measure(id=cur()?.id){
 let b=get(id);if(!b)return;
 if(!adult(b))return weigh(id);
 const adults=S.list.filter(x=>adult(x)&&x!==b).sort((x,y)=>Number(y.sp===b.sp)-Number(x.sp===b.sp));
 let sel=adults[0];
 modal('同尺观察',`<div class="row"><b>${esc(b.name)} · ${b.mm} mm</b><span class="muted">对比</span><div class="grow"><select id="rival" aria-label="选择对照个体">${adults.map(v=>`<option value="${v.id}">${esc(v.name)} · ${spec(v).name} ${sex(v)}</option>`).join('')||'<option>暂无另一只成虫</option>'}</select></div></div><canvas id="compare" width="600" height="335"></canvas><div id="summary" class="center"></div><div class="muted">按记录体长等比例绘制，含颚或角。每大格代表 10 mm，便于比较大小。</div>`);
 function draw(){
  let g=$('compare').getContext('2d');g.clearRect(0,0,600,335);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const scale=280/Math.max(60,Math.ceil(Math.max(b.mm,sel?.mm||0)/10)*10);
  g.fillStyle='#63694d';g.font='13px Consolas';
  for(let i=0;i<300/scale;i++){
    let y=309-i*scale;g.fillRect(32,y,i%10?6:542,1);if(i%10===0)g.fillText(i,10,y+4)
  }
  for(const [i,v] of [b,sel].entries()){
    if(!v)continue;const im=sprite(v), data=im.getContext('2d').getImageData(0,0,112,112).data;
    let lo=111,hi=0;
    for(let j=0;j<112*112;j++)if(data[4*j+3]&&Math.abs(j%112-56)<18){lo=Math.min(lo,Math.floor(j/112));hi=Math.max(hi,Math.floor(j/112))}
    let d=v.mm*scale/(hi+1-lo);g.drawImage(adult(v)?bugHD(v):im,(i===0?176:440)-56*d,309-(hi+1)*d,d*112,d*112)
  }
  $('summary').innerHTML=sel?`${esc(sel.name)} 体长 <b>${sel.mm} mm</b>，${Math.abs(sel.mm-b.mm)<.05?'两只一样长':`比${esc(b.name)}${sel.mm>b.mm?'长':'短'} <b>${round(Math.abs(sel.mm-b.mm))} mm</b>`}。`:`体长 ${b.mm} mm`
 }
 $('rival').onchange=()=>{sel=get(+$('rival').value);draw()};draw()
}
let tap=null;
function explore(b,start,x,y){
 const low=light()||b.energy<48,shy=b.quirk==='谨慎',greedy=b.quirk==='贪吃';
 const msg=low?'它只动了动触角，又安静下来。':shy?'树皮一响，它就掉过头，往反方向躲开了。':greedy?'它没理会动静，径直去看食碟。':b.quirk==='好动'?'它冲了过去，绕了一小圈又往回跑。':'它朝有动静的地方转过身，伸出触角探了探。';
 const pace=shy?-.46:b.quirk==='好动'?.92:.67;
 let dx=greedy?261-start.x:(x-start.x)*pace,dy=greedy?94-start.y:(y-start.y)*pace;
 let tx=low?start.x:clamp(start.x+dx,102,269),ty=low?start.y:clamp(start.y+dy,79,132);
 const ang=Math.atan2(tx-start.x,start.y-ty);
 tap={x,y,start,tx,ty,ang:low?start.ang+.17:ang,fast:b.quirk==='好动'&&!low};
 effect('tap');
 $('doing').textContent=low?'静静休息':shy?'躲避动静':greedy?'检查食碟':'循声探查';
 $('observation').textContent=msg;
 const stamp=since;
 if(!b.seen&&!low){b.seen=true;log(b,msg);save()}
 setTimeout(()=>{if(cur()===b&&since===stamp&&$('doing')){$('doing').textContent=action(b)[0];$('observation').textContent=action(b)[1]}},6330)
}
function responsePose(z,b,d){
 const {tx,ty,start,ang,fast}=tap;
 const ramp=(a,v)=>{let u=clamp((z-a)/(v-a),0,1);return u*u*(3-2*u)};
 const rot=(a,b,f)=>a+f*Math.atan2(Math.sin(b-a),Math.cos(b-a));
 const k=ramp(.55,fast?1.45:2.65),j=ramp(3.6,5.9);
 const bx=light()?127:heat(b)||wet(b)?167:189,by=light()?125:heat(b)||wet(b)?110:105;
 let x=start.x+(tx-start.x)*k,y=start.y+(ty-start.y)*k,a=rot(start.ang,ang,ramp(0,.68));
 x+=(bx-x)*j;y+=(by-y)*j;
 if(fast)a+=Math.PI*2*ramp(1.5,2.7);
 if(Math.hypot(bx-tx,ty-by)>.2)a=rot(a,Math.atan2(bx-tx,ty-by),ramp(2.85,3.6));
 a=rot(a,wet(b)<0?-1.62:.78,ramp(5.9,6.6));
 return {x,y,d,ang:a,walk:!light()&&((k>0&&k<1)||(j>0&&j<1))}
}
function takePhoto(){
 const b=cur();if(!b)return;
 const page=document.createElement('canvas');page.width=1200;page.height=820;
 const c=page.getContext('2d');c.imageSmoothingEnabled=true;
 c.fillStyle='#f6f0dc';c.fillRect(0,0,1200,820);
 c.drawImage($('scene'),32,32,1136,602);
 c.fillStyle='#1d392d';c.font='bold 35px "Microsoft YaHei"';c.fillText(`${b.name} ${sex(b)}　·　${spec(b).name}`,42,701);
 c.font='italic 26px Georgia';c.fillStyle='#75643e';c.fillText(spec(b).latin,43,744);
 c.textAlign='right';c.font='23px "Microsoft YaHei"';c.fillStyle='#304a3d';c.fillText(`${label(b)}　${adult(b)?b.mm+' mm　'+morph(b):spec(b).sub}`,1156,700,500);
 c.fillText(`蛹　/　NO. ${pad(b.id)}　/　${now()}`,1156,745);
 c.fillStyle='#b5a87b';c.fillRect(44,778,1112,2);
 const a=document.createElement('a');a.href=page.toDataURL('image/png');a.download=`蛹_${pad(b.id)}_${b.name}_第${day()}天.png`;a.click();toast('观察照已生成。')
}

