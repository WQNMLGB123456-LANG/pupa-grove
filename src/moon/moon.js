const moon=(()=>{
 function init(r){
  const y=85+rand(70);
  Object.assign(r,{x:52,y,lx:76,ly:y-26,flight:false,awake:false,fear:0,lastHit:-3000,
   winds:pick([-1,1]),targetY:80+rand(58),wave:[Math.random()*2*pi,Math.random()*2*pi],status:'惊飞 0 / 3',hint:'按住亮灯拖向右侧金网。灯和甲虫之间的光丝断开时，回头接它。'})
 }
 function guide(r,x,y){r.lx=clamp(x,12,447);r.ly=clamp(y,17,200)}
 function down(r,x,y){r.awake=true;r.flight=true;guide(r,x,y)}
 function move(r,x,y){if(r.flight)guide(r,x,y)}
 function up(r){r.flight=false}
 function bat(c,x,y,t,k){
  const f=Math.sin(t/66+k)*6;
  c.save();c.translate(x,y);c.rotate(Math.cos(t/370+k)*.28);
  circle(c,0,0,17,'#d44c533d','#ff9f8e9a',.7);
  for(let s of [-1,1]){
   c.save();c.scale(s,1);c.beginPath();c.moveTo(1,-2);c.quadraticCurveTo(6,-9-f*.46,18,-9-f);
   c.quadraticCurveTo(14,-4,15,3-f*.42);c.quadraticCurveTo(11,0,10,5);c.quadraticCurveTo(6,2,3,7);
   c.lineTo(1,4);c.lineTo(1,-2);c.fillStyle='#2a162b';c.fill();c.strokeStyle='#ed9691';c.lineWidth=.65;c.stroke();c.restore()
  }
  circle(c,0,0,4.5,'#1e1b31');for(let s of [-1,1]){line(c,[[3*s,-2],[4*s,-6],[0,-3]],'#281631',1.7);circle(c,1.6*s,0,.87,'#ff8657')}
  c.restore()
 }
 function draw(c,t,r){
  woodland(c,2,t);
  const {glow,box}=context(c),dt=r.dt/1000;
  const bats=[0,1].map(i=>[173+130*i+Math.sin(t/540+r.wave[i])*12,110+Math.sin(t/(610-i*65)+r.wave[i])*68]);
  const distance=Math.hypot(r.lx-r.x,r.ly-r.y);
  const joined=distance<(hasGear('uv')?172:124);
  if(!r.preview&&r.awake){
   if(joined&&t-r.lastHit>480){
    const f=Math.min(1.95,88/Math.max(distance,1));
    r.x+=dt*(r.lx-r.x)*f;r.y+=dt*(r.ly-r.y)*f;
   }
   r.y=clamp(r.y+dt*(Math.sin(t/1200)*6+9*r.winds),23,195);
   for(let [x,y]of bats)if(t-r.lastHit>1550&&Math.hypot(x-r.x,y-r.y)<23){
    r.lastHit=t;r.fear++;r.x=Math.max(35,r.x-35);
    if(r.fear===3)return r.miss('甲虫受惊飞远了。等蝙蝠掠过，沿上方或下方绕开。')
   }
   if(Math.hypot(r.x-417,r.y-r.targetY)<(hasGear('net')?41:30))return r.win(2-r.fear,'甲虫追着光飞进金网，途中受惊 '+r.fear+' 次。');
   r.status='惊飞 '+r.fear+' / 3　·　'+(r.winds>0?'风向 ↓':'风向 ↑');
   r.hint=t-r.lastHit<530?'蝙蝠惊动了它，稍后再把灯拉近。':!joined?'光丝断开了，移近甲虫再引路。':r.flight?'绕开蝙蝠的红圈，把灯拖到金网里。':'灯会停在原地，再次按住拖动就能移灯。'
  }
  const gy=r.targetY;
  glow(417,gy,58,'#ffe48a87');net(c,417,gy,hasGear('net')?41:30,-.24,true);labelAt(c,416,gy-39,'采集网');
  for(let i=0;i<2;i++)bat(c,...bats[i],t,i);
  if(joined){
   const s=t%830/830;
   c.save();c.setLineDash([3,3]);line(c,[[r.x,r.y],[r.lx,r.ly]],'#fff5b2',1.3);c.restore();
   circle(c,r.x+(r.lx-r.x)*s,r.y+(r.ly-r.y)*s,2,'#fff7ab')
  }
  for(let i=0;i<7;i++)box(r.lx-12+Math.sin(i*6+t/160)*9,155+i*7,5+i,1,'#f6b46785');
  c.save();c.translate(r.lx,r.ly);c.scale(.57,.57);const [a,b]=where(2,0);c.translate(-a,-b);lamp(c,0,true);c.restore();
  glow(r.lx,r.ly,45,'#ffba573b');
  if(!r.awake&&!r.preview)labelAt(c,r.lx,r.ly-28,'拖动灯笼');
  if(t-r.lastHit<1550)circle(c,r.x,r.y,22,'#fa9e8a3b','#ffbd8d');
  wildBug(c,r.b,r.x,r.y+Math.cos(t/104)*1.8,40,Math.atan2(r.lx-r.x,r.y-r.ly),t)
 }
 return {init,down,move,up,draw}
})();
