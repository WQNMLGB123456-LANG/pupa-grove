function orders(){
 const l=S.league;
 return [
  ['林地调查','野采带回一只甲虫',l.caught,1,120,'wildTrip()','去野采'],
  ['成双成对','选择同种的两只成虫，安置一窝卵',l.broods,1,160,'breeding()','去配对'],
  ['孵育手记','让自家繁育的子代完成首次羽化',l.fledged,1,300,'findBrood()','看幼体'],
  ['纹章展','自育出有家纹、且有新花色或稀有特性的成虫',l.exotic,1,480,'findBrood()','看家系'],
  ['八方来客','累计记录六种成虫，包含转交与离世个体',S.disc.sp.length,6,230,'atlas()','查图鉴'],
  ['经营有道','本季出售成虫收入达到 1,500 虫币',l.earned,1500,250,'marketList()','看报价']
 ]
}
function findBrood(){
 let candidates=S.list.filter(x=>x.gen>0).sort((a,b)=>Number(b.stage==='ready')-Number(a.stage==='ready'));
 if(!candidates.length)return breeding();
 let a=candidates.find(x=>!adult(x))||candidates[0];focusBug(a.id);if(adult(a))profile(a.id)
}
function marketList(){
 modal('个体报价',`<p>出售会转交个体，压低同种报价。家谱与已获奖杯会保留。</p>${S.list.filter(adult).map(b=>`<div class="item">${pic(b,58)}<div class="grow"><b>${esc(b.name)} · ${spec(b).name}</b><small>${morph(b)}　${lineLabel(b)}</small></div>${button('报价 '+price(b),`offer(${b.id})`)}</div>`).join('')||'<p>暂无成虫。</p>'}`)
}
function claim(i){
 const o=orders()[i],l=S.league;if(!o||l.taken.includes(i)||o[2]<o[3])return;
 l.taken.push(i);S.cash+=o[4];log(null,`「${o[0]}」已完成，获得 ${o[4]} 虫币。`);render();season(1)
}
function canClaim(){return orders().filter((o,i)=>o[2]>=o[3]&&!S.league.taken.includes(i)).length}
