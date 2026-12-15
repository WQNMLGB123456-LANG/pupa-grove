// Stored memories are small text records. Growth stages, relatives, final status
// and measured weights are projected from their original save fields at view time.
const memories12=(()=>{
 const groups={grow:'成长',observe:'观察',fight:'赛场',family:'亲缘',note:'手记'};
 const marks={grow:'leaf',observe:'zoom',fight:'trophy',family:'gene',note:'edit'};
 const limit=48;
 const member=id=>get(id)||S.archive.find(b=>b.id===id);
 const valid=(t,state)=>Number.isSafeInteger(t)&&t>=0&&t<=state.time;
 const clean=(s,n)=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n):'';
 const date=t=>1+Math.floor((t+1)/2);
 const byTime=(x,y)=>x.at-y.at;
 const family=b=>b.parents?.filter(Number.isSafeInteger)||[];
 function timestamp(s){
  const match=/^第\s*(\d+)\s*天\s*(07|19):00$/.exec(s);
  return match?(Number(match[1])-1)*2-Number(match[2]==='07'):-1
 }
 // Never infer a precise morning or evening for a medal that only records a day.
 function classify(s){
  if(/^(林间杯|自由相扑)对阵/.test(s))return ['fight',s.includes('林间杯冠军！')?'林间杯夺冠':s.includes('以弱胜强')?'以弱胜强':s.includes('，获胜')?'擂台获胜':'擂台失利'];
  if(/^稀有遭遇 · /.test(s))return ['fight','野外收服'];
  if(/^与.+配对，留下 /.test(s))return ['family','配对成功'];
  if(/^爆种繁育 · /.test(s))return ['family','暮年繁育'];
  if(/^进入暮年/.test(s))return ['grow','步入暮年'];
  if(/^原名「/.test(s))return ['observe','换了新名字'];
  if(/^留下经历「/.test(s))return ['grow','成长印记'];
  if(/^(重点观察的幼虫体重|投入一份精料|选择「.*」培育路线|相扑基础训练)/.test(s))return ['grow','培育记录'];
  if(/^(夜视相机|入夜) · /.test(s))return ['observe','夜间观察'];
  if(/^(它朝有动静|它冲了过去|它没理会动静|树皮一响)/.test(s))return ['observe','回应动静'];
  if(/^(换上了新果冻|补了虫食|补了几片鲜叶|补足了)/.test(s))return ['observe','补给食物'];
  if(/^拍卖成交/.test(s))return ['observe','拍卖成交'];
 }
 function event(kind,text,at,title,state){
  if(typeof kind!=='string'||!Object.hasOwn(groups,kind)||!valid(at,state))return;
  const msg=clean(text,180);
  if(msg)return {kind,at,title:clean(title,22)||groups[kind],text:msg}
 }
 function append(a,e){
  // Keep older milestones when everyday observations or many matches fill the journal.
  a.push(e);
  while(a.length>limit){
   const lasting=v=>v.kind==='note'||/^(首次观察|完成观察簿|栖地观察|相伴 · |林间杯夺冠|暮年繁育)/.test(v.title);
   let i=a.findIndex(v=>v.kind==='observe'&&v.title!=='换了新名字'&&!lasting(v));
   if(i<0)i=a.findIndex(v=>!lasting(v));
   if(i<0)i=a.findIndex(v=>v.kind!=='note');
   a.splice(Math.max(0,i),1)
  }
 }
 function ensure(b,state=S){
  const a=[],old=b.memories12;
  if(Array.isArray(old)){
   for(const e of old.slice(-limit)){
    const safe=e&&event(e.kind,e.text,e.at,e.title,state);
    if(safe)a.push(safe)
   }
  }else if(Array.isArray(b.notes)){
   // A legacy save may only retain the last 55 notes. Do not label one a first.
   for(const note of b.notes.slice(0,55).reverse()){
    const msg=clean(note?.msg,180),what=classify(msg);
    if(!what)continue;
    const e=event(what[0],msg,timestamp(note.date),what[1],state);
    if(e)append(a,e)
   }
  }
  return b.memories12=a.sort(byTime)
 }
 function record(b,kind,text,opts={}){
  if(!b)return false;
  const e=event(kind,text,opts.at??S.time,opts.title,S);if(!e)return false;
  const a=Array.isArray(b.memories12)?b.memories12:ensure(b);
  if(kind==='observe'&&a.some(v=>v.kind===kind&&date(v.at)===date(e.at)&&v.title===e.title&&v.text===e.text))return false;
  if(kind==='note'&&a.filter(v=>v.kind==='note').length>=8)return false;
  append(a,e);return a.includes(e)
 }
 function onLog(b,msg){
  const what=classify(msg);
  if(!what||!b)return;
  if(!Array.isArray(b.memories12)&&b.notes?.[0]?.msg===msg){ensure(b);return}
  record(b,what[0],msg,{title:what[1]})
 }
 function timeline(b,kids){
  const all=ensure(b).slice(),born=b.born;
  const add=(kind,at,title,text,extra={})=>{if(valid(at,S))all.push({kind,at,title,text,...extra})};
  const source=clean(b.source,100)||clean(b.origin,16);
  if(valid(born,S)){
   const start=life.find(k=>b.history7?.[k]===born);
   const first=start?'入册时为'+labels[life.indexOf(start)]:'';
   add('grow',born,b.origin==='自育'?'新卵入册':'初次入册',[source,first].filter(Boolean).join(' · '),{order:-2})
  }
  life.slice(0,ticks(b)+1).forEach((stage,j)=>{
   const at=b.history7?.[stage];
   if(!valid(at,S)||at<born||at===born&&life.find(k=>b.history7?.[k]===at)===stage)return;
   const title=['发现虫卵','孵化','蜕为二龄','蜕为三龄','化蛹','等待羽化','羽化'][j];
   const text=['记录新卵。','进入一龄幼虫期。','进入二龄幼虫期。','进入三龄幼虫期。','进入蛹期。','蛹壳微动，进入待羽化期。',adult(b)?[b.mm+' mm',morph(b)].filter(Boolean).join(' · '):''][j];
   add('grow',at,title,text,{order:-1,stage})
  });
  let peak;
  for(const pair of b.measured||[])if(Array.isArray(pair)&&valid(pair[0],S)&&Number.isFinite(pair[1])&&pair[1]>0&&(!peak||pair[1]>peak[1]))peak=pair;
  if(peak)add('grow',peak[0],'称重记录','已记录的最高体重为 '+Number(peak[1].toFixed(2))+' g。');
  // Show known offspring from previous saves even if the pairing log rolled off.
  const births=new Map();
  for(const kid of kids)if(valid(kid.born,S)&&!all.some(e=>e.kind==='family'&&e.at===kid.born)){
   const names=births.get(kid.born)||[];names.push(kid.name);births.set(kid.born,names)
  }
  for(const [at,names] of births)add('family',at,'子代入册',names.slice(0,4).join('、')+(names.length>4?'等 '+names.length+' 只':''));
  for(const medal of S.medals||[])if(medal.id===b.id&&medal.day<=date(S.time)&&!all.some(e=>e.title==='林间杯夺冠'&&date(e.at)===medal.day))add('fight',Math.min(S.time,(medal.day-1)*2),'林间杯夺冠','第 '+medal.no+' 季 · 荣誉册留名',{dayOnly:true});
  if(!get(b.id)){
   const at=timestamp(b.left);
   if(valid(at,S))add('grow',at,b.why==='自然离世'?'自然离世':'离开饲育室',b.why==='自然离世'?'成虫期 '+b.age+' 天，留存于纪念册。':clean(b.why,90)||'收入纪念册。',{order:1});
  }
  return all.sort((x,y)=>byTime(x,y)||(x.order||0)-(y.order||0)).reverse()
 }
 function open(id,back=0){
  const b=member(id);if(!b)return;
  const kids=[...S.list,...S.archive].filter(v=>family(v).includes(id)),parents=family(b);
  const archived=!get(id),events=timeline(b,kids),adultStage=adult(b),count=b.wins+b.loss;
  const noteCount=events.filter(e=>e.kind==='note').length;
  const temperament=adultStage&&typeof habits12!=='undefined'&&habits12.describe?.(b);
  const name=temperament?.name||b.quirk;
  const subs=[label(b),adultStage?b.mm+' mm':'',adultStage?name:''].filter(Boolean);
  const subText=adultStage?morph(b):spec(b).box;
  const relatives=ids=>ids.map(n=>{
   const q=member(n)||heritage.findLoan(n);
   if(!q)return `<span>#${pad(n)} · 记录已缺失</span>`;
   return `<button data-relative="${n}" title="${esc(q.name)}">${pic(q,30)}<span>${esc(q.name)}${sex(q)}</span></button>`
  }).join('');
  const score=count?b.wins+' 胜 / '+b.loss+' 负':'未出赛';
  const tabs=[['all','全部'],...Object.entries(groups)].filter(([k])=>k==='all'||events.some(e=>e.kind===k));
  const title=back&&member(back)?`<button id="memPrev12">${icon('left')} ${esc(member(back).name)}</button>`:'';
  modal(title+'生命履历',`<article id="memory12">
   <aside class="mbSpine12">
    <div class="mbSheet12">
     <div class="mbHead12"><span>NO. ${String(id).padStart(4,'0')}</span><span>${archived?'纪念册':b.reserve9?'备用架':'在养'}　·　${b.gen?'F'+b.gen:'创始代'}</span></div>
     <div class="mbPortrait12">${adultStage?'<canvas width="448" height="448" id="memPortrait12"></canvas>':pic(b,178)}</div>
     <div class="mbCaption12">
      <h3>${esc(b.name)} <span>${sex(b)}</span></h3>
      <strong>${esc(spec(b).name)}</strong>
      <p>${esc(subs.join(' · '))}</p><em>${esc(subText)}</em>
     </div>
     <dl><div><dt>相扑</dt><dd>${esc(score)}</dd></div><div><dt>冠军</dt><dd>${Number(b.crowns)||0} 次</dd></div><div><dt>在册子代</dt><dd>${kids.length} 只</dd></div></dl>
    </div>
    ${keepsake19.link(b,'memory')}
    <div class="mbLinks12"><button id="memCard12">${icon('deck')}个体卡</button><button id="memProfile12">${icon('book')}档案</button></div>
    ${parents.length||kids.length?`<section class="mbFamily12">${parents.length?`<strong>亲本</strong><div>${relatives(parents)}</div>`:''}${kids.length?`<strong>子代</strong><div>${relatives(kids.slice(0,4).map(x=>x.id))}${kids.length>4?`<button id="memTree12">全部 ${kids.length} 只 ${icon('right')}</button>`:''}</div>`:''}</section>`:''}
   </aside>
   <div class="mbBook12">
    <div class="mbActions12">
     <div><strong>${events.length}</strong> 条回忆</div>
     <button id="memNote12" aria-expanded="false" ${noteCount>=8?'disabled':''}>${icon('edit')} ${noteCount>=8?'手记已满':archived?'写下纪念':'写手记'}</button>
    </div>
    ${temperament?`<div class="mbTemper12"><b>${icon(temperament.peak==='day'?'sun':'moon')}${esc(temperament.habit)}</b><span>${esc(temperament.origin)}</span><p>${esc(temperament.description)}</p></div>`:''}
    <form id="memWrite12" hidden>
     <label for="memText12">给 ${esc(b.name)} 的手记　·　${noteCount+1} / 8</label>
     <textarea id="memText12" maxlength="80" rows="2" placeholder="${archived?'哪一刻让你最想念它？':'今天的它，有什么让你想记住的瞬间？'}" required></textarea>
     <div><span id="memLen12">0 / 80</span><button type="button" id="memCancel12">取消</button><button type="submit" id="memAdd12" disabled>留在履历</button></div>
    </form>
    <div class="mbTabs12">${tabs.map(([key,text])=>`<button type="button" data-mem-tab="${key}" aria-pressed="${key==='all'}">${text}</button>`).join('')}</div>
    <ol id="memRows12"></ol><button id="memMore12" hidden></button>
    <small>记录按游戏日期从新到旧排列。成长依据已知阶段，配对与战绩沿用留存的日记。每只最多保留 48 条经历和手记，另计阶段与称重等档案。</small>
   </div>
  </article>`,'wide');
  const page=$('memory12'),book=$('memRows12'),more=$('memMore12');
  if(adultStage)$('memPortrait12').getContext('2d').drawImage(bugHD(b),0,0,448,448);
  let filter='all',maxRows=10;
  function show(){
   const rows=filter==='all'?events:events.filter(e=>e.kind===filter);
   book.innerHTML=rows.slice(0,maxRows).map(e=>`<li data-kind="${e.kind}"><span class="mbDot12">${icon(marks[e.kind])}</span><div>
    <div><b>${esc(e.title)}</b><time>第 ${date(e.at)} 天${e.dayOnly?'':e.at%2?' · 早':' · 晚'}</time></div>
    <p>${esc(e.text)}</p></div></li>`).join('')||'<li>尚无带日期的记录。</li>';
   more.hidden=rows.length<=maxRows;
   if(!more.hidden)more.textContent='再看 '+Math.min(10,rows.length-maxRows)+' 条较早的记录';
   for(const tab of page.querySelectorAll('[data-mem-tab]'))tab.setAttribute('aria-pressed',tab.dataset.memTab===filter)
  }
  for(const tab of page.querySelectorAll('[data-mem-tab]'))tab.onclick=()=>{filter=tab.dataset.memTab;maxRows=10;show()};
  more.onclick=()=>{maxRows+=10;show()};
  $('memCard12').onclick=()=>specimenDeck.open(id);
  $('memProfile12').onclick=()=>profile(id);
  if($('memPrev12'))$('memPrev12').onclick=()=>open(back);
  if($('memTree12'))$('memTree12').onclick=()=>ancestry(id);
  for(const btn of page.querySelectorAll('[data-relative]'))btn.onclick=()=>{
   const ref=Number(btn.dataset.relative);
   if(member(ref))open(ref,id);else profile(ref)
  };
  const entry=$('memWrite12'),input=$('memText12'),toggle=$('memNote12');
  function write(visible){
   entry.hidden=!visible;toggle.setAttribute('aria-expanded',visible);
   if(visible)input.focus();else toggle.focus()
  }
  toggle.onclick=()=>write(entry.hidden);
  $('memCancel12').onclick=()=>write(false);
  input.oninput=()=>{$('memLen12').textContent=input.value.length+' / 80';$('memAdd12').disabled=!input.value.trim()};
  entry.onsubmit=event=>{
   event.preventDefault();
   if(!entry.isConnected||!input.value.trim()||member(id)!==b)return;
   if(record(b,'note',input.value.slice(0,80),{title:archived?'纪念手记':'我的手记'})){
    save();open(id,back);$('memNote12').focus()
   }
  };
  show()
 }
 return {open,ensure,onLog,record}
})();
