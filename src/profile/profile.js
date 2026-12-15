function entries(records){return `<div class="list">${records.map(e=>`<div class="event"><small>${esc(e.date)}　${esc(e.name)}</small><span>${esc(e.msg)}</span></div>`).join('')||'<p>暂时没有记录。</p>'}</div>`}
function rows(data){return `<div class="data">${data.map(([k,v])=>`<div class="row between"><span>${k}</span><b style="text-align:right;overflow-wrap:anywhere">${v}</b></div>`).join('')}</div>`}
function geneDesc(b){
 const g=b.genes;
 return [['体色',g.c+' · '+({BB:'原色',Br:'携带红色',rr:'红色'})[g.c]],['光泽',g.g+' · '+({GG:'基础',Gg:'亮泽',gg:'镜光'})[g.g]],['条纹',g.y+' · '+({YY:'无纹',Yy:'携带金纹',yy:'金纹'})[g.y]],['底色',g.h+' · '+colors[hueKey(b)]],['花纹',g.p+' · '+coat[patternKey(b)]],['体型潜力',potential(g)+'/12']]
}
function individual(b){
 if(spec(b).familyArt)return fieldBody(b);
 if(b.sp==='jewel')return '窄长型';if(b.sp==='goliath')return '阔肩型';if(b.sp==='herc')return b.sex==='F'?'无角':b.jaw>=7?'长戟型':'中戟型';
 let s=b.sp==='rhino'?'角':b.sp==='bomb'?'足':'颚';
 return b.sp==='bomb'?'长足':b.sex==='F'?b.sp==='rhino'?'无角':'短颚':(b.jaw>=7?'长':b.jaw<4?'短':'中')+s
}
function profile(id){
 const b=get(id)||S.archive.find(v=>v.id===id);
 if(!b){
  const q=heritage.findLoan(id);if(!q)return;
  return modal('保育站借配档案',`<div class="item">${pic(q,96)}<div class="grow"><h3>${esc(q.name)}　${sex(q)} · #${pad(id)}</h3><p>${spec(q).name}　·　${q.mm} mm</p><span>${esc(q.talent)}　·　基础系</span></div></div><small>借配亲本只记在家谱中，不占饲育室的位置。</small>${rows(geneDesc(q))}${button('血统家谱','ancestry('+id+')','main')}`)
 }
 let v=spec(b),mate=S.list.find(x=>compatible(b,x)),alive=!!get(id);
 modal(`NO. ${pad(b.id)}　${esc(b.name)}`,`<div class="item">${pic(b,93)}<div class="grow"><h3>${v.name} ${sex(b)}</h3><i>${v.latin}</i><span>${label(b)} ${adult(b)?' · '+b.mm+' mm · '+individual(b):''}</span>${adult(b)?`<b>${morph(b)}　${rank(b)>=2?`<span class="chip rare">${rarity(b)}</span>`:''}</b>`:''}</div></div>
 <div class="bar">${button("家族图谱",`pedigree13.open(${id})`)}${alive?button("相处记忆",`bond13.open(${id})`):""}${alive&&adult(b)?button("3D 生态箱",`vivarium14.open(${id})`,"main"):""}</div>
 ${combat10.panel(b)}${heritage.meter(b)}<div class="bar">${button("展示个体卡",`specimenDeck.open(${id})`,"au")}${button("生命履历",`memories12.open(${id})`,"main")}${alive?button("成长影像",`broodFilm.open(${id})`)+button("同窝对照",`nursery.open(${id})`):""}</div>${!alive?`<div class="observe">${esc(b.left)} · ${esc(b.why)}</div>`:''}
 ${alive?`<div class="bar">${adult(b)?button(b.burst8?'已退出繁育':'配对预览',`breeding(${id})`,'main',b.burst8)+button('参加相扑',`arena(${id})`)+button('比大小',`measure(${id})`):grub(b)?button('称重',`weigh(${id})`):''}${button('看饲养箱',`focusBug(${id})`)}</div>`:''}
 ${b.crowns?`<div class="recap">★ 林间杯冠军　累计夺冠 ${Number(b.crowns)} 次</div>`:''}${adult(b)?effectCard(b):''}<div class="bar">${button('血统家谱',`ancestry(${id})`)}${adult(b)?button('查看融合配方',`talentBox(${id})`):''}${alive&&adult(b)?button('股票 · '+S.price[b.sp],`stocks('${b.sp}')`)+button('出售 · '+price(b),`offer(${id})`)+button('送拍',`auction10.open(${id})`,'au'):''}</div>
 ${rows([['来历',esc(b.source)],['世代',b.gen===0?'创始亲本':'F'+b.gen],...(adult(b)?[['性情',b.quirk],['天生特性',b.talent||'无'],['后天经历',b.mark||'无'],['相扑',v.skill+`　${b.wins} 胜 ${b.loss} 负`],...(chitin14.marks(b).length?[['实战擦痕',chitin14.marks(b).map(chitin14.markName).join(' · ')]]:[]),['繁育',b.burst8?'已完成爆种繁育':!alive?'已归档':b.recover?`再休息 ${b.recover/2} 天`:b.energy<45?'活力不足':mate?'有合适的亲本':'缺少可配对的另一只']]:[['后天经历',b.mark||'无']])])}
 ${b.parents.length?`<div class="bar">亲本 ${b.parents.map(n=>{let p=get(n)||S.archive.find(v=>v.id===n)||heritage.findLoan(n);return p?button('#'+pad(n)+' '+esc(p.name),`profile(${n})`):'#'+pad(n)}).join('')}</div>`:''}
 ${adult(b)?`<details open><summary>遗传记录</summary>${rows(geneDesc(b))}</details>`:'<div class="observe">花色和天生特性在羽化时揭晓。</div>'}
 ${hatch10.card(b)}
 <details open><summary>它的日记</summary>${entries(b.notes)}</details>
 ${alive?`<div class="bar">${button(b.reserve9?'整理 · 已在备用架':'整理 · 收起或转交',`rackOffice.open('room',${id})`,'main')+(!adult(b)&&groveMarket.eligible(b)?button('出售 · '+groveMarket.offer(b)+' 虫币',`rackOffice.open('room',${id})`):'')}</div>`:''}`)
}
