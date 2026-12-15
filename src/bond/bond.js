// One positive encounter per game day. Disturbance lasts only through the current
// half-day. No clock timers, photos, HTML, or physiology are persisted here.
const bond13=(()=>{
 const cues=['air','shade','scent'], names={air:'送轻风',shade:'遮一遮',scent:'送食香',feed:'添食',mist:'喷雾',observe:'静观',eco:'生态观察',vent:'通风',tap:'轻敲树皮'};
 const levels=[0,2,4,7],titles=['初识','渐渐熟悉','认得招呼','相处默契'];
 const dayOf=t=>1+Math.floor((t+1)/2);
 const valid=n=>Number.isSafeInteger(n)&&n>=0;
 const n=(x,cap)=>valid(x)?Math.min(x,cap):0;
 const rank=q=>levels.findLastIndex(l=>q.days>=l);
 const wake=(b,d)=>d.peak===(light()?'day':'night');
 function read(b,state){
  const v=b.bond13||{},now=state.time;
  const history=[],dates=new Set();
  if(Array.isArray(v.history))for(const e of v.history.slice(0,24)){
   if(!e||!valid(e.time)||e.time>now||e.time<b.born||typeof e.type!=='string'||!Object.hasOwn(names,e.type)||e.type==='tap'||dates.has(dayOf(e.time)))continue;
   dates.add(dayOf(e.time));history.push({time:e.time,type:e.type})
  }
  history.sort((x,y)=>y.time-x.time);history.length=Math.min(history.length,10);
  const last=history[0]?dayOf(history[0].time):0;
  // A short history must account for every visit. Only a full rolling history
  // can have older entries, and those can only precede the oldest visible day.
  const extra=history.length===10?Math.max(0,dayOf(history[9].time)-dayOf(b.born||0)):0;
  const days=Math.max(history.length,n(v.days,history.length+extra));
  let chain=0;
  while(chain<history.length&&dayOf(history[chain].time)===last-chain)chain++;
  if(chain===10)chain=Math.max(chain,n(v.chain,days));
  return {days,history,when:v.when===now?now:-1,noise:v.when===now?n(v.noise,4):0,
   chain,stamp:v.stamp===now&&typeof v.last==='string'&&Object.hasOwn(names,v.last)?now:-1,
   last:v.stamp===now&&typeof v.last==='string'&&Object.hasOwn(names,v.last)?v.last:''}
 }
 function ensure(b,state=S){return b.bond13=read(b,state)}
 function lastDay(q){return q.history.length?dayOf(q.history[0].time):0}
 function label(b){
  if(!b)return '';
  const q=b.bond13;
  if(!q)return titles[0];
  return q.when===S.time&&q.noise>=4?'想静一静':titles[rank(q)]||titles[0]
 }
 function favorite(b){
  const d=habits12.describe(b);
  if(d.spot==='food'||d.name==='贪吃')return 'scent';
  if(d.spot==='bark'||['胆小','谨慎','孤僻'].includes(d.name))return 'shade';
  return d.spot==='edge'||['机敏','好动'].includes(d.name)?'air':cues[(b.id+n(b.jaw,100)+n(b.variant,100))%3]
 }
 const calm=b=>b.energy>=25&&!heat(b);
 // Logging a cue and reading an animation plan are intentionally separate.
 function meet(b,type){
  if(!b||get(b.id)!==b||typeof type!=='string'||!Object.hasOwn(names,type))return false;
  const q=ensure(b),time=S.time,today=dayOf(time),last=lastDay(q);
  const signal=cues.includes(type)||type==='tap';
  if(signal&&!adult(b))return false;
  if(signal&&q.noise>=4)return false;
  if(signal){q.noise=Math.min(4,q.noise+(type==='tap'?2:1));q.when=time}
  const gentle=!signal||type===favorite(b)&&calm(b)&&(type!=='scent'||b.food>0);
  const credit=q.noise<4&&gentle&&today!==last;
  if(!signal&&!credit&&q.last===type&&q.stamp===time)return false;
  q.last=type;q.stamp=time;
  if(credit){
   q.chain=last===today-1?q.chain+1:1;
   q.days++;q.history.unshift({time,type});q.history.length=Math.min(q.history.length,10);
   if(q.days===1||levels.includes(q.days)){
    const txt=q.days===1?'第一次记下温和的相处。':'累计相伴 '+q.days+' 天。';
    memories12.record(b,'observe',txt+'这一次是「'+names[type]+'」。',{title:'相伴 · '+titles[rank(q)]})
   }
  }
  save();return credit
 }
 function adapt(b,type,plan){
  if(!b||!adult(b)||!plan||!cues.includes(type)&&type!=='tap')return plan;
  const q=read(b,S),d=habits12.describe(b),stage=rank(q);
  const response=(stance,title,reason,spot,pace)=>({...plan,stance,title,reason,spot,pace});
  if(q.noise>=4)return response('rest','暂避动静','连续的动静让它收起了足。等下个早晚再接近它吧。','bark',.55);
  if(!calm(b)||type==='scent'&&!b.food||!stage||type==='tap')return plan;
  if(type!==favorite(b)){
   if(stage>=2&&['谨慎','胆小','孤僻'].includes(d.name)&&plan.stance==='walk'&&plan.spot==='bark')
    return response('sniff','留在原处','它稍稍后仰，又慢慢伸出了触角。',d.spot,.69);
   return plan
  }
  if(type==='scent'&&plan.stance==='eat')return {...plan,title:'熟悉的食香',reason:'闻到熟悉的气味，它探到食碟边安心取食。'};
  if(stage===1)return response('sniff','试着靠近','它认得这点动静，伸出触角探了探。',type==='scent'?'food':d.spot,d.pace*.84);
  if(type==='shade')return stage===2?response('sniff','探出阴影','阴影落下，它慢慢把触角探向箱子中央。','center',.8):
   response('groom','荫下梳须','熟悉的影子掠过，它安然梳理起触角。','bark',.79);
  if(type==='scent')return response('sniff',stage===2?'循香而来':'熟门熟路',stage===2?'它转向常放食物的地方。':'它径直走向老位置，用触角轻点碟沿。','food',stage===2?1:1.19);
  return stage===2?response('sniff','迎风探路','它迎向熟悉的风，慢慢抬起触角。','center',d.pace):
   response('walk','绕箱迎风','风一掠过，它就沿着熟悉的箱沿小跑一段。','edge',1.28)
 }
 function open(id){
  const b=get(id);if(!b)return;
  const owner=S;
  modal('相处手记',`<section id="bn13Page">
    <div class="bn13Hero"><div class="bn13Face"><canvas width="448" height="448" id="bn13Portrait"></canvas></div>
    <div><small>NO. ${pad(id)}　·　${esc(spec(b).name)}　${sex(b)}</small>
      <h3>${esc(b.name)} <span id="bn13Level"></span></h3>
      <div id="bn13Summary"></div>
      <div class="bn13Track">${levels.map((l,i)=>`<b>${titles[i]}<small>${l?l+' 天':'入册'}</small></b>`).join('')}</div>
    </div></div>
    <section class="bn13Visits">
     <div class="bn13Purpose"><strong id="bn13Aim"></strong><span id="bn13Next"></span></div>
     <p id="bn13Hint"></p>
     <div id="bn13Controls"><button id="bn13Quiet">静候 3 秒</button>${adult(b)?cues.map(k=>`<button data-bond="${k}">${names[k]}</button>`).join(''):''}</div>
     <div class="bn13Timer" hidden><i></i></div><div id="bn13Reply" role="status"></div>
    </section>
    <div class="bn13Line"><b>相伴日历</b><small>最近十个游戏日</small></div>
    <div id="bn13Days"></div><small id="bn13Legend"></small>
    <details><summary>它记得哪些事？</summary><p>每天第一次安静观察、照料或合意的招呼算一个相伴日。错过一天不会减去已积累的天数。两次早晚之间，送风、遮光或食香各算一次刺激，轻敲算两次。累积四次就需要安静，到下个早晚自然恢复。休息中照料照常有效，暂不增加相伴日。</p><p>熟悉后，它会试着靠近。四天后能认出喜欢的招呼，七天后出现更放松的动作。活力和箱温也会影响反应。手记只记录相处，不额外消耗食物或活力。</p></details>
    <div class="bn13Foot"><button id="bn13History">生命履历</button><button id="bn13Return">返回饲育室</button></div>
  </section>`);
  const root=$('bn13Page'),canvas=$('bn13Portrait'),c=canvas.getContext('2d'),quiet=$('bn13Quiet');
  const meter=root.querySelector('.bn13Timer'),fill=meter.querySelector('i');
  const alive=()=>root.isConnected&&$('modal').open&&owner===S&&get(id)===b;
  const reply=$('bn13Reply');
  let target=0,stamp=0,progress=0,phase=0,pose='rest',until=0;
  function refresh(){
   const q=read(b,S),d=habits12.describe(b),tier=rank(q),key=favorite(b);
   const now=dayOf(S.time),today=lastDay(q)===now,blocked=q.noise>=4;
   $('bn13Level').textContent=label(b);
   $('bn13Summary').textContent='相伴 '+q.days+' 天　·　'+(today?(q.chain>1?'连访 '+q.chain+' 天':'今天已记下'):q.days&&lastDay(q)===now-1?'昨天也来过':'今天还没记下');
   root.querySelectorAll('.bn13Track b').forEach((el,i)=>el.classList.toggle('known',i<=tier));
   $('bn13Aim').textContent=blocked?'让它静一静':adult(b)?d.name+' · '+d.habit:'安静守候 · '+labelStage();
   $('bn13Next').textContent=blocked?(light()?'今晚恢复':'明早恢复'):tier===3?'默契已达成':'再相伴 '+(levels[tier+1]-q.days)+' 天';
   $('bn13Hint').textContent=blocked?'它需要休息。等下个早晚再试。':!adult(b)?'隔着箱壁安静看看它，等它慢慢长大。':q.noise>=3?'它开始有些不安了，再打一次招呼就会收足静伏。':!calm(b)?'现在它更需要休息，安静观察就好。':key==='scent'&&!b.food?'食碟已经空了，先去添食吧。':(wake(b,d)?'现在是它喜欢活动的时段。':'现在它偏爱安静。')+'它喜欢「'+names[key]+(today?'」。':'」，也可以静候三秒。');
   quiet.disabled=blocked||today;
   quiet.textContent=blocked?'休息中':today?'今日已记':'静候 3 秒';
   $('bn13Days').innerHTML=Array.from({length:Math.min(10,now)},(_,i)=>{
    const at=Math.max(1,now-9)+i,e=q.history.find(v=>dayOf(v.time)===at);
    return `<button type="button" data-day="${at}" ${e?'':'disabled'} aria-label="第 ${at} 天 ${e?names[e.type]:'无记录'}">${at}</button>`
   }).join('');
   const describe=e=>'第 '+dayOf(e.time)+' 天 · '+(e.time%2?'早':'晚')+'　'+names[e.type];
   const info=$('bn13Legend');
   info.textContent=q.history.length?describe(q.history[0])+'　·　点亮的日期可回看':'每天点亮一格，换个早晚再来看看它。';
   $('bn13Days').onclick=e=>{
    const stamp=q.history.find(v=>dayOf(v.time)===Number(e.target.dataset.day));
    if(stamp)info.textContent=describe(stamp)
   };
   root.querySelectorAll('[data-bond]').forEach(btn=>{btn.disabled=blocked;btn.classList.toggle('prefer',btn.dataset.bond===key)});
   if(!reply.textContent)reply.textContent=blocked?'恢复后再来打招呼。不打扰也是一种相伴。':today?'今天的相处已经记下，再次互动只观察反应。':'静候时请留在这页，切换标签页会暂停。'
  }
  function labelStage(){return labels[ticks(b)]}
  function cancel(){target=0;progress=0;meter.hidden=true;quiet.removeAttribute('aria-busy')}
  quiet.onclick=()=>{
   if(!alive()||target||quiet.disabled)return;
   target=3000;stamp=performance.now();quiet.setAttribute('aria-busy','true');
   meter.hidden=false;fill.style.width='0';quiet.textContent='静候中';reply.textContent='不惊动它，等一等……'
  };
  for(const btn of root.querySelectorAll('[data-bond]'))btn.onclick=()=>{
   if(!alive())return;
   cancel();
   const type=btn.dataset.bond,added=meet(b,type),act=adapt(b,type,habits12.react(b,type));
   pose=act.stance;until=performance.now()+4100;
   reply.textContent=act.title+' · '+act.reason+(added?' 今天的相处记下了。':'');
   refresh()
  };
  $('bn13History').onclick=()=>memories12.open(id);
  $('bn13Return').onclick=()=>closeBox();
  function frame(t){
   if(!alive())return;
   if(!document.hidden&&target){
    progress+=Math.min(120,Math.max(0,t-stamp));fill.style.width=Math.min(100,progress/30)+'%';
    if(progress>=target){
     cancel();const added=meet(b,'observe');
     reply.textContent=added?'记下这一刻。下个游戏日再来相伴吧。':'今天已记下。';refresh()
    }
   }
   stamp=t;
   const stance=t<until?pose:'rest';
   const step=reduceMotion?1:Math.floor(t/(stance==='rest'?185:104))+1;
   if(step!==phase||frame.stance!==stance){
    c.clearRect(0,0,448,448);c.imageSmoothingQuality='high';
    c.drawImage(adult(b)?beetlePlate.frame(b,step%10,stance,0,448):sprite(b,0),0,0,448,448);
    phase=step;frame.stance=stance
   }
   requestAnimationFrame(frame)
  }
  refresh();requestAnimationFrame(frame)
 }
 return {ensure,meet,adapt,open,label}
})();
