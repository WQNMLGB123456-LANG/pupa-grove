const runeList=[
 ['#9cf5ff','wind','灵巧 踏风 追击','M4 9h10a3 3 0 1 0-3-3M2 13h17a2 2 0 1 0-2-2M6 17h7a2 2 0 1 1-2 2'],
 ['#a3e6ff','shield','铁壁 磐根 镜甲 守势','M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM12 6v12M7 9l5 3 5-3'],
 ['#ffc46b','spark','先驱 雷霆 后劲 蓄锐','M13 2 5 14h6l-1 8 9-12h-7Z'],
 ['#fd9979','claw','强颚 反扑 破阵','M4 3q-4 12 7 16L8 8Zm16 0q4 12-7 16l3-11ZM12 17v5'],
 ['#98edb0','leaf','健壮 耐劳 韧性 蛰伏','M21 3C11 3 1 6 5 18c12 4 15-4 16-15ZM3 21l13-13M9 15v-5M12 12h5'],
 ['#ff9363','fire','逆鳞 燎原','M10 2c2 7-7 7-6 13q1 6 8 7c9-1 10-9 6-13l-2 4Q17 6 10 2ZM12 13l-2 5 2 3 2-3Z'],
 ['#edbbff','moon','汲取 月蚀','M12 2A10 10 0 1 0 22 13Q10 15 12 2ZM18 2v7M15 6h6'],
 ['#ffe577','star','洞察 鎏金','M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM12 9v6M9 12h6']
];
const runeTone=name=>runeList.find(a=>a[2].split(' ').includes(name))||runeList[7];
function ringRune(name){
 const [color,,,path]=runeTone(name);
 return `<svg class="ringRune" width="20" height="20" viewBox="0 0 30 30" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="${color}"><circle cx="15" cy="15" r="14" fill="#15372f"/><path d="${path}" transform="translate(3,3)" stroke-width="1.85"/></svg>`
}
function fxLine(c,color,w,pts){
 c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.moveTo(...pts[0]);
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.stroke()
}
function fxAura(c,x,y,r,color,power){
 if(power<.01)return;
 const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(.5,color+'80');f.addColorStop(1,color+'00');
 c.save();c.globalAlpha*=power;c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
}
function ringTraitFx(c,x,y,s,size,t,talent,z,front){
 const [col,type]=runeTone(talent),pow=Math.sin(Math.PI*Math.pow(clamp(t,0,1),.74));
 const tau=2*Math.PI;
 c.save();c.translate(x,y);c.scale(s*size/336,size/336);
 c.globalCompositeOperation='lighter';c.globalAlpha=pow*.9;
 if(!front){
  fxAura(c,0,0,222,col,.82);
  for(let j=0;j<3;j++){
   let a=z*3.2+j*tau/3;
   c.strokeStyle=col;c.lineWidth=2+j;c.beginPath();c.ellipse(0,0,149+j*3,122+j*4,z*.29,a,a+1.4);c.stroke()
  }
  for(let j=0;j<18;j++){
   let a=j*tau/18+z*.75,rr=144;
   fxLine(c,col,3,[[Math.cos(a)*rr,Math.sin(a)*rr*.85],[Math.cos(a)*(rr+12),Math.sin(a)*(rr+12)*.85]])
  }
 }else if(type==='shield'){
   for(let j=0;j<3;j++){
     c.lineWidth=j===0?7:2;c.strokeStyle=col;c.beginPath();c.ellipse(50,0,95+j*13,139+j*4,0,-1.3,1.3);c.stroke()
   }
   c.fillStyle=col+'4c';c.fill();for(let j=-2;j<=2;j++)fxAura(c,150-j*j*5,j*38,35,col,.8)
 }else if(type==='claw'){
   for(let j=-1;j<=1;j++){
    let dx=j*31+88;
    fxLine(c,col,12,[[dx+84,-144],[dx,5],[dx-38,120]]);
    fxLine(c,'#fff1c5',3,[[dx+84,-144],[dx,5],[dx-38,120]])
   }
 }else if(type==='wind'){
  for(let j=0;j<8;j++){
    c.beginPath();c.lineWidth=2+j%4;c.strokeStyle=col;c.ellipse(-43,0,212+j*8,53+8*j,-.26,z*6+j*1.6,z*6+j*1.6+1.93);c.stroke()
  }
 }else if(type==='spark'){
  for(let j=0;j<6;j++){
   let angle=j*tau/6+z*.4;
   c.save();c.rotate(angle);const pts=[[87,0],[111,-25],[135,4],[142,-19],[219,Math.sin(j*13+z*25)*49]];
   fxLine(c,col,9,pts);fxLine(c,'#fffde8',3,pts);c.restore()
  }
 }else if(type==='moon'){
  for(let j=0;j<24;j++){
    let u=(j*.198+z*1.5)%1,px=305-264*u,py=81*Math.sin(4*u+j*3);
    fxAura(c,px,py,18,col,.9);fxLine(c,col,2,[[px,py],[px+18,py-11*Math.cos(j*3+u*4)]])
  }
 }else{
  for(let j=0;j<20;j++){
   const u=(t*1.5+j*.157)%1,px=164*Math.sin(4*j+u*.4),py=120-285*u;
   if(type==='leaf'){
    fxLine(c,col,5,[[px-8,py],[px+8,py]]);fxLine(c,col,5,[[px,py-8],[px,py+8]])
   }else if(type==='fire'){
    fxAura(c,px,py,55*(1-u)+14,j%2?col:'#ff4d18',1-u*.67);
    fxLine(c,col,4,[[px,py+18],[px-6,py],[px+6,py-30]])
   }else {
    fxLine(c,col,3,[[px-10,py],[px+10,py]]);fxLine(c,col,4,[[px,py-23],[px,py+23]]);fxAura(c,px,py,29,col,.8)
   }
  }
 }
 c.restore()
}
function drawDuelScene(c,now,g,kind){attack11.draw(c,now,g,kind)}
