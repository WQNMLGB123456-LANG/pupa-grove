// Advantage trial. Both competitors move in lane coordinates from 0 to 1.
const blockGame=(()=>{
 const limit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
 const direction=code=>code==='KeyA'||code==='ArrowLeft'?-1:code==='KeyD'||code==='ArrowRight'?1:0;
 const horn='<svg class="blockHorn" aria-hidden="true" viewBox="0 0 23 44"><path fill="#895324" d="M23 42C6 44-8 16 14 1l-2 12 6-3-6 11 6 1-5 7Z"/><path fill="currentColor" d="M22 40C5 41-6 17 14 1Q9 8 10 15l7-4-7 11 6 1-5 5Q13 35 22 40Z"/><path fill="#fff2b3" d="M16 37Q-4 25 11 4Q1 25 16 37Z"/></svg>';
 const scarab='<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="blockCarapace" x1="0" x2="1" y1="0" y2=".35"><stop stop-color="#0e8ba3"/><stop offset=".4" stop-color="#a0fff6"/><stop offset=".7" stop-color="#00d8d9"/><stop offset="1" stop-color="#036990"/></linearGradient></defs><g stroke="#b0ffef" stroke-linecap="round" stroke-width="1.8" fill="none"><path d="M13 13 7 9 6 5m7 15-8-2-3 2m12 4-7 5-2 6M27 13l6-4 1-4m-7 15 8-2 3 2m-12 4 7 5 2 6"/></g><g fill="url(#blockCarapace)" stroke="#052e33" stroke-width="1.4"><path d="M15 12Q12 9 15 4l3 4h4l3-4q3 5 0 8Z"/><path d="M11 19Q11 9 20 9T29 19Z"/><path d="M11 17Q5 34 20 37L21 17ZM29 17q6 17-9 20V17Z"/></g><path d="M14 21q-2 8 3 11m7-11v4" stroke="#d5fff4" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';
 function init(t){
  const k=limit((t.turn-1)/8);
  t.title='封堵退路';t.period=Math.round(2200-240*k);
  t.block={width:.292-.066*k,phase:Math.random()*Math.PI*2,swerve:Math.random()*Math.PI*2,
   speed:(2.86+1.58*k)*(Math.random()>.5?1:-1),rate:.94+.44*k,
   x:.5,target:.5,hit:false,elapsed:0,held:0,left:false,right:false,pointer:null,done:false};
  return t
 }
 function markup(t){
  return '<div class="quick q1 blockTrial"><div class="qIntro"><strong><i>优势</i>封堵退路</strong>'+
   '<small>拖动金钳，跟住青虫</small><div class="blockKeys"><kbd>A</kbd><kbd>D</kbd> 或 ← → 移动</div></div>'+
   '<div class="qScreen"><div class="qCaption"><b id="qPrompt">按住下方轨道开始</b><span class="blockTimer"></span><span id="qScore">角力 +0</span></div>'+
   '<div class="blockTrack" role="slider" tabindex="0" aria-label="拖动金钳，持续夹住青虫。也可按住 A、D 或左右方向键。" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">'+
   '<div class="blockJaws" style="width:'+t.block.width*100+'%">'+horn+'<i></i>'+horn+'</div><div class="blockBeetle">'+scarab+'</div></div>'+
   '<div class="qExpiry"><i id="qTime"></i></div></div></div>'
 }
 function ui(b){
  if(b.ui)return b.ui;
  const root=document.querySelector('.blockTrial');if(!root)return null;
  const el=s=>root.querySelector(s);
  return b.ui={root,lane:el('.blockTrack'),jaw:el('.blockJaws'),bug:el('.blockBeetle'),prompt:el('#qPrompt'),score:el('#qScore'),clock:el('.blockTimer'),bar:el('#qTime')}
 }
 // A continuous curve through the preview and the scored run. The smaller wave
 // varies the turning points without teleporting the target on a reversal.
 function prey(b,ms){
  const a=b.phase+b.speed*ms*.001;
  return .5+.278*Math.sin(a)+.04*Math.sin(a*2.27+b.swerve)
 }
 function advance(t,now){
  const b=t.block;if(b.done||!t.step)return;
  const end=limit(now-t.start,b.elapsed,t.period);
  // Integrate the path in small increments so low refresh rates don't change
  // scores and moving at the end of a frame cannot rewrite prior contact.
  while(b.elapsed<end){
   const dt=Math.min(12,end-b.elapsed),dx=(+b.right- +b.left)*b.rate*dt*.001;
   const target=prey(b,b.elapsed+dt*.5);
   if(Math.abs(target-b.x-dx*.5)<=b.width*.5)b.held+=dt;
   b.x=limit(b.x+dx,b.width*.5,1-b.width*.5);
   b.elapsed+=dt
  }
  t.points=Math.min(18,Math.floor(18*b.held/(t.period*.8)))
 }
 function paint(t,now){
  const b=t.block;
  const ms=t.step?b.elapsed:Math.max(0,now-t.start),y=prey(b,ms);
  const hit=!!t.step&&Math.abs(b.x-y)<=b.width*.5;
  b.target=y;b.hit=hit;
  const v=ui(b);if(!v||!v.root.isConnected)return;
  const message=b.done?'封堵完成':!t.step?'按住轨道开始':t.points===18?'完美封堵！':hit?'咬住了，继续跟随':b.x>y?'← 向左拦截':'向右拦截 →';
  if(v.prompt.textContent!==message)v.prompt.textContent=message;
  const score='角力 +'+t.points;
  if(v.score.textContent!==score)v.score.textContent=score;
  const label=((t.period-b.elapsed)/1000).toFixed(1)+' 秒';
  if(v.clock.textContent!==label)v.clock.textContent=label;
  v.jaw.style.left=b.x*100+'%';v.bug.style.left=y*100+'%';
  v.lane.setAttribute('aria-valuenow',Math.round(b.x*100));
  v.bug.style.setProperty('--heading',prey(b,ms+18)>y?'90deg':'-90deg');
  v.root.classList.toggle('caught',hit);v.root.classList.toggle('finished',b.done);
  v.bar.style.transform='scaleX('+(1-b.elapsed/t.period)+')';
  if(b.done)v.lane.setAttribute('aria-disabled','true')
 }
 function view(t){paint(t,performance.now())}
 function tick(t,now){advance(t,now);paint(t,now)}
 function aim(b,e){
  const area=ui(b).lane.getBoundingClientRect(),r=b.width/2;
  b.x=limit((e.clientX-area.left)/Math.max(1,area.width),r,1-r)
 }
 function down(t,e){
  const b=t.block,key=direction(e.code);
  if(b.done||t.step&&performance.now()>=t.until)return false;
  if(!key){
   if(e.type!=='pointerdown'||e.button!==0||e.isPrimary===false||!e.target.closest('.blockTrack')||b.pointer!==null)return false;
   b.pointer=e.pointerId;
   const lane=ui(b).lane;
   if(lane.hasPointerCapture!==undefined&&e.pointerId!=null){
    try{lane.setPointerCapture(e.pointerId)}catch{}
   }
  }
  const now=performance.now();
  if(!t.step){
   b.phase+=b.speed*Math.max(0,now-t.start)*.001;
   t.step=1;t.start=now;t.until=now+t.period
  }else advance(t,now);
  if(key)b[key<0?'left':'right']=true;
  else{b.left=b.right=false;aim(b,e)}
  paint(t,now);return true
 }
 function move(t,e){
  const b=t.block;
  if(b.done||b.pointer===null||e.pointerId!==b.pointer)return false;
  advance(t,performance.now());aim(b,e);return true
 }
 function up(t,e){
  const b=t.block,key=direction(e.code);
  if(b.done||!t.step||!key&&(b.pointer===null||e.pointerId!==b.pointer))return false;
  advance(t,performance.now());
  if(key)b[key<0?'left':'right']=false;
  else b.pointer=null;
  return true
 }
 function stop(t){
  const b=t.block;if(b.done||!t.step)return false;
  advance(t,t.until);b.done=true;b.left=b.right=false;t.marks=[t.points];
  const lane=b.ui?.lane;
  if(b.pointer!==null&&lane?.hasPointerCapture(b.pointer))lane.releasePointerCapture(b.pointer);
  b.pointer=null;paint(t,t.until);return true
 }
 return {init,markup,view,tick,down,up,move,stop}
})();
