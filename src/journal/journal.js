function journal(tab=0){
 modal('饲育手记',`<div class="bar">${['日常','旧照片','观察资料'].map((n,i)=>button(n,`journal(${i})`,i===tab?'main':'')).join('')}</div>
 ${tab===0?entries(S.events.slice(0,55)):tab===1?S.archive.map(b=>`<button class="item" onclick="profile(${b.id})">${pic(b,62)}<div class="grow">${esc(b.name)} · ${spec(b).name}<small>${esc(b.left)}　${esc(b.why)}</small></div>${icon('right')}</button>`).join('')||'<p>离开饲育室的个体会在这里留下照片和日记。</p>':`<p>以下资料用于参考外形和习性。基因、色型、性情、周期、温湿度和相扑均为游戏设定，不适用真实饲养。</p>
 ${Object.entries(SP).map(([k,v])=>`<div class="item"><div>${pic(example(k),68)}${pic(example(k,'F'),68)}</div><div class="grow"><h3>${v.name}</h3><i>${v.latin}</i><p>${v.face}${v.young}</p><a href="${v.src}" target="_blank" rel="noopener noreferrer">${v.link} ↗</a></div></div>`).join('')}
 <small>幼虫、食物与栖息环境均做了游戏化简化。另见 <a href="https://kmkjournals.com/upload/PDF/REJ/14/ent14_4_263_274_Makarov_Bokhovko.pdf" target="_blank" rel="noopener noreferrer">步甲幼体形态研究</a>。</small>`}`)
}
