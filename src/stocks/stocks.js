const stockMoney=n=>n.toLocaleString('zh-CN');
const stockColor=(n,t=signedStock(n))=>`<b class="${stockClass(n)}">${t}</b>`;
let stockPeriod=15;
function marketTicker(){
 const k=STOCK_SPECIES.reduce((a,b)=>Math.abs(stockChange(b))>Math.abs(stockChange(a))?b:a);
 $('seasonStrip').querySelector('.seasonButton').insertAdjacentHTML('afterend',`<button class="stockTicker" onclick="stocks('${k}')" title="查看股票行情">${icon('stocks')}<span>股票</span>${stockGraph(k,true)}${SP[k].name}<b>${S.price[k]}</b>${stockColor(stockChange(k),stockRate(k))}</button>`)
}
function stockGraph(k,mini=false){
 const x=S.market.book[k],a=x.curve.slice(-1*(mini?15:stockPeriod)),low=Math.min(...a)-2,high=Math.max(...a)+2;
 const width=mini?64:516,height=mini?23:122,start=mini?1:31,end=width-(mini?2:7);
 const X=i=>round(start+i*(end-start)/(a.length-1)),Y=n=>round((mini?5:9)+(high-n)*(height-(mini?8:32))/(high-low));
 const pts=a.map((v,i)=>[X(i),Y(v)].join(',')).join(' '),tone=stockClass(stockChange(k));
 if(mini)return `<svg class="stMini ${tone}" viewBox="0 0 64 23"><polyline points="${pts}" stroke="currentColor" stroke-width="1.7" fill="none"/></svg>`;
 const marks=[high,Math.round((high+low)/2),low];
 return `<svg viewBox="0 0 516 122" class="stGraph ${tone}" role="img" aria-label="${SP[k].name}近 ${a.length} 次股价，最低 ${Math.min(...a)}，最高 ${Math.max(...a)}">
 <defs><linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity="0.32"/><stop offset="1" stop-color="currentColor" stop-opacity="0.01"/></linearGradient></defs>
 ${marks.map(n=>`<line x1="31" x2="510" y1="${Y(n)}" y2="${Y(n)}" stroke="#47655a" stroke-dasharray="3 4"/><text x="0" y="${Y(n)+4}">${n}</text>`).join('')}
 <polygon fill="url(#priceFill)" points="31,99 ${pts} 509,99"/><polyline stroke="currentColor" stroke-linecap="round" stroke-width="2.35" stroke-linejoin="round" fill="none" points="${pts}" />
 <circle cx="509" cy="${Y(a.at(-1))}" r="4" fill="currentColor" stroke="#fef9df" stroke-width="1.5"/>
 <text x="31" y="118">${(a.length-1)/2} 天前</text><text x="265" y="118" text-anchor="middle">${a.length-1>S.time-S.market.since?'含入场前模拟行情':'每半天一笔'}</text><text x="509" y="118" text-anchor="end">现在</text>
 ${a.map((v,i)=>{let t=S.time-(a.length-1-i);return `<rect x="${X(i)-239/(a.length-1)}" width="${478/(a.length-1)}" height="101" fill="transparent"><title>${t<S.market.since?'入场前模拟':stockWhen(t)}　${v} 虫币</title></rect>`}).join('')}</svg>`
}
function stockList(k){
 return `<div class="stLeft"><div class="stNames stLine"><span>物种股</span><span>近 7 天</span><span>股价</span><span>涨跌幅</span></div>${STOCK_SPECIES.map(sp=>{
 const x=S.market.book[sp];
 return `<button class="stLine ${sp===k?'selected':''}" onclick="stocks('${sp}')" aria-pressed="${sp===k}"><div>${pic(example(sp),42)}<div><b>${SP[sp].name}</b>${x.qty?`<small>持有 ${x.qty} 股</small>`:''}</div></div>${stockGraph(sp,true)}<b>${S.price[sp]}</b>${stockColor(stockChange(sp),stockRate(sp))}</button>`}).join('')}</div>
 <select class="stPick" aria-label="切换股票" onchange="stocks(this.value)">${STOCK_SPECIES.map(sp=>`<option value="${sp}" ${sp===k?'selected':''}>${SP[sp].name}　${S.price[sp]} 虫币　${stockRate(sp)}${S.market.book[sp].qty?'　持有 '+S.market.book[sp].qty+' 股':''}</option>`).join('')}</select>`
}
function stockPanel(k){
 const x=S.market.book[k],v=S.price[k],d=stockChange(k),peak=stockSeasons[stockPeak[k]],score=stockFactors(x);
 const sum=score.reduce((a,b)=>a+b,0);
 const stats=[['实物供需',`买 ${x.demand+x.purchases} · 售 ${x.supply+x.releases}`],['竞技表现',x.apps?`${x.apps} 次 · 胜率 ${Math.round(x.wins*100/x.apps)}%`:'暂无出场'],['季节',peak+'季旺销'],['事件',x.shock?'消息影响':'平静'],['其他','波动与回调']];
 return `<div class="stBoard">
 <div class="stPrice"><div class="stFlex"><div class="stSymbol">${pic(example(k),48)}<div><h3>${SP[k].name}</h3><small>前价 ${stockLast(k)}　/　每股虫币</small></div></div>
 <div class="stPriceNum"><strong>${v}</strong> ${stockColor(d,stockRate(k))}</div></div>
 ${stockGraph(k)}
 <div class="stFlex stDates"><span>成虫估价 × ${v}%</span><div>${[15,61].map((n,i)=>`<button onclick="stockPeriod=${n};stocks('${k}')" class="${stockPeriod===n?'chosen':''}">${i?'30 天':'7 天'}</button>`).join('')}</div></div></div>
 <div class="stFactors">${stats.map(([a,b],i)=>`<div><span>${a} ${stockColor(score[i])}</span><small>${b}</small></div>`).join('')}</div>
 <button class="stNews" onclick="stocks('${k}',2)">${icon('book')}<span>${x.cup?'林间杯夺冠，冠军物种热度额外 +8':x.story?esc(x.story):x.releases?'成虫转交增加了市场供给':x.purchases?'幼虫成交带动需求':'本期股价变动 '+signedStock(d)+' 点，点击查看市场快讯'}${d!==sum?' · 触及价格边界':''}</span>${icon('right')}</button>
 <div class="stTicket"><div class="stFlex"><b>持有 ${x.qty} 股</b><span>${x.qty?'均价 '+round(x.cost/x.qty)+'　浮盈亏 '+stockColor(v*x.qty-x.cost):'每种限持 '+STOCK_LIMIT+' 股'}</span></div>
 <div class="stTrade">
 <div class="stCount"><button aria-label="减少股数" onclick="stockQty('${k}',-1)">−</button><input id="stockQty" type="number" inputmode="numeric" aria-label="交易股数" value="1" min="1" max="${STOCK_LIMIT}" step="1" oninput="stockQty('${k}')"><span>股</span><button aria-label="增加股数" onclick="stockQty('${k}',1)">＋</button></div>
 <button class="btn stBuy" id="stBuy" onclick="placeStock('${k}',1)">买入</button>
 <button class="btn stSell" id="stSell" onclick="placeStock('${k}',-1)">卖出</button>
 </div>
 <div class="stFlex stMax"><button onclick="stockQty('${k}',0,1)">最多买 ${Math.min(STOCK_LIMIT-x.qty,Math.floor(S.cash/v))} 股</button><small>卖出费率 1% · 向上取整</small><button onclick="stockQty('${k}',0,-1)" ${!x.qty?'disabled':''}>填入持股数</button></div>
 <small id="stHint" role="status"></small></div></div>`
}
function stockQty(k,delta=0,all=0){
 const q=$('stockQty'),x=S.market.book[k],v=S.price[k],max=Math.min(STOCK_LIMIT-x.qty,Math.floor(S.cash/v));
 if(all)q.value=all===1?Math.max(1,max):x.qty;
 if(delta)q.value=clamp(Math.floor(Number(q.value)||0)+delta,1,STOCK_LIMIT);
 const n=Number(q.value),bad=!Number.isInteger(n)||n<1||n>STOCK_LIMIT,buy=$('stBuy'),sell=$('stSell');
 buy.disabled=bad||n>max;sell.disabled=bad||n>x.qty;
 buy.textContent='买入'+(bad?'':' · '+(v*n));sell.textContent='卖出'+(bad?'':' · '+(v*n-stockFee(v*n)));
 $('stHint').textContent=bad?'请输入 1 到 '+STOCK_LIMIT+' 的整数股数。':buy.disabled&&sell.disabled?'可用虫币或持股数量不足，请减少股数。':'';
}
function placeStock(k,dir){
 const n=Number($('stockQty').value),result=stockTrade(k,dir,n);
 if(result)stocks(k,0,result);else stockQty(k)
}
function stockNext(k){
 advance(1);
 if(!$('modal').open)stocks(k)
}
function stockPortfolio(k){
 const book=S.market.book,positions=STOCK_SPECIES.filter(sp=>book[sp].qty),trades=S.market.ledger;
 return `<div class="stLog"><h3>持仓明细</h3>${positions.map(sp=>{
 const x=book[sp],v=x.qty*S.price[sp];
 return `<button class="stRecord" onclick="stocks('${sp}')">${pic(example(sp),44)}<span class="grow"><b>${SP[sp].name}　${x.qty} 股</b><small>均价 ${round(x.cost/x.qty)} · 现价 ${S.price[sp]}</small></span><span>市值 ${v}<small>浮盈亏 ${stockColor(v-x.cost)}</small></span>${icon('right')}</button>`}).join('')||'<div class="res">还没有持股。选择「行情交易」，用虫币买入看好的物种。</div>'}
 <h3>最近成交 <small>　最多保留 100 笔</small></h3>${trades.map(r=>`<button class="stRecord" onclick="stocks('${r.k}')"><span class="grow"><b>${r.dir===1?'买入':'卖出'} · ${SP[r.k].name}</b><small>${stockWhen(r.t)}　${r.n} 股 × ${r.v} 虫币</small></span><span>${signedStock(-r.dir*r.n*r.v-r.fee)} 虫币<small>${r.dir>0?'买入免手续费':'手续费 '+r.fee+' · 盈亏 '+stockColor(r.profit)}</small></span></button>`).join('')||'<small>暂无成交记录。</small>'}</div>`
}
function stockBulletin(k){
 return `<div class="stLog"><div class="stGuide"><h3>股价怎样变化</h3>
 <p>每个游戏日早晚各结算一次。每只股票对应一个物种，股价也是成虫估价的百分比。比如股价 108，成虫就按基础估价的 108% 出售。股价在 68 到 142 之间波动。交易栏中间的数字是本次交易股数，红键显示买入支出，绿键显示卖出净收入。</p>
 <p>市场里其他饲育家的购买与出售、两场模拟相扑、季节、随机事件和向常价 100 的回调共同影响行情。春夏秋冬在每个赛季第 1、9、16、24 天开始。旺季加 1 点，对季减 1 点。</p>
 <p>每半天从虫铺购入同种的前两只幼虫各涨 1 点。出售成虫按成交前价格收款，随后跌 6 点。私下繁育、野采带回、持有甲虫和买卖股票本身都不会改变价格。</p>
 <p>比赛双方都按出场次数和胜率计入热度，每半天最多加 4 点。林间杯冠军额外加 8 点。每种限持 12 股，买入免手续费，卖出收 1% 手续费，向上取整。浮盈亏未扣卖出费，已实现盈亏已扣费。</p></div>
 <h3>市场快讯　<small>数字为单项影响点数，点消息查看对应股票</small></h3>${S.market.news.map(e=>`<button class="stRecord" onclick="stocks('${e.k}')"><span class="grow"><small>${stockWhen(e.t)}　·　${SP[e.k].name}</small><b>${esc(e.headline)}</b></span>${stockColor(e.delta)}${icon('right')}</button>`).join('')||'<small>已接续原存档报价，推进半天后会有新消息。</small>'}</div>`
}
function stocks(k=cur()?.sp||'rain',tab=0,receipt=''){
 const s=stockSummary();
 const top=`<div class="stTabs stFlex"><div>${['行情交易','我的持仓','快讯与规则'].map((n,i)=>`<button class="${i===tab?'chosen':''}" onclick="stocks('${k}',${i})">${n}</button>`).join('')}</div><span>${stockSeasons[stockCycle(S.time)]}季 · ${stockWhen(S.time)}</span></div>
 <div class="stTotals"><div>可用虫币 <b>${stockMoney(S.cash)}</b></div><div>持仓市值 <b>${stockMoney(s.value)}</b></div><div>浮动盈亏 ${stockColor(s.profit)}</div><div>已实现盈亏 ${stockColor(s.net)}</div></div>`;
 modal('甲虫股票交易所',`<div class="stocks">${top}
 ${tab===0?`<div class="stMain">${stockList(k)}${stockPanel(k)}</div>`:tab===1?stockPortfolio(k):stockBulletin(k)}
 <div class="stFlex stBottom"><button onclick="marketList()">查看成虫报价 ${icon('right')}</button><span>时间推进也会影响饲育箱</span>${button(light()?'到傍晚 · 更新行情':'到明早 · 更新行情',`stockNext('${k}')`,'main')}</div></div>`,'wide');
 if(tab===0){
   stockQty(k);if(receipt)$('stHint').textContent='✓ '+receipt;
   const list=document.querySelector('.stLeft'),selected=list?.querySelector('.selected');
   if(selected&&selected.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom)list.scrollTop=selected.offsetTop-list.offsetTop-list.clientHeight*.45
 }
}
