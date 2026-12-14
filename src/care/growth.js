function growthPanel(b){
 let w=b.weight,g=spec(b),proportion=clamp(w/g.weight,0,2), relative=clamp(proportion/(.30+b.prog*.077),.65,1.23);
 let estimate=g.base[+(b.sex==='F')]*(.64+.36*relative+(b.nursed?.04:0)),band=b.talent==='洞察'?.06:.13;
 return `<div class="skillPanel"><div class="row between"><h3>${b.stage==='L3'?'三龄体型估测':'幼体成长'}</h3><span class="chip">${b.nursed?'已用精料':'常规食材'}</span></div>
 ${b.stage==='L3'?`<b>约 ${round(estimate*(1-band))} – ${round(estimate*(1+band))} mm</b><small>按当前体重和发育进度估测，结果可能超出区间。${b.talent==='洞察'?`提前识别「洞察」，体型潜力 ${potential(b.genes)}/12。`:''}</small>`:'<small>三龄后可以估测成年体型。</small>'}
 ${b.nursed?'<small>本次精料已计入羽化体型。</small>':`<small>每只幼虫限用一次精料，体型系数增加 4 个百分点。余额 ${S.cash}。</small>${button('使用精料 · 100 虫币',`nurse(${b.id})`,'main',S.cash<100)}`}</div>`
}
function nurse(id){
 const b=get(id);if(!b||!grub(b)||b.nursed||S.cash<100)return;
 S.cash-=100;b.nursed=true;b.food=100;log(b,'投入一份精料，羽化时将增加体型系数。');render();weigh(id)
}
