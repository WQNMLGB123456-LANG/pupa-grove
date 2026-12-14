// One trip from one end to the other, in ms. Return stroke is faster from round one.
const sweepTimes=[840,718,632,567,516,475,442,416,392,376,362,348,335];
/*#include src/evade/arrows.js*/
const ringTitles=['双重交锋','封堵退路','闪身反制','挑角翻身','爆发连打'];
const ringStances=['均势','优势','劣势','场边','角力'];
function ringTrial(turn,pos,force){
 const level=Math.min(1,(turn-1)/8),mode=force??(Math.abs(pos)>=70?3:turn%4===2?4:Math.abs(pos)<20?0:pos>0?1:2);
 const slow=sweepTimes[turn-1],fast=Math.round(slow/1.75);
 const t={turn,pos,level,mode,title:ringTitles[mode],stance:ringStances[mode],
   start:performance.now(),step:0,marks:[],points:0,until:0,last:0,
   slow,fast,goal:.39+Math.random()*.22,gold:.107,safe:.216,dir:rand(3),
   period:mode===0?fast*3:Math.round(1500-680*level),grades:[],shownAt:-Infinity};
 if(mode===1)blockGame.init(t);
 if(mode===3)flickGame.init(t);
 if(mode===4)press11.init(t);
 return t
}
function trialEngine(t){return t.mode===1?blockGame:t.mode===3?flickGame:t.mode===4?press11:null}
/*#include src/timing/gauge.js*/
function ringStep(t,now,button){
 const miss=button===-1;
 if(t.step&&now-t.last<65&&!miss)return false;
 if(t.mode===0){
/*#include src/timing/timing.inc*/
 }else if(t.mode===2){
/*#include src/evade/evade.inc*/
 }
 return false
}
function trialMarkup(t){
 const engine=trialEngine(t);if(engine)return engine.markup(t);
 return `<div class="quick q${t.mode}"><div class="qIntro"><strong><i>${t.stance}</i>${t.title}</strong>
 <small>${t.mode===0?'扫过金区时出招':'左右按反向，向上按 ↑'}</small></div>
 <div class="qScreen">
 <div class="qCaption"><b id="qPrompt"></b><span id="qScore"></span></div>
 ${t.mode===0?`<div class="qRail"><div id="qBand"><span></span></div><i id="duelPin"><u></u></i></div>`:'<div class="qSignals"><i></i><i></i><i></i></div>'}
 <div class="qExpiry"><i id="qTime"></i></div></div>
 ${t.mode===2?'<div class="qArrows">'+qArrow.map((a,i)=>`<button data-hit="${i}" title="${qWord[i]}">${a}</button>`).join('')+'</div>':'<button id="duelHit" data-hit="3"></button>'}
 </div>`
}
function trialView(t){
 const engine=trialEngine(t);if(engine){engine.view(t);return}
 const q=$('qPrompt'),v=$('qScore');
 if(t.mode===0){
  const panel=q.closest('.quick'),second=t.step>0;
  panel.classList.toggle('rushing',second);
  panel.querySelector('.qIntro small').textContent=second?'反向冲刺 · 加速 75%':'金区 +9　绿区 +4';
  q.textContent=second?`首击${t.grades[0]} +${t.points}　${t.reverseFromRight?'◀':'▶'} 反冲`:'▶ 起步加速，抓金区';
  v.innerHTML=`<span>单程 </span>${second?t.fast:t.slow} ms`;
  const band=$('qBand');band.style.left=100*(t.goal-t.safe)+'%';band.style.width=200*t.safe+'%';
  band.firstElementChild.style.width=100*t.gold/t.safe+'%';
  $('duelHit').innerHTML=(second?'顶回 2/2':'抢位 1/2')+'<kbd>空格</kbd>'
 }else{
  q.textContent=(t.step+1)+'/3　'+(t.dir===1?'正面压制':'来招向'+qWord[t.dir])+'　'+qArrow[t.dir];
  v.textContent='角力 +'+t.points;
  document.querySelectorAll('.qSignals i').forEach((el,i)=>{
    el.className=i<t.step?t.marks[i]?'hot':'miss':i===t.step?'current':'';
    el.textContent=i<t.step?t.marks[i]?'✓  +6':'×':i===t.step?qArrow[t.dir]:'·'
  })
 }
}
function trialTick(t,now){
 if(document.hidden||t.done)return;
 const engine=trialEngine(t);
 if(engine){engine.tick(t,now);return}
 if(t.mode===0){
  const g=t.shown=gauge(t,now);t.shownAt=now;
  const pin=$('duelPin');
  pin.style.left=100*g.x+'%';
  pin.style.setProperty('--tail',Math.min(86,8+g.velocity*16)+'px');
  pin.style.setProperty('--sweep',g.sign);
  pin.classList.toggle('inGold',Math.abs(g.x-t.goal)<=t.gold);
  if(t.step&&!t.sounded&&now>=t.start){t.sounded=true;ringSound('snap')}
 }
 $('qTime').style.transform='scaleX('+(t.until?clamp((t.until-now)/t.period,0,1):1)+')'
}
/*#include src/motion/sound.js*/
