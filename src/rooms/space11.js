// A room holds two banks of eight. Only the current bank is animated.
// Storage is one scalar capacity plus the player's existing layout. Never
// materialize unoccupied slots or a list of all rooms, even for large saves.
const space11=(()=>{
 const size=16,cost=500,step=4,rooms=(cap=S.cap)=>Math.ceil(cap/size);
 const current=()=>clamp(S.studio7.room11||0,0,rooms()-1);
 const align=page=>{S.studio7.room11=clamp(Math.floor(page/2),0,rooms()-1)};
 const slice=(list,page=current())=>list.slice(size*page,size*(page+1));
 const counts=(n,i)=>[clamp(n-i*size,0,size),Math.min(size,S.cap-i*size)];
 const order=()=>{
   const rest=new Map(S.list.map(b=>[b.id,b])),out=[];
   for(const id of S.studio7.layout){if(rest.has(id)){out.push(rest.get(id));rest.delete(id)}}
   return out.concat([...rest.values()])
 };
 let filterPage=0;
 function point(b){
  if(!b||b.reserve9)return;
  const i=order().filter(x=>!x.reserve9).indexOf(b);
  if(i>=0)align(Math.floor(i/8))
 }
 function go(i){
  if(!Number.isInteger(i))return;
  i=clamp(i,0,rooms()-1);filterPage=filter=0;wing.set(0);
  studio.visit11(i);
 }
 function nav(total){
  let nav=$('roomNav11');
  if(!nav){nav=document.createElement('section');nav.id='roomNav11';nav.setAttribute('aria-label','饲育房与扩建');$('rail7').after(nav)}
  const k=current(),n=rooms(),[used,count]=counts(total,k),vacant=S.cap-total;
  nav.innerHTML=`<div class="rmLeft">${n>1?iconbutton('left','上一间饲育房','space11.go('+(k-1)+')','rmPrev'):''}
   <button id="findRoom11" onclick="space11.directory()" title="查看全部饲育房">${icon('home')}<b>第 ${k+1} 室</b>${n>1?' / '+n:''} ${icon('down')}</button>
   ${n>1?iconbutton('right','下一间饲育房','space11.go('+(k+1)+')','rmNext'):''}</div>
   <div class="rmFill" title="本室占用 ${used} / ${count}"><span>本室 ${used} / ${count}</span><i>${Array.from({length:size},(_,j)=>`<u class="${j<used?'taken':j<count?'built':''}"></u>`).join('')}</i></div>
   <span class="rmVacancy ${vacant?'':'rmFull'}">${vacant?'共余 '+vacant+' 格':'主架已满'}</span>
   <button id="expand11" onclick="space11.open()">${icon('plus')}扩建<span>饲育房</span></button>`;
  if(n>1){nav.querySelector('.rmPrev').disabled=k===0;nav.querySelector('.rmNext').disabled=k===n-1}
 }
 function directory(page=Math.floor(current()/6)){
  const n=rooms(),main=order().filter(x=>!x.reserve9);
  const last=Math.floor((n-1)/6);page=clamp(page,0,last);
  const start=page*6;
  modal('我的饲育房',`<section id="roomList11">
   <div class="rmHero"><span>${icon('home')} 主架共 ${n} 室</span><b>${main.length} / ${S.cap} 格</b></div>
   <p>每室最多 16 格，分上下两架。甲虫按摆放顺序依次入住，腾位后自动往前补。切换房间不影响其他房间的照料和成长。</p>
   <div class="rmCards">${Array.from({length:Math.min(6,n-start)},(_,j)=>{
    const i=start+j,[u,c]=counts(main.length,i),members=slice(main,i),m=members.filter(b=>care(b)||heritage.openNow(b)).length;
    return `<button data-room11="${i}" class="${current()===i?'here':''}" onclick="space11.go(${i})"><b>第 ${i+1} 室 <em>${u} / ${c}</em></b><i>${Array.from({length:size},(_,j)=>`<u class="${j<u?'taken':j<c?'built':''}"></u>`).join('')}</i><span>${u?'成虫 '+members.filter(adult).length+' · '+(m?m+' 只需留意':u===c?'已满':'余 '+(c-u)+' 格'):'空房 · 可入住 '+c+' 只'}</span></button>`
   }).join('')}</div>
   ${last?`<div class="rmJump">${button('上一页','space11.directory('+(page-1)+')','',page===0)}
   <label>房号 <input id="jump11" type="number" value="${start+1}" min="1" max="${n}"></label><button class="btn" id="goto11">前往</button>
   ${button('下一页','space11.directory('+(page+1)+')','',page===last)}</div>`:''}
   <div class="bar">${button('扩建饲育房','space11.open("list")','main')}${button('整理甲虫','rackOffice.open()')}${button('关闭','closeBox()')}</div>
  </section>`);
  if($('goto11'))$('goto11').onclick=()=>{const q=$('jump11');if(q.reportValidity()&&q.value)go(q.valueAsNumber)}
 }
 function buy(packs=1){
   const price=packs*cost,cap=S.cap+packs*step;
   if(!Number.isSafeInteger(packs)||packs<=0||!Number.isSafeInteger(price)||!Number.isSafeInteger(cap)||!funds(price))return false;
   const before=rooms();S.cap=cap;S.cash-=price;
   log(null,'花费 '+price+' 虫币，新增 '+packs*step+' 格。主架共 '+rooms()+' 室 '+S.cap+' 格'+(rooms()>before?'，已开放第 '+(before+1)+' 室。':'。'));
   render();return true
 }
 function open(from='room',back=null){
   const owner=S,initial=S.cap;
   let packs=1;
   const exit=ok=>{
    if(owner!==S)return;
    if(typeof back==='function')return back(ok);
    if(from==='shop')return storeFront();
    if(from==='workshop')return workshop.open();
    if(from==='field')return pupaField.show();
    if(from==='night')return workshop.seek();
    if(from==='list')return directory(Math.floor((rooms()-1)/6));
    closeBox();
    if(ok)toast('已扩建 '+packs*step+' 格。主架共 '+rooms()+' 室，剩余 '+space()+' 格。')
   };
   modal('扩建饲育房',`<section id="spaceBuy11">
    <div class="rmHero"><span>${icon('coin')} ${S.cash.toLocaleString('zh-CN')} 虫币</span><b>共 ${rooms()} 室　空位 ${space()} 格</b></div>
    <p>每 500 虫币增建 4 格，可反复购买。每室有 16 格，超过后自动增设下一间。全室共享巡箱设备，另有 8 格备用架。</p>
    <div class="rmBuyChoices">${[1,2,4,8].map(k=>`<button data-packs11="${k}" aria-pressed="${k===1}"><b>+${k*step} 格</b><small>${k*cost} 虫币</small></button>`).join('')}</div>
    <div class="rmPreview" id="change11" aria-live="polite"></div>
    <div class="rmPay"><button class="btn" id="cancelNine">取消</button><button id="payNine" class="btn main"></button></div>
   </section>`);
   const form=$('spaceBuy11'),pay=$('payNine');
   const live=()=>S===owner&&S.cap===initial&&$('modal').open&&form.isConnected;
   const update=()=>{
     const next=initial+packs*step,amount=packs*cost,left=S.cash-amount;
     const fields=[['主架容量',initial+' 格',next+' 格'],['饲育房',rooms()+' 室',rooms(next)+' 室'],['可用空位',space()+' 格',(space()+packs*step)+' 格'],['虫币余额',S.cash,left>=0?left:'还差 '+(-left)]];
     $('change11').innerHTML=fields.map(([k,a,b])=>`<div><span>${k}</span><strong>${a}</strong>${icon('right')}<b>${b}</b></div>`).join('');
     for(const el of form.querySelectorAll('[data-packs11]'))el.setAttribute('aria-pressed',+el.dataset.packs11===packs);
     pay.disabled=left<0||!Number.isSafeInteger(next);pay.textContent=left<0?'还差 '+(-left)+' 虫币':'确认扩建 · '+amount+' 虫币'
   };
   for(const el of form.querySelectorAll('[data-packs11]'))el.onclick=()=>{if(live()){packs=+el.dataset.packs11;update()}};
   $('modalbody').querySelector('.dhead button').onclick=$('cancelNine').onclick=()=>{if(form.isConnected)exit(false)};
   pay.onclick=()=>{if(!live()||pay.disabled)return;pay.disabled=true;if(buy(packs))exit(true);else update()};update()
 }
 function page(list){
   if(filter===0||filter===3){filterPage=0;return filter===3?list:slice(list)}
   filterPage=clamp(filterPage,0,Math.max(0,Math.ceil(list.length/size)-1));
   if(list.length>size){
    const el=document.createElement('div');el.id='pages11';
    el.innerHTML=`<button ${filterPage?'':'disabled'}>‹ 上一页</button> ${filterPage+1} / ${Math.ceil(list.length/size)} 页 <button ${(filterPage+1)*size>=list.length?'disabled':''}>下一页 ›</button>`;
    $('racktop').append(el);
    el.firstElementChild.onclick=()=>{filterPage--;renderRack()};
    el.lastElementChild.onclick=()=>{filterPage++;renderRack()}
   }
   return slice(list,filterPage)
 }
 return {nav,go,rooms,current,align,point,directory,order,page,resetPage:()=>filterPage=0,buy,open}
})();
