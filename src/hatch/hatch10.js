/* A brood has one local weather event. Each egg keeps its own independent
   random draws, even if the player closes the nursery or turns back time. */
const hatch10=(()=>{
 const skies=[
  ['苔上晨露',28,'露珠沿着苔尖聚拢。补湿的快长率提高 15 个百分点。','drop'],
  ['叶间斜照',24,'光线透过叶脉。遮蔽的拓纹率提高 15 个百分点。','sun'],
  ['暖风送香',22,'食材的香气散开了。备粮的丰收率提高 15 个百分点。','bowl'],
  ['林下薄雾',16,'雾气托住了水分。遮蔽和备粮的风险各降低 10 个百分点。','leaf'],
  ['雨后双虹',10,'两道细虹映上卵壳。三种材料的收益率都提高 20 个百分点。','gene']
 ];
 const signs=['露点','细脉','蜜斑'], routes=['补湿','遮蔽','备粮','自然安置'];
 const outcomes=[
  ['平稳','照常成长，保留产房补给。'],
  ['快长','一龄发育进度增加 0.5 天，会少一次增重机会。'],
  ['拓纹','原纹变为星斑、断带、纵纹或云纹，各占 25%。已有花纹则保留，体型潜力 +1。'],
  ['丰收','体型潜力 +2。'],
  ['怕光','孵化时活力 −20。'],
  ['挑食','孵化时食物 −25%。'],
  ['星露','体型潜力 +1，破壳体重额外增加物种参考体重的 5%。']
 ];
 const target=[1,2,3,1], risk=[0,4,5,0], pGenes=['NS','DN','LN','NV'];
 const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
 const seedOK=x=>valid(x,4294967296);
 const row=b=>b?.hatch10;
 const seen=b=>!!row(b)&&row(b).done===true;
 const path=b=>valid(b.nur?.nest,3)?b.nur.nest:3;
 const name=(b)=>routes[path(b)];
 const hash=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0};
 function stream(seed){return ()=>hash(seed=(seed+0x9e3779b9)>>>0)/4294967296}
 function sanitize(s){
  const d=s.hatch10||{};
  // New games differ. Old saves derive their first seed from the saved animals.
  const seed=seedOK(d.seed)?d.seed:[...s.list,...s.archive].reduce((n,b)=>hash(n^hash(b.id*97+b.variant*11+b.jaw)),hash(s.next+701));
  let book=Array.from({length:skies.length+outcomes.length},(_,i)=>{
   const e=d.book?.[i];
   return e&&Number.isSafeInteger(e.n)&&e.n>0&&Number.isSafeInteger(e.first)&&e.first>0&&e.first<s.next&&valid(e.time,s.time+1)&&Object.hasOwn(SP,e.sp)?{n:e.n,first:e.first,time:e.time,sp:e.sp}:null
  });
  s.hatch10={seed,book};
  for(const b of [...s.list,...s.archive]){
   const q=row(b);if(!q)continue;
   if(!valid(q.sky,skies.length)||!valid(q.sign,3)||!valid(q.roll,100)||!seedOK(q.seed)||!valid(q.mode,4)||!valid(q.count,7)||!q.count||!valid(q.index,q.count)||!valid(q.before,13)||!valid(q.inc,3)||!valid(q.pattern,5)||!valid(q.drift,3)||q.done!==(b.stage!=='egg')||q.revealed!==adult(b))delete b.hatch10;
  }
 }
 function collect(i,b){
  const book=S.hatch10.book;
  if(book[i])book[i].n++;else book[i]={first:b.id,n:1,time:S.time,sp:b.sp}
 }
 function odds(q,i){
  const boost=i===3?0:(q.sky===i?15:q.sky===4?20:0)+(q.sign===i?10:0);
  const good=[50,24,25,20][i]+boost,bad=Math.max(0,[0,10,20,0][i]-(q.sky===3?10:0));
  return {good,bad,plain:95-good-bad}
 }
 function result(b){
  const q=row(b),i=path(b),{good,bad}=odds(q,i);
  return q.roll<5?6:q.roll<5+good?target[i]:q.roll>=100-bad?risk[i]:0
 }
 function clutch(a,b,mode=0,count){
  if(!S.hatch10)sanitize(S);
  const burst=count!==undefined;
  const seed=hash(S.hatch10.seed^hash(S.next)^hash(S.time+281)^hash(Math.min(a.id,b.id)*379+Math.max(a.id,b.id)*17));
  const r=stream(seed),s=r()*100;
  let acc=0;const sky=skies.findIndex(v=>s<(acc+=v[1]));
  const total=Math.max(0,Math.min(space(),burst?Math.min(6,count):2+Math.floor(r()*4)));
  const kids=Array.from({length:total},(_,index)=>{
   const seedEgg=hash(seed+index+101);
   const v=baby(a,b,mode,stream(seedEgg));
   v.hatch10={sky,mode,index,count:total,sign:Math.floor(r()*3),roll:Math.floor(r()*100),seed:hash(seedEgg+12),before:potential(v.genes),inc:0,drift:0,pattern:0,done:false,revealed:false};
   if(burst)v.legacy8=a.id;
   return keep(v,`${burst?'爆种繁育':'配对'} · ${v.source}，${skies[sky][0]}，卵壳有${signs[v.hatch10.sign]}。`)
  });
  if(kids.length)collect(sky,kids[0]);
  return kids
 }
 function effectText(b){
  let q=row(b),k=result(b);
  if((k===2||k===3||k===6)&&!adult(b))return ({2:'壳内留下淡淡的纹路',3:'取食有力',6:'初重额外增加参考体重的 5%'})[k]+'，羽化时核对遗传变化。';
  if(k===2&&q.pattern)return `花纹基因 NN → ${pGenes[q.pattern-1]} · ${coat[pGenes[q.pattern-1].replace('N','')]}，可遗传。`;
  if([2,3,6].includes(k))return (k===6?'初重额外增加参考体重的 5%。':k===2?'保留亲本花纹。':'')+`体型潜力 ${q.before} → ${q.before+q.inc}/12${q.drift?'，溢出折合 '+q.drift*4+' 天慢养收益':''}。`;
  return outcomes[k][1]
 }
 function stage(b){
  const q=row(b);if(!q)return;
  if(b.stage==='L1'&&!q.done){
   const k=result(b),rng=stream(q.seed);q.done=true;
   let boost=0;
   if(k===1)b.prog+=.5;
   if(k===2){
    if(b.genes.p==='NN'){q.pattern=1+Math.floor(rng()*4);b.genes.p=pGenes[q.pattern-1]}
    else boost=1
   }
   if(k===3)boost=2;
   if(k===4)b.energy=clamp(b.energy-20,5,100);
   if(k===5)b.food=clamp(b.food-25);
   if(k===6){boost=1;b.weight+=spec(b).weight*.05}
   for(let j=0;j<boost;j++){
    const slots=b.genes.size.map((v,i)=>v<2?i:-1).filter(v=>v>=0);
    if(!slots.length){b.slow+=4;q.drift++}
    else{b.genes.size[slots[Math.floor(rng()*slots.length)]]++;q.inc++}
   }
   collect(skies.length+k,b);
   log(b,`${skies[q.sky][0]} · ${name(b)} · ${outcomes[k][0]}。${effectText(b)}`)
  }
  if(adult(b)&&q.done&&!q.revealed){
   q.revealed=true;
   log(b,`产房回看 · ${skies[q.sky][0]} · ${signs[q.sign]} · ${name(b)} · ${outcomes[result(b)][0]}。${effectText(b)}`)
  }
 }

 const oddsText=(q,i)=>{
  let {good,bad,plain}=odds(q,i);
  return `${outcomes[target[i]][0]} ${good}% · 星露 5%${bad?' · '+outcomes[risk[i]][0]+' '+bad+'%':''} · 平稳 ${plain}%`
 };
 const hint='每枚卵只出现一种结果。体型潜力最高 12，每溢出 1 点折合 4 天慢养收益。花纹和潜力的变化可以遗传，天生特性与融合单独判定。';
 const signIcon=j=>`<i class="htEgg htEgg${j}" aria-hidden="true"></i>`;
 const bookBtn=id=>`<button class="htLink" onclick="hatch10.book(${id||0})">产房图鉴 ›</button>`;
 function preview(a,b,mode=0,burst=false){
  const cap=Math.max(0,Math.min(space(),burst?6:5)),totals={};
  for(let i=2;i<=5;i++){let n=burst?cap:Math.min(cap,i);totals[n]=(totals[n]||0)+25}
  const count=Object.entries(totals).map(([n,p])=>`${n} 枚 ${p}%`).join('　');
  const first=Object.entries(totals).reduce((sum,[n,p])=>sum+p*(1-.95**n),0);
  return `<section class="htBlock htPreview">
   <div class="htHead"><b>本窝卵数　${count}</b>${bookBtn()}</div>
   <details><summary>每枚有 5% 机会遇见星露 · 本窝至少一枚约 ${round(first)}%</summary>
    <div class="htRates">${skies.map(([title,p])=>`<span>${title} <b>${p}%</b></span>`).join('')}</div>
    <small>配对后遇见一种天气。照卵看壳迹，每种壳迹约占三分之一。选对材料能提高快长、拓纹或丰收的概率。${burst?'子代逐枚继承双亲基因。':'上方花色和潜力按双亲原始遗传估算。'}</small>
    <small>${hint}自然安置有 20% 快长、5% 星露、75% 平稳。</small>
   </details>
  </section>`
 }
 function scene(kids){
  const q=row(kids[0]);if(!q)return '';
  const [title,p,desc,symbol]=skies[q.sky];
  return `<section class="htBlock htWeather">
   <div class="htHead"><b>${icon(symbol)} ${title}　${p}%</b><span>${desc}</span></div>
   <details class="htLens"><summary>照卵看壳迹 · ${kids.length} 枚　${kids.map(b=>signIcon(row(b).sign)).join('')}</summary>
     <div class="htTable"><div>卵壳</div><div>补湿 · 快长</div><div>遮蔽 · 拓纹</div><div>备粮 · 丰收</div>
     ${kids.map(b=>{
      const s=row(b).sign;
      return `<span>${signIcon(s)} #${pad(b.id)} ${signs[s]}</span>${[0,1,2].map(i=>`<b class="${s===i?'htMatch':''}">${odds(row(b),i).good}%</b>`).join('')}`
     }).join('')}</div>
     <small>表中为各枚卵的收益率，已计入天气和壳迹。绿色格与材料相配，额外增加 10 个百分点。另有 5% 星露，扣除收益、风险与星露后，其余为平稳。</small>
     <small>星露会使潜力 +1，初重多出参考体重的 5%。${hint}</small>
   </details>
  </section>`
 }
 function offer(kids,i){
  if(!row(kids[0]))return '';
  const group=kids.map(b=>odds(row(b),i)),rates=group.map(v=>v.good),lo=Math.min(...rates),hi=Math.max(...rates),bad=group[0].bad;
  const desc=['一龄进度 +0.5 天，少一次增重机会。','原纹随机变成四种花纹之一，已有花纹则潜力 +1。','体型潜力 +2。'][i];
  return `<span class="htOffer">${outcomes[target[i]][0]} ${lo}${hi===lo?'':'～'+hi}%${bad?' · '+outcomes[risk[i]][0]+' '+bad+'%':' · 无风险'}</span><small>${desc}${bad?outcomes[risk[i]][1]:''}</small>`
 }
 function card(b,links=true){
  const q=row(b);if(!q)return '';
  const [title,,,symbol]=skies[q.sky],i=path(b);
  const k=seen(b)?result(b):-1;
  const {good,bad}=odds(q,i),source=b.legacy8?'爆种繁育':['自然配对','定向第一亲本','定向第二亲本','定向融合'][q.mode];
  return `<section class="htBlock htTrace">
   <div class="htHead"><b>${icon(symbol)} ${title} · ${signs[q.sign]} · ${name(b)}</b>${links?bookBtn(b.id):''}</div>
   <div><strong>${k<0?'等待孵化':outcomes[k][0]}</strong>　${k<0?'一龄时记录结果，羽化后核对遗传变化。':effectText(b)}</div>
   <small>第 ${q.index+1} / ${q.count} 枚　${oddsText(q,i)}</small>
   ${adult(b)?`<details><summary>${source} · 查看孵化判定</summary><small>本枚抽到 ${q.roll+1} / 100。1～5 星露，6～${5+good} ${outcomes[target[i]][0]}，${6+good}～${100-bad} 平稳${bad?'，'+(101-bad)+'～100 '+outcomes[risk[i]][0]:''}。天生特性另行判定。</small></details>`:''}
  </section>`
 }
 function tag(b){
  const q=row(b);if(!q)return '';
  return seen(b)?outcomes[result(b)][0]:signs[q.sign]
 }
 function book(id=0){
  if(!S.hatch10)sanitize(S);
  const records=S.hatch10.book;
  const tiles=(data,start)=>data.map((v,i)=>{
   const item=records[start+i],prior=item&&(get(item.first)||S.archive.find(b=>b.id===item.first));
   const hint=item?`第 ${1+Math.floor((item.time+1)/2)} 天 · ${SP[item.sp].name} #${pad(item.first)}`:'尚未记录';
   return `<div class="htTile ${item?'htSeen':''}">
    <div class="htHead"><b>${start?signIcon(i%3):icon(v[3])} ${v[0]}</b><span>${item?'× '+item.n:'未收集'}</span></div>
    <div>${start?v[1]:v[1]+'% · '+v[2]}</div>
    ${prior?`<button class="htLink" onclick="profile(${item.first})">${hint} ›</button>`:`<small>${hint}</small>`}
   </div>`
  }).join('');
  const ref=get(id)||S.archive.find(b=>b.id===id);
  modal('产房图鉴　'+records.filter(Boolean).length+' / '+records.length,`<section class="htBook">
    <div class="htHead"><b>天气按窝收集，孵化结果按枚收集</b>${ref?button(get(id)?'同窝培育':'回看档案',get(id)?'nursery.open('+id+')':'profile('+id+')','main'):button('去配对','breeding()','main')}</div>
    ${ref?card(ref,false):''}
    <h3>林间天气</h3><div class="htTiles">${tiles(skies,0)}</div>
    <h3>破壳小记</h3><small>${hint} 下方保留首次记录的编号。</small>
    <div class="htTiles">${tiles(outcomes,skies.length)}</div>
   </section>`,'wide')
 }
 return {sanitize,preview,clutch,stage,card,scene,offer,book,tag}
})();
