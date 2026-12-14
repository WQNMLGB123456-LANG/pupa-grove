/* The reserve is another physical shelf. Identity, timers, care and family
   relationships stay on the same objects in S.list. Only placement differs. */
const rackOffice=(()=>{
 const limit=8,backName={room:'回饲育室',field:'返回野采',night:'返回夜访',shop:'返回虫铺'};
 const spare=b=>b.reserve9===true,held=s=>s.list.filter(spare).length;
 const valid=s=>Array.isArray(s.list)&&s.list.length<=s.cap+limit&&s.list.every(b=>b&&(b.reserve9===undefined||typeof b.reserve9==='boolean'))&&held(s)<=limit&&s.list.length-held(s)<=s.cap;
 const value=(b,q=S.price[b.sp])=>adult(b)?price(b,q):groveMarket.eligible(b)?groveMarket.offer(b):0;
 const flagged=b=>adult(b)&&(rank(b)>0||b.crowns||b.founder||b.wins||heritage.openNow(b));
 const tag=b=>b.founder?'首领':b.crowns?'冠军':heritage.openNow(b)?'可爆种':rank(b)?rarity(b):b.wins?b.wins+' 胜':'';
 const own=(id,r)=>get(id)&&spare(get(id))===r;
 function open(from='room',id=0){
  const origin=S;let page=0;const pageSize=16;let reserve=!!get(id)&&spare(get(id)),mode='all',sort='number',species='',picked=new Set(id&&get(id)?[id]:[]),undo=null;
  const selected=()=>[...picked].map(get).filter(b=>b&&spare(b)===reserve),dest=()=>reserve?'主架':'备用架',on=()=>reserve?'备用架':'主架',free=()=>reserve?space():limit-held(S);
  const home=()=>{if(S!==origin)return closeBox();if(from==='field')return pupaField.show();if(from==='night')return workshop.seek();if(from==='shop')return storeFront();closeBox()};
  const active=()=>origin===S&&$('modal').open&&!!$('rackNine');
  const back=()=>`<button id="backNine" class="roBack ${from!=='room'&&space()?'roGo':''}">${backName[from]||'返回'} ${icon('right')}</button>`;
  const title='整理饲育架';
  function show(body,exit=home){
   modal(title,`<section id="rackNine">${body}</section>`,'wide');
   const dlg=$('modalbody');dlg.querySelector('.dhead button').onclick=exit;
   if($('backNine'))$('backNine').onclick=home;
   $('rackNine').onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();exit()}};
  }
  function chip(b){return `<span class="roPic">${pic(b,68)}</span>`}
  function row(b){
   const t=adult(b)?tag(b):'',amt=value(b);
   const features=adult(b)?[morph(b),b.talent,'余 '+heritage.left(b)+' 天']:[label(b),grub(b)&&b.measured.length?b.measured.at(-1)[1]+' g':'',b.gen?'F'+b.gen:b.source];
   return `<div class="roRow" data-row9="${b.id}">
    <button class="roPick" data-pick9="${b.id}" aria-pressed="${picked.has(b.id)}"><span class="roCheck">${icon('check')}</span>${chip(b)}
    <span class="roText"><span class="roName"><b>${esc(b.name)}</b><small>#${pad(b.id)}</small>${t?'<em>'+t+'</em>':''}</span>
    <span>${spec(b).name} ${sex(b)}${adult(b)?'　'+b.mm+' mm':''}</span><small>${esc(features.filter(Boolean).join(' · '))}</small></span>
    <span class="roQuote" title="日常收购价 · 虫币">${amt?icon('coin')+amt:'蛹期'}</span></button>
    <button class="roStar" data-star9="${b.id}" title="${b.star?'取消星标保护':'星标保护'}" aria-label="${esc(b.name)} · ${b.star?'取消星标保护':'星标保护'}" aria-pressed="${!!b.star}">${b.star?'★':'☆'}</button></div>`
  }
  function same(b,q){return b.id!==q.id&&adult(b)&&adult(q)&&b.sp===q.sp&&b.sex===q.sex}
  function visible(){
   const tests={all:()=>true,repeat:b=>S.list.some(q=>same(b,q)),adult,young:b=>!adult(b),star:b=>b.star};
   const sorts={number:(a,b)=>a.id-b.id,price:(a,b)=>(value(a)||Infinity)-(value(b)||Infinity),size:(a,b)=>(b.mm||0)-(a.mm||0),kind:(a,b)=>a.sp.localeCompare(b.sp)||a.sex.localeCompare(b.sex)||(b.mm||0)-(a.mm||0),life:(a,b)=>(adult(a)?heritage.left(a):Infinity)-(adult(b)?heritage.left(b):Infinity)};
   return S.list.filter(b=>spare(b)===reserve&&(!species||b.sp===species)&&tests[mode](b)).sort(sorts[sort])
  }
  function changes(){page=0;picked.clear();undo=null;draw()}
  function quote(items){
   const rates={...S.price};
   let sum=0;
   const lines=items.map(b=>{
    const was=rates[b.sp],amount=value(b,was);
    if(adult(b))rates[b.sp]=stockQuote(was-6);
    sum+=amount;return {id:b.id,amount,was,next:rates[b.sp]}
   });return {sum,lines}
  }
  function bar(){
   const a=selected(),n=a.length,lock=a.some(b=>b.star),pupa=a.some(b=>!value(b)),full=n>free(),swap=n===1&&full;
   const linked=from==='night'&&S.studio7.special===4&&a.some(b=>b.id===S.studio7.picked);
   const hint=linked?'与本次夜访相关的个体只能移架。':!n?'可多选，点 ☆ 保护珍贵个体。':lock?'含星标个体，可移动。取消星标后才能出售或放归。':pupa?'蛹期暂不出售，可移架或转交。':n>1&&a.filter(adult).length>1?'同种成虫按勾选顺序逐只计价。':'出售或放归前会请你再确认。';
   const text=swap?'与'+dest()+'互换':full?'还差 '+(n-free())+' 个空位':reserve?'放回主架':'收起到备用架';
   const amount=n&&!pupa&&!lock&&!linked?' · '+quote(a).sum:'';
   const place=n&&free()>=n&&reserve?'主架将余 '+(space()-n)+' 位':n&&!reserve&&!full?'主架将空出 '+n+' 位':hint;
   $('roBill').innerHTML=`<div class="roTally"><strong>已选 ${n} 只</strong><small>${lock||pupa||linked?hint:place}</small>${n?'<button id="clearNine">清空勾选</button>':''}</div>
   <div class="roButtons"><button id="moveNine" class="roMain" ${!n||full&&!swap?'disabled':''}>${text}</button>
   <button id="sellNine" class="roGold" ${!n||pupa||lock||linked?'disabled':''}>出售${amount}</button>
   ${n===1&&adult(a[0])?`<button id="auctionNine" title="${auction10.reason(a[0])||'查看本周拍卖底价'}" ${linked||lock?'disabled':''}>送拍</button>`:''}
   <button id="releaseNine" class="roLoss" ${!n||lock||linked?'disabled':''}>${n&&a.every(b=>b.origin==='野采')?'放归':n&&a.every(b=>b.origin!=='野采')?'转交':'放归 / 转交'}</button></div>`;
   if($('clearNine'))$('clearNine').onclick=()=>{picked.clear();refresh()};
   if($('auctionNine'))$('auctionNine').onclick=()=>{if(active()&&!linked&&get(a[0].id)===a[0]&&!a[0].star)auction10.open(a[0].id)};
   $('moveNine').onclick=()=>{if(!active()||!n)return;if(swap)return exchange(a[0]);move(a)};
   $('sellNine').onclick=()=>review(true);$('releaseNine').onclick=()=>review(false)
  }
  function refresh(){
   for(const el of $('rackNine').querySelectorAll('[data-pick9]'))el.setAttribute('aria-pressed',picked.has(+el.dataset.pick9));
   bar()
  }
  function pager(j,m,n){
    return m>1?`<div class="office11"><button id="prevList11" ${!j?'disabled':''}>上一页</button>${j+1} / ${m} 页 · 共 ${n} 只<button id="nextList11" ${j+1>=m?'disabled':''}>下一页</button></div>`:''
  }
  function draw(msg='',scroll=0){
   const count=held(S);
   function tab(r,title,n,m){return `<button class="roTab" data-tab9="${+r}" aria-pressed="${r===reserve}"><span>${icon(r?'home':'rack')}${title}</span><b>${n} / ${m}</b><i><i style="width:${100*n/m}%"></i></i></button>`}
   const opts=o=>Object.entries(o).map(([k,t])=>`<option value="${k}">${esc(t)}</option>`).join('');
   const types=Object.fromEntries([...new Set(S.list.filter(b=>spare(b)===reserve).map(b=>b.sp))].map(k=>[k,SP[k].name]));
   if(!types[species])species='';const v=visible();if(id&&picked.has(id))page=Math.floor(v.findIndex(b=>b.id===id)/pageSize);const pages=Math.ceil(v.length/pageSize);page=clamp(page,0,Math.max(0,pages-1));
   const note=from==='field'?'主架腾出位置后点「返回野采」，仍受每日采集箱上限限制。':from==='night'?'腾出主架位置后返回夜访，继续刚才的遭遇。':'移到备用架就能腾出主架位置。两架都正常巡箱、成长和计龄。';
   show(`<div class="roTop"><div class="roTabs">${tab(false,'主架',S.cap-space(),S.cap)}${tab(true,'备用架',count,limit)}</div>
     <div class="roAside"><span class="${!space()?'roBad':''}">${space()?'主架空位 '+space():'主架已满'}</span>${back()}</div></div>
    <div class="roLine ${msg?'roDone':''}" role="status"><span>${esc(msg||note)}</span>${undo?'<button id="undoNine">撤销移架</button>':'<button id="growNine">扩建饲育房</button>'}</div>
    <div class="roTools"><select aria-label="按物种筛选" id="typeNine"><option value="">全部物种</option>${opts(types)}</select>
    <select aria-label="按阶段筛选" id="filterNine">${opts({all:'全部个体',repeat:'同种同性',adult:'成虫',young:'卵与幼体、蛹',star:'星标'})}</select>
    <select aria-label="排序方式" id="sortNine">${opts({number:'按编号',price:'低价在前',kind:'同种放一起',size:'体长优先',life:'剩余寿命短'})}</select>
    <button id="markNine" title="跨页勾选筛选结果中同种同性且没有星标、特殊色、后代和胜场的非初始、非自育重复成虫，至少保留其中一只。">勾选重复成虫</button></div>
    ${pager(page,pages,v.length)}<div class="roGrid" id="gridNine">${v.slice(page*pageSize,(page+1)*pageSize).map(row).join('')||`<div class="roEmpty">${species||mode!=='all'?'没有符合条件的个体。':reserve?'备用架还是空的。回主架勾选甲虫，再点「收起到备用架」。':'主架已腾空，可以去野采，或从备用架放回甲虫。'}</div>`}</div>
    <div id="roBill"></div>`);
   const list=$('gridNine');list.scrollTop=scroll;
   if(pages>1){$('prevList11').onclick=()=>{page--;draw()};$('nextList11').onclick=()=>{page++;draw()}}
   for(const el of $('rackNine').querySelectorAll('[data-tab9]'))el.onclick=()=>{reserve=!!+el.dataset.tab9;mode='all';species='';changes()};
   for(const [key,initial,store] of [['typeNine',species,n=>species=n],['filterNine',mode,n=>mode=n],['sortNine',sort,n=>sort=n]]){
    const x=$(key);x.value=initial;x.onchange=()=>{store(x.value);if(key==='sortNine'){page=0;draw()}else changes()}
   }
   list.onclick=e=>{
    const star=e.target.closest('[data-star9]'),t=e.target.closest('[data-pick9]');
    if(star){
     let b=get(+star.dataset.star9);if(!b)return;
     b.star=!b.star;render();draw(b.name+(b.star?' 已加星保护，可照常移架。':' 已取消星标。'),list.scrollTop);
     for(const n of picked)if(!visible().some(b=>b.id===n))picked.delete(n);refresh()
    }else if(t){
     let k=+t.dataset.pick9;picked.has(k)?picked.delete(k):picked.add(k);refresh()
    }
   };
   $('markNine').onclick=()=>{
    picked.clear();
    for(const b of v){
     if(!adult(b)||flagged(b)||b.star||b.burst8||b.origin==='初始'||b.parents.length>0||[...S.list,...S.archive].some(child=>child.parents.includes(b.id)))continue;
     if(v.some(q=>same(b,q)&&(value(q)>value(b)||value(q)===value(b)&&q.id<b.id)))picked.add(b.id)
    }
    draw(picked.size?'已跨页勾选重复的普通成虫，同种同性保留较高价的一只。可手动取消勾选。':'没有适合自动勾选的重复成虫。会跳过初始、自育、星标、特殊色和有胜场或后代的个体。')
   };
   if($('undoNine'))$('undoNine').onclick=()=>{if(!active())return;for(const [k,r] of undo){const b=get(k);if(b)b.reserve9=r}undo=null;settle('已撤销上次移架。')};
   if($('growNine'))$('growNine').onclick=()=>expand();
   bar();
   if(id&&picked.has(id)){const q=list.querySelector('[data-pick9="'+id+'"]');if(q)list.scrollTop=Math.max(0,q.offsetTop-3);id=0}
  }
  function settle(msg){
   filter=0;picked.clear();mode='all';species='';
   if(studio.room()&&cur()?.reserve9)S.focus=S.list.find(b=>!spare(b))?.id||S.focus;
   studio.follow(cur());render();draw(msg)
  }
  function move(a,other){
   if(!active()||!a.length||a.length>free()+(other?1:0)||a.some(b=>get(b.id)!==b||!own(b.id,reserve))||other&&!own(other.id,!reserve))return;
   const changed=other?[...a,other]:a;undo=changed.map(b=>[b.id,spare(b)]);
   for(const b of changed)b.reserve9=!spare(b);
   settle((other?'两只甲虫已交换位置。':(a.length===1?a[0].name:a.length+' 只甲虫')+'已移到'+dest()+'。')+'主架还可接收 '+space()+' 只。')
  }
  function exchange(b,ix=0){
   const items=S.list.filter(q=>spare(q)!==reserve),pages=Math.ceil(items.length/pageSize);
   show(`<h3>${dest()}已满，选择一只与${esc(b.name)}交换</h3><p>只交换摆放位置，两只都会保留。</p>
   ${pager(ix,pages,items.length)}<div class="roGrid">${items.slice(ix*pageSize,(ix+1)*pageSize).map(row).join('')}</div><div class="roConfirm"><button id="cancelNine">取消互换</button></div>`,()=>draw());
   if(pages>1){$('prevList11').onclick=()=>exchange(b,ix-1);$('nextList11').onclick=()=>exchange(b,ix+1)}
   $('rackNine').querySelectorAll('.roStar,.roCheck').forEach(x=>x.remove());
   for(const btn of $('rackNine').querySelectorAll('[data-pick9]'))btn.onclick=()=>move([b],get(+btn.dataset.pick9));
   $('cancelNine').onclick=()=>draw()
  }
  function expand(){
   if(!active())return;
   space11.open('rack',ok=>{if(ok)undo=null;draw(ok?'主架已扩建，可用 '+space()+' 格。':'')})
  }
  function review(sale){
   const a=selected();if(!active()||!a.length||a.some(b=>b.star||sale&&!value(b)||from==='night'&&S.studio7.special===4&&b.id===S.studio7.picked))return;
   undo=null;const q=quote(a),cash=sale?q.sum:0,verb=sale?'出售':a.every(b=>b.origin==='野采')?'放归':a.every(b=>b.origin!=='野采')?'转交':'放归与转交';
   const reason=b=>sale?'出售':b.origin==='野采'?'放归原采集地':'转交饲育家';
   const warning=a.some(flagged),clearAll=a.length===S.list.length;
   show(`<div class="roReview"><h3>${verb} ${a.length} 只　·　${sale?'获得 '+cash+' 虫币':'无偿'}</h3>
   <p>${on()}将空出 ${a.length} 格。交出后无法取回。纪念册保留最近离开的 100 只的卡片和记录。${sale?'同种成虫按勾选顺序成交，后面的报价已计入股价变化。':'野采个体回原采集地，其余交由其他饲育家照料。'}</p>
   <div class="roList">${a.map((b,i)=>`<div>${a.length>pageSize?'':chip(b)}<div><b>#${pad(b.id)}　${esc(b.name)}　${adult(b)?tag(b):''}</b><small>${spec(b).name}　${sex(b)}　${adult(b)?b.mm+' mm · '+esc(b.talent):label(b)}</small></div><span>${sale?'+'+q.lines[i].amount+' 虫币':reason(b)}${sale&&adult(b)?`<small>股价 ${q.lines[i].was} → ${q.lines[i].next}</small>`:''}</span></div>`).join('')}</div>
   ${sale?`<p>余额　${S.cash} → ${S.cash+cash} 虫币</p>`:''}
   ${warning||clearAll?`<label class="roRisk"><input type="checkbox" id="riskNine">${clearAll?'将交出所有在养个体。':''}${warning?'含特殊花色、战绩、首领或可爆种个体。':''}我已核对</label>`:''}
   <div class="roConfirm"><button id="cancelNine">返回重选</button><button id="confirmNine" class="roDestroy" ${warning||clearAll?'disabled':''}>确认${verb} ${a.length} 只</button></div></div>`,()=>draw());
   const confirm=$('confirmNine'),risk=$('riskNine');if(risk)risk.onchange=()=>confirm.disabled=!risk.checked;
   $('cancelNine').onclick=()=>draw();
   confirm.onclick=()=>{
    if(!active()||!confirm.isConnected||confirm.disabled||risk&&!risk.checked)return;
    confirm.disabled=true;
    if(a.some(b=>get(b.id)!==b||spare(b)!==reserve||b.star)||sale&&JSON.stringify(quote(a))!==JSON.stringify(q))return changes();
    for(const [i,b] of a.entries()){
     const amount=sale?q.lines[i].amount:0;
     if(sale){S.cash+=amount;if(adult(b)){S.league.earned+=amount;marketBeetle(b.sp,false)}}
     const why=reason(b);log(b,why+(sale?'，收到 '+amount+' 虫币。':'。'));remove(b,why)
    }
    settle('已'+verb+' '+a.length+' 只'+(sale?'，获得 '+cash+' 虫币':'')+'。主架空位 '+space()+' 个。')
   }
  }
  draw()
 }
 return {open,valid}
})();
