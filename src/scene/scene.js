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
 if(adult(b))return living12.sample(b,t);
 const d=b.stage==='egg'?85:grub(b)?[0,82,103,132][ticks(b)]:138;
 return {x:198,y:105,d,ang:grub(b)?-.35:b.stage==='egg'?.3:.52,walk:false}
}
function animate(ms){
 requestAnimationFrame(animate);
 if(studio.room()){studio.paint(ms);return}
 if(document.hidden||ms-lastFrame<42||!cur()||$('modal').open)return;
 lastFrame=ms;const c=$('scene').getContext('2d'),b=cur(),t=ms/1000,z=t-since;
 if(!adult(b)&&typeof broodFilm!=="undefined"){c.setTransform(1,0,0,1,0,0);studio.rotate(c,b,t,1200,636);return}
 c.setTransform(3,0,0,3,0,0);c.imageSmoothingEnabled=true;c.drawImage(habitat(b),0,0,400,212);
 if(adult(b))foodBowl(c,b);
 const frame=pose(b,t),{x,y,d,ang}=frame;
 observation12.overlay(c,frame);
 if(adult(b)&&!reduceMotion)for(let i=0;i<18;i++){
    let X=(i*83+t*1.8)%400,Y=108+Math.cos(t*.44+i*17)*85;
    c.fillStyle=`rgba(255,239,158,${.3+.25*Math.sin(t*1.3+i)})`;c.fillRect(X,Y,i%3?1:1.8,i%3?1:1.8)
 }
 const shine=Math.round(clamp(ptr+Math.sin(ang*2)*.62,-1,1));
 c.save();c.translate(x,y);c.rotate(ang);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
 c.shadowColor='#130d0cbf';c.shadowOffsetX=2;c.shadowOffsetY=8;c.shadowBlur=10;
 c.drawImage(living12.image(b,frame,shine,448),-d/2,-d/2,d,d);c.restore();
 observation12.cue(c,frame);observation12.sync(b,frame);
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
function takePhoto(){
 const b=cur();if(!b)return;
 const page=document.createElement('canvas');page.width=1200;page.height=820;
 const c=page.getContext('2d');c.imageSmoothingEnabled=true;
 c.fillStyle='#f6f0dc';c.fillRect(0,0,1200,820);
 c.drawImage($('scene'),32,32,1136,602);
 c.fillStyle='#1d392d';c.font='bold 35px "Microsoft YaHei"';c.fillText(`${b.name} ${sex(b)}　·　${spec(b).name}`,42,701);
 c.font='italic 26px Georgia';c.fillStyle='#75643e';c.fillText(spec(b).latin,43,744);
 c.textAlign='right';c.font='23px "Microsoft YaHei"';c.fillStyle='#304a3d';c.fillText(`${label(b)}　${adult(b)?b.mm+' mm　'+morph(b):spec(b).sub}`,1156,700,500);
 c.fillText(`甲虫物语 · 林间杯　/　NO. ${pad(b.id)}　/　${now()}`,1156,745,560);
 c.fillStyle='#b5a87b';c.fillRect(44,778,1112,2);
 const a=document.createElement('a');a.href=page.toDataURL('image/png');a.download=`甲虫物语·林间杯_${pad(b.id)}_${b.name}_第${day()}天.png`;a.click();toast('观察照已生成。')
}

