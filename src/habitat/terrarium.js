const forestTiles=['!atlas0!','!atlas1!'].map(str=>{
 const pic=new Image();pic.onload=()=>{if(S){backing.clear();renderRack()}};pic.src='data:image/png;base64,'+str;return pic
});
function forestFloor(b){
 const idx=['rain','rhino','flat','bomb','herc','goliath','saw','jewel'].indexOf(shapeOf(b)),im=forestTiles[idx>>2];
 if(!im||!im.naturalWidth)return null;
 const w=im.naturalWidth/2,h=im.naturalHeight/2;
 const e=document.createElement('canvas');e.width=880;e.height=466;
 const c=e.getContext('2d');
 c.drawImage(im,w*(idx%2)+3,h*((idx>>1)%2)+6,w-6,h-12,0,0,e.width,e.height);
 c.fillStyle=light()?'#ffd4760c':'#09233b25';c.fillRect(0,0,e.width,e.height);
 if(b.hum>81||b.hum<38){c.fillStyle=b.hum>81?'#092c2d33':'#d0a95625';c.fillRect(0,0,e.width,e.height)}
 let tint=c.createRadialGradient(407,238,108,428,226,484);
 tint.addColorStop(0,'#03160900');tint.addColorStop(.6,'#04170818');tint.addColorStop(1,'#04131186');
 c.fillStyle=tint;c.fillRect(0,0,e.width,e.height);return e
}
function foodBowl(c,b){
 c.save();c.translate(308,92);
 const ellipse=(x,y,w,h,col)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=col;c.fill()};
 function shade(x,y,r,colors){
  const g=c.createRadialGradient(x,y,0,0,0,r);
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
 }
 c.shadowColor='#1a0a05b0';c.shadowBlur=15;c.shadowOffsetY=16;c.shadowOffsetX=5;
 ellipse(0,4,22,21,'#241409');c.shadowColor='transparent';
 let g=c.createLinearGradient(-22,0,22,0);
 ['#442011','#784625','#be8448','#6c3919','#3b2413'].forEach((col,i)=>g.addColorStop(i/4,col));
 ellipse(0,2,22,21,g);
 for(let i=0;i<48;i++){let a=i*.127;c.fillStyle='#2e160d5c';c.fillRect(21.5*Math.cos(a),20*Math.sin(a)-1,.3+i%3*.17,4)}
 ellipse(0,0,22,21,shade(-13,-12,24,['#f4dab1','#e2b67b','#b78b55']));
 for(let r of [19.1,20.1,20.8]){c.beginPath();c.ellipse(0,0,r,r-1,0,0,Math.PI*2);c.lineWidth=.4;c.strokeStyle='#814d2748';c.stroke()}
 for(let i=0;i<15;i++){c.rotate(i*.87);c.fillStyle='#703e2d56';c.fillRect(18,0,i%3+2,.38)}
 c.restore();c.save();c.translate(308,92);
 ellipse(0,.1,18,17,shade(4,7,17,['#80552e','#965b29','#492908','#201407']));
 if(spec(b).food==='虫食'){
  for(let i=0;i<Math.ceil(b.food/21);i++){
    c.save();c.rotate(2.39*i);c.translate(6,2);
    ellipse(0,1,3.2,6,'#48271b');ellipse(-.25,0,2.7,5.4,shade(-2,-3,5,['#ffcf80','#c57732','#643519']));c.restore()
  }
 }else if(spec(b).food==='叶食'){
   for(let i=0;i<Math.ceil(b.food/22);i++){
     c.save();c.rotate(i*1.6);ellipse(0,-7,5,8,'#243c17');ellipse(0,-7,4.5,7.8,shade(0,-8,7,['#badf64','#629539','#487625']));c.fillStyle='#ede999';c.fillRect(-.25,-14,.5,15);c.restore()
   }
 }else if(b.food>0){
   const r=6+Math.sqrt(b.food/100)*10;
   ellipse(0,1,r+1,r,'#682606');ellipse(0,-1,r,r*.98,shade(-3,-6,r,['#ffe499','#fdad20','#e46c03','#b94800','#ffae24']));
   ellipse(-r*.32,-r*.54,r*.45,r*.26,'#fff6ce9c');ellipse(-r*.38,-r*.58,r*.24,r*.135,'#fffafa');
   ellipse(r*.34,-r*.58,1.1,.8,'#fffff1d8');ellipse(r*.5,-r*.3,.65,.5,'#fff7e9f2')
 }
 c.restore()
}
function fernEmblem(){
 let sprig='<path d="M202 201Q114 133 23 14" stroke-width="1.5"/>';
 for(let j=0;j<12;j++){
  const a=.06+j*.075,x=23+182*a,y=14+235*a-48*a*a;
  for(let dir of [-1,1]){
   const v=13+Math.sin(a*Math.PI)*31;
   sprig+=`<g transform="translate(${x},${y}) rotate(${dir>0?172-32*a:291+32*a}) scale(${v/50} ${dir*.75})"><path d="M0 0Q15 -15 53 -13Q24 5 0 0Z" fill="#87a871" fill-opacity=".25"/><path d="M0 0L44 -11M13 -3L15 -8M20 -5L31 -3M29 -7L34 -12"/></g>`
  }
 }
 const fern=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g stroke="#aab784" fill="none" stroke-width=".6" opacity=".38">${sprig}</g></svg>`;
 document.documentElement.style.setProperty('--fern','url("data:image/svg+xml,'+encodeURIComponent(fern)+'")');
 const wing=`<path d="M25 19C15 16 12 21 12 29Q12 43 24 47L25 23Z" stroke="#f6d395" stroke-width="1.4" fill="#22483e"/><path d="M15 25Q14 38 22 43M19 24l3 15M16 19L8 14 6 8M13 23L6 21 3 17M12 29L5 32 3 39M15 38L9 41 9 47M21 10Q13 8 17 2L20 6 24 6" fill="none" stroke="#ebbf79" stroke-width="1.6" stroke-linecap="round"/>`;
 return `<svg viewBox="0 0 52 52" aria-hidden="true">${wing}<g transform="translate(52,0) scale(-1,1)">${wing}</g><path d="M15 18Q15 9 26 9Q37 9 37 18Q26 22 15 18Z" fill="#dbad61" stroke="#f8eac0"/><path d="M26 12l3 3-3 3-3-3Z" fill="#16342d"/></svg>`
}
