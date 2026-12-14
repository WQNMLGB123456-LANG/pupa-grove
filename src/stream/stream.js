const stream=(()=>{
 const shore=[7,13,21,27],all=Array.from({length:35},(_,i)=>i).filter(i=>i%7>0&&i%7<6||shore.includes(i));
 const ns=Object.fromEntries(all.map(i=>[i,[i+1,i-1,i+7,i-7].filter(n=>all.includes(n)&&abs(i%7-n%7)<=1)]));
 function path(p,walls){
  const todo=[[p]],visited=new Set([p]);
  for(let k=0;k<todo.length;k++){
   const a=todo[k],u=a.at(-1);if(shore.includes(u))return a;
   for(const n of ns[u])if(!walls.has(n)&&!visited.has(n)){visited.add(n);todo.push([...a,n])}
  }return []
 }
 function solve(p,walls,depth=0){
  const trail=path(p,walls);if(!trail.length)return [];
  if(shore.includes(p)||depth===4)return null;
  for(let n of trail.slice(1,-1)){
   const block=new Set(walls).add(n),route=path(p,block);
   if(!route.length)return [n];
   if(shore.includes(route[1]))continue;
   const ans=solve(route[1],block,depth+1);if(ans)return [n,...ans]
  }
  return null
 }
 const point=i=>[64+(i%7)*55,61+floor(i/7)*31];
 function init(r){
  for(let tries=0;tries<80;tries++){
   r.p=pick([17,17,10,24]);r.rocks=new Set();
   while(r.rocks.size<6) {const n=pick(all);if(n!==r.p&&!shore.includes(n)&&![8,12,22,26].includes(n))r.rocks.add(n)}
   r.solution=solve(r.p,r.rocks);
   if(r.solution&&r.solution.length>=3)break;
   if(tries===79){r.p=17;r.rocks=new Set();r.solution=solve(r.p,r.rocks)}
  }
  r.trail=path(r.p,r.rocks);r.played=[];r.until=0;r.back=0;r.button='提示一步';
  r.hint='金色足迹是它下一步想走的路。点空石架网，把它留在溪中。';r.status='已架网 0 次'
 }
 function action(r,t){
  if(t<r.until)return;
  let ans=solve(r.p,r.rocks);
  if(!ans?.length){r.hint='已经堵不住了。点「重新探索」再来一次。';return}
  r.suggest=ans[0];r.back=1;r.hint='建议在金圈内架网。使用提示后最高可得「出色」。'
 }
 function down(r,x,y,t){
  if(t<r.until)return;
  const n=all.find(i=>{const [a,b]=point(i);return ((x-a)/27)**2+((y-b)/15.5)**2<=1});
  if(n==null||n===r.p||r.rocks.has(n)||shore.includes(n)){
   r.hint='请在没有甲虫、树桩和渔网的灰色石头上架网。';return
  }
  r.suggest=null;r.rocks.add(n);r.played.push(n);r.from=r.p;r.at=t;r.until=t+400;
  r.status='已架网 '+r.played.length+' 次';r.trail=path(r.p,r.rocks);
  if(!r.trail.length){r.victory=true;r.hint='去路全封住了！';return}
  r.p=r.trail[1];r.trail.shift();r.hint=shore.includes(r.p)?'它冲向了岸边。':r.trail.length===2?'它快上岸了！':'小心，它会改走另一条路。'
 }
 function draw(c,t,r){
  woodland(c,1,t);const u=clamp((t-r.at)/400,0,1)||0;
  for(const i of all){
   let [x,y]=point(i),end=shore.includes(i);
   if(end){
    let dir=i%7===0?-1:1;
    circle(c,x,y,12,'#133927e8','#f6da8c',1.4);
    line(c,[[x-3*dir,y-5],[x+3*dir,y],[x-3*dir,y+5]],'#ffdd94',2);continue
   }
   c.save();c.translate(x,y);c.scale(.72,.77);const [a,b]=where(1,i);c.translate(-a,-b);stone(c,i);c.restore();
   if(r.rocks.has(i)){
    if(r.played.includes(i)){
     c.save();c.beginPath();c.ellipse(x,y-2,19,10,0,0,2*pi);c.fillStyle='#703a1ccc';c.fill();c.strokeStyle='#fdbc55';c.lineWidth=2;c.stroke();c.clip();
     for(let a=-24;a<=26;a+=7)for(let s of [-1,1])line(c,[[x+a-9*s,y-13],[x+a+9*s,y+11]],'#ffda8c',1);c.restore()
    }else{
     const {oval,box}=context(c);box(x-12,y-10,25,12,'#523421');
     for(let a=-10;a<13;a+=5)box(x+a,y-10,2,12,'#93603c');
     oval(x,y-11,13,5,'#533822');oval(x,y-11,11,4,'#bc8c4f');oval(x,y-11,7,2,'#74411f');oval(x,y-11,5,1,'#efa956');oval(x-10,y-4,6,3,'#799045')
    }
   }
   if(r.suggest===i)circle(c,x,y,15+Math.sin(t*.01)*2,null,'#ffec7c',2.5)
  }
  if(!r.preview)for(let k=1;k<r.trail.length;k++){
   let [x,y]=point(r.trail[k-1]),[a,b]=point(r.trail[k]);
   for(let n=1;n<=3;n++){
    let q=(n+((t/630)%1))/5;
    circle(c,x+(a-x)*q,y+(b-y)*q,2.1,'#fff5a2','#7c4e1b',.9)
   }
  }
  let [x,y]=point(r.p),[a,b]=point(r.from??r.p);
  if(t<r.until){
   x=a+(x-a)*u;y=b+(y-b)*u-7*Math.sin(u*pi);
   const [px,py]=point(r.played.at(-1));c.save();c.globalAlpha=1-u;circle(c,px,py,15+15*u,null,'#d3fff8',1);c.restore()
  }
  const next=r.trail[1]!=null?point(r.trail[1]):[x+1,y];
  wildBug(c,r.b,x,y-3,38,Math.atan2(next[0]-x,y-next[1]),t);
  if(!r.preview&&t>=r.until){
   if(r.victory)return r.win(Math.min(2-r.back,r.played.length<=3?2:r.played.length<=5?1:0),'架设 '+r.played.length+' 张网，成功堵住了两岸的出口。');
   if(shore.includes(r.p))return r.miss('甲虫跑上了岸。试试封住靠近出口的石头，留意它能否绕路。')
  }
 }
 return {init,down,draw,action}
})();

