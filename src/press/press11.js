// A separate timed contest. The first real press starts the clock and counts.
// Keep the score relative to the timer, independent of display refresh rate.
const press11=(()=>{
 const ids=['pushLeft11','pushRight11'];
 function init(t){
  t.period=Math.round(2400-(t.turn-1)*40);
  t.press={count:0,goal:10+Math.floor((t.turn-1)/4),power:0,extra:0,lastSide:1,over:false};
 }
 function markup(t){
  return `<div class="quick q4" id="pushGame11">
   <div class="qIntro"><strong><i>角力</i>爆发连打</strong><small>首击开始计时 · 连按 ${t.press.goal} 次满力</small></div>
   <div class="qScreen"><div class="pushRead"><strong id="pushCount11">0 <small>击</small></strong><b id="qPrompt"></b><span id="qScore"></span></div>
   <div class="pushScale11" aria-hidden="true">${Array.from({length:t.press.goal},()=>'<i></i>').join('')}</div>
   <div class="qExpiry"><i id="qTime"></i></div></div>
   <div class="pushPad11">${ids.map((name,i)=>`<button id="${name}" class="palm11" type="button" aria-label="${i?'右':'左'}侧连打"><kbd>${i?'J':'F'}</kbd>连打</button>`).join('')}<small>连按空格、F / J 或点任一侧</small></div>
  </div>`
 }
 function down(t,e){
  const p=t.press,now=performance.now();let side;
  if(e.type==='keydown'){
    if(!['KeyF','KeyJ','Space','Enter','NumpadEnter'].includes(e.code))return false;
    if(e.repeat)return true;
    side=e.code==='KeyF'?0:e.code==='KeyJ'?1:1-p.lastSide
  }else {
    if(e.button!==0)return false;
    const btn=e.target.closest('.palm11');if(!btn)return false;
    side=ids.indexOf(btn.id)
  }
  if(p.over||t.done||t.until&&now>=t.until)return true;
  if(!t.step){t.start=now;t.until=now+t.period;t.step=1}
  p.count++;t.last=now;p.lastSide=side;
  p.power=Math.min(1,p.count/p.goal);
  t.points=Math.floor(18*p.power);
  p.extra=Math.min(6,Math.max(0,Math.floor((p.count-p.goal)/2)));
  ringSound('tap',Math.min(7,Math.floor(p.power*7)));
  const pad=$(ids[side]);
  if(pad&&!reduceMotion){
    pad.getAnimations().forEach(a=>a.cancel());
    pad.animate([{transform:'scale(.91)',filter:'brightness(1.6)'},{transform:'scale(1)',filter:'brightness(1)'}],135)
  }
  show(t,now,true);return true
 }
 function show(t,now,redraw){
   const p=t.press,zone=$('pushGame11');if(!zone)return;
   const left=!t.step?1:clamp((t.until-now)/t.period,0,1);
   $('qTime').style.transform='scaleX('+left+')';
   const lead=!t.step?'准备':left<.25?'冲刺':'剩余',txt=lead+' '+(Math.ceil(left*t.period/100)/10).toFixed(1)+' 秒';
   if($('qPrompt').textContent!==txt)$('qPrompt').textContent=txt;
   zone.classList.toggle('rush11',left<.25);
   if(!redraw)return;
   $('pushCount11').innerHTML=p.count+' <small>击</small>';
   $('qScore').textContent='角力 +'+t.points+(p.extra?' · 追推 +'+p.extra:'');
   zone.classList.toggle('full11',p.power>=1);
   zone.querySelectorAll('.pushScale11 i').forEach((el,i)=>el.classList.toggle('lit',i<p.count));
   if(p.power>=1)zone.querySelector('.qIntro small').textContent=p.extra>=6?'满力！追推已达 6 格':'满力！多打两下多推 1 格'
 }
 function stop(t){if(t.press.over)return;t.press.over=true;t.marks=[t.points]}
 return {init,markup,down,tick:show,view:t=>show(t,performance.now(),true),up:()=>false,move:()=>false,stop}
})();