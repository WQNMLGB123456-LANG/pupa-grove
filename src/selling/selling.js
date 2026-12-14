function offer(id){
 const b=get(id);if(!b)return;if(b.star)return rackOffice.open('room',id);modal('确认转交',`<p>将${esc(b.name)}交给另一位饲育家？${adult(b)?`收到 ${price(b)} 虫币。成交后，${spec(b).name}股价 ${S.price[b.sp]} → ${Math.max(68,S.price[b.sp]-6)}，后续成虫估价也随之调整。`:'转交未成熟个体不收取虫币。'}转交后无法取回，仍能在手记里看到记录。</p><div class="actions">${button('继续养',`profile(${id})`,'main')}${button('确认转交',`sell(${id})`,'bad')}</div>`)
}
function sell(id){
 const b=get(id);if(!b||b.star)return;
 if(adult(b)){const value=price(b);S.league.earned+=value;S.cash+=value;marketBeetle(b.sp,false)}
 log(b,'已转交给另一位饲育家。');remove(b,'转交');filter=0;closeBox();render();toast(adult(b)?`已转交。${spec(b).name}股价现为 ${S.price[b.sp]}。`:'记录已收入手记。')
}
