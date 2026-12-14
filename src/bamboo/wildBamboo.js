// A floating bridge. Port directions run clockwise from the top.
const wildBamboo=(()=>{
 const {PI,floor,sin,cos,min,max,abs,atan2}=Math,turn=PI/2,tau=2*PI;
 const cols=6,rows=3,d=48,X=110,Y=62,dx=[0,1,0,-1],dy=[-1,0,1,0];
 const x=i=>X+d*(i%cols),y=i=>Y+d*floor(i/cols);
 const rot=(a,n)=>(a+n)%4;
 const quadrant=(a,b)=>a===rot(b,1)?b:a;
 const cost=(p,to)=>(to+4-p.a)%(p.bend?4:2);
 let background,rafts,markers;
 function paths(s){
   const routes=[],stack=[];
   function visit(i,from,seen){
     if(seen&(1<<i))return;
     const p=s.pieces[i],row=floor(i/cols),col=i%cols;
     for(const offset of p.bend?[1,3]:[2]){
       const out=rot(from,offset),a=p.bend?quadrant(from,out):from%2;
       const u=col+dx[out],v=row+dy[out];
       stack.push({i,a});
       if(u===cols&&v===s.end)routes.push(stack.slice());
       else if(u>=0&&u<cols&&v>=0&&v<rows)visit(v*cols+u,rot(out,2),seen|(1<<i));
       stack.pop()
     }
   }
   visit(s.start*cols,3,0);
   return routes
 }
 function cheapest(s){
   let n=Infinity,path;
   for(const a of s.routes){
     const c=a.reduce((sum,p)=>sum+cost(s.pieces[p.i],p.a),0);
     if(c<n){path=a;n=c}
   }
   return {n,path}
 }
 function generate(preview){
   const start=preview?1:rand(3),pieces=Array.from({length:18},()=>({a:rand(4),bend:!!rand(2)}));
   const s={start,pieces,steps:0,helps:0,hover:-1,flash:-1,anim:false};
   const bends=new Set(preview?[1,3,4]:[1+rand(4),rand(6),rand(6),rand(6)]);
   let row=start;
   const route=[];
   for(let col=0;col<cols;col++){
     const target=bends.has(col)?(preview?({1:0,3:2,4:1})[col]:row===1?rand(2)*2:1):row;
     const step=Math.sign(target-row);
     for(;;row+=step){
       const i=row*cols+col,from=!route.length||route.at(-1)%cols!==col?3:step>0?0:2;
       const out=row===target?1:step>0?2:0;
       const p=pieces[i];p.bend=rot(from,2)!==out;
       p.goal=p.bend?quadrant(from,out):from%2;
       route.push(i);
       if(row===target)break
     }
   }
   s.end=row;s.routes=paths(s);
   // Begin with a short lit section. Guarantee a nontrivial, solvable route.
   for(let k=0;k<24;k++){
     for(let z=0;z<route.length;z++){
       const p=pieces[route[z]],m=p.bend?4:2;
       const turns=preview?(z<5?0:z%2+1):!z?0:z===1?1+rand(m-1):rand(m);
       p.a=rot(p.goal,4-turns)
     }
     s.par=cheapest(s).n;
     if(preview||s.par>=5&&s.par<=13)break
   }
   if(!s.par){
     // Disconnect the entry even if an alternative route was made by the spare pieces.
     const q=s.pieces[s.start*cols];q.a=0;s.par=cheapest(s).n
   }
   return s
 }
 function trace(s){
   const lit=new Set(),points=[[53,Y+s.start*d]],steps=[];
   let col=0,row=s.start,from=3;
   while(row>=0&&row<3&&col>=0&&col<6){
     const i=row*6+col,p=s.pieces[i],b=rot(p.a,p.bend?1:2);
     if(lit.has(i)||from!==p.a&&from!==b)break;
     const out=from===p.a?b:p.a;
     lit.add(i);steps.push([i,from,out]);points.push([x(i),y(i)]);
     col+=dx[out];row+=dy[out];from=rot(out,2)
   }
   s.ready=col===6&&row===s.end;
   if(s.ready)points.push([409,Y+s.end*d]);
   s.lit=lit;s.stepsPath=steps;s.points=points;s.front=row>=0&&row<3&&col>=0&&col<6?row*6+col:-1
 }
 function init(r){
   const s=r.bamboo=generate(r.preview);trace(s);
   r.button='帮转一节';r.status='已转 0 步 · '+(s.par+3)+' 步内完美';
   r.hint='沿金光找到断口，点竹节转向。求助会降低评级。'
 }
 function rotate(r,i,t,help=false){
   const s=r.bamboo;if(s.anim||r.done||i<0||i>=18)return;
   const p=s.pieces[i],prev=s.lit.size;
   p.from=angle(p,t);p.at=t;
   p.a=rot(p.a,1);
   if(help)s.helps++;
   s.steps++;s.flash=i;s.at=t;trace(s);
   r.status='已转 '+s.steps+' 步 · '+(s.helps?'求助 '+s.helps+' 次':s.steps>s.par+3?'继续接通':(s.par+3)+' 步内完美');
   if(s.ready){
     r.button='';r.status='竹桥接通';r.hint='甲虫踏上了竹桥，正往竹笼里爬。';
     s.anim=true;s.go=t+190;return
   }
   r.hint=help?'竹节已向正确方向转了一步。沿着金光继续。':
     s.front<0?'金光通向水面了，试试旋转最后一处弯竹。':
     s.lit.size===0?'左岸通路断开了。先接好甲虫面前的一节。':
     s.lit.size>prev?'通路延长了！让金光继续往右边的竹笼走。':
     s.lit.size<prev?'这一转让金光退回去了。再转动试试。':'找一找竹节的两个开口，让缺口对上。'
 }
 function action(r,t){
   const s=r.bamboo;if(s.anim||r.done)return;
   const tile=cheapest(s).path.find(p=>cost(s.pieces[p.i],p.a));
   if(tile)rotate(r,tile.i,t,true)
 }
 function at(u,v){
   const col=floor((u-X)/d+.5),row=floor((v-Y)/d+.5);
   return col>=0&&col<6&&row>=0&&row<3?row*6+col:-1
 }
 function down(r,u,v,t){rotate(r,at(u,v),t)}
 function move(r,u,v,t){r.bamboo.hover=at(u,v)}
 function angle(p,t){
   const a=p.a*turn;
   if(p.at===undefined||t-p.at>=160)return a;
   const q=min(1,max(0,(t-p.at)/160)),delta=(a-p.from+tau*3)%tau;
   return p.from+delta*(1-(1-q)**3)
 }
 function complete(r,s){
   if(s.finished||r.done)return;
   s.finished=true;
   const q=!s.helps&&s.steps<=s.par+3?2:s.helps<2&&s.steps<=s.par+10?1:0;
   r.win(q,'转动 '+s.steps+' 步，'+(s.helps?'求助 '+s.helps+' 次':'独立搭桥')+'，甲虫已钻进竹笼。')
 }
 function make(w,h){
   const el=document.createElement('canvas');el.width=w*2;el.height=h*2;
   const c=el.getContext('2d');c.scale(2,2);return c
 }
 function grad(g,arr){arr.forEach((v,i)=>g.addColorStop(i/(arr.length-1),v));return g}
 function lin(c,a,b,u,v,...colors){return grad(c.createLinearGradient(a,b,u,v),colors)}
 function oval(c,x,y,a,b,k,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fillStyle=k;c.fill()}
 function line(c,x,y,x2,y2,k,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 function halo(c,x,y,r,a,b,col){
   c.save();c.translate(x,y);c.scale(a,b);
   const g=grad(c.createRadialGradient(0,0,0,0,0,r),[col,col.slice(0,7)+'00']);
   c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
 }
 function leaf(c,x,y,a,l,w,col){
   c.save();c.translate(x,y);c.rotate(a);c.beginPath();
   c.moveTo(0,0);c.quadraticCurveTo(l*.25,-w,l,w*.5);c.quadraticCurveTo(l*.42,w*.6,0,0);
   c.fillStyle=col;c.fill();c.restore()
 }
 function grove(){
   const c=make(460,212);
   let seed=15038;
   const R=(s=1)=>s*(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
   const choose=a=>a[floor(R(a.length))];
   const rect=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
   function branch(x,y,a,l,k){
     const u=x+l*cos(a),v=y+l*sin(a);
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)*.5,(y+v)*.5-l*.21,u,v);
     c.lineWidth=max(.35,l*.026);c.strokeStyle=k;c.stroke();
     for(let i=0;i<10;i++){
       const q=.17+R(.84),sx=x+(u-x)*q,sy=y+(v-y)*q-l*.42*q*(1-q);
       leaf(c,sx,sy,a+(i%2?1:-1)*(.18+R(1.3)),l*(.18+R(.46)),l*(.04+R(.125)),k)
     }
   }
   function bamboo(x,y,w,lean,k){
     c.save();c.translate(x,y);c.rotate(lean);
     const far=k===0,close=k===2,dark=far?'#568c7c':close?'#072928':'#163e32';
     const pal=[['#629781','#a0c48e','#86b997','#6e9786'],['#226250','#8eaf52','#467a39','#18553b'],['#13332c','#64853a','#355524','#123935']][k];
     const g=lin(c,-w/2,0,w/2,0,...pal),n=max(14,w*3.2);
     const v=R(n);
     rect(-w/2,-300,w,300,g);
     for(let i=0;i<w*2;i++)rect(R(w)-w/2,-300,R(.35),300,i%2?'#e7f77624':'#0c281922');
     for(let h=-v;h>-280;h-=n+R(9)){
       rect(-w*.59,h,w*1.18,max(.6,w*.17),dark);
       rect(-w*.6,h,w*1.2,max(.45,w*.07),far?'#dcf2ca':'#bbcf78');
       if(R()<.43)branch(0,h,R()<.5?3.05+R(.7):-.52+R(.77),w*3.2+R(20),dark)
     }
     c.restore()
   }
   rect(0,0,460,90,lin(c,0,0,0,90,'#a6d6c0','#edfad1','#82c0a6'));
   for(let i=0;i<109;i++){
     let x=R(460);bamboo(x,67+R(10),.7+R(3),R(.26)-.13,0)
   }
   for(let i=0;i<10;i++)halo(c,R(460),10+R(38),105,1,.4,'#eaffd29e');
   for(let i=0;i<65;i++){
     const x=R(460),h=38+R(16);branch(x,h,3+R(.75),R(23)+13,choose(['#306943','#50804d','#4b9271','#337255']))
   }
   halo(c,286,8,110,1,.57,'#fff8abec');
   for(let i=0;i<18;i++){
     const sx=270+R(120);c.beginPath();c.moveTo(sx,0);c.lineTo(sx+R(16),0);c.lineTo(sx-60,92);c.lineTo(sx-65-R(13),92);c.fillStyle='#fcffbd28';c.fill()
   }
   rect(0,34,460,178,lin(c,0,34,0,212,'#90c8a8','#328276','#166561','#104955','#092c32'));
   halo(c,232,33,186,1,.13,'#ebfbd1b7');
   for(let j=0;j<680;j++){
     const x=R(460),yy=34+R(113),l=.3+R(4);
     rect(x,yy,l,R(28),choose(['#1f4f3436','#dcf5921a','#04423e1a']))
   }
   for(let j=0;j<2200;j++){
     const x=R(460),yy=34+R(183),l=.4+R(11);
     rect(x,yy,l,.18+R(.6),choose(['#c9f5b61c','#2ca69f2d','#16483e4d','#91f5d325']))
   }
   for(let j=0;j<50;j++){
     const x=R(460),yy=R(186)+33;
     oval(c,x,yy,.5+R(3),.27+R(.6),'#c3efe078');
     if(R()<.3)halo(c,x,yy,8,1,.28,'#b5ffc6c9')
   }
   for(let side=0;side<2;side++){
     c.save();if(side){c.translate(460,0);c.scale(-1,1)}
     for(let i=0;i<11;i++){
       const x=R(99),h=38+R(18);bamboo(x,h,3+R(7),R(.6)-.23,1);
       oval(c,x,h,6+R(10),1+R(2),'#18463c')
     }
     for(let i=0;i<13;i++)bamboo(R(35),R(164)+47,4+R(8),R(.4)-.32,1);
     for(let i=0;i<21;i++)branch(R(62),R(23),R(1)-.3,12+R(37),choose(['#143e2f','#3a632c','#5e8834','#659638']));
     for(const [x,w,l] of [[9,17,.13],[21,11,.19],[-7,14,-.10]])bamboo(x,220,w,l,2);
     for(let i=0;i<20;i++){
       const x=R(120),yy=212-x*.16-R(10);
       oval(c,x,yy,12+R(10),3+R(16),'#0d342d');
       branch(x,yy,-1+R(2.4),15+R(29),choose(['#0d3027','#244731','#35672b','#628439']))
     }
     for(let i=0;i<15;i++)branch(R(32),14+R(184),R(1.55)-.45,18+R(26),choose(['#0e331e','#193821','#2b541e','#659237']));
     for(let i=0;i<18;i++)branch(R(135),-7,R(1.5),R(27)+15,choose(['#23442d','#133d26','#4d712e','#2f6423']));
     c.restore()
   }
   for(let i=0;i<11;i++){
     const x=80+R(300),yy=188+R(26);
     leaf(c,x,yy,R(3.1),9+R(15),2+R(4),choose(['#b4893d','#99b849','#d9c75d','#6d9734']));
     line(c,x-6,yy+1,x+10,yy+1,'#a7ffdf43',.5)
   }
   halo(c,294,10,96,1,.58,'#fff4bb7c');
   const vignette=grad(c.createRadialGradient(230,104,152,230,104,255),['#061c2100','#071c2033','#0312198f']);
   rect(0,0,460,212,vignette);
   return c.canvas
 }
 function pads(){
   const c=make(460,212);
   for(let i=0;i<18;i++){
     c.save();c.translate(x(i),y(i));
     oval(c,0,3,23.5,23,'#082b2e80');
     oval(c,0,0,22,22,lin(c,0,-22,0,22,'#51775a','#214a39','#123830'));
     oval(c,0,0,21.2,21.2,lin(c,0,-21,0,21,'#275943','#173f37','#143532'));
     for(let j=0;j<25;j++){
       c.rotate(tau/25);
       line(c,0,2,0,20,'#8db57727',j%4?.4:1);
       if(j%3===1)line(c,0,16,2,19,'#6db48733',.46);
     }
     for(let j=0;j<4;j++){
       c.rotate(turn);
       oval(c,20,0,2.25,2.25,'#082b2b');
       oval(c,19.8,-.3,1.4,1.4,'#7c9a66')
     }
     c.restore()
   }
   return c.canvas
 }
 function joint(bend,lit){
   const c=make(60,60);c.translate(30,30);
   const rim=lit?'#874916':'#213919',dark=lit?'#aa6421':'#556b31',light=lit?'#ffe37c':'#cee478';
   c.save();c.lineCap='butt';c.lineJoin='round';
   c.beginPath();c.moveTo(0,-24);c.lineTo(0,0);c.lineTo(bend?24:0,bend?0:24);
   c.strokeStyle='#09251ac4';c.lineWidth=14;c.stroke();c.restore();
   for(const a of [0,bend?turn:PI]){
     c.save();c.rotate(a);
     c.fillStyle=lin(c,-6,0,6,0,dark,light,lit?'#ffe392':'#aecb5c',dark,rim);
     c.fillRect(-6,-24,12,24);
     for(let j=0;j<9;j++)line(c,-4.8+j*1.2,-23,-4.8+j*1.2,-7,j%2===1?'#e0ffb62b':'#44532432',.35);
     for(const v of [-21,-10]){
       line(c,-6.6,v+.55,6.6,v+.55,rim,2);
       line(c,-6.6,v-.33,6.6,v-.33,light,1.35);
       line(c,-6.7,v-.85,2.6,v-.85,'#fff8cdba',.6);
     }
     line(c,-5.8,-23.5,5.8,-23.5,light,.8);
     c.restore()
   }
   oval(c,0,0,7.1,7.1,rim);oval(c,0,0,6.35,6.35,lin(c,-2,-6,1,5,light,dark));
   for(let j=0;j<4;j++){
     line(c,-6,-4+j*.65,6,1+j*.65,j%2===0?'#ac7540':'#f6d689',.82);
     line(c,6,-4+j*.65,-6,1+j*.65,j%2===0?'#8b5e34':'#f0c67f',.82);
   }
   if(lit){
     c.lineWidth=2.1;c.strokeStyle='#fffba6';c.shadowColor='#ffb22d';c.shadowBlur=9;c.lineJoin='round';
     c.beginPath();c.moveTo(0,-24);c.lineTo(0,0);c.lineTo(bend?24:0,bend?0:24);c.stroke();
     oval(c,0,0,2.6,2.6,'#fffeda')
   }
   return c.canvas
 }
 function gate(c,xx,yy,trap,lit,t){
   c.save();c.translate(xx,yy);
   oval(c,0,3,30,25,'#0827278a');
   oval(c,0,0,27,24,'#366230');
   oval(c,0,0,26,23,lin(c,0,-23,0,23,'#b4d669','#789b3f','#436624'));
   for(let k=0;k<20;k++)line(c,0,0,26*cos(k*PI/10),22*sin(k*PI/10),'#eafa9946',.7);
   const a=trap?-1:1;
   line(c,a*19,0,a*33,0,'#27371d',13);
   line(c,a*19,0,a*33,0,lit?'#ffba37':'#86a34a',10);
   line(c,a*19,-2,a*33,-2,lit?'#fff694':'#dfdd7f',2);
   if(trap){
     halo(c,0,-8,44,1,1,'#ffdb62ad');
     c.lineWidth=2.6;c.strokeStyle='#53300e';c.beginPath();c.ellipse(0,-14,11,12,0,0,tau);c.stroke();
     c.strokeStyle='#f7bb56';c.lineWidth=1.1;c.stroke();
     c.beginPath();c.moveTo(-18,-12);c.lineTo(-14,15);c.quadraticCurveTo(0,21,14,15);c.lineTo(18,-12);c.closePath();
     c.fillStyle=lin(c,-17,0,17,0,'#75330e','#e59b3d','#f7bf5c','#c4842f','#68350f');c.fill();c.strokeStyle='#66340d';c.lineWidth=1.4;c.stroke();
     for(let j=-4;j<=4;j++)line(c,j*3.75,-9,j*3.15,15,'#713e18',1.5);
     for(let j=-7;j<16;j+=3.4){
       c.beginPath();c.moveTo(-16+j*.12,j);c.quadraticCurveTo(0,j+6,16-j*.12,j);c.strokeStyle='#ffe19c';c.lineWidth=1;c.stroke()
     }
     oval(c,0,-12,18.7,7.3,'#6b370e');oval(c,0,-12.5,18.2,6.6,'#ffd880');
     oval(c,0,-12.5,15.5,5.1,'#421e12');oval(c,0,-10,11,2,'#9b4c17');
     line(c,-15,6,15,6,'#873912',5);line(c,-15,5.4,15,5.4,'#f65c27',3);
     oval(c,0,6,4,4,'#ffd77d');oval(c,0,6,2.5,2.5,'#b73e0d');
     c.translate(0,-33+sin(t/360)*1.5);c.shadowColor='#483719';c.shadowBlur=5;
     for(let j=0;j<2;j++){
       line(c,-5,-3+j*4,0,1+j*4,'#ffeb91',2);
       line(c,5,-3+j*4,0,1+j*4,'#ffeb91',2)
     }
   }else{
     halo(c,0,0,42,1,.9,'#fff9a580');
     c.beginPath();c.ellipse(0,0,27,24,0,0,tau);c.strokeStyle='#eaf994';c.lineWidth=1;c.stroke()
   }
   c.restore()
 }
 function crawl(c,t,r,s){
   let a=turn,u=53,v=Y+d*s.start,size=45;
   if(s.anim&&t>=s.go){
     const progress=(t-s.go)/155,pts=s.points;
     if(progress>=pts.length-1+1.6)return complete(r,s);
     const idx=min(floor(progress),pts.length-2),q=min(1,progress-idx);
     const [x0,y0]=pts[idx],[x1,y1]=pts[idx+1];
     u=x0+(x1-x0)*q;v=y0+(y1-y0)*q;a=atan2(x1-x0,y0-y1);
     if(q>.7&&idx+2<pts.length){
       const [x2,y2]=pts[idx+2],b=atan2(x2-x1,y1-y2);
       a+=atan2(sin(b-a),cos(b-a))*(q-.7)/.3
     }
     size-=min(1,progress)*12;
     if(progress>pts.length-1){const f=min(1,progress-(pts.length-1));v-=12*f;size*=1-.85*f}
     halo(c,u,v,24,1,1,'#fff186c6')
   }
   c.save();c.shadowColor='#151600bd';c.shadowBlur=5;c.shadowOffsetY=3;
   wildBug(c,r.b,u,v,size,a+.04*sin(t/110),t);c.restore()
 }
 function draw(c,t,r){
   const s=r.bamboo;
   if(!background){
     background=grove();rafts=pads();markers=[joint(false,false),joint(true,false),joint(false,true),joint(true,true)]
   }
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(background,0,0,460,212);
   for(let i=0;i<38;i++){
     const u=228+191*sin(i*8.345+t/26000),v=111+89*cos(i*3.66+t/23000);
     line(c,u,v,u+6+3*sin(i+t/400),v,'#cdffec48',.5)
   }
   c.drawImage(rafts,0,0,460,212);
   for(let i=0;i<18;i++){
     const p=s.pieces[i],lit=s.lit.has(i);
     c.save();c.translate(x(i),y(i));
     if(!r.preview&&!s.anim&&(s.hover===i||i===s.flash&&t-s.at<380)){
       c.beginPath();c.arc(0,0,22,0,tau);c.lineWidth=1.2;c.strokeStyle='#f8e8a7';c.stroke()
     }
     if(lit)halo(c,0,0,24,1,1,'#e7b84269');
     c.rotate(angle(p,t));c.drawImage(markers[(lit?2:0)+(p.bend?1:0)],-30,-30,60,60);c.restore()
   }
   gate(c,53,Y+d*s.start,false,true,t);
   gate(c,407,Y+d*s.end,true,s.ready,t);
   for(let z=0;z<s.stepsPath.length;z++){
     const [i,from,out]=s.stepsPath[z],clock=(t*.003+.43)%1;
     const k=clock<.5?from:out,m=abs(24-clock*48),u=x(i)+dx[k]*m,v=y(i)+dy[k]*m;
     halo(c,u,v,8,1,1,'#ffea65d9');oval(c,u,v,1.7,1.7,'#fffed5')
   }
   for(let j=0;j<19;j++){
     const u=230+206*cos(j*3.69+t/14250),v=108+96*sin(j*3.2+t/4700);
     c.globalAlpha=.35+.3*sin(j*23+t/710);halo(c,u,v,5,1,1,'#feff91c7');oval(c,u,v,.8,.8,'#fffc9b')
   }
   c.globalAlpha=1;
   crawl(c,t,r,s);c.restore()
 }
 return {init,draw,down,move,action}
})();
