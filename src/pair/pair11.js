// Two explanatory views use the growth renderer and the same normalized time.
// The exhibition beetles stay outside the player's roster and archive.
const pair11=(()=>{
 const make=(sp,sex,n)=>({...example(sp,sex),id:2201+n,variant:0,mm:SP[sp].base[+(sex==='F')]});
 function tile(){
  const cv=$('pairTile11');if(!cv)return;
  const c=cv.getContext('2d');
  ['herc','giraffe'].forEach((sp,i)=>{
   c.save();c.translate(i*241,0);broodFilm.draw(c,make(sp,'M',i),9,239,240,.64);c.restore()
  })
 }
 function open(id=null){
  const source=id==null?null:get(id)||S.archive?.find(b=>b.id===id);
  let duo=[source?{...source}:make('herc','M',0),make(source?.sp==='giraffe'?'herc':'giraffe','M',1)];
  const events=broodFilm.events;
  modal('羽化对比',`<section class="showMoves11 pair11">
   <div class="moults11">${duo.map((b,n)=>`<div class="molter11">
    <div><select id="pairSp11${n}" aria-label="第${n+1}只甲虫品种">${(source&&n===0?'<option selected value="owned">我的 · '+esc(source.name)+'</option>':'')+Object.keys(SP).map(k=>'<option value="'+k+'"'+((!source||n===1)&&k===b.sp?' selected':'')+'>'+SP[k].name+'</option>').join('')}</select><button id="pairSex11${n}" aria-label="切换第${n+1}只的雌雄">♂</button></div>
    <canvas id="compareWing11${n}" width="856" height="752"></canvas>
    <b id="note11${n}"></b><span id="hint11${n}"></span>
   </div>`).join('')}</div>
   <div class="pairStage11">${events.map((e,n)=>`<button type="button" data-pair11="${n}">${e[2]}</button>`).join('')}</div>
   <div class="seeTime11"><button id="pairPlay11">播放</button><input type="range" id="pairTime11" min="0" max="10000" step="1" aria-label="两只甲虫同步回放"><button id="pairRate11">原速 ×1</button></div>
   <div class="seeBack11"><button id="pairBack11">${source?'回成长影像':'返回分室'}</button><small>两侧同步延时演示，比例随体形调整。点阶段可定格。</small></div>
  </section>`,'wide');
  const play=$('pairPlay11'),bar=$('pairTime11'),rate=$('pairRate11');
  let u=reduceMotion?.56:.108,run=!reduceMotion,slow=false,last=0,prev=-1;
  const tabs=[...document.querySelectorAll('[data-pair11]')];
  function paint(force){
   const n=events.findLastIndex(e=>u>=e[0]);
   duo.forEach((b,i)=>{
    const c=$('compareWing11'+i);
    broodFilm.draw(c.getContext('2d'),b,16.5*u,c.width,c.height,u);
    if(force||prev!==n){
     const [title,hint]=broodFilm.observeMoult(b,u);
     $('note11'+i).textContent=title;$('hint11'+i).textContent=hint;
     const sex=$('pairSex11'+i);
     sex.textContent=b.sex==='M'?'♂':'♀';sex.disabled=$('pairSp11'+i).value==='owned'
    }
   });
   if(force||prev!==n)tabs.forEach((e,j)=>e.setAttribute('aria-pressed',n===j));
   bar.value=Math.round(u*10000);prev=n;
   play.textContent=run?'暂停':u>=1?'重播':'播放'
  }
  function seek(to){u=to;run=false;paint(true)}
  function tick(now){
   if(!bar.isConnected||!$('modal').open)return;
   if(!run||document.hidden)last=0;
   else if(now-last>=48){
    if(last)u=Math.min(1,u+Math.min(now-last,130)*(slow?.5:1)/16500);
    if(u>=1)run=false;
    last=now;paint(false)
   }
   requestAnimationFrame(tick)
  }
  duo.forEach((_,i)=>{
   const change=gender=>{
    const sp=$('pairSp11'+i).value;
    duo[i]=sp==='owned'?{...source}:make(sp,gender,i);
    paint(true)
   };
   $('pairSp11'+i).onchange=()=>change(duo[i].sex);
   $('pairSex11'+i).onclick=()=>change(duo[i].sex==='M'?'F':'M')
  });
  tabs.forEach((e,j)=>e.onclick=()=>seek(events[j][1]));
  bar.oninput=()=>seek(Number(bar.value)/10000);
  play.onclick=()=>{if(u>=1)u=0;run=!run;last=0;paint(false)};
  rate.onclick=()=>{slow=!slow;rate.textContent=slow?'慢放 ×0.5':'原速 ×1'};
  $('pairBack11').onclick=()=>source?broodFilm.open(source.id):wing.menu();
  paint(true);requestAnimationFrame(tick)
 }
 return {open,tile}
})();