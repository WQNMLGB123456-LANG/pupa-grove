function example(sp,sex='M'){return {id:100,sp,stage:'adult',sex,genes:basic(),variant:3,jaw:6,talent:''}}
function storeFront(){
 modal('虫铺',`<div class="row between"><b>余额 ${S.cash} 虫币　·　空位 ${space()}</b>${button('整理饲育架','rackOffice.open("shop")')}${button('扩建饲育房','expandRack()','main')}</div>
 <div class="bar">${button('本周拍卖行','auction10.open()','au')}${button('设备与委托','workshop.open()')}${button('野采装备 · 永久升级','pupaField.gear()','main')}${button('去林地','wildTrip()')}</div><p>这里是固定基础系一龄幼虫，可以选择雌雄。基因都是 BB · GG · YY · NN · NN，个体特性随机，体型潜力 6/12。下图为成年雄虫示意。新色型基因来自野采。</p>
 ${Object.entries(SP).map(([k,v])=>`<div class="item">${pic(example(k),70)}<div class="grow"><h3>${v.name}</h3><small>食材 ${v.food==='虫食'?'虫食':v.sub} · ${v.price} 虫币</small><button class="stockShop" onclick="stocks('${k}')">${icon('stocks')}股价 ${S.price[k]} · 成虫报价 ${S.price[k]}%　›</button><div class="bar">${['M','F'].map(s=>button(s==='M'?'购入 ♂':'购入 ♀',`buy('${k}','${s}')`,'',!space()||!funds(v.price))).join('')}</div></div></div>`).join('')}<small>私下繁育不影响股价。每半天买入同种的前两只幼虫各增加 1 点需求，每只成虫成交后压低 6 点。点股价查看股票。</small>`)
}
function buy(sp,sex){
 if(!space()||!funds(SP[sp].price))return;
 const b=keep(make(sp,'L1',{sex,sexed:true,variant:3,jaw:5,weight:SP[sp].weight<1?.01:.18}));S.cash-=spec(b).price;marketBeetle(sp,true);focusBug(b.id);toast(`接回了${spec(b).name}幼虫。股价现为 ${S.price[sp]}。`)
}
function expandRack(){space11.open('shop')}

