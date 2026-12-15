function genView(a,b,k){
 const pools=chance(a,b,k), out={};
 for(const [pattern,ratio] of Object.entries(pools)){
   let t= k==='h'?colors[hueKey({genes:{h:pattern}})]:k==='p'?coat[patternKey({genes:{p:pattern}})]:({BB:'原色',Br:'携红',rr:'红底',GG:'基础',Gg:'亮泽',gg:'镜光',YY:'无纹',Yy:'携金',yy:'金纹'})[pattern];
   out[t]=(out[t]||0)+ratio
 }
 return Object.entries(out).map(([t,p])=>t+' '+p+'%').join('　')
}
function breeding(id,partner,mode=0){
 if(get(id)?.burst8)return heritage.info(id);
 const list=S.list.filter(v=>adult(v)&&!v.burst8);
 if(!list.length)return modal('繁育',`<p>选择一对同种异性成虫进行配对。已完成爆种繁育的亲本不再参与配对。</p>${button('回饲育室','closeBox()','main')}`);
 const a=list.find(x=>x.id===id)|| (list.includes(cur())?cur():list[0]),others=list.filter(v=>v.sp===a.sp&&v.sex!==a.sex),b=others.find(x=>x.id===partner)||others.find(v=>compatible(a,v)&&combo(a,v))||others.find(v=>compatible(a,v))||others[0];
 const col=(v,pool,f)=>`<div class="pairCard">${v?`<div class="row">${pic(v,78)}<div class="grow"><b>${v.talent}　${sex(v)}</b><div class="muted">${familyMark(v)}</div><small>${v.mm} mm</small></div></div><select aria-label="${f?'第二只亲本':'第一只亲本'}" onchange="breeding(${f?a.id+',':''}+this.value)">${pool.map(x=>`<option value="${x.id}" ${x.id===v.id?'selected':''}>${esc(x.name)} ${sex(x)} · ${spec(x).name}</option>`).join('')}</select><small>${morph(v)}　·　${v.recover?'休息 '+v.recover/2+' 天':v.energy<45?'需要 45 活力':'活力 '+v.energy}</small>`:'<p>还缺同种异性成虫。野采会优先遇到你需要的性别。</p>'+button('去野采','wildTrip()')}</div>`;
 if(!b)return modal('繁育 · 选择亲本',`${heritage.banner()}<div class="columns">${col(a,list,false)}${col(null,[],true)}</div><small>仅同种异性成虫可配对，也可从虫铺选购指定性别的幼虫。</small>`);
 const free=Math.min(5,space()),{blend,rates,random,fused}=traitOdds(a,b,mode),cost=mode===3?180:mode?90:0;
 const bands=[[a.talent,rates[0]],[b.talent,rates[1]],['随机新特性',random],...(blend?[[blend,fused]]:[])].filter(x=>x[1]>0);
 if(a.talent===b.talent){bands[0][1]+=bands[1][1];bands.splice(1,1)}
 let inbred=a.parents.includes(b.id)||b.parents.includes(a.id)||a.parents.some(n=>b.parents.includes(n));
 modal('繁育 · 每枚卵单独遗传',`${heritage.banner()}<div class="columns">${col(a,list,false)}${col(b,others,true)}</div>
 <div class="breedWrap"><div class="forecast">
 <div class="row between"><h3>特性分布</h3><button class="smallbtn" onclick="atlas(1)">查看配方 ${icon('right')}</button><small>可用 ${S.cash} 虫币</small></div>
 <select id="boost" aria-label="培育方式" onchange="breeding(${a.id},${b.id},+this.value)">${['自然配对 · 免费',`定向遗传「${a.talent}」 · 90`,...(a.talent===b.talent?[]:[`定向遗传「${b.talent}」 · 90`]),...(blend?[`定向融合「${blend}」 · 180`]:[])].map((t,j)=>`<option value="${j}" ${mode===j?'selected':''}>${t}</option>`).join('')}</select>
 <div class="prob">${bands.map(([k,p])=>`<div style="width:${p}%"></div>`).join('')}</div><div class="chanceList">${bands.map(([k,p])=>`<span>${k} <b>${p}%</b></span>`).join('')}</div>
 <div class="recap">${blend?`<b class="row">${talentSymbol(blend)}融合「${blend}」</b>${fightTrait(blend)}<br>本窝至少融合一枚的概率约 ${round([2,3,4,5].reduce((sum,n)=>sum+25*(1-(1-fused/100)**Math.min(free,n)),0))}%（已计入窝数和空位）。`:'随机产生的普通特性与双亲不同。后天经历不遗传。'}</div>
 <div class="muted">家纹　${a.line===b.line?lineLabel(a)+' 100%':lineLabel(a)+' 50%　'+lineLabel(b)+' 50%'}</div></div>
 <div class="forecast"><h3>花色与体型</h3>${rows(geneKeys.map((k,i)=>[['体色','光泽','金纹','底色','花纹'][i],genView(a,b,k)]))}
 <small>子代平均体型潜力 ${(potential(a.genes)+potential(b.genes))/2}/12。实际体长还受食材、温度和成长经历影响。</small></div></div>
 ${pedigree13.preview(a,b,mode)}
 ${hatch10.preview(a,b,mode)}
 <div class="muted">${inbred?'<span class="warn">亲本有近亲关系。 </span>':''}双亲各消耗 10 活力，母虫休息 4 天。空位 ${space()} 个。</div>
 ${free<5?button('扩建饲育房','space11.open("pair",()=>breeding('+a.id+','+b.id+','+mode+'))'):''}${button(!free?'饲育架已满':!compatible(a,b)?'亲本需要休息':!funds(cost)?'虫币不足，请选择自然配对':`配对开产房 · ${free>2?`2～${free}`:free} 枚卵`+(cost?' · '+cost+' 虫币':''),`breed(${a.id},${b.id},${mode})`,'main',!free||!compatible(a,b)||!funds(cost))}`,'wide')
}
function breed(aid,bid,mode=0){
 const a=get(aid),b=get(bid),cost=mode===3?180:mode?90:0;if(!compatible(a,b)||!space()||!funds(cost)||![0,1,2,3].includes(mode)||mode===3&&!combo(a,b))return;
 const kids=hatch10.clutch(a,b,mode);
 const mother=a.sex==='F'?a:b;mother.recover=8;S.cash-=cost;S.league.broods++;
 for(let x of [a,b]){x.energy-=10;log(x,`与${x===a?b.name:a.name}配对，留下 ${kids.length} 枚卵。`)}
 focusBug(kids[0].id);nursery.clutch(kids)
}
