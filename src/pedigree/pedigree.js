// Independent, fictional wing markings. Existing colour, size and trait draws run first.
// The four characters are two unordered pairs. Only mm and ss affect the wing.
const pedigree13=(()=>{
 const names=['素翅','霜羽','星砂','星河霜翼','隔代返祖','双纹定系'];
 const short=['','霜羽','星砂','星河霜翼'];
 const aims=['','单显霜羽。让双方携带 m，至少一方不带 s 可排除双纹。','单显星砂。让双方携带 s，至少一方不带 m 可排除双纹。','双显 mmss。先找两个双携带亲本，或用单显且携带另一种隐性的亲本。','先把一枚隐性基因从显纹亲本传给无该纹的子代。让这只携带者与另一只同样携带且未显该纹的个体配对。','在双显亲本的下一代再次育出双显。双显配双携带每卵 25%，双显配双显每卵 100%。'];
 const fit=v=>typeof v==='string'&&/^(MM|Mm|mm)(SS|Ss|ss)$/.test(v);
 const uid=id=>Number.isSafeInteger(id)&&id>0;
 function founder(b){
  // Old animals can be carriers, never retroactively change their appearance.
  if(b.origin==='初始'&&b.sp==='rain'&&(b.id===1||b.id===4))return 'MmSs';
  let x=(b.id|0)^0x54a7f51;
  for(const c of b.sp||'')x=Math.imul(x^c.charCodeAt(0),16777619);
  x=Math.imul(x^(x>>>16),0x7feb352d);x^=x>>>15;
  return (Math.abs(x%100)<47?'Mm':'MM')+((x>>>10)%100<47?'Ss':'SS')
 }
 const code=b=>fit(b?.genes?.veil13)?b.genes.veil13:founder(b);
 const mask=g=>Number(g.slice(0,2)==='mm')+2*Number(g.slice(2)==='ss');
 const visible=b=>b&&b.stage==='adult'?mask(code(b)):0;
 const title=b=>short[visible(b)];
 const has=(b,i)=>code(b).includes(i?'s':'m');
 const same=(a,b)=>a.sp===b.sp&&a.sex!==b.sex;
 const find=id=>uid(id)?get(id)||S.archive.find(e=>e.id===id)||heritage.findLoan(id):null;
 // An ancestor reference travels only with the transmitted recessive allele.
 // [id, generation distance, skipped both parents] survives archive pruning.
 function trail(b,i){
  const t=b?.family13?.links?.[i];
  if(!Array.isArray(t)||!uid(t[0])||t[0]>=b.id||!Number.isSafeInteger(t[1])||t[1]<1||t[1]>10000||!has(b,i))return null;
  return [t[0],t[1],!!(t[1]>1&&t[2]===true&&mask(code(b))&(1<<i))]
 }
 const echo=b=>[0,1].some(i=>trail(b,i)?.[2]);
 const hiddenLine=(a,b,i)=>![a,b].some(p=>visible(p)&(1<<i))&&[a,b].some(p=>trail(p,i));
 function inherit(child,a,b,rng=Math.random){
  const links=[],g=[code(a),code(b)],tags=['m','s'];let out='';
  for(let i=0;i<2;i++){
   const bits=g.map(v=>v[i*2+Number(rng()>=.5)]);
   const traces=[];
   [a,b].forEach((p,j)=>{
    if(bits[j]!==tags[i])return;
    const t=trail(p,i);
    if(visible(p)&(1<<i))traces.push([p.id,1,false]);
    else if(t)traces.push([t[0],t[1]+1,bits[0]===bits[1]&&hiddenLine(a,b,i)])
   });
   links.push(traces.sort((x,y)=>x[1]-y[1])[0]||null);
   out+=bits.sort().join('')
  }
  child.genes.veil13=out;
  child.family13={links,steady:mask(out)===3&&(visible(a)===3||visible(b)===3)};
  return child
 }
 const books=new WeakMap();
 function ledger(state){
  if(books.get(state)===state.familyGoals13&&state.familyGoals13)return state.familyGoals13;
  const data=state.familyGoals13,book={};
  for(const sp of Object.keys(SP)){
   const v=data?.[sp];if(!v)continue;
   book[sp]={goal:uid(v.goal)&&v.goal<=5?v.goal:3,
    ids:Array.from({length:5},(_,i)=>uid(v.ids?.[i])&&v.ids[i]<state.next?v.ids[i]:0)}
  }
  state.familyGoals13=book;books.set(state,book);return book
 }
 function goal(b,state=S){
  const log=ledger(state);
  return log[b.sp]??={goal:3,ids:[0,0,0,0,0]}
 }
 function ensure(b,state=S){
  if(!b?.genes||!Object.hasOwn(SP,b.sp))return b;
  b.genes.veil13=code(b);
  const links=[trail(b,0),trail(b,1)];
  const steady=mask(code(b))===3&&b.family13?.steady===true&&links.some(t=>t?.[1]===1);
  b.family13={links,steady};
  const k=visible(b);
  if(k&&uid(b.id)){
   const v=goal(b,state);
   v.ids[k-1]||=b.id;
   if(echo(b))v.ids[3]||=b.id;
   if(steady)v.ids[4]||=b.id
  }
  return b
 }
 function forecast(a,b){
  const loci=[0,1].map(i=>{
   const alleles=[code(a),code(b)].map(g=>g.slice(i*2,i*2+2));
   const [x,y]=alleles.map(v=>Number(v[0]===v[0].toLowerCase())+Number(v[1]===v[1].toLowerCase()));
   const show=x*y/4,carry=(x*(2-y)+y*(2-x))/4;
   return {alleles,show,carry,back:hiddenLine(a,b,i)?show:0}
  });
  const [x,y]=loci;
  const rates=[(1-x.show)*(1-y.show),x.show*(1-y.show),y.show*(1-x.show),x.show*y.show,1-(1-x.back)*(1-y.back),visible(a)===3||visible(b)===3?x.show*y.show:0];
  return {loci,rates}
 }
 const pct=n=>Number((n*100).toFixed(2))+'%';
 const info=v=>['正常','携带','显纹'][Number(v[0]===v[0].toLowerCase())+Number(v[1]===v[1].toLowerCase())];
 function preview(a,b,mode=0){
  const plan=goal(a),j=plan.goal,{rates,loci}=forecast(a,b);
  return `<section class="familyForecast13">
    <div class="fHead13"><b>隐性翅纹 · 每枚卵</b><span>追踪 ${names[j]}　${pct(rates[j])}</span></div>
    <div class="fChances13">${rates.slice(0,4).map((r,i)=>`<div class="${j===i?'aim13':''}"><i class="sw13 v${i}"></i>${names[i]} <b>${pct(r)}</b></div>`).join('')}</div>
    <div class="fGenes13">${loci.map((l,i)=>`<p><b>${names[i+1]}</b>　${l.alleles.map(v=>v+' '+info(v)).join(' × ')}　单个位点显纹 ${pct(l.show)}，携带 ${pct(l.carry)}</p>`).join('')}</div>
    <small>返祖 ${pct(rates[4])} · 定系 ${pct(rates[5])}，与上面的翅纹结果可同时发生。${rates[j]?'':aims[j]}</small>
    <div class="fPair13">${[a,b].map(p=>button(esc(p.name)+' · 家谱',`pedigree13.open(${p.id},${a.id},${b.id},${mode})`)).join('')}</div>
   </section>`
 }
 // Both elytra use mirrored, clipped 20 × 50 coordinates supplied by wing().
 function paint(c,b){
  const flag=mask(fit(b.genes?.veil13)?b.genes.veil13:'MMSS');
  if(!flag)return;
  c.save();
  if(flag&1){
   const g=c.createLinearGradient(2,4,14,39);
   ['#24637d','#dbffff','#76e4ec','#fbffff','#528fb5'].forEach((v,i)=>g.addColorStop(i/4,v));
   const p=new Path2D('M3 4 C4 13 14 17 6 43 C15 29 14 16 3 4 Z');
   c.fillStyle=g;c.fill(p);c.strokeStyle='#0a334aaf';c.lineWidth=.48;c.stroke(p);
   for(let i=0;i<7;i++){
    const y=11+i*3.4,x=6.7+2.6*Math.sin((y-11)*.136);
    c.beginPath();c.moveTo(x,y+3.7);c.quadraticCurveTo(x+1.2,y+1.5,x+4.8-i*.22,y-1.8);
    c.quadraticCurveTo(x+2.6,y+2.7,x,y+3.7);c.fillStyle=g;c.fill()
   }
  }
  if(flag&2){
   for(const [x,y,r] of [[13,8,1.25],[4.5,12,1],[14.3,18,2.2],[4.4,24,1.7],[13.2,30,1.35],[5.8,37,1.18],[7.8,44,.62]]){
    c.beginPath();c.ellipse(x,y,r,r*1.19,.36,0,Math.PI*2);
    c.fillStyle=flag===3?'#30306c':'#793313';c.fill();c.strokeStyle='#3c221cce';c.lineWidth=1.35;c.stroke();
    c.strokeStyle=flag===3?'#b6ffff':'#ffcc65';c.lineWidth=.74;c.stroke();
    c.beginPath();c.ellipse(x-.24,y-.24,.41*r,.49*r,.26,0,Math.PI*2);c.fillStyle='#fffadf';c.fill()
   }
  }
  c.restore()
 }
 function node(b,id,central=false){
  if(!b)return `<div class="fNode13 blank13">${uid(id)?'#'+id+' · 未留档':'亲本未登记'}</div>`;
  const state=b.stage==='adult'?(title(b)||'素翅'):labels[ticks(b)];
  return `<button type="button" class="fNode13 ${central?'chosen13':''}" data-family13="${b.id}" ${central||b.origin==='借配'?'disabled':''}>
    ${pic(b,central?88:48)}<span><b>${esc(b.name)} ${sex(b)}</b><small>#${b.id} · ${state}</small></span></button>`
 }
 function recommendation(b,j){
  if(!adult(b)||b.burst8||!get(b.id))return '';
  const options=S.list.filter(q=>adult(q)&&!q.burst8&&same(q,b)).map(v=>{
    const f=forecast(b,v),close=b.parents.includes(v.id)||v.parents.includes(b.id)||b.parents.some(p=>v.parents.includes(p));
    return {v,rate:f.rates[j],close,ok:compatible(b,v)}
  }).sort((x,y)=>Number(y.rate>0)-Number(x.rate>0)||Number(x.close)-Number(y.close)||y.rate-x.rate||y.ok-x.ok);
  if(!options.length)return '<p>没有可选的同种异性成虫。可去野采，或到虫铺寻找另一性别的同种甲虫。</p>';
  return `<small>同种异性 · 选择一只查看配对预测</small>
   <div class="fMates13">${options.slice(0,3).map(({v,rate,close,ok})=>`<button type="button" data-mate13="${v.id}"><b>${esc(v.name)} ${sex(v)} · ${code(v)}</b><small>目标 ${pct(rate)}${close?' · 近亲':''}${ok?'':' · 待恢复'} ›</small></button>`).join('')}</div>`
 }
 function open(id,aid=0,bid=0,mode=0){
  const b=find(id);if(!b||b.origin==='借配')return;
  const all=S.list.concat(S.archive), members=all.filter(x=>x.sp===b.sp);
  for(const x of members)ensure(x);
  const log=goal(b),g=code(b),j=log.goal,parents=[0,1].map(i=>b.parents?.[i]);
  const relatives=members.filter(v=>v.parents?.includes(id));
  const backs=[0,1].map(i=>trail(b,i)).map((t,i)=>t?.[2]?names[i+1]+' · 来自 '+t[1]+' 代前 #'+t[0]:'').filter(Boolean);
  const silent=[0,1].map(i=>trail(b,i)).map((t,i)=>t&&!(visible(b)&(1<<i))?names[i+1]+' · 来自 '+t[1]+' 代前 #'+t[0]:'').filter(Boolean);
  const pids=parents.map(find),show=adult(b);
  const back=!!(get(aid)&&get(bid));
  modal('家系图谱 · '+esc(b.name),`<section class="family13">
   <div class="fHead13"><b>${spec(b).name}　${b.gen?'F'+b.gen:'创始亲本'}</b><span>${get(id)?'在养':'纪念册'} · #${b.id}</span></div>
   <div class="fBranch13">${pids.map((p,i)=>`<div><div class="fGrand13">${[0,1].map(k=>{const gid=p?.parents?.[k];return node(find(gid),gid)}).join('')}</div><div class="fStem13">${node(p,parents[i])}</div></div>`).join('')}</div>
   <div class="fCenter13">${node(b,id,true)}<div>${show?`<strong>${title(b)||'素翅'}</strong><div>霜羽 ${g.slice(0,2)} · ${info(g.slice(0,2))}</div><div>星砂 ${g.slice(2)} · ${info(g.slice(2))}</div>`:'羽化后揭晓翅纹与携带情况'}</div></div>
   ${show&&backs.length?`<p class="fRare13">隔代返祖　${backs.join('　')}</p>`:''}
   ${show&&silent.length?`<p class="fRare13">隐性传递　${silent.join('　')}<br>与同样携带、尚未显纹的个体配对，有机会隔代返祖。</p>`:''}
   ${show&&b.family13.steady?'<p class="fRare13">双纹定系　连续两代出现星河霜翼</p>':''}
   ${relatives.length?`<div class="fKids13"><label>子代 ${relatives.length} 只<select id="offspring13"><option value="">选择子代查看家谱</option>${relatives.map(x=>`<option value="${x.id}">#${x.id}　${esc(x.name)} · ${title(x)||(adult(x)?'素翅':labels[ticks(x)])}</option>`).join('')}</select></label></div>`:''}
   <div class="fQuest13"><div class="fHead13"><b>本种培育目标</b><span>已达成 ${log.ids.filter(Boolean).length} / 5</span></div>
    <div class="fTabs13">${names.slice(1).map((t,i)=>`<button type="button" data-goal13="${i+1}" aria-pressed="${j===i+1}">${log.ids[i]?'✓ ':''}${t}</button>`).join('')}</div>
    <p>${log.ids[j-1]?'已达成 · #'+log.ids[j-1]+'　':''}${aims[j]}</p>
    ${recommendation(b,j)}
   </div>
   <details class="fRules13"><summary>如何读基因与图谱</summary>
    <p>点亲本或选择子代可沿家系转到另一只。亲本未登记或档案过期时无法继续向上追溯。每种甲虫单独记目标，选择目标只影响高亮和推荐顺序。</p>
    <p>M 与 m 决定霜羽，S 与 s 决定星砂。每个位点各从双亲随机取一枚，两处独立遗传。Mm 或 Ss 不显纹，却有一半机会传出小写基因。mm 为霜羽，ss 为星砂，mmss 为双显。素翅仅表示没有这两种新纹，原有花色仍在。</p>
    <p>两只 MmSs 配对，每枚卵有 6.25% 的机会双显。开局的流萤与晚霞就是这样的组合。选同种异性成虫，再看繁育页每枚卵的实际概率。游戏中的遗传与幻想纹样均为虚构设定。</p>
   </details>
   <div class="bar">${back?button('返回配对预测','breeding('+aid+','+bid+','+mode+')','main'):get(id)&&adult(b)&&!b.burst8?button('查看配对预测','breeding('+id+')','main'):''}${button('生命履历','memories12.open('+id+')')}</div>
  </section>`,'wide');
  const pane=document.querySelector('.family13');
  pane.querySelectorAll('[data-family13]').forEach(btn=>btn.onclick=()=>open(+btn.dataset.family13,aid,bid,mode));
  pane.querySelectorAll('[data-mate13]').forEach(btn=>btn.onclick=()=>breeding(id,+btn.dataset.mate13));
  pane.querySelectorAll('[data-goal13]').forEach(btn=>btn.onclick=()=>{
   const y=$('modalbody').scrollTop;log.goal=+btn.dataset.goal13;save();open(id,aid,bid,mode);$('modalbody').scrollTop=y
  });
  if($('offspring13'))$('offspring13').onchange=e=>{if(e.target.value)open(+e.target.value,aid,bid,mode)}
 }
 return {open,ensure,inherit,paint,label:title,forecast,preview}
})();
