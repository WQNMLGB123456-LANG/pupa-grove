// Fungi grove. All coordinates are in the field's logical 460 × 212 frame.
const wildLog=(()=>{
 const {sin,cos,hypot,floor,round,max,min,abs,PI}=Math,tau=2*PI;
 const axis=x=>110+.00038*(x-230)**2-3*sin(x*.031);
 const rim=(x,s)=>axis(x)+s*(65+2*sin(x*.08)+3*cos(.049*x));
 let grove,inner;
 function surface(){
   const el=document.createElement('canvas');el.width=920;el.height=424;
   const c=el.getContext('2d');c.scale(2,2);return c
 }
 function wash(c,x,y,r,tint){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,tint);g.addColorStop(1,tint.slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function oval(c,x,y,w,h,k,a=0){
   c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=k;c.fill()
 }
 function stroke(c,k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function sketch(){
   let seed=51;
   const R=(a=1)=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*a;
   const choose=arr=>arr[floor(R(arr.length))];
   const c=surface();
   function grad(y,v,colors){return stops(c.createLinearGradient(0,y,0,v),colors)}
   function moss(x,y,w,h,pal){
     for(let i=0;i<44;i++){
       const u=R(2)-1,v=R(2)-1;if(u*u+v*v>1)continue;
       oval(c,x+u*w,y+v*h,1+R(w*.29),.6+R(h*.31),pal[min(pal.length-1,floor((1-v)*(pal.length-1)*.5+R(1.2)))],u*.28)
     }
   }
   function leaf(x,y,a,h,b,k,hue){
     c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);
     c.quadraticCurveTo(-b,-h*.43,0,-h);c.quadraticCurveTo(b,-h*.52,0,0);c.fillStyle=k;c.fill();
     c.beginPath();c.moveTo(0,0);c.lineTo(0,-h*.92);stroke(c,hue,.45);c.restore()
   }
   function fern(x,y,d,s){
     const px=t=>x+d*s*(.35*t+.45*t*t),py=t=>y-d*(1.47*t-.84*t*t);
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*s*.175,y-d*.735,px(1),py(1));stroke(c,'#7eb986',1);
     for(let t=.07;t<1;t+=.083){
       const a=s*(.21+t*1.57);
       for(const u of [-1,1])leaf(px(t),py(t),a+u*(.92-t*.39),d*(.34-t*.28),d*(.082-t*.058),u===s?'#117067':'#30976d','#a5d578ba')
     }
   }
   // Mist, slanted shafts of light, distant trunks and hanging vines.
   c.fillStyle=grad(0,190,['#113e4f','#257679','#0c4a4e','#0a292e','#031b21']);c.fillRect(0,0,460,212);
   wash(c,249,16,160,'#77fdcece');wash(c,260,16,66,'#edffaf94');
   for(let row=0;row<3;row++){
     for(let i=0;i<20;i++){
       const x=R(480),a=R(.5)-.25,width=1+R(6+row*5);
       c.save();c.translate(x,-5);c.rotate(a);c.fillStyle=['#1d636646','#07495261','#072f4279'][row];c.fillRect(0,-20,width,190);
       c.beginPath();c.moveTo(width*.5,R(90)+10);c.lineTo(R(90)-50,-10);stroke(c,c.fillStyle,width*.45);c.restore()
     }
     for(let i=0;i<24;i++)moss(R(460),42+R(30),22,13,['#0c4655aa','#115556af','#348781aa'])
   }
   for(let i=0;i<12;i++){
     const x=163+R(170),w=R(16)+1;c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x-30,57);c.lineTo(x-48-w,57);c.fillStyle='#e2ffba1a';c.fill()
   }
   for(let i=0;i<140;i++){
     const x=R(460),y=R(56);oval(c,x,y,.2+R(2),.3+R(2),'#bdfdd73c')
   }
   for(let i=0;i<65;i++){
     const x=R(210),u=R()<.5?x:460-x;
     moss(u,R(26)-x*.12-7,12+R(17),11,['#03262f','#0a393e','#09625a','#146e5e'])
   }
   for(const x of [33,57,78,90,96,129,142,358,377,383,412,422,439]){
     const d=R(26)+13;
     c.beginPath();c.moveTo(x,-3);c.quadraticCurveTo(x+4,d*.45,x-2,d);stroke(c,'#0d433b',1);
     for(let v=6;v<d;v+=4)leaf(x+2-v/d*3,v,(R()<.5?1:-1)*2.4,4+R(6),2+R(2),'#196252','#5ec08b')
   }
   // Fallen trunk with broken, interlocking strips of bark.
   for(let i=0;i<40;i++)moss(R(430),64,24,15,['#07252e','#133e3c','#20664d','#4e8953']);
   for(const s of [-1,1]){
     c.beginPath();
     for(let x=-2;x<=418;x+=2)c.lineTo(x,rim(x,s)+s*(R(2)+1));
     c.lineTo(418,116);c.lineTo(-2,116);c.fillStyle='#1f1822';c.fill()
   }
   c.lineCap='round';
   for(let v=-72;v<73;v+=5+R(3)){
     let x=-55;
     while(x<417){
       const len=16+R(47),y=v+R(4),z=min(x+len,418),h=4+R(4);
       const pt=t=>axis(t)+y+sin(t*.11+y)*1.15+cos(t*.059-v)*2;
       c.beginPath();
       for(let i=x;i<z;i+=2)c.lineTo(i,pt(i)+R(1));
       c.lineTo(z,pt(z));c.lineTo(z-R(6),pt(z)+h);
       for(let i=z-6;i>x;i-=2)c.lineTo(i,pt(i)+h+R(2));
       c.closePath();
       c.fillStyle=choose(['#533032','#6c3831','#754131','#83452f','#653133','#784232','#774033','#93543a']);c.fill();
       stroke(c,'#29111b9a',.95);
       for(let n=0;n<5;n++){
         c.beginPath();const off=R(h+1),o=x+R(6);
         for(let i=o;i<z-R(8);i+=3)c.lineTo(i,pt(i)+off+R(1));
         stroke(c,n%2?'#f8b97844':'#270e1882',R(.85)+.3)
       }
       x=z-R(3);if(z===418)break
     }
   }
   c.save();c.beginPath();
   for(let x=0;x<=418;x+=2)c.lineTo(x,rim(x,-1)-4);
   for(let x=418;x>=0;x-=2)c.lineTo(x,rim(x,1)+4);
   c.closePath();c.clip();c.fillStyle=grad(42,181,['#16192880','#fa9c5723','#ba5f2520','#1e0d2490','#030c1eea']);c.fillRect(0,32,430,166);
   for(let i=0;i<14;i++){
     const x=R(420),y=axis(x)+R(118)-59;
     for(let z=5;z>0;z--){
       oval(c,x+z*.65,y+cos(z),z*2.63,z*1.13,z%2?'#1e101c9b':'#ab583877',sin(x)*.12)
     }
   }
   for(let i=0;i<2700;i++)oval(c,R(424),R(150)+42,.29+R(1),.25+R(.52),R()<.4?'#f1a44f63':'#170d1c6e',-.3+R(.6));
   c.restore();
   // Elliptical end grain, dark fissures and ragged bark.
   for(let i=0;i<3;i++)oval(c,414,119,46-i*4,68-i*5,['#1e1320','#644032','#b77d4d'][i],-.05);
   for(let i=0;i<47;i++){
     const d=36-i*.76;
     c.beginPath();
     for(let a=0;a<=tau+.05;a+=.07){
       const b=d+.5*sin(4*a+i*.04)+.25*cos(7*a+i*.19)+.18*R();
       c.lineTo(412+cos(a)*b,116+sin(a)*b*1.58)
     }
     stroke(c,choose(['#582629ae','#4d231e8a','#f7cb868f','#fabb7266']),.48+R(.79))
   }
   for(let i=0;i<11;i++){
     const a=R(tau),u=3+R(24),o=sin(a)*1.58,j=cos(a);
     c.beginPath();c.moveTo(413+35*j,116+35*o);c.lineTo(412+u*j+1,115+u*o);c.lineTo(413+28*j-1,117+28*o);c.fillStyle='#31141ecd';c.fill()
   }
   wash(c,426,165,95,'#0a131ed4');
   const mat=['#09382f','#1a553c','#438047','#7aa248','#b2cb5d'];
   for(let i=0;i<108;i++){
     const x=R(435),y=rim(x,-1)-3+R(5);moss(x,y,8+R(10),3+R(7),mat);
     if(R()<.4)leaf(x,y,R(1.5)-.75,6+R(8),3.7,'#469646','#c0e478')
   }
   for(let i=0;i<100;i++){
     const x=R(480),y=rim(x,1)+2+R(36);
     moss(x,y,17,12,['#011d23','#023234','#08504b','#147551','#5f9c45'])
   }
   // Bioluminescent agarics, translucent gills, speckled domes.
   function mushroom(x,y,w,h,lean,warm=false){
     c.save();c.translate(x,y);c.rotate(lean);
     const halo=warm?'#ffab3666':'#0cfcc978';
     wash(c,0,-h,w*2.7,halo);
     c.beginPath();c.moveTo(-w*.20,2);c.quadraticCurveTo(w*.06,-h*.6,-w*.07,-h);c.lineTo(w*.12,-h);c.quadraticCurveTo(w*.09,-h*.5,w*.23,0);
     c.fillStyle=grad(-h,0,warm?['#fff5ae','#b16632','#38191a']:['#eafffd','#31e1cd','#115760']);c.fill();
     oval(c,0,-h,w,w*.24,warm?'#ffde8a':'#aeffef');
     for(let n=-6;n<=6;n++){
       c.beginPath();c.moveTo(.4,-h+w*.21);c.lineTo(n*w*.16,-h-w*.04);stroke(c,warm?'#c3662c':'#28b0a2',.45)
     }
     c.beginPath();c.moveTo(-w,-h);
     c.bezierCurveTo(-w*.75,-h-w*.95,w*.53,-h-w*1.12,w,-h);c.quadraticCurveTo(0,-h-w*.09,-w,-h);
     c.fillStyle=grad(-h-w*.74,-h,warm?['#ffdf81','#ef7529','#9e3e24']:['#d9fff8','#36e8b8','#008a88']);c.fill();
     stroke(c,warm?'#fff3a7':'#b8ffcd',.77);
     for(let n=0;n<14;n++){
       const u=R(1.49)-.76;oval(c,w*u,-h-w*(.1+R(.48)*(1-u*u)),.22+R(w*.049),.21+R(w*.031),'#fffce6c9')
     }
     wash(c,0,-h,w*1.39,halo);c.restore()
   }
   for(const m of [[185,44,7,16,.21],[174,44,5,10,-.44],[303,52,8,14,.25,1],[313,53,4,9,.18,1],[341,60,18,36,-.16],[353,63,12,24,.34],[362,65,7,16,.74],[96,49,12,23,-.36,1],[88,54,7,11,-.64,1],[28,76,21,33,.43],[18,94,14,31,-.04],[21,98,9,13,.56],[384,188,25,47,.31],[405,187,17,32,.72],[378,194,12,26,-.36],[421,189,10,13,.38],[57,201,13,31,-.34,1],[65,201,9,23,.25,1],[256,192,9,16,.29],[249,192,5,11,-.4]])mushroom(...m);
   for(let i=0;i<29;i++){
     const x=R(480);fern(x,214+R(23),16+R(42),R()<.5?1:-1)
   }
   for(const [x,y,d,s] of [[-11,199,82,1],[23,195,54,-1],[452,199,74,-1],[476,186,58,-1],[320,214,33,1]])fern(x,y,d,s);
   for(let i=0;i<76;i++){
     const x=R(480);leaf(x,217,R(2)-1,10+R(22),5+R(9),choose(['#0a252b','#06443f','#105645','#0c3736']),'#428462')
   }
   grove=c.canvas;
   const u=surface();u.fillStyle=stops(u.createLinearGradient(0,50,0,185),['#f6c079','#d2884b','#9e502d']);u.fillRect(0,0,460,212);
   for(let i=0;i<1100;i++){
     const x=R(460),y=R(205);u.beginPath();u.moveTo(x,y);u.lineTo(x+R(26),y+R(3)-2);
     stroke(u,R()<.5?'#ffe2a947':'#701c1c4a',.35+R(.69))
   }
   inner=u.canvas
 }
 // The cut-away layer is scratched with a real destination-out brush. A continuous
 // frontier follows the tunnel, so isolated taps cannot teleport to its end.
 function cut(w,x,y,d){
   const c=w.cover;c.beginPath();c.arc(x,y,d,0,tau);c.fill();
   for(let n=0;n<5;n++){
     const a=2.4*n+x*5.31;c.beginPath();c.arc(x+d*cos(a),y+d*sin(a),1.2,0,tau);c.fill()
   }
 }
 function report(r){
   const w=r.log,p=w.route[w.front],left=max(0,Math.ceil(100*(1-w.cost/w.max)));
   r.status='蛀道 '+floor(p.d/w.len*100)+'% · 刷力 '+left+'%';
   r.button=w.assists<2?'辨认虫迹 · '+(2-w.assists):'';
   if(!w.front||w.cost===0)r.hint='从'+(w.s>0?'左':'右')+'侧金环起刷，跟着前方的金色木屑往'+(w.s>0?'右':'左')+'走。';
   else if(w.far)r.hint='偏离了蛀道！松开手，回到金环处继续。';
   else if(w.travel<1&&w.taps>1)r.hint='反复点按很费刷力，按住后沿金环方向拖动。';
   else if(w.cost>=w.max*.75)r.hint='剩余刷力不多了，贴着木屑走。';
   else r.hint=p.d>w.len*.78?'木屑越来越密。就在前面！':'刷出了新鲜木屑，跟着金环转弯。'
 }
 function init(r){
   if(!grove)sketch();
   if(r.preview)return;
   const s=rand(2)?1:-1,x0=s>0?54+rand(25):350-rand(25),L=247+rand(26),n=5+rand(2);
   const nodes=[],route=[];let v=rand(2)?1:-1;
   for(let i=0;i<=n;i++){nodes.push(v*(10+rand(22)));if(rand(6)||!i)v*=-1}
   for(let i=0;i<=L;i++){
     const idx=i/L*n,k=min(floor(idx),n-1),u=.5-.5*cos((idx-k)*PI);
     const x=x0+i*s,y=axis(x)+nodes[k]*(1-u)+nodes[k+1]*u;
     route.push({x,y,d:i?route[i-1].d+hypot(1,route[i-1].y-y):0})
   }
   const bed=surface(),cover=surface(),len=route[L].d;
   const w=r.log={route,s,front:0,cost:0,len,max:len*(hasGear('brush')?2.08:1.52),assists:0,travel:50,bed:bed.canvas,cover,dust:[],ptr:null,last:null,found:null};
   bed.drawImage(inner,0,0,460,212);bed.lineCap='round';bed.lineJoin='round';
   bed.beginPath();for(const p of route)bed.lineTo(p.x,p.y);
   for(const [k,d] of [['#ffdf944a',22],['#782c1c',16],['#412021',13],['#1c1620',9]])stroke(bed,k,d);
   for(let i=0;i<L;i+=2){
     const p=route[i],a=6.72*i,d=4+2*sin(i);oval(bed,p.x+cos(a)*d,p.y+sin(a)*d,.9,.55,'#c6883e',a)
   }
   const end=route[L];
   oval(bed,end.x,end.y,27,24,'#763820');oval(bed,end.x,end.y,25,22,'#2c191c');
   cover.drawImage(grove,0,0,460,212);cover.beginPath();
   for(let x=24;x<=374;x+=2)cover.lineTo(x,axis(x)-53);
   for(let x=374;x>=24;x-=2)cover.lineTo(x,axis(x)+53);
   cover.closePath();cover.clip();cover.globalCompositeOperation='destination-out';
   cover.fillStyle='black';cut(w,x0,route[0].y,19);
   while(route[w.front].d<13)w.front++;
   report(r)
 }
 function arrive(r,t){
   const w=r.log;
   w.found=t;w.last=w.ptr=null;r.button='';
   const p=w.route.at(-1);cut(w,p.x,p.y,27);
   r.status='追踪完成';r.hint='甲虫从蛀道里探出了头！';
   const cost=w.cost/w.len;
   w.rank=min(2-w.assists,cost<=1.08?2:cost<=1.32?1:0)
 }
 function brush(r,x,y,t,step){
   const w=r.log,a=w.route;
   const gap=p=>hypot(p.x-x,p.y-y);
   // Follow the connected channel only. The brush radius includes small finger drift.
   const distance=gap(a[w.front]);
   if(distance<=23){
     while(w.front<a.length-1&&gap(a[w.front+1])<=20)w.front++;
   }
   w.far=distance>23;
   w.cost+=step*(w.far?1.8:1);
   cut(w,x,y,w.far?13:18);
   if(!w.dust.length||t-w.dust.at(-1).t>20){
     w.dust.push({x,y,t});if(w.dust.length>20)w.dust.shift()
   }
   if(w.front===a.length-1)return arrive(r,t);
   report(r);
   if(w.cost>w.max){
     w.ptr=w.last=null;r.status='刷力耗尽';r.button='';
     r.miss('它缩进了朽木深处。下一次可以松开手再沿金环继续，或用「辨认虫迹」帮忙。')
   }
 }
 function inside(x,y){return x>=22&&x<=378&&abs(y-axis(x))<59}
 function down(r,x,y,t){
   const w=r.log;if(!w||r.done||w.found!==null)return;
   if(!inside(x,y)){r.hint='蛀道在树干上，从金环处开始拖动。';return}
   w.taps=w.travel<6?(w.taps||0)+1:0;w.travel=0;
   w.last=w.ptr={x,y};brush(r,x,y,t,w.taps?24:6)
 }
 function move(r,x,y,t){
   const w=r.log;if(!w||r.done||w.found!==null)return;
   const p=w.last;w.ptr=inside(x,y)?{x,y}:null;
   if(!p)return;
   const d=hypot(x-p.x,y-p.y);if(d<.65)return;
   if(!w.ptr){w.last=null;r.hint='刷子离开树干了，松手后可从金环继续。';return}
   w.travel+=d;
   const n=Math.ceil(d/3.5);
   for(let i=1;i<=n&&!r.done&&w.found===null;i++)brush(r,p.x+(x-p.x)*i/n,p.y+(y-p.y)*i/n,t,d/n);
   if(!r.done&&w.found===null)w.last={x,y}
 }
 function up(r,x,y,t,cancel){
   if(!r.log)return;if(!cancel)move(r,x,y,t);r.log.ptr=r.log.last=null
 }
 function action(r,t){
   const w=r.log;if(!w||r.done||w.found!==null||w.assists>=2)return;
   w.ptr=w.last=null;w.travel=50;w.assists++;
   const a=w.route,to=a[w.front].d+w.len*.21;
   while(w.front<a.length-1&&a[w.front].d<to){
     let p=a[++w.front];if(w.front%3===0)cut(w,p.x,p.y,18)
   }
   if(w.front===a.length-1)return arrive(r,t);
   w.far=false;report(r);
   r.hint='已沿着虫迹刷开一段，接着从金环向前。'
 }
 function paintBrush(c,x,y,s,t){
   // Short brass-handled brush sweeps behind the cursor, leaving the clue visible.
   c.save();c.translate(x,y);c.scale(s,1);c.rotate(-.74+.075*sin(t/65));
   c.lineCap='round';c.beginPath();c.moveTo(-13,0);c.lineTo(-52,0);stroke(c,'#201018ab',9);
   stroke(c,'#773920',7);stroke(c,'#ae6029',5);c.beginPath();c.moveTo(-24,-1.5);c.lineTo(-51,-1.5);stroke(c,'#fdc370',1);
   for(let i=-9;i<=9;i++){
     const k=i+9;c.beginPath();c.moveTo(-14,i*.46);c.quadraticCurveTo(-5,i*.65,1+1.7*sin(k*7+t*.02),i*.85);
     stroke(c,['#9b5124','#ebba6b','#ffdfa9','#ffeacb'][k%4],1.3)
   }
   c.fillStyle=stops(c.createLinearGradient(-19,-5,-19,5),['#905222','#f4bb56','#fff7c3','#d79748','#9c4313']);
   c.fillRect(-23,-5,11,10);c.fillStyle='#653716';c.fillRect(-21,-5,.65,10);c.fillRect(-14,-5,.65,10);c.restore()
 }
 function draw(c,t,r){
   const w=r.log;
   if(r.preview||!w){
     c.drawImage(grove,0,0,460,212);
     wildBug(c,r.b||r.sp,220,107,81,.94,t)
   }else{
     const path=w.route,p=path[w.front],end=path.at(-1),wave=sin(t*.006),got=w.found!==null;
     c.drawImage(w.bed,0,0,460,212);
     if(!got&&p.d>w.len-36)wildBug(c,r.b||r.sp,end.x,end.y,42,w.s*.86,t);
     c.drawImage(w.cover.canvas,0,0,460,212);
     for(const d of w.dust){
       const a=(t-d.t)/380;if(a<0||a>=1)continue;
       c.globalAlpha=1-a;
       for(let n=0;n<4;n++)oval(c,d.x+cos(n*11+d.t)*(18+a*18),d.y+sin(n+d.x)*10-a*(39+n)+35*a*a,1.65,.74,n%2?'#e8a350':'#ffcc76',n+4*a);
       c.globalAlpha=1
     }
     if(got){
       const q=min(1,max(0,(t-w.found)/790));
       const z=1-(1-q)**3;
       wash(c,end.x,end.y,35+z*32,'#ffda7372');
       wildBug(c,r.b||r.sp,end.x,end.y,42+z*28,w.s*.86,t);
       if(q===1&&!r.done)r.win(w.rank,'循着木屑找到了树皮下的甲虫。剩余刷力 '+max(0,Math.ceil((1-w.cost/w.max)*100))+'%，辨认虫迹 '+w.assists+' 次。');
       return
     }
     // Frass leads just beyond the brush edge, revealing the next turn.
     for(let i=w.front;i<path.length&&path[i].d-p.d<49;i++){
       const h=path[i],d=h.d-p.d;if(d<8)continue;
       const x=h.x+cos(i*2.4)*4,y=h.y+sin(i*1.67)*4;
       c.globalAlpha=min(1,(49-d)*.042);
       oval(c,x,y,2.2,1.2,'#682b15',i);
       oval(c,x,y-.36,1.79,.82,i%3?'#ffcf53':'#ffefac',i);
       if(i%5===2)wash(c,x,y,6,'#ffb521a8');
       if(abs(d-(t*.044)%52)<2.5)oval(c,x,y,1.45,1.2,'#ffffdc',i);
       c.globalAlpha=1
     }
     const next=path[min(w.front+7,path.length-1)];
     if(w.ptr){
       const {x,y}=w.ptr;c.save();c.beginPath();c.arc(x,y,18,0,tau);c.setLineDash([3,3]);
       stroke(c,w.far&&w.last?'#ff8455':'#ffffe3bc',1.25);c.restore();
       if(w.last)paintBrush(c,x,y,w.s,t)
     }
     c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(next.y-p.y,next.x-p.x));
     wash(c,0,0,27,'#ffbc488b');oval(c,0,0,9,9,'#281c1be6');
     c.beginPath();c.arc(0,0,11.5+wave,0,tau);stroke(c,'#5a2e18',3.2);stroke(c,'#ffe38b',1.6);
     c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(-2,-5);c.lineTo(3,0);c.lineTo(-2,5);stroke(c,'#ffef9b',2.5);c.restore();
   }
   for(let i=0;i<43;i++){
     const x=230+219*sin(i*4.7)+6*sin(i+t/1240),y=(i%3?28:184)+20*sin(i*.673+t/1504);
     c.globalAlpha=.48+.4*sin(i*1.92+t/461);wash(c,x,y,7,'#d3ff7890');oval(c,x,y,.91,.79,'#fcffb3')
   }
   c.globalAlpha=1
 }
 return {init,draw,down,move,up,action}
})();
