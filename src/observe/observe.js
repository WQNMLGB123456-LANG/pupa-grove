// Habitat observations. Only a deliberate click / lifted finger adds a sighting.
const observeLens=(()=>{
 const W=1440,H=720,pi=Math.PI,tau=2*pi,wrap=a=>a-Math.floor(a);
 function nightLayer(c,w,j){
  const g=c.createLinearGradient(0,0,860,H);
  if(!w.bright){
   g.addColorStop(0,'#33338549');g.addColorStop(.47,'#173d6930');g.addColorStop(1,'#0e163963')
  }else{
   g.addColorStop(0,w.sky==='高温'?'#ffc64066':'#ffffa328');g.addColorStop(1,'#ffd99b08')
  }
  c.fillStyle=g;c.fillRect(0,0,W,H);
  if(w.season==='冬'||w.sky==='薄雾'){c.fillStyle='#b4ecf829';c.fillRect(0,0,W,H)}
  if(w.season==='秋'){c.fillStyle='#df801921';c.fillRect(0,0,W,H)}
  const edge=c.createRadialGradient(720,360,320,720,360,855);edge.addColorStop(0,'#051a1300');edge.addColorStop(1,'#02161990');c.fillStyle=edge;c.fillRect(0,0,W,H)
 }
 function layer(c,w,j,t){
  c.save();const fog=w.sky==='薄雾',wet=w.sky.includes('雨');
  for(let i=0;i<24;i++){
   let x=wrap(Math.sin(34*i+8)*548+t/97000)*W,y=wrap(Math.sin(24*i)*274.2+t/165000)*H+12*Math.cos(i+t/1080);
   let a=.52+.32*Math.sin(t/680+i*50);
   if(fog){
    let g=c.createRadialGradient(x,y,0,x,y,215);g.addColorStop(0,'#edfff526');g.addColorStop(1,'#c8edff00');c.fillStyle=g;c.fillRect(x-216,y-216,432,432)
   }
   if(!w.bright||j===3){
    c.fillStyle=w.full?'#befffe':'#eeff90';c.shadowBlur=10;c.shadowColor=c.fillStyle;c.globalAlpha=a;c.beginPath();c.arc(x,y,1.5+2*wrap(i*.31),0,tau);c.fill();c.shadowBlur=0
   }
   if(wet){
    c.globalAlpha=.58;c.strokeStyle='#dcfff8';c.lineWidth=1.5;c.beginPath();c.arc(x,y,4,.4,4.45);c.stroke();
    let rise=wrap(i*.248+t/3280);if(rise>.7){c.globalAlpha=(1-rise)*1.5;c.beginPath();c.ellipse(x-35,y+18,58*(rise-.7),22*(rise-.7),0,0,tau);c.stroke()}
   }
   if(w.season==='秋'&&i<10){
    c.save();c.translate(x,wrap(i*.58+t/11000)*H);c.rotate(i+t/2200);c.globalAlpha=.75;c.fillStyle=i%2?'#ffc558':'#c56722';c.beginPath();c.ellipse(0,0,10,4,0,0,tau);c.fill();c.restore()
   }
  }
  c.restore()
 }
 function ring(c,x,y,r,ink,dotted=false,w=2){
  c.save();c.beginPath();c.arc(x,y,r,0,tau);if(dotted)c.setLineDash([12,8]);c.strokeStyle=ink;c.lineWidth=w;c.stroke();c.restore()
 }
 function shadow(c,a,t){
  // A faint silhouette remains in the heat. Moving the loupe over it reveals the insect.
  c.save();c.translate(a.x,a.y);c.rotate(-.32+a.n*.11);
  const g=c.createRadialGradient(0,1,0,0,1,100);g.addColorStop(0,'#031316fa');g.addColorStop(.5,'#081514c2');g.addColorStop(1,'#0f211900');
  c.scale(1,.83);c.fillStyle=g;c.fillRect(-100,-100,200,200);
  c.rotate(Math.sin(t/1700)*.036);c.lineWidth=1.5;
  for(let k=0;k<4;k++){
   c.save();c.rotate(-.85+.48*k);c.translate(-69,3);
   const g=c.createLinearGradient(0,-13,3,14);g.addColorStop(0,'#284729');g.addColorStop(.45,'#5e8138');g.addColorStop(.5,'#91a34c');g.addColorStop(.55,'#416833');g.addColorStop(1,'#132d25');
   c.fillStyle=g;c.beginPath();c.moveTo(-13,0);c.quadraticCurveTo(14,-29,52,2);c.quadraticCurveTo(12,22,-13,0);c.fill();
   c.strokeStyle='#b5c46b99';c.beginPath();c.moveTo(-13,0);c.lineTo(52,2);c.stroke();c.restore()
  }
  c.restore()
 }
 function wood(c,a){
  c.save();c.translate(a.ox,a.oy);c.rotate(.28);
  const grad=c.createLinearGradient(0,-48,0,50);
  ['#392723','#915735','#ad6d35','#573124','#251813'].forEach((k,i)=>grad.addColorStop(i/4,k));
  c.shadowColor='#0a0908db';c.shadowOffsetY=11;c.shadowBlur=16;c.fillStyle=grad;
  c.beginPath();c.roundRect(-93,-48,180,96,17);c.fill();c.shadowBlur=0;c.shadowColor='transparent';
  for(let i=0;i<24;i++){
   const y=-46+i*4;c.beginPath();c.moveTo(-84,y);c.bezierCurveTo(-23,y+14*Math.sin(i),34,y-12*Math.cos(i*.76),78,y);c.strokeStyle=i%3?'#30171085':'#ffbb613f';c.lineWidth=1+i%3;c.stroke()
  }
  for(let i=0;i<6;i++){c.beginPath();c.ellipse(80,0,15-i*2.4,47-i*7.2,0,0,tau);c.fillStyle=i%2?'#c78b47':'#86502d';c.fill()}
  c.restore()
 }
 function draw(c,session,t,pointer){
  const {j,weather:w,spots:selected}=session;
  c.drawImage(seekArt.base(j),0,0,W,H);nightLayer(c,w,j);layer(c,w,j,t);
  for(const a of selected){
   if(a.gone)continue;
   const k=t/1040+a.n*8;
   a.x=a.ox+8*Math.sin(k*.88)*Math.cos(k*.25);a.y=a.oy+5*Math.cos(k);
   a.angle=a.rot+.12*Math.sin(k*.76);
   const {x,y,size,b}=a;
   if(w.sky==='雷雨后'&&j===3&&a.n===4)wood(c,a);
   const hiding=w.sky==='高温'&&!a.known&&a.n%2===0&&j!==2;
   if(hiding)shadow(c,a,t);
   if(a===session.selected||b.founder){
    const gold=b.founder?'#ffc556a1':'#9cfff888';
    const g=c.createRadialGradient(x,y,3,x,y,size*.61);g.addColorStop(0,gold);g.addColorStop(1,'#fff0a500');
    c.fillStyle=g;c.fillRect(x-size,y-size,2*size,2*size)
   }
   if(b.founder){
    c.save();c.fillStyle='#ffdb76';c.shadowBlur=7;c.shadowColor='#ffcf49';
    for(let i=0;i<11;i++){
     const a=t/2870+i*2.4;c.globalAlpha=.75+.23*Math.sin(a*6);
     c.beginPath();c.arc(x+size*(.41+i%3*.064)*Math.cos(a),y+size*.5*Math.sin(a),2.8,0,tau);c.fill()
    }
    c.restore()
   }
   if(hiding)c.globalAlpha=.38;
   if(a!==pointer)wildBug(c,b,x,y,size,a.angle,t*(.38+.12*(a.n%3)));
   c.globalAlpha=1;
   if(a===session.selected)ring(c,x,y,size*.51+7,'#ffdc89',false,3);
   if(session.pulse===a&&t<session.pulseTo){
    let p=wrap(t/930);ring(c,x,y,60+55*p,'#fcffd1',true,3);ring(c,x,y,68+56*p,'#173729bb',true,2)
   }
  }
 }
 function nearest(set,x,y){
  let best=null,dist=Infinity;
  for(const a of set)if(!a.gone){
   const d=Math.hypot(x-a.x,y-a.y);if(d<dist&&d<Math.max(66,a.size*.55)){dist=d;best=a}
  }
  return best
 }
 function zoom(c,p,set,session){
  const z=hasGear('lens')?2.7:1.8,scale=W/Math.max(270,c.canvas.clientWidth);
  const radius=clamp(70*scale,113,167);
  const mx=clamp(p.x,radius+5,W-radius-5),my=clamp(p.y+(p.touch?p.y<260?radius+15:-radius-15:0),radius+5,H-radius-5);
  const a=nearest(set,p.x,p.y);
  const x=a&&p.touch?a.x:clamp(p.x,radius/z,W-radius/z),y=a&&p.touch?a.y:clamp(p.y,radius/z,H-radius/z);
  c.save();c.beginPath();c.arc(mx,my,radius,0,tau);c.clip();
  c.fillStyle='#163225';c.fillRect(mx-radius,my-radius,2*radius,2*radius);
  const source=session.glass;
  c.drawImage(source,x-radius/z,y-radius/z,radius*2/z,radius*2/z,mx-radius,my-radius,2*radius,2*radius);
  if(a){
   const size=a.size*z;
   c.save();c.translate(mx+(a.x-x)*z,my+(a.y-y)*z);c.rotate(a.angle);
   c.drawImage(adult(a.b)?bugHD(a.b,session.t/1000,'walk'):sprite(a.b,session.t/1000,true),-size/2,-size/2,size,size);
   c.restore()
  }
  const g=c.createLinearGradient(mx-radius,my-radius,mx,my);g.addColorStop(0,'#f5ffff4a');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(mx-radius,my-radius,2*radius,2*radius);
  c.restore();ring(c,mx,my,radius,'#122d27',false,11);ring(c,mx,my,radius,'#efd79a',false,4);
  ring(c,mx,my,radius-10,'#ffeecc9b',true,2);
  if(!a){c.strokeStyle='#fffcdb';c.lineWidth=2;c.beginPath();c.moveTo(mx-14,my);c.lineTo(mx+14,my);c.moveTo(mx,my-14);c.lineTo(mx,my+14);c.stroke()}
 }
 function still(el,j,w){
  const c=el.getContext('2d');c.save();c.scale(el.width/W,el.height/H);c.drawImage(seekArt.base(j),0,0,W,H);nightLayer(c,w,j);layer(c,w,j,850);c.restore()
 }
 function mount(el,s,select,off){
  const ctx=el.getContext('2d');let pointer=null,active=null,frame=0,last=-1;
  s.glass=document.createElement('canvas');s.glass.width=W;s.glass.height=H;
  const glassCtx=s.glass.getContext('2d');
  const point=e=>{const rect=el.getBoundingClientRect();return {x:(e.clientX-rect.left)/rect.width*W,y:(e.clientY-rect.top)/rect.height*H,touch:e.pointerType!=='mouse'}};
  el.onpointerdown=e=>{
   if(active!==null||!e.isPrimary||e.button!==0)return;
   active=e.pointerId;el.setPointerCapture(active);pointer=point(e);e.preventDefault()
  };
  el.onpointermove=e=>{if(active===e.pointerId||active===null&&e.pointerType==='mouse')pointer=point(e)};
  el.onpointerup=e=>{
   if(e.pointerId!==active)return;
   const {x,y}=point(e);pointer=null;active=null;select(nearest(s.spots,x,y));e.preventDefault()
  };
  el.onpointercancel=()=>{active=null;pointer=null};el.onpointerleave=()=>{if(active===null)pointer=null};
  el.oncontextmenu=e=>e.preventDefault();
  function tick(t){
   if(!off()||!el.isConnected)return;
   if(!document.hidden&&(last<0||t-last>32)){
    last=s.t=t;
    if(pointer){
     const closest=nearest(s.spots,pointer.x,pointer.y);
     draw(glassCtx,s,t,closest);ctx.drawImage(s.glass,0,0);
     if(closest)wildBug(ctx,closest.b,closest.x,closest.y,closest.size,closest.angle,t*.56);
     zoom(ctx,pointer,s.spots,s)
    }else draw(ctx,s,t,null)
   }
   frame=requestAnimationFrame(tick)
  }
  tick(performance.now());return ()=>cancelAnimationFrame(frame)
 }
 return {mount,still}
})();
