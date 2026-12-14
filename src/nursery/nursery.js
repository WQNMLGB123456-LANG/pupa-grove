/* Siblings, development strategies and a tactile, optional workbench.
   The clutches are already safely in S.list before the camera opens. */
const nursery=(()=>{
 const ways=[
  ['自然','舒适时按常规节奏成长。','免费','leaf'],
  ['巨型','舒适时每半天多积累 0.4 天慢养收益，发育进度少 0.08 天。','额外食量 2','ruler'],
  ['速成','舒适时每半天多发育 0.12 天，提早化蛹会少几次增重。','额外食量 1','clock'],
  ['竞技','每满 3 天舒适训练，相扑基础值多 1 点，至多加 4 点。','每半天 2 币','trophy'],
  ['精细','不适时缓解一半的照料评分损失，恢复 3 点活力。','每半天 2 币','care'],
  ['实验','舒适时每半天随机多增重 50% 或少增重 35%，各有一半机会。','额外食量 2','gene']
 ];
 const jars=[
  ['标准瓶',0,'补足食物，恢复 5 点活力。','#607d68'],
  ['宽体瓶',65,'补足食物。舒适时增重再加 10%。','#a5652d'],
  ['保湿瓶',45,'补足食物。接近湿度下限时，每半天补 1% 水分。','#40797a']
 ];
 const key=b=>b.hatch10?`nest-${b.id-b.hatch10.index}`:b.parents.length?`${b.sp}-${b.born}-${b.parents.slice().sort((a,b)=>a-b).join('.')}`:`single-${b.id}`;
 const siblings=b=>S.list.filter(x=>key(b)===key(x));
 const nut=b=>b.nur&&typeof b.nur==='object'&&!Array.isArray(b.nur)?b.nur:(b.nur={});
 const track=b=>Number.isInteger(b.nur?.plan)&&ways[b.nur.plan]?b.nur.plan:0;
 const jar=b=>Number.isInteger(b.nur?.pot)&&jars[b.nur.pot]?b.nur.pot:0;
 const train=b=>Number.isInteger(b.nur?.drill)?clamp(b.nur.drill,0,24):0;
 const training=b=>!b.id?0:Math.floor(train(b)/6);
 const fmt=n=>(+n.toFixed(n<1?3:2))+'';
 const note=b=>String(b.nur?.label||'').slice(0,14);
 const born=t=>1+Math.floor((t+1)/2);
 const tim=t=>`第 ${born(t)} 天${t%2?'早':'晚'}`;
 const sample=(b,t,w)=>{
   let d=nut(b);
   if(!Array.isArray(d.trace))d.trace=[];
   if(d.trace.at(-1)?.[0]!==t)d.trace.push([t,Math.round(w*1e5)/1e5]);
   if(d.trace.length>96)d.trace=d.trace.slice(-96)
 };
 function tick(b,ok){
   if(!grub(b))return;
   const d=nut(b),p=track(b),j=jar(b);
   let gain=0;
   if(ok){
     const g=isTalent(b,'健壮')?1.08:b.stage==='L3'&&isTalent(b,'破阵','镜甲')?1.12:isTalent(b,'汲取','月蚀')&&b.food>=50?1.10:1;
     gain=spec(b).weight*[0,.038,.052,.077][ticks(b)]*.5*g*(b.climate<0?.91:1);
     if(!d.trace?.length)sample(b,S.time-1,Math.max(0,b.weight-gain));
   }
   if((p===3&&train(b)<24)||p===4){
     if(!funds(2)){
       d.plan=0;log(b,'虫币不足，暂改为自然培育。已获得的训练点保留。')
     }else{
       S.cash-=2;
       if(p===3&&ok){
         d.drill=train(b)+1;
         if(d.drill%6===0)log(b,`相扑基础训练 +${training(b)}。${d.drill===24?'完成全部训练，后续不再扣费。':''}`)
       }
       if(p===4&&!ok){
         const prior=Number.isFinite(d.sum)?d.sum:b.careSum;
         const add=prior===b.careSum&&b.careN>1?.10:.5*(1-clamp(b.careSum-(b.careN===1?0:prior),0,1));
         b.careSum=Math.min(b.careN,b.careSum+add);b.energy=clamp(b.energy+3);
       }
     }
   }
   d.sum=b.careSum;
   if(ok){
     // Separate early / late growth spurts keep even apparently identical
     // siblings recognisable. Adult colour, pattern and trait stay concealed.
     const phase=Math.sin(b.id*1.39+b.variant*.36);
     const tendency=(potential(b.genes)-6)*.008+phase*[0,.086,.051,-.036][ticks(b)];
     const scale=1+tendency+.025*Math.sin(.63*b.careN+b.id*.97);
     b.weight+=gain*(scale-1);gain*=scale;
     if(p===1){b.prog-=.08;b.slow+=.4}
     if(p===2)b.prog+=.12;
     if(p===5){
       const high=Math.random()<.5;b.weight+=gain*(high?.50:-.35);
       d.last=high?'增重加快':'增重放缓'
     }
     if(j===1)b.weight+=gain*.10;
   }
   b.food=clamp(b.food-[0,2,1,0,0,2][p]);
   if(j===2&&b.hum<moistureBand(b)[0]+6)b.hum=clamp(b.hum+1);
   sample(b,S.time,b.weight);
 }
 function points(b){
   const s=new Map();
   for(const pair of [...b.measured.slice(-96),...(Array.isArray(b.nur?.trace)?b.nur.trace.slice(-96):[])]){
     if(Array.isArray(pair)&&Number.isSafeInteger(pair[0])&&Number.isFinite(pair[1])&&pair[1]>=0&&pair[1]<1e4&&pair[0]<=S.time&&pair[0]>=0)s.set(pair[0],pair[1])
   }
   if(grub(b))s.set(S.time,b.weight);
   return [...s.entries()].sort((a,b)=>a[0]-b[0])
 }
 const colors=['#ffda89','#7ad9bb','#f39693','#90bbff','#d3baf5','#a7ce77'];

 function chart(batch,b,kin=false){
   const sibs=batch.map(v=>points(v));
   const parents=b.parents.map(id=>get(id)||S.archive.find(v=>v.id===id)).filter(x=>x&&points(x).length>1);
   const compare=parents.length>0&&sibs[batch.indexOf(b)].length>0;
   const people=kin?[b,...parents]:batch;
   const start=sibs[batch.indexOf(b)][0]?.[0];
   const nodes=kin?people.map(x=>{const p=points(x);return p.map(([t,w])=>[t-p[0][0]+start,w])}):sibs;
   const all=nodes.flat(),minT=Math.min(S.time,...all.map(d=>d[0])),maxT=Math.max(minT+1,...all.map(d=>d[0])),maxH=Math.max(...all.map(d=>d[1]),.02)*1.12;
   const px=t=>52+420*(t-minT)/(maxT-minT),py=v=>158-v/maxH*123;
   const lines=nodes.map((line,i)=>{
     if(!line.length)return '';
     let [last,w]=line.at(-1),main=people[i].id===b.id,c=colors[i%colors.length],path=line.map(([t,v],j)=>`${j?'L':'M'}${px(t)},${py(v)}`).join(' ');
     return `<g opacity="${main?1:.8}">${main&&line.length>1?`<path d="${path}V158H${px(line[0][0])}Z" fill="url(#nuFade)"/>`:''}<path d="${path}" fill="none" stroke="${c}" stroke-width="${main?3.1:2}" stroke-linejoin="round" stroke-linecap="round" ${main?'':'stroke-dasharray="5 4"'}/><circle cx="${px(last)}" cy="${py(w)}" r="${main?5:3.5}" stroke="#163e33" stroke-width="1.5" fill="${c}"/></g>`
   });
   const idx=people.indexOf(b),endLabel=t=>kin?'第 '+(1+(t-minT)/2)+' 天':tim(t);
   return `<div class="nChart" data-kin="${kin?1:0}"><div><b>${kin?'亲子增重对照':'幼虫增重曲线'}</b>${compare?`<button id="nuCompare">${kin?'看同窝':'对照亲本'} ${icon('right')}</button>`:'<em>体重 / g</em>'}</div>${all.length?
    `<svg id="nGraph" viewBox="0 0 496 192" role="img" aria-label="${esc(b.name)}的幼虫增重曲线">
     <defs><linearGradient id="nuFade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${colors[idx%colors.length]}" stop-opacity=".32"/><stop offset="1" stop-color="${colors[idx%colors.length]}" stop-opacity=".02"/></linearGradient></defs>
     ${[0,1,2,3].map(n=>`<path d="M52 ${158-n*41}h425" stroke="#fff" stroke-opacity=".17" stroke-dasharray="3 4"/><text x="43" y="${163-n*41}" text-anchor="end">${fmt(maxH*n/3)}</text>`).join('')}
     <text x="52" y="184">${endLabel(minT)}</text><text text-anchor="end" x="476" y="184">${endLabel(maxT)}</text>
     ${lines.filter((l,i)=>i!==idx).join('')}${lines[idx]}<g id="nuMarker"></g></svg>`:
    `<div class="nEmpty">${icon('gene')}<span>${batch.some(x=>x.stage==='egg')?'等待第一枚卵孵化':'这批甲虫没有幼期称重记录'}</span></div>`}
    <small id="nuRead">${kin?`从首笔记录算起 · ${people.map((x,i)=>`<span style="color:${colors[i]}">${i?x.sex==='M'?'父':'母':'子'} #${pad(x.id)}</span>`).join('　')}`:all.length>1?'实线为当前个体，沿曲线滑动查看同期体重。':'每半天自动记录一次幼虫体重。'}</small></div>`
 }
 function bindGraph(batch,b){
   const graph=$('nGraph'),ctrl=$('nuCompare'),kin=graph?.parentElement.dataset.kin==='1';
   if(ctrl)ctrl.onclick=()=>{
     graph.parentElement.outerHTML=chart(batch,b,!kin);bindGraph(batch,b)
   };
   if(!graph)return;
   const members=kin?[b,...b.parents.map(id=>get(id)||S.archive.find(v=>v.id===id)).filter(x=>x&&points(x).length>1)]:batch;
   const start=points(b)[0]?.[0],nodes=members.map(x=>{let p=points(x);return kin?p.map(([t,w])=>[t-p[0][0]+start,w]):p});
   const all=nodes.flat(),minT=Math.min(S.time,...all.map(d=>d[0])),maxT=Math.max(minT+1,...all.map(d=>d[0])),maxH=Math.max(...all.map(d=>d[1]),.02)*1.12;
   const hint=$('nuRead').innerHTML;
   graph.onpointerdown=graph.onpointermove=e=>{
     const pt=graph.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
     const x=pt.matrixTransform(graph.getScreenCTM().inverse()).x;
     const t=Math.round(minT+clamp((x-52)/420,0,1)*(maxT-minT)),xx=52+420*(t-minT)/(maxT-minT);
     let mark=`<path d="M${xx} 25V159" stroke="#f5ebc9" opacity=".75" stroke-dasharray="2 3"/>`,txt=[];
     nodes.forEach((line,i)=>{
       let val=line.find(p=>p[0]===t);if(!val)return;
       const v=val[1],c=colors[i%colors.length];
       mark+=`<circle cx="${xx}" cy="${158-v/maxH*123}" fill="${c}" stroke="#173a29" stroke-width="1.4" r="4.3"/>`;
       txt.push(`<span style="color:${c}">#${pad(members[i].id)}　${fmt(v)}g</span>`)
     });
     $('nuRead').innerHTML=(kin?'第 '+(1+(t-minT)/2)+' 天':tim(t))+'　'+(txt.join('　')||'未记录');
     $('nuMarker').innerHTML=mark
   };
   graph.onpointerleave=()=>{$('nuRead').innerHTML=hint;$('nuMarker').innerHTML=''}
 }
 function groups(b){
   const ids=new Map();
   for(const x of [b,...S.list.slice().reverse()]){
     if(!ids.has(key(x))&&(x===b||!adult(x)||x.parents.length))ids.set(key(x),x)
   }
   return [...ids.values()].map(x=>`<option value="${x.id}" ${x===b?'selected':''}>${spec(x).name} · ${x.parents.length?`第${born(x.born)}天　${esc(x.source)}　${siblings(x).length}只`:`#${pad(x.id)}　${esc(x.name)}`}</option>`).join('')
 }
 const status=b=>!grub(b)?action(b)[0]:!b.food?'需要补食':wet(b)||heat(b)?'环境不适':b.stage==='L3'&&b.prog>=7?'开始筑室':track(b)===5&&b.nur?.last?esc(b.nur.last):({贪吃:'食痕密集',谨慎:'藏在深处',好动:'隧道纵横',好奇:'贴壁探看'})[b.quirk]||'正在取食';
 function open(id){
   const b=get(id)||S.list.filter(x=>x.parents.length&&!adult(x)).at(-1)||S.list.find(grub)||cur();
   if(!b){modal('同窝培育',`<p>饲育架暂时空着，可以去虫铺带回一只幼虫。</p>${button('去虫铺','storeFront()','main')}`);return}
   const batch=siblings(b),p=track(b),alive=b.stage==='egg'||grub(b);
   const list=batch.map((x,i)=>{
     let pts=points(x),last=pts.at(-1),before=last&&pts.filter(a=>a[0]<=last[0]-2).at(-1),diff=before?last[1]-before[1]:null;
     return `<div class="nKid ${x===b?'nSelected':''}" style="--ni:${colors[i%colors.length]}">
      <button class="nPick" onclick="nursery.open(${x.id})" aria-pressed="${x===b}">${pic(x,51)}
      <span><b>${esc(x.name)} ${sex(x)}</b> <em>#${pad(x.id)}</em><small>${esc(note(x))||hatch10.tag(x)||status(x)} · ${label(x)}</small></span>
      <strong>${last?fmt(last[1])+' g':adult(x)?x.mm+' mm':'—'}<small>${diff!=null&&last[0]-before[0]===2?'+'+fmt(Math.max(0,diff))+' g / 天':grub(x)?ways[track(x)][0]:' '}</small></strong></button>
      <button class="nStar" aria-label="标记重点个体 ${esc(x.name)}" aria-pressed="${!!x.star}" onclick="nursery.star(${x.id},${b.id})">${x.star?'★':'☆'}</button></div>`
   }).join('');
   modal('同窝培育',`<section class="nursery">
    <div class="nTop"><span>${icon('gene')} ${b.parents.length?'F'+b.gen+' · 同窝 '+batch.length+' 只':'单独饲育'}</span><select aria-label="选择繁育批次" onchange="nursery.open(+this.value)">${groups(b)}</select>
      <b>${icon('coin')}${S.cash.toLocaleString('zh-CN')}</b></div>
    <div class="nDuo"><div class="nSibs">${list}</div>${chart(batch,b)}</div>
    ${hatch10.card(b)}
    <div class="nMark"><b>#${pad(b.id)}　${esc(b.name)}</b><input id="nLabel" maxlength="14" placeholder="写下观察标签" aria-label="自定义观察标签" value="${esc(note(b))}" oninput="nursery.tag(${b.id},this.value)">
    <div>${['重点培育','巨型候选','留种观察'].map(t=>`<button onclick="nursery.tag(${b.id},'${t}',true)">${t}</button>`).join('')}</div></div>
    ${alive?`<div class="nPlans"><div class="nFlex"><b>幼虫培育路线</b><small>${b.stage==='egg'?'孵化后执行':jars[jar(b)][0]} · 可随时更换</small></div>
     <div>${ways.map(([n,a,t,ico],i)=>`<button class="nPlan" aria-pressed="${p===i}" onclick="nursery.change(${b.id},${i})">${icon(ico)}${n}</button>`).join('')}</div>
     <p>${ways[p][1]} <b>${ways[p][2]}</b>${p===3?'　已训练 '+train(b)/2+' / 12 天 · 赛场 +'+training(b)+'，满训后免费。':p===4?'　余额不足时自动改为自然培育。':''}</p></div>`:''}
    <div class="nFoot">${button('去看它',`focusBug(${b.id})`)}${grub(b)?button('称重记录',`weigh(${b.id})`):''}${typeof specimenDeck!=='undefined'?button('看个体卡',`specimenDeck.open(${b.id})`):''}
    ${grub(b)?button('换瓶称重',`nursery.repot(${b.id})`,'main'):typeof broodFilm!=='undefined'?button('成长影像',`broodFilm.open(${b.id})`,'main'):button('个体档案',`profile(${b.id})`,'main')}</div>
    </section>`,'wide');
   bindGraph(batch,b);
   const row=document.querySelector('.nSelected');if(row&&row.offsetTop+row.offsetHeight>row.parentElement.clientHeight)row.parentElement.scrollTop=Math.max(0,row.offsetTop-row.parentElement.offsetTop-16)
 }
 function change(id,i){
   const b=get(id);
   if(!b||(!grub(b)&&b.stage!=='egg')||!ways[i]||i===track(b))return;
   nut(b).plan=i;nut(b).sum=b.careSum;log(b,'选择「'+ways[i][0]+'」培育路线。');render();open(id)
 }
 function star(id,focus){let b=get(id);if(b){b.star=!b.star;render();open(focus)}}
 function tag(id,t,preset=false){
   const b=get(id);if(!b)return;
   nut(b).label=t.trim().slice(0,14);save();
   if(preset)open(id);
   else if(document.querySelector('.nSelected .nPick span small'))document.querySelector('.nSelected .nPick span small').textContent=(note(b)||hatch10.tag(b)||status(b))+' · '+label(b)
 }

 /* Two independently textured planes are brushed apart at the point of contact. */
 const W=864,H=378;
 function workPlane(){let c=document.createElement('canvas');c.width=W*2;c.height=H*2;let g=c.getContext('2d');g.scale(2,2);return g}
 function rng(seed){let n=seed>>>0;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
 function geom(g){
   const fill=c=>{g.fillStyle=c;g.fill()},stroke=(c,k=1)=>{g.strokeStyle=c;g.lineWidth=k;g.stroke()};
   function stops(a,cols){cols.forEach((c,i)=>a.addColorStop(i/(cols.length-1),c));return a}
   return {
    dot(x,y,w,h,c,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,2*Math.PI);fill(c)},
    arc(x,y,r,k,a,b,c){g.beginPath();g.arc(x,y,r,a,b);stroke(c,k)},
    line(a,b,x,y,c,k=1){g.beginPath();g.moveTo(a,b);g.lineTo(x,y);stroke(c,k)},
    rg(x,y,r,...cols){return stops(g.createRadialGradient(x,y,0,x,y,r),cols)},
    lg(x,y,a,b,...cols){return stops(g.createLinearGradient(x,y,a,b),cols)},
    fill,stroke
   }
 }
 function earth(g,seed,deep){
   const {dot,line,lg,rg,stroke,fill}=geom(g),r=rng(seed),pick=a=>a[~~(r()*a.length)];
   const chunks=deep?['#62412c','#281914','#291a12','#795138','#4e3424','#46291b']:['#73462d','#89603c','#301a10','#4f2a18','#54331e','#60331e','#6a402a'];
   g.fillStyle=deep?'#362017':'#59341d';g.fillRect(0,0,W,H);
   for(let i=0;i<220;i++)dot(r()*W,r()*H,12+r()*72,13+r()*42,r()<.55?'#1206002f':'#d5944b1c',r()*3);
   for(let i=0;i<13230;i++){
     let x=r()*W,y=r()*H,s=(deep?.74:1)*(.65+Math.pow(r(),3)*8),a=r()*Math.PI,q=.3+r()*.48;
     if(s>2)dot(x+1.5,y+s*.32,s*1.18,s*q*1.15,'#0d060477',a);
     g.save();g.translate(x,y);g.rotate(a);
     if(s>4){
       g.beginPath();g.moveTo(-s,0);
       for(let j=1;j<=8;j++){let t=j*.7854;g.lineTo(-s*Math.cos(t)*(.65+r()*.45),s*q*Math.sin(t)*(.72+r()*.5))}
       fill(pick(chunks));line(-s*.57,-s*q*.55,s*.28,-s*q*.61,'#ffde9e2d',.85);line(-s*.45,0,s*.28,0,'#ffe3ac13',.62)
     } else dot(0,0,s,s*q,pick(chunks));
     g.restore()
   }
   for(let i=0;i<(deep?820:1220);i++){
     let x=r()*W,y=r()*H,s=1+Math.pow(r(),3)*(deep?11:17);
     g.save();g.translate(x,y);g.rotate(r()*Math.PI);
     const w=.35+r()*s*.31;
     g.beginPath();g.moveTo(-s*.83,0);g.lineTo(-s*.56,-w*.34);g.lineTo(s*.36,-w*.7);g.lineTo(s,s*.12);g.lineTo(s*.43,w*.34);g.lineTo(-s*.69,w*.35);g.closePath();fill(pick(['#bc8750','#e1b377','#805433','#69402a','#97673e','#482711','#a56a37']));
     line(-s*.62,-w*.2,s*.55,-w*.25,'#fff1be7a',.4);line(-s*.6,w*.4,s*.65,w*.25,'#25140b88',.68);g.restore()
   }
   g.lineCap='round';
   for(let i=0;i<30;i++){
     let x=r()*W,y=r()*H;
     g.beginPath();g.moveTo(x,y);
     for(let j=0;j<4;j++){x+=r()*22+8;y+=r()*30-15;g.quadraticCurveTo(x-14*r(),y+8,x,y)}
     stroke('#190e0965',2.5);stroke('#fde5b740',.9)
   }
   function twig(x,y,l,a,d){
     if(d<1)return;
     g.save();g.translate(x,y);g.rotate(a);
     const h=d*1.9,ny=(r()-.5)*12;
     line(1,h*.4+4,l+3,ny+h*.4+4,'#160b08a5',h*1.32);line(0,0,l,ny,lg(1,-h/2,2,h/2,'#d39961','#644028','#301d14'),h);
     for(let j=0;j<l/4;j++){let v=r();line(v*l,ny*v-h*.34,v*l+1.4,ny*v+h*.16,'#20120c66',r()*2+.3)}
     line(0,-h*.3,l*.9,ny*.91-h*.35,'#fddd9480',h*.09);
     if(d>1){twig(l,ny,l*.7,r()*.48-.24,d-1);twig(l*.68,ny*.65,l*.46,-.4-r()*.6,d-2)}
     g.restore()
   }
   function leaf(x,y,s,a,green){
     g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);
     const colors=green?['#a8b856','#677632','#253912']:['#d19743','#89501c','#40230e'];
     for(let side of [-1,1]){
       g.beginPath();g.moveTo(0,0);for(let i=1;i<=22;i++){let t=i/22;g.lineTo(105*t,(17+(i%2?1:3)+r()*2)*side*Math.sin(Math.PI*t))}
       let shape=lg(18,-14,35,25,...colors);g.lineTo(0,0);
       g.shadowColor='#0a0a03d0';g.shadowBlur=7;g.shadowOffsetY=5;fill(shape);
       g.shadowBlur=0;g.shadowOffsetY=0;g.shadowColor='transparent';
       for(let i=1;i<10;i++){
         let j=i/10,k=side*19*Math.sin(Math.PI*j);
         g.beginPath();g.moveTo(j*100-8,0);g.quadraticCurveTo(j*100,j*k*.6,j*100+8,k*.95);stroke('#fee19b55',.85)
       }
       for(let j=0;j<55;j++){
         let f=r();dot(100*f,r()*side*16*Math.sin(Math.PI*f),r()*2.2,r()*1.3,'#22140444')
       }
     }
     line(-15,-1,95,-.9,'#f8d57ba8',1.4);line(-15,.5,95,.5,'#3822118f',.9);g.restore()
   }
   function moss(x,y,d){
     for(let i=0;i<34;i++){
       let off=r()*6.283,dl=r()*d,sx=x+Math.sin(off)*dl,sy=y+Math.cos(off)*dl*.53;
       dot(sx+2,sy+3,13,8,'#15170aa0');
       for(let j=0;j<58;j++){
         let a=r()*6.28,dist=r()*10;
         dot(sx+Math.sin(a)*dist,sy+Math.cos(a)*dist*.75,.6+r()*1.4,1+r()*3,pick(['#657329','#88963a','#4b531f','#425125','#9e9c40','#293a15']),a)
       }
     }
   }
   if(!deep){
     twig(-14,46,72,-.1,4);twig(W+8,H-88,59,2.33,4);twig(175,H+8,63,-.42,3);
     moss(26,27,73);moss(28,350,38);moss(806,372,62);moss(828,29,78);moss(572,4,35);
     leaf(11,73,1.25,-.5,true);leaf(14,87,.96,.29,true);leaf(38,361,1.20,-.68,false);leaf(801,18,1.26,2.93,false);leaf(818,345,.8,-2.4,true);
     leaf(830,358,1.08,-2.95,true);leaf(309,-11,.92,.41,true);
   }
   g.fillStyle=rg(334,130,560,'#ffcb6522','#572c1100','#1c090453');g.fillRect(0,0,W,H);
   const im=g.getImageData(0,0,W*2,H*2);
   for(let i=0;i<im.data.length;i+=4){let m=(r()-.5)*24;for(let k=0;k<3;k++)im.data[i+k]+=m}
   g.putImageData(im,0,0)
 }
 function egg(g,x,y,r=19,a=-.6,sign){
   const {dot,rg}=geom(g);
   g.save();g.translate(x,y);g.rotate(a);
   dot(2,r*.28,r*1.5,r*1.4,rg(0,3,r*1.5,'#1f100eff','#271404d0','#160b0000'));
   g.scale(1,.79);
   dot(0,0,r,r,rg(-r*.36,-r*.4,r*1.6,'#ffffee','#fff4cd','#d7b57b','#846036'));
   dot(0,0,r*.91,r*.92,rg(-r*.1,-r*.2,r,'#f3d4a688','#ffeeae6e','#fff9d262'));
   dot(-r*.36,-r*.46,r*.32,r*.17,'#ffffffaa',-.55);dot(-r*.11,-r*.67,r*.09,r*.05,'#fff');
   for(let i=0;i<55;i++){
      let t=i*2.398,dist=r*.86*Math.sqrt(i/55);
      dot(Math.cos(t)*dist,Math.sin(t)*dist,.4,.33,i%3?'#ffffef88':'#b28a4155')
   }
   if(sign===1){
     for(let i=-1;i<=1;i++){
       g.beginPath();g.moveTo(-r*.64,(-.34+i*.29)*r);
       g.quadraticCurveTo(-.12*r,(.1+i*.35)*r,.65*r,(.27+i*.26)*r);
       g.strokeStyle='#86974eb0';g.lineWidth=1.6;g.stroke()
     }
   }else if(sign===0||sign===2){
     for(let [u,v,k] of [[-.17,-.05,.17],[.29,.25,.13],[.12,-.29,.075],[-.22,.31,.065]]){
       dot(r*u,r*v,k*r,k*r*(sign?1.33:1),sign?'#be742b99':'#327c8e99',.38);
       dot(r*(u-k*.35),r*(v-k*.36),k*r*.33,k*r*.28,'#fffadaaa')
     }
   }
   g.restore()
 }
 function pocket(g,o){
   const {dot,rg,arc}=geom(g),r=rng(o.b.id*407+1),s=o.r;
   g.save();g.translate(o.x,o.y);
   dot(0,0,s*1.2,s*1.15,rg(2,3,s*1.16,'#2a1009','#200e07ca','#42220e00'));
   arc(0,0,s*.87,s*.06,.4,2.7,'#ffbf5c55');
   for(let i=0;i<s*4;i++){
     let a=r()*6.283,t=(.84+r()*.26)*s;
     dot(Math.sin(a)*t,Math.cos(a)*t,1+r()*3,.3+r()*1.5,['#7e4c26','#ab7d48','#644226','#2d1b12'][~~(r()*4)],a)
   }
   g.restore()
 }
 function grubPortrait(g,b,t,s){
   if(typeof broodFilm!=='undefined'&&broodFilm.larva)broodFilm.larva(g,b,t,s,s);
   else {g.save();g.scale(s/112,s/112);drawYoung(g,b,t);g.restore()}
 }
 function bench(kids,grubMode){
   const b=kids[0],r=rng(b.id*773+b.born*4271+S.time+9);
   const layers=[workPlane(),workPlane()],slots=Array.from({length:6},(_,i)=>i);
   const targets=kids.map((x,i)=>{
     const s=slots.splice(~~(r()*slots.length),1)[0],v=grubMode?69:40;
     return {b:x,x:grubMode?W*(.35+r()*.30):W*(.22+s%3*.28+(r()-.5)*.123),
       y:grubMode?H*(.4+r()*.20):H*(.30+Math.floor(s/3)*.42+(r()-.5)*.21),r:v,a:r()*1.9-.87,
       found:false,ready:false,pts:Array.from({length:42},(_,j)=>[Math.cos(j*2.4)*v*.76*Math.sqrt(j/42),Math.sin(j*2.4)*v*.76*Math.sqrt(j/42),false])}
   });
   modal(grubMode?'换瓶 · 找到幼虫':'开产房 · 寻找虫卵',`<section class="nursery nBench">
     <div class="nTop"><span>${icon('leaf')}${spec(b).name}</span><strong>${grubMode?esc(b.name)+' · '+label(b):esc(b.source)}</strong>
      <b id="nCount">${grubMode?'准备称重':'已发现 0 枚'}</b></div>
     <div class="nStage"><canvas id="nBrush" width="1728" height="756" aria-label="${grubMode?'在微微隆起的位置拨开基质':'在土层中轻扫发亮的位置'}" tabindex="0"></canvas>
       <div id="nGuide">${grubMode?'扫开微微隆起的基质，轻点幼虫上秤。':'沿透光的小缝轻扫，露出白卵后点一下取出。'}</div>
       <div id="nStack"></div></div>
     <div class="nTools">
      <button id="nWide" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m2 14 6 7 7-7-6-6ZM14 12l7-8-2-2-8 7M5 17l4-4m-2 6 3-3"/></svg>软毛刷</button>
      <button id="nFine" aria-pressed="false">${icon('ruler')}小木勺</button>
      <button id="nGlow" aria-pressed="false">${icon('sun')}侧光灯</button>
      <button id="nAuto">${grubMode?'自动上秤':'自动收卵'} ${icon('right')}</button></div>
     <small>${grubMode?'本次仅记录体重，确认换瓶后才会扣除虫币。':'所有卵都已安全登记。可随时关闭，余下的虫卵会自动安置。'}</small>
     </section>`,'wide');
   const canvas=$('nBrush'),ctx=canvas.getContext('2d'),{dot,rg,arc,line,fill,stroke}=geom(ctx),guide=$('nGuide'),count=$('nCount'),stack=$('nStack');
   ctx.scale(2,2);
   const [bottom,top]=layers;
   earth(bottom,149+b.id,true);earth(top,395+b.id*137,false);
   for(const o of targets)pocket(bottom,o);
   for(const o of targets){
     const {dot,rg,line}=geom(top),x=o.x-o.r*.22,y=o.y-o.r*.17;
     top.save();top.globalCompositeOperation='destination-out';
     dot(x,y,o.r*.31,5,rg(x,y,11,'#000','#0000'),o.a);
     top.restore();dot(o.x,o.y,o.r,o.r,rg(x,y,o.r,'#ffe9982b','#fff1ba08','#fff3d200'));
     line(x-11,y-4,x-1,y-6,'#fddea690',1.4);
     line(x-12,y+6,x+9,y+3,'#210e0899',1.8)
   }
   let active=false,tool=0,glow=false,done=false,hover=null,last=null;
   function quality(o){return o.pts.filter(v=>v[2]).length/o.pts.length}
   function clear(x,y,rr){
     let {dot,rg}=geom(top);top.save();top.globalCompositeOperation='destination-out';
     dot(x,y,rr*1.22,rr*1.22,rg(x,y,rr*1.23,'#000','#000','#000','#000b','#0000'));
     for(let i=0;i<12;i++){
       let a=r()*6.28;dot(x+Math.cos(a)*rr*.94,y+Math.sin(a)*rr*.94,1+r()*6,1+r()*2,'#000b',a)
     }
     top.restore()
   }
   function brush(x,y){
     const size=tool?22:44;
     clear(x,y,size);
     for(let o of targets)if(!o.ready){
       for(let pt of o.pts)if(!pt[2]&&Math.hypot(x-o.x-pt[0],y-o.y-pt[1])<=size)pt[2]=true;
       if(quality(o)>.72){
         o.ready=true;clear(o.x,o.y,o.r*1.19);
         guide.textContent=grubMode?'找到它了，点一下幼虫移到称重盘。':'虫卵已经露出来了，轻点它放入孵化盒。'
       }
     }
   }
   function putAway(o){
     if(!o.ready||o.found||done)return;
     if(grubMode){done=true;scale(b);return}
     o.found=true;
     let n=targets.filter(v=>v.found).length;
     count.textContent=`已发现 ${n} 枚`;
     stack.insertAdjacentHTML('beforeend',`<span><i class="shell${o.b.hatch10?.sign}"></i>#${pad(o.b.id)}</span>`);
     if(n===kids.length){
       done=true;guide.textContent=`全部找到！${n} 枚卵已安置在孵化盒。`;
       $('nAuto').innerHTML='同窝培育 '+icon('right');$('nAuto').onclick=()=>open(b.id);
       for(let k of ['nWide','nFine','nGlow'])$(k).disabled=true;
       hover=null
     }else guide.textContent=(o.b.hatch10?'#'+pad(o.b.id)+' · '+hatch10.tag(o.b)+'。':'')+'再找找别处的亮点，侧光灯能帮你看得更清楚。'
   }
   function paint(t){
     ctx.drawImage(bottom.canvas,0,0,W,H);
     for(let o of targets){
       if(o.found){
         ctx.save();ctx.textAlign='center';ctx.fillStyle='#f6cd84';ctx.font='bold 14px monospace';ctx.fillText('#'+pad(o.b.id),o.x,o.y+5);ctx.restore();continue
       }
       if(grubMode){
         const s=106+10*ticks(b);
         ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a);ctx.translate(-s/2,-s/2);
         grubPortrait(ctx,b,t,s);ctx.restore();
       }else egg(ctx,o.x,o.y,18+o.b.variant*.6,o.a,o.b.hatch10?.sign);
     }
     ctx.drawImage(top.canvas,0,0,W,H);
     if(glow&&!done){
       ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);
       for(const o of targets)if(o.ready){ctx.moveTo(o.x+o.r*1.1,o.y);ctx.arc(o.x,o.y,o.r*1.1,0,Math.PI*2)}
       ctx.fillStyle='#160f1b65';ctx.fill('evenodd');ctx.restore()
     }
     for(let o of targets)if(!o.found){
       const shine=.5+.5*Math.sin(2.8*t+o.b.id);
       let x=o.x-o.r*.22,y=o.y-o.r*.17;
       if(o.ready){
         arc(o.x,o.y,o.r*.92+1.8*shine,1.4,-.5,1.5,'#ffe49d');
         arc(o.x,o.y,o.r*.92+1.8*shine,1.4,2.6,4.6,'#ffe49d');
       }else{
         if(glow){let rad=o.r*2;dot(x,y,rad,rad,rg(x,y,rad,'#ffde77b8','#ffbd422e','#ffcc6400'))}
         if(shine>.18||glow){
           ctx.save();ctx.globalAlpha=glow?1:shine;
           dot(x,y,26,26,rg(x,y,26,'#fffac9bf','#ffce4c30','#fbae1f00'));
           const z=glow?10:5+2*shine;
           line(x-z,y,x+z,y,'#fffbd7',1.4);line(x,y-z,x,y+z,'#fffbd7',1.4);dot(x,y,2.1,2,'#fff');ctx.restore()
         }
       }
     }
     const shade=ctx.createLinearGradient(0,0,0,H);shade.addColorStop(0,'#170c064f');shade.addColorStop(.2,'#0000');shade.addColorStop(.72,'#0000');shade.addColorStop(1,'#160b03aa');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
     if(hover&&!done){
       const [x,y]=hover;ctx.save();
       const target=targets.find(v=>v.ready&&!v.found&&Math.hypot(v.x-x,v.y-y)<v.r*1.27);
       if(target){
         canvas.style.cursor='pointer';
         arc(target.x,target.y,target.r*1.04,2.5,0,6.284,'#fff2b5')
       }else{
         canvas.style.cursor='none';ctx.translate(x,y);ctx.rotate(-.73);
         const {lg}=geom(ctx);
         ctx.setLineDash([4,5]);arc(0,0,tool?22:44,1.5,0,6.284,'#fff4ccbb');ctx.setLineDash([]);
         ctx.shadowColor='#0009';ctx.shadowBlur=9;ctx.shadowOffsetY=5;
         line(0,0,0,158,lg(-9,0,9,0,'#492316','#dd9d58','#81411d','#421c0e'),15);
         if(tool)dot(0,0,14,22,lg(-12,0,12,0,'#895332','#dec490','#875c35','#482313'));
         else{
           ctx.shadowColor='transparent';for(let i=-28;i<=28;i++){
             line(i*.58,31,i,-5+Math.cos(i*.76)*1.9,['#9f6527','#f3dfad','#be9254','#e8c38e'][(i+28)%4],1.8)
           }
           ctx.fillStyle=lg(-18,0,18,0,'#4f4232','#ddd2b5','#7d786a','#211d1a');ctx.fillRect(-17,27,34,22);line(-17,29,17,29,'#ffedb9',1)
         }
       }
       ctx.restore()
     }
   }
   let prior=0;
   function frame(t){if(!$('modal').open||!canvas.isConnected)return;
     if(t-prior>45||done){paint(t/1e3);prior=t}
     if(!done)requestAnimationFrame(frame)
   }
   frame(performance.now());
   function pos(e){const box=canvas.getBoundingClientRect();return [(e.clientX-box.left)/box.width*W,(e.clientY-box.top)/box.height*H]}
   canvas.onpointerdown=e=>{
     if(done||active||e.button!==0)return;
     e.preventDefault();let [x,y]=pos(e);
     const hit=targets.find(v=>v.ready&&!v.found&&Math.hypot(v.x-x,v.y-y)<v.r*1.27);
     if(hit){putAway(hit);return}
     active=true;canvas.setPointerCapture(e.pointerId);last=hover=[x,y];brush(x,y)
   };
   canvas.onpointermove=e=>{
     if(done)return;
     let [x,y]=hover=pos(e);
     if(!active||!last)return;
     const [a,b]=last,n=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/12));
     for(let i=1;i<=n;i++)brush(a+(x-a)*i/n,b+(y-b)*i/n);
     last=hover
   };
   canvas.onpointerleave=()=>{if(!active)hover=null};
   canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{active=false;last=null;if(e.pointerType!=='mouse')hover=null};
   $('nWide').onclick=$('nFine').onclick=e=>{
     tool=+(e.currentTarget.id==='nFine');$('nWide').setAttribute('aria-pressed',!tool);$('nFine').setAttribute('aria-pressed',!!tool);
     guide.textContent=tool?'小木勺可以一点点拨开基质。':'软毛刷适合快速清理大块松土。'
   };
   $('nGlow').onclick=()=>{glow=!glow;$('nGlow').setAttribute('aria-pressed',glow)};
   $('nAuto').onclick=()=>{if(grubMode){done=true;scale(b)}else{done=true;open(b.id)}}
 }


 /* The original supplies take effect on placement. Hatch outcomes are
    evaluated separately, on the first transition into L1. */
 function cradle(kids,mom){
   const b=kids[0],m=esc(mom.name),aquatic=b.sp==='diver',leafy=['lady','frog'].includes(b.sp);
   const options=[
    ['水苔围边','drop','每枚卵的湿度最多增加 5%，保持在舒适区。','补湿'],
    [aquatic?'水草遮蔽':leafy?'鲜叶遮蔽':'落叶遮蔽','leaf','每枚卵的活力增加 5 点。','遮蔽'],
    ['备好口粮','bowl',`提前备好${foodName(b)}，孵化时食物增加 10%。`,'备粮']
   ];
   const terrain=aquatic?'浅水与草茎':leafy?'叶片与茎秆':spec(b).box;
   modal('布置产房',`<section class="nursery nBench nNest">
    <div class="nTop"><span>${icon('leaf')}${spec(b).name}</span><strong>${terrain}</strong><b>母虫　${m} ♀</b></div>
    <div class="nStage"><canvas id="nMother" width="1728" height="756" aria-label="母虫正在探索产房"></canvas>
      <div id="nGuide">给这一窝准备一份材料，观察${m}选择产卵位置。</div></div>
    ${hatch10.scene(kids)}
    <div class="nMaterials">${options.map(([name,iconName,tip],i)=>`<button aria-pressed="false" id="nNest${i}">
      <b>${icon(iconName)}${name}</b><small>${tip}</small>${hatch10.offer(kids,i)}</button>`).join('')}</div>
    <div class="nNestFoot"><small>${b.hatch10?'每枚另有 5% 星露。未选材料就离开会自然安置，20% 快长，75% 平稳。':'产卵过程已快放。关闭后自动安置，保留全部子代。'}</small>
     <button id="nNow" class="btn main">直接开产房 ${icon('right')}</button></div>
    </section>`,'wide');
   const cv=$('nMother'),guide=$('nGuide'),g=cv.getContext('2d'),bg=workPlane(),over=workPlane(),r=rng(b.id+S.time*17+123);
   g.scale(2,2);earth(bg,b.id+120,false);
   const {line,dot,lg,rg,stroke}=geom(bg);
   function moss(x,y,s,h,name){
     for(let i=0;i<155;i++){
       let t=r()*Math.PI*2,j=Math.sqrt(r()),a=s*Math.cos(t)*j+x,v=h*Math.sin(t)*j+y;
       dot(a+3,v+6,12,8,'#0b0b069e');
       for(let f=0;f<55;f++){
         let z=r()*11,d=r()*6.283;
         dot(a+z*Math.cos(d),v+z*Math.sin(d)*.7,r()*2.1,.6+3*r(),['#657536','#2e4720','#4b6324','#98a644','#aaad55','#4f5a13'][~~(r()*6)],d)
       }
     }
     for(let i=0;i<22;i++){
       let a=x+(r()-.5)*s*1.3,v=y+(r()-.5)*h*1.3;
       dot(a,v,3.2,2.7,rg(a+1,v+1,3.1,'#d9ffdd7c','#3f551688','#ebffdaab'));dot(a-1,v-1,1.1,.74,'#fffefa')
     }
   }
   function foliage(g,x,y,size,angle,green=false){
     const {dot,line,lg,rg,stroke,fill}=geom(g);
     g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
     const c=green?['#1b330e','#659031','#aac04b','#425f1c']:['#4d210f','#a36224','#d5a04c','#844418'];
     g.shadowColor='#130f0990';g.shadowBlur=12;g.shadowOffsetY=9;
     for(let z of [-1,1]){
       g.beginPath();g.moveTo(0,0);
       for(let i=1;i<=48;i++){
         let u=i/48;
         g.lineTo(164*u,z*Math.sin(u*Math.PI)*(34+Math.sin(u*18)*3+r()*3-i%2*3))
       }
       g.lineTo(0,0);fill(z<0?lg(40,3,94,-53,...c):lg(0,-33,38,40,...c.slice().reverse()));
       g.shadowColor='transparent';
       for(let i=0;i<9;i++){
         let t=i/9,a=t*131;
         let length=z*32*Math.sin(Math.PI*(a+16)/164);
         g.beginPath();g.moveTo(a,0);g.bezierCurveTo(a+5,5*z,a+24,.55*length,a+26,length);
         stroke('#f6dd8e91',1.4);
         for(let j=0;j<3;j++){let p=j/3;line(a+5+p*16,length*(.22+p*.49),a+p*15-2,length*(.41+p*.53),'#ede89665',.7)}
       }
       for(let i=0;i<310;i++){
         let q=r(),a=r()*z*Math.sin(Math.PI*q)*29;
         dot(164*q,a,.25+r()*2,.28+r(),i%3?'#30180621':'#ffed892e')
       }
     }
     line(-20,0,155,1,'#2a1e0d9f',3.2);line(-19,-1,157,0,'#fbe595b0',1.8);
     g.restore()
   }
   if(aquatic){
     bg.fillStyle=lg(0,10,0,H,'#17504782','#357c6bb8','#264e44ba');bg.fillRect(0,0,W,H);
     for(let i=0;i<36;i++){
       const x=W*r(),y=H*r();bg.beginPath();bg.ellipse(x,y,6+24*r(),1+5*r(),0,0,6.3);stroke('#e9ffd629',.8)
     }
   }
   const add=leafy||aquatic;
   moss(155,108,93,48);moss(92,163,48,25);
   foliage(bg,341,129,1.17,-.3,true);foliage(bg,345,111,1.08,.23,add);foliage(bg,484,75,.91,2.54,true);
   // A ribbed leaf nest or a cross-section of the species' medium.
   for(let i=0;i<190;i++){
     let f=r()*6.28,dx=Math.cos(f),dy=Math.sin(f),dist=Math.sqrt(r()),a=696+dx*100*dist,v=123+dy*63*dist;
     dot(a+2,v+4,10,6,'#25170aa0');
     dot(a,v,9+r()*4,4+r()*5,rg(a-2,v-3,13,'#daa25c','#996231','#442813'),f);
     for(let j=0;j<6;j++)line(a+4*r()-2,v-5*r(),a+7*r()-2,v+2*r(),'#47281052',.8)
   }
   foliage(bg,615,77,.67,.46,true);foliage(bg,768,122,.74,2.44,add);
   const sites=[[171,145],[422,144],[701,151]];
   for(let i=0;i<3;i++){
     let [x,y]=sites[i];dot(x,y,66,38,rg(x,y,65,'#110805e2','#160803b0','#351a0c00'));
     foliage(over,x+55,y+19,.75,-2.97,i===0||add);
     if(i===1)foliage(over,x-80,y-9,.95,.36,add)
   }
   const now=$('nNow');let start=0,choice=-1,closed=false,prev=0;
   function leave(){
     if(closed||!cv.isConnected||!$('modal').open)return;
     closed=true;bench(kids,false)
   }
   now.onclick=leave;
   function choose(i){
     if(choice>=0||closed)return;
     choice=i;start=performance.now()/1000;
     for(let j=0;j<3;j++){
       let btn=$('nNest'+j);btn.setAttribute('aria-pressed',i===j);btn.disabled=i!==j
     }
     for(const x of kids){
       if(Number.isInteger(x.nur?.nest))continue;
       nut(x).nest=i;
       if(i===0)x.hum=Math.max(x.hum,Math.min(spec(x).wet[1]-1,x.hum+5));
       if(i===1)x.energy=clamp(x.energy+5);
       if(i===2)x.food=clamp(x.food+10);
       log(x,`母虫${mom.name}的产房 · ${options[i][0]}。`)
     }
     render();now.innerHTML='跳过动画 '+icon('right');
     if(matchMedia('(prefers-reduced-motion:reduce)').matches)leave()
   }
   for(let j=0;j<3;j++)$('nNest'+j).onclick=()=>choose(j);
   cv.onclick=e=>{
     const box=cv.getBoundingClientRect(),x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
     let i=sites.findIndex(([a,b])=>Math.hypot(x-a,y-b)<125);
     if(i>=0)choose(i)
   };
   const frame=ms=>{
     if(closed||!cv.isConnected||!$('modal').open)return;
     requestAnimationFrame(frame);if(ms-prev<45)return;prev=ms;
     let t=ms/1000,d=choice<0?0:t-start;
     if(d>3.75){leave();return}
     g.drawImage(bg.canvas,0,0,W,H);
     const {dot,line,rg,arc}=geom(g);
     if(b.hatch10&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
       const sky=b.hatch10.sky;
       g.save();
       if(sky===3){
         for(let j=0;j<5;j++){
           const x=100+j*160+36*Math.sin(t*.34+j),y=114+58*Math.cos(.28*t-j);
           dot(x,y,204,89,rg(x,y,156,'#cef1df40','#e0ead400'))
         }
       }else if(sky===4){
         for(let i=0;i<2;i++)for(let j=0;j<6;j++)
           arc(450,584,530+37*i+j*4,5,3.75,5.67,['#91b2ff36','#ad8af53c','#79e7a944','#ffe58544','#ffbe984a','#ff8d9044'][j])
       }else{
         for(let j=0;j<34;j++){
           const x=(j*53+(sky===2?t*26:0))%W,y=42+(j*83)%224+13*Math.sin(t*.95+j);
           g.globalAlpha=.25+.24*Math.cos(t*1.2+j*3);
           dot(x,y,sky===1?12:3,sky===1?4:3,['#acedea','#d6ed8d','#ffd66c'][sky],-.52)
         }
       }
       g.restore()
     }
     const sx=426,sy=266,[ex,ey]=sites[choice<0?1:choice];
     const f=clamp(d/2.15,0,1),q=f*f*(3-2*f),tx=ex-sx,ty=ey-sy;
     const angle=Math.atan2(tx,-ty)*clamp(3.25*f,0,1);
     const x=sx+tx*q+1.2*Math.sin(t*14)*Math.sin(q*3.14);
     const y=sy+ty*q-23*Math.sin(q*Math.PI)+1.5*Math.sin(t*6);
     if(choice>=0){
       const rad=75+Math.sin(t*4)*3;
       dot(ex,ey,rad*1.8,rad*1.8,rg(ex,ey,rad*1.8,'#ffd5665f','#eebf5f2d','#e49e2200'));
       guide.textContent=d<1.6?`${m}沿着边缘靠近${['水苔','叶片','食物'][choice]}。`:d<2.65?'前足正在拨开表层，枝叶开始轻轻颤动。':'它在这里停留了很久，下面似乎多了几处小小的隆起。'
     }
     g.save();g.translate(x,y);g.rotate(angle+.038*Math.sin(3*t));g.shadowColor='#110802dc';g.shadowBlur=13;g.shadowOffsetY=11;
     const size=158+clamp(mom.mm/4,0,25);
     g.drawImage(bugHD(mom,t*.83,f>0&&f<1?'walk':'',.6*Math.sin(t)),-size/2,-size/2,size,size);
     g.restore();
     if(d>1.96){
       for(let j=0;j<48;j++){
         let duration=(d-1.96)*1.7+j*.147,l=duration%1;
         const h=31*l*Math.sin(Math.PI*l),a=j*2.4;
         let dx=ex+Math.cos(a)*(l*49+49),dy=ey+Math.sin(a)*(l*36+31)-h;
         dot(dx,dy,1.4+j%3,1.5,['#82512b','#382619','#bc8648'][j%3],a)
       }
     }
     g.drawImage(over.canvas,0,d>1.9?Math.sin(d*19)*1.3:0,W,H);
     for(let j=0;j<3;j++){
       let [a,b]=sites[j];
       if(choice>=0&&choice!==j)continue;
       const text=options[j][3];g.save();g.translate(a,b-82);g.textAlign='center';
       g.fillStyle='#172e23df';g.beginPath();g.roundRect(-38,-15,76,30,15);g.fill();
       g.strokeStyle='#eac170ad';g.lineWidth=1;g.stroke();g.fillStyle='#ffe1a1';g.font='600 15px "Microsoft YaHei"';g.fillText((j+1)+' · '+text,0,5);g.restore()
     }
   };
   frame(performance.now())
 }
 function clutch(kids){
   const targets=kids.filter(x=>get(x.id)===x&&x.stage==='egg');
   if(!targets.length)return;
   if(targets.length>6)return open(targets[0].id);
   const mom=targets[0].parents.map(id=>get(id)||heritage.findLoan(id)).find(x=>adult(x)&&x.sex==='F');
   if(mom&&!targets.some(x=>x.nur?.nest!==undefined))cradle(targets,mom);else bench(targets,false)
 }
 const locked=b=>b.nur?.lastJar===b.stage;
 function repot(id){
   const b=get(id);if(!b)return;
   if(!grub(b))return open(id);
   if(locked(b))return scale(b);
   bench([b],true)
 }
 function bottle(c,idx){
   const g=c.getContext('2d'),{dot,line,lg,fill,stroke}=geom(g),r=rng(111+idx);
   g.scale(2,2);g.translate(54,3);if(idx===0)g.scale(.84,1);if(idx===1)g.scale(1.07,.97);
   g.lineJoin='round';dot(1,87,43,5,'#4936162a');dot(0,86,34,3,'#3d321b49');
   g.beginPath();g.moveTo(-26,14);g.bezierCurveTo(-26,24,-35,24,-35,32);g.lineTo(-35,77);
   g.bezierCurveTo(-35,91,35,91,35,77);g.lineTo(35,32);g.bezierCurveTo(35,24,26,24,26,14);g.closePath();
   fill(lg(-35,0,35,0,'#8e9388','#fffdf5','#e2e6dc','#e5e6d8','#9ea190'));stroke('#9f9b88',.8);
   g.save();g.clip();
   g.fillStyle=lg(-35,0,35,0,'#402c21','#805532','#75543b','#382215');g.fillRect(-33,34,66,49);dot(0,34,33,4,'#886344');
   for(let i=0;i<490;i++){let x=r()*63-31.5,y=33+r()*47;line(x,y,x+r()*4-2,y+r()*3-1,r()>.5?'#efc68b9f':'#311d1080',.4+r())}
   g.fillStyle='#f7eacd';g.fillRect(-31,46,62,22);g.fillStyle=jars[idx][3];g.fillRect(-31,45,62,5);
   for(let j=0;j<4;j++)line(-12,54+j*3,j===3?5:15,54+j*3,'#5243278c',.72);
   g.fillStyle=lg(-35,0,35,0,'#0000003d','#ffffff70','#ffffff21','#ffffff00','#0003');g.fillRect(-35,14,70,73);
   line(-29,32,-29,77,'#fff9',1.3);line(-24,30,-24,76,'#fff8',4);line(31,34,31,76,'#fff9',1.2);
   if(idx===2)for(let j=0;j<24;j++){let a=r()*58-29,b=r()*37+31;dot(a,b,1.2,1.8,'#a2d1d2aa');dot(a-.3,b-.5,.5,.67,'#fff')}
   g.restore();
   g.fillStyle=jars[idx][3];g.fillRect(-30,8,60,10);dot(0,18,30,4,jars[idx][3]);
   for(let j=-28;j<29;j+=2)line(j,10,j,18,'#101b0c88',.8);
   dot(0,8,30,5,jars[idx][3]);dot(0,7,27,3.3,'#ffffff42');dot(0,7,17,2.5,'#26312879')
 }
 function scale(b){
   if(get(b.id)!==b||!grub(b))return;
   let prev=b.measured.filter(v=>v[0]<S.time).at(-1);
   if(!locked(b)&&b.measured.at(-1)?.[0]!==S.time){
     b.measured.push([S.time,+fmt(b.weight)]);if(b.stage!=='L1')b.sexed=true;
     log(b,`在换瓶台称重 ${fmt(b.weight)} g。`);render()
   }
   const batch=siblings(b).filter(grub),pos=batch.filter(a=>a.weight>b.weight).length+1;
   modal('换瓶 · 称重台',`<section class="nursery nScale">
    <div class="nTop"><span>${icon('ruler')}${esc(b.name)} ${sex(b)} · ${label(b)}</span><strong>${spec(b).name}</strong><b>${icon('coin')}${S.cash.toLocaleString('zh-CN')}</b></div>
    <div class="nBalance">
      <div><div class="nPan">${pic(b,155)}</div><div class="nMetal"><i>g</i> <b id="nValue">${fmt(b.weight)}</b> <span>g</span></div></div>
      <div><small>${tim(S.time)}　·　#${pad(b.id)}</small>
      <strong>${prev?`较上次 ${b.weight>=prev[1]?'+':''}${fmt(b.weight-prev[1])} g`:'首次称重'}</strong>
      <span>${batch.length>1?`同窝幼虫中排第 ${pos} / ${batch.length}`:`${ways[track(b)][0]}培育　·　${jars[jar(b)][0]}`}</span>
      <small>${b.stage==='L1'?'二龄后可在称重时确认雌雄。':b.stage==='L3'?`按目前的体重，${esc(b.name)}${b.weight>=spec(b).weight?'已经超过本种参考体重。':'仍有增重空间。'}`:'记录已更新，可与同窝个体比较。'}</small></div>
    </div>
    ${locked(b)?`<div class="res">本龄期已换为${jars[jar(b)][0]}。${b.stage==='L3'?'接下来静待化蛹。':'下一龄期可以再次换瓶。'}</div>`:
    `<div class="nFlex"><b>选择新容器</b><small>每个龄期可换一次 · 效果持续至下次换瓶或化蛹</small></div>
    <div class="nJars">${jars.map(([name,cost,desc],i)=>`<button id="nJar${i}" ${funds(cost)?'':'disabled'} onclick="nursery.commit(${b.id},${i})">
      <canvas width="216" height="204" data-pot="${i}"></canvas><b>${name}</b><small>${desc}</small><span>${cost?cost+' 虫币':'免费'}</span></button>`).join('')}</div>`}
    <div class="nFoot">${button(locked(b)?'回饲育室':'放回原瓶',`focusBug(${b.id})`)}${button('同窝对照',`nursery.open(${b.id})`,'main')}</div></section>`,'wide');
   for(let c of document.querySelectorAll('canvas[data-pot]'))bottle(c,+c.dataset.pot);
   if(typeof broodFilm!=='undefined'&&broodFilm.larva){
     let pan=document.querySelector('.nPan canvas');pan.width=pan.height=380;
     let prior=0;
     function f(t){
       if(!pan.isConnected||!$('modal').open)return;
       if(t-prior>55){const g=pan.getContext('2d');g.clearRect(0,0,380,380);grubPortrait(g,b,t*.001,380);prior=t}
       if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(f)
     }
     f(performance.now()+60)
   }
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
     let t=performance.now(),label=$('nValue');
     const spin=now=>{if(!label.isConnected)return;let f=clamp((now-t)/620,0,1);
       label.textContent=fmt(b.weight*(1-Math.pow(1-f,3)));if(f<1)requestAnimationFrame(spin)};
     requestAnimationFrame(spin)
   }
 }
 function commit(id,i){
   const b=get(id);
   if(!b||!grub(b)||locked(b)||!Number.isInteger(i)||!jars[i]||!funds(jars[i][1]))return;
   const n=nut(b);n.pot=i;n.lastJar=b.stage;
   b.food=100;if(!i)b.energy=clamp(b.energy+5);
   S.cash-=jars[i][1];log(b,`移入${jars[i][0]}，${foodName(b)}已补足。`);render();open(id)
 }
 return {open,repot,clutch,tick,training,change,star,tag,commit}
})();
