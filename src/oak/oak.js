const oak={
 init(r){Object.assign(r,{progress:0,errors:0,until:0,phase:0,held:false,started:false,crash:0,
  status:'尚未靠近　·　惊动 0 / 3',hint:'它正在吸树汁。按住画面，试着悄悄靠近。'})},
 down(r,x,y,t){
  if(!r.started){r.started=true;r.until=t+1130+rand(260)}
  r.held=true
 },
 up(r){r.held=false},
 draw(c,t,r){
  if(!r.preview&&r.started){
   if(t>=r.until){
    r.phase=(r.phase+1)%3;
    r.until=t+[880+rand(620),hasGear('shoes')?900:540,660+rand(450)][r.phase];r.caught=false;
   }
   if(r.phase===2&&r.held&&!r.caught){
    r.caught=true;r.crash=t;r.errors++;r.progress=Math.max(0,r.progress-.115);
    if(r.errors>=3)return r.miss('它钻进了树缝。触角竖起、金色感叹号出现时就要松手。')
   }
   if(r.held&&!r.phase)r.progress=Math.min(1,r.progress+r.dt/(hasGear('net')?2760:3680));
   r.status='靠近 '+Math.floor(100*r.progress)+'%　·　惊动 '+r.errors+' / 3';
   r.hint=r.caught?'惊动了！松手躲好，等它继续吸汁。':r.phase===1?'触角动了，快松手！':r.phase===2?'屏住呼吸。等它低头再按。':r.held?'它还在吸汁，继续靠近。':'甲虫低头了，按住继续前进。'
  }
  woodland(c,0,t);
  const p=r.progress,f=r.phase,flinch=r.crash?Math.max(0,1-(t-r.crash)/450):0;
  const x=230+Math.sin(t/750)*7+(flinch?Math.sin(t/17)*6*flinch:0),y=102+Math.sin(t/1380)*8-(f===2?7:0);
  const s=65+9*p,theta=.18*Math.sin(t/925)+(f===2?.47:.15);
  c.save();c.translate(x,y);c.rotate(theta);
  if(f)for(let a of [-1,1]){
   const xt=20*a+Math.sin(t/60)*3;
   line(c,[[a*6,-14],[a*11,-26],[xt,-34]],'#40230d',2.5);
   line(c,[[a*6,-14],[a*11,-26],[xt,-34]],'#ffd480',1.1);
   circle(c,xt,-34,1.9,'#fbe5a4')
  }
  wildBug(c,r.b,0,0,s,0,t*.45);c.restore();
  if(r.preview)return;
  const nx=x+114*(1-p),ny=y+79*(1-p);
  net(c,nx,ny,(hasGear('net')?41:31)+10*p,-.48+.14*p,f===0);
  if(f){
   const u=t%500/500;
   c.save();c.globalAlpha=1-u;circle(c,x,y,35+u*20,null,f===1?'#ffc844':'#ff6546',2.5);c.restore();
   labelAt(c,x,y-48,r.caught?'！惊动':f===1?'！松手':'别动','#fff8db',f===1?'#b9530d':'#99382b')
  }else labelAt(c,x,y-46,r.held?'正在靠近':'按住靠近','#ffeec1');
  if(p===1)return r.win(2-r.errors,'兜网贴住了树皮，潜行途中惊动 '+r.errors+' 次。')
 }
};
// Each stone is a vertex. A short exhaustive search checks that the generated ford has a solution.
