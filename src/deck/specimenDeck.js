// A specimen's identity follows its existing ID and genes. Images are rendered on demand,
// only the separate, manually requested keepsake photos add image data to the save.
const specimenDeck=(()=>{
 const W=700,H=1000,PAGE=8,PI=Math.PI,TAU=PI*2;
 const serif='"STZhongsong","Songti SC",SimSun,"Noto Serif SC",serif',sans='"Microsoft YaHei UI","PingFang SC",sans-serif';
 const serial=b=>String(b.id).padStart(4,'0'),subject=b=>spec(b).name+' '+sex(b);
 const member=id=>get(id)||S.archive.find(v=>v.id===id);
 const tier=b=>adult(b)?Math.min(3,rank(b)):-1;
 const starred=b=>b.star===true;
 const frameName=b=>adult(b)?['林野','鎏铜','银箔','幻彩'][tier(b)]:'初生';
 const birth=b=>'第 '+(1+Math.floor((b.born+1)/2))+' 天';
 const size=b=>adult(b)?b.mm+' mm':grub(b)&&b.measured.length?b.measured.at(-1)[1]+' g':label(b);
 const origin=b=>b.origin==='自育'?'自家繁育':b.origin==='初始'?'初始伙伴':b.origin;
 const phases=['卵','一龄','二龄','三龄','蛹','待羽化','成虫'];
 // A replay is derived without ever mutating the living insect. Imported and wild adults
 // can preview a juvenile illustration, explicitly labelled as an inference on both sides.
 function replay(b,n){
  if(n===ticks(b))return b;
  const stage=life[n],date=b.history7?.[stage],known=Number.isSafeInteger(date)&&date>=0;
  const end=life.slice(n+1).map(s=>b.history7?.[s]).find(Number.isSafeInteger)??S.time;
  const measured=known?b.measured.filter(([when])=>when>=date&&when<end):[];
  return {...b,stage,measured,sexed:false,mm:undefined,prog:n===5?0:dur[n]*.63,
   frameDate:known?'第 '+(1+Math.floor((date+1)/2))+' 天进入'+label({stage}):'模拟重现 · '+label({stage}),
   weight:measured.at(-1)?.[1]??(spec(b).weight*[.002,.07,.28,.83,1,1][n])}
 }
 function style(b){
  let t=tier(b),s=shapeOf(b);
  // The family of the insect sets the ground colour. A special shell changes the foil.
  const hues={rain:163,rhino:24,flat:206,bomb:187,goliath:48,herc:132,jewel:191,saw:87};
  let hue=t<0?37:( {A:30,C:200,P:272,W:200,R:6,T:150,F:332,I:192,B:253,U:175,X:12,Z:280}[hueKey(b)]??hues[s]??154);
  const bg='hsl('+hue+' 48% 11%)',deep='hsl('+hue+' 38% 7%)',mid='hsl('+hue+' 40% 19%)',tint='hsl('+hue+' 49% 78%)';
  const metal=t===3?['#fff4ad','#afeeeb','#e9ccff','#ffeebd','#d69f65','#fff8c5','#96edd7','#bfa5fa','#fcdf9a']:
   t===2?['#bdc8d7','#faffff','#f5e1fb','#8aabca','#ffeac9','#b5ece9','#9ba4c8','#e8fcff']:
   t===1?['#ffcf8d','#fff3b3','#b97a38','#fff0b1','#b66c39','#ffe9a8','#ffb365']:
   ['#a58b58','#f2de9b','#a28349','#f4dc9f','#bf995e','#fee7ad','#a48146'];
  return {bg,deep,mid,tint,metal,hue,t,foil:t>1}
 }
 function surface(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
 function paint(c,b,back){
  const {bg,deep,mid,tint,metal,hue,t,foil}=style(b),adultStage=adult(b),v=spec(b);
  let seed=(b.id*159971+(Object.keys(SP).indexOf(b.sp)+1)*527+3937)>>>0;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const stop=(g,cols)=>{cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g};
  const l=(a,d,x,y,...p)=>stop(c.createLinearGradient(a,d,x,y),p),r=(x,y,q,...p)=>stop(c.createRadialGradient(x,y,0,x,y,q),p);
  const gilt=l(25,45,611,1030,...metal),ivory='#fff7de',gold='#f6d596',ink='#091513';
  const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  function path(p,col,edge,width=1){
   const z=typeof p==='string'?new Path2D(p):p;
   if(col){c.fillStyle=col;c.fill(z)}
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(z)}
   return z
  }
  function box(x,y,w,h,rad,col,edge,width=1){
   const z=new Path2D();z.roundRect(x,y,w,h,rad);return path(z,col,edge,width)
  }
  function disk(x,y,a,col,edge,width=1){
   const z=new Path2D();z.arc(x,y,a,0,TAU);return path(z,col,edge,width)
  }
  function line(x,y,a,d,col,w=1){let z=new Path2D();z.moveTo(x,y);z.lineTo(a,d);path(z,null,col,w)}
  function txt(s,x,y,n,col=ivory,max=590,align='left',font=sans,weight=500){
   c.textAlign=align;c.textBaseline='middle';c.font=weight+' '+n+'px '+font;c.fillStyle=col;
   c.fillText(String(s||''),x,y,max)
  }
  function star(x,y,q,col,base=.18){
   c.save();c.translate(x,y);c.scale(q,q);
   const z=new Path2D();
   z.moveTo(0,-1);
   for(let j=0;j<4;j++){
    const a=j*PI/2+PI/4;z.quadraticCurveTo(Math.sin(a)*base,-Math.cos(a)*base,Math.cos(a-PI/4),Math.sin(a-PI/4))
   }
   path(z,col);c.restore()
  }
  function crest(x,y,sz){
   c.save();c.translate(x,y);c.scale(sz/100,sz/100);
   const g=l(-44,-47,44,53,...metal);
   for(let k of [1,-1]){
    c.save();c.scale(k,1);
    path('M3-8 C39-30 39 36 3 48 Z',mid,g,2.8);
    path('M5-5 Q24-20 24 2 Q24 24 7 40 M7-2 Q21 9 8 30 M10-6 Q23 1 15 23 M21-8 L36-18 43-32 M25 4 L43-1 48-12 M23 18 L38 24 44 37 M13-29 Q30-39 18-53 Q15-40 6-42',null,g,2.6);
    c.restore()
   }
   path('M-20-18 Q-16-37 0-35 Q16-37 20-18 Q0-10-20-18Z',g,g,1.2);star(0,-24,7,deep);
   c.restore()
  }
  function border(){
   box(2,2,696,996,36,null,gilt,6);
   box(9,9,682,982,30,null,deep,5);
   box(13,13,674,974,26,null,gilt,2);
   box(19,19,662,962,22,null,'#ffedb969',1.3);
   for(let edge of [1,-1])for(let top of [1,-1]){
    c.save();c.translate(edge===1?0:700,top===1?0:1000);c.scale(edge,top);
    const goldEdge=l(0,0,110,77,...metal);
    path('M20 112 V49 Q20 19 50 19 H125 L83 23 H70 Q43 23 40 39 Q22 41 23 78 Z',goldEdge);
    path('M22 89 C39 78 21 48 54 46 Q80 44 90 23 M27 60 Q21 23 60 27',null,goldEdge,1.6);
    star(37,37,11,goldEdge,.4);
    c.restore()
   }
   for(let edge of [1,-1]){
    c.save();c.translate(edge===1?0:700,500);c.scale(edge,1);
    path('M13-100 Q16-40 30 0 Q16 42 13 100',deep,'#efd091',1.6);
    star(21,0,9,gold,.45);c.restore()
   }
  }
  function paper(alpha){
   const a=surface(135,135),g=a.getContext('2d'),im=g.createImageData(135,135);
   for(let i=0;i<im.data.length;i+=4){let v=~~(random()*256);im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=alpha}
   g.putImageData(im,0,0);c.save();c.globalCompositeOperation='overlay';rect(0,0,W,H,c.createPattern(a,'repeat'));c.restore()
  }
  function portrait(){
   const targetY=373;
   if(!adultStage&&typeof broodFilm!=='undefined'&&typeof broodFilm.draw==='function'){
    const img=surface(1200,636);
    const g=img.getContext('2d');broodFilm.draw(g,b,1.6,1200,636);
    c.drawImage(img,193,0,814,636,0,93,700,556);
    return
   }
   const atlas=['rain','rhino','flat','bomb','herc','goliath','saw','jewel'].indexOf(shapeOf(b));
   const im=forestTiles[atlas>>2],off=random();
   const zone={rain:2,rhino:0,flat:3,bomb:1,herc:5,goliath:4,saw:0,jewel:1}[shapeOf(b)]||0;
   if(foil){
    const meadow=seekArt.base(zone);
    c.drawImage(meadow,Math.round(off*646),0,790,720,0,30,700,672);
    rect(0,30,W,672,l(35,380,680,90,deep,'#00000000',mid))
   }else if(im?.naturalWidth&&adultStage){
    const w=im.naturalWidth/2,h=im.naturalHeight/2;
    c.drawImage(im,(atlas%2)*w+16+(w-h-30)*off,Math.floor((atlas%4)/2)*h+7,h-16,h-16,0,10,W,700)
   }else{
    c.drawImage(habitat(b),86,0,229,212,0,30,W,640)
   }
   rect(0,0,W,704,r(350,targetY,436,'#00000000','#00000008','#050b0cdf'));
   const ringLum=foil?'#ffeedf80':'#ffe9af4c';
   disk(350,targetY,277,r(325,targetY-20,289,foil?'#fff6cca8':'#ffefb13b','#ffe39e22','#ffdc860a'),ringLum,1.9);
   disk(350,targetY,267,null,ringLum,1);
   c.save();c.translate(350,targetY);
   for(let i=0;i<120;i++){
    c.rotate(TAU/120);
    if(i%15===0)star(0,-272,11,'#fff6cbdf');
    else line(0,-268,0,i%5?-274:-282,ringLum,i%5?1.2:2.7)
   }
   c.restore();
   for(let i=0;i<(foil?85:39);i++){
    const x=random()*700,y=106+random()*509,q=1.2+Math.pow(random(),3)*9;
    if(i%3===0){
     disk(x,y,q*3,r(x,y,q*3,'#f8ffcb93','#f1ffac22','#fff5ce00'));disk(x,y,q*.38,'#fffcefc9')
    }else if(i%5===0&&foil){star(x,y,3+q,'#fffcdfde')}
    else disk(x,y,q,'#fcf8bf38',null)
   }
   if(foil){
    c.save();c.globalCompositeOperation='screen';
    for(let j=0;j<23;j++){
     let a=130+random()*400;
     const tone=['#6cecf851','#e68afd42','#fff08145'][j%3];
     path('M-20 '+a+' Q280 '+(a+160)+' 744 '+(a-199+j*6)+' Q240 '+(a+245)+' -20 '+(a+30)+'Z',l(0,0,700,0,tone,'#00000000',tone))
    }
    c.restore()
   }
   // Measure the actual visible outline after rotation. Long horns, antennae and tiny
   // species stay inside the same print aperture without stretching the illustration.
   const a=surface(660,660),g=a.getContext('2d',{willReadFrequently:true});
   g.translate(330,330);g.rotate((.43+random()*.42)*(b.id%3===2?-1:1));
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.drawImage(adultStage?bugHD(b,(b.id%7)/7,'',b.id%2?.3:-.3):sprite(b),-224,-224,448,448);
   const px=g.getImageData(0,0,660,660).data;
   let x1=660,y1=660,x2=0,y2=0;
   for(let i=3;i<px.length;i+=4)if(px[i]>12){
    const n=i>>2,x=n%660,y=~~(n/660);
    if(x<x1)x1=x;if(x>x2)x2=x;if(y<y1)y1=y;if(y>y2)y2=y
   }
   const m=Math.min(543/(x2-x1+1),473/(y2-y1+1)),x=350-(x1+x2)/2*m,y=targetY-(y1+y2)/2*m;
   c.save();
   const unit=c.getTransform().a;
   c.shadowColor=foil?'#dffadcdb':'#fdf8c363';c.shadowBlur=(foil?15:8)*unit;
   c.drawImage(a,x,y,660*m,660*m);
   c.shadowOffsetX=6*unit;c.shadowOffsetY=15*unit;c.shadowColor='#06040aee';c.shadowBlur=16*unit;
   c.drawImage(a,x,y,660*m,660*m);c.restore()
  }
  function face(){
   portrait();
   rect(0,0,W,213,l(0,0,0,213,deep,deep,'#051816d4','#05181600'));
   rect(0,528,W,472,l(0,528,0,843,'#02100c00','#07150fab',bg,deep));
   rect(0,841,W,160,l(0,841,0,993,deep,mid,deep));
   if(foil){
    c.save();c.globalCompositeOperation='screen';
    rect(0,0,W,H,l(30,50,650,950,'#50fef414','#b15cfa22','#00000000','#f9fff30d','#de8eec1d','#1ecaff11','#00000000'));
    c.restore()
   }
   paper(18);
   txt(b.name,54,72,57,ivory,390,'left',serif,800);
   const badge=adultStage?rarity(b):'成长中';
   const starCount=t<0?0:t+1;
   if(starCount){
    for(let i=0;i<starCount;i++)star(629-(starCount-1-i)*30,61,14,gilt,.38)
   }else{
    for(let i=0;i<7;i++)disk(638-(6-i)*17,61,5.3,i<=ticks(b)?gold:mid,gold,1)
   }
   txt(badge,646,99,26,gold,143,'right',sans,600);
   txt(v.latin,56,120,25,'#fff2d2',414,'left','Georgia,serif','italic');
   txt(subject(b),54,661,46,ivory,395,'left',serif,800);
   txt(size(b),646,661,43,gilt,190,'right',adultStage?'Georgia,serif':sans,700);
   txt(b.frameDate||(adultStage?morph(b):(b.stage==='ready'?'蛹壳已转深，静候羽化':grub(b)&&b.measured.length?'上次称重记录　·　'+v.sub:v.box+'　·　'+v.sub)),56,720,28,tint,adultStage?374:582);
   if(adultStage){
    box(446,692,200,54,11,deep,gilt,1.7);
    txt('战力',464,719,25,gold,65,'left',sans,650);
    txt(String(combat10.score(b)),627,719,43,gilt,94,'right','Georgia,serif',700);
   }
   line(55,762,331,762,gilt,1.7);line(369,762,645,762,gilt,1.7);star(350,762,12,gilt,.34);
   const rows=adultStage?[['特性',b.talent,v.skill],['家纹',b.line?lineLabel(b):'基础系',b.gen?'F'+b.gen+' 子代':b.quirk]]:[['阶段',label(b),b.gen?'F'+b.gen+' 子代':origin(b)],['家纹','待鉴定','羽化后揭晓']];
   rows.forEach(([key,value,description],i)=>{
    const y=812+i*63;
    box(55,y-20,88,40,7,mid,gilt,1.6);
    txt(key,99,y+1,24,gold,74,'center',sans,600);
    txt(value,166,y,35,ivory,189,'left',serif,700);
    txt(description,643,y,29,ivory,263,'right',sans,500)
   });
   line(55,918,645,918,gilt,1.5);
   crest(73,947,30);
   txt('甲虫物语 · 林间杯',103,948,23,gold,263,'left',serif,700);
   txt('NO. '+serial(b),646,948,26,gold,244,'right','Consolas,monospace',600)
  }
  function reverse(){
   rect(0,0,W,H,r(350,234,623,mid,bg,deep));
   c.save();c.translate(350,249);
   for(let i=0;i<120;i++){
    c.rotate(TAU/120);
    path('M0 -96 C61 -122 64 -175 10 -205 C84 -152 0 -96 0 -96Z',null,i%3?'#fffab342':'#e6ffc047',1.2)
   }
   c.restore();
   disk(350,249,145,null,gilt,2.5);disk(350,249,139,deep,gilt,1);
   disk(350,249,126,mid,gilt,2);
   for(let i=0;i<28;i++){
    const a=TAU*i/28;disk(350+132*Math.sin(a),249+132*Math.cos(a),1.75,gilt)
   }
   crest(350,249,181);
   for(let x of [93,607]){
    star(x,249,16,gilt,.35);line(x,115,x,220,gilt,1.3);line(x,278,x,389,gilt,1.3)
   }
   txt('林  间  杯',56,67,25,gold,177,'left',serif,700);txt('NO. '+serial(b),646,67,26,gold,235,'right','Consolas,monospace',600);
   txt(b.name,350,466,49,ivory,540,'center',serif,800);
   txt(subject(b)+'  ·  '+(b.frameDate||label(b))+(adultStage?'  ·  '+(get(b.id)?'羽化后 '+b.age+' / '+heritage.span(b):'归档时 '+b.age)+' 天':''),350,519,28,tint,570,'center');
   line(66,555,331,555,gilt,1.7);line(369,555,634,555,gilt,1.7);star(350,555,10,gilt,.5);
   const parents=b.parents.map(n=>{let p=member(n)||heritage.findLoan(n);return '#'+String(n).padStart(4,'0')+(p?' '+p.name:'')}).join('   ×   ');
   const rows=[['入册',birth(b)+'   ·   '+origin(b)],['世代',b.gen?'F'+b.gen+'   ·   '+parents:'创始亲本'],['来源',b.source||origin(b)],adultStage?['体态',individual(b)+'   ·   '+b.quirk+'   ·   '+size(b)]:['饲育',v.sub+'   ·   '+label(b)],adultStage?['战绩',b.wins+' 胜   '+b.loss+' 负   ·   '+Number(b.crowns||0)+' 次夺冠']:['特性','羽化后鉴定']];
   rows.forEach(([k,v],i)=>{
    let y=602+60*i;txt(k,65,y,26,gold,80);txt(v,636,y,27,ivory,458,'right');
    if(i<4)line(65,y+30,636,y+30,'#d6ce9f49',1)
   });
   for(let i=0;i<phases.length;i++){
    const x=86+88*i;
    if(i<6)line(x,901,x+88,901,i<ticks(b)?gilt:'#99b6aa6e',1.9);
    if(i===ticks(b))star(x,901,14,gilt,.47);else disk(x,901,5,i<=ticks(b)?gold:bg,i<=ticks(b)?gold:'#99b6aa6e',1.7);
    txt(phases[i],x,943,23,i<=ticks(b)?ivory:'#95a6a2',78,'center')
   }
   paper(26)
  }
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  c.clip(box(0,0,W,H,37,deep));
  if(back)reverse();else face();
  border();c.restore()
 }
 function print(canvas,b,back=false){
  const c=canvas.getContext('2d');
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.clearRect(0,0,W,H);paint(c,b,back)
 }
 const starIcon=full=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="${full?'currentColor':'none'}" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"><path d="m12 2 3.1 6.6 7 .9-5.1 5 .9 7-5.9-3.2-6 3.2 1-7-5-5 6.9-.9z"/></svg>`;
 const deckIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="7" y="2" width="14" height="18" rx="2"/><path d="M4 6H3v14q0 2 2 2h12M14 6l3.5 5-3.5 5-3.5-5z"/></svg>';
 const flipIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14-5L3 9m0-6v6h6m-5 4a8 8 0 0 0 14 5l3-3m0 6v-6h-6"/></svg>';
 const downloadIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/></svg>';
 let mode,query,order,page,selection,backside,ids;
 function list(){
  const pool=mode==='archive'?S.archive:S.list;
  const key=query.toLowerCase().replace(/^#/,'').trim();
  const entries=pool.filter(b=>{
   if(mode==='young'&&adult(b)||mode==='adult'&&!adult(b)||mode==='foil'&&tier(b)<2||mode==='star'&&!starred(b))return false;
   if(!key)return true;
   return [b.name,serial(b),spec(b).name,spec(b).latin,label(b),origin(b),adult(b)?[b.talent,morph(b),lineLabel(b),rarity(b),b.quirk].join(' '):''].join(' ').toLowerCase().includes(key)
  });
  if(order==='last')entries.sort((a,b)=>b.id-a.id);
  if(order==='tier')entries.sort((a,b)=>tier(b)-tier(a));
  if(order==='power')entries.sort((a,b)=>combat10.score(b)-combat10.score(a));
  if(order==='size')entries.sort((a,b)=>(adult(b)?b.mm:0)-(adult(a)?a.mm:0));
  return entries
 }
 function illuminate(el){
  if(reduceMotion)return;
  const body=el.querySelector('.sdFoil');
  el.onpointermove=e=>{
   const rect=el.getBoundingClientRect(),x=clamp((e.clientX-rect.left)/rect.width,0,1),y=clamp((e.clientY-rect.top)/rect.height,0,1);
   el.style.setProperty('--sd-rotX',((.5-y)*12).toFixed(2)+'deg');
   el.style.setProperty('--sd-rotY',((x-.5)*15).toFixed(2)+'deg');
   body.style.setProperty('--sd-sweep',((x*.8+y*.2)*100).toFixed(1)+'%');
   body.style.setProperty('--sd-focus',[(x*100).toFixed(1)+'%',(y*100).toFixed(1)+'%'].join(' '));
   el.classList.add('sdShine')
  };
  el.onpointerup=e=>{if(e.pointerType==='touch')reset()};
  function reset(){
   el.classList.remove('sdShine');el.style.removeProperty('--sd-rotX');el.style.removeProperty('--sd-rotY')
  }
  el.onpointercancel=reset;el.onpointerleave=reset
 }
 function count(mode){
  return (mode==='archive'?S.archive:S.list).filter(b=>mode==='star'?starred(b):mode==='foil'?tier(b)>1:mode==='adult'?adult(b):mode==='young'?!adult(b):true).length
 }
 function drawAlbum(){
  let shown=list();
  ids=shown.map(b=>b.id);
  let last=Math.max(0,Math.ceil(ids.length/PAGE)-1);
  page=clamp(page,0,last);
  const tabs=[['all','在养'],['adult','成虫'],['young','成长中'],['foil','闪卡'],['star','星标'],['archive','纪念册']];
  $('sdTabs').innerHTML=tabs.map(([key,name])=>`<button data-scope="${key}" aria-pressed="${key===mode}">${key==='star'?starIcon(true):''}${name} <span>${count(key)}</span></button>`).join('');
  $('sdPages').innerHTML=`<button id="sdPrev" aria-label="上一页" ${page===0?'disabled':''}>${icon('left')}</button><span>${page+1} / ${last+1}</span><button id="sdNext" aria-label="下一页" ${page===last?'disabled':''}>${icon('right')}</button>`;
  $('sdPrev').onclick=()=>{page--;drawAlbum()};$('sdNext').onclick=()=>{page++;drawAlbum()};
  const slice=shown.slice(page*PAGE,(page+1)*PAGE),slot=$('sdAlbum');
  slot.innerHTML=slice.map(b=>`<div class="sdTile">
    <button aria-label="打开 ${esc(b.name)} 的个体卡${adult(b)?" · 战力 "+combat10.score(b):""}" data-card="${b.id}" class="sdSurface ${tier(b)>1?'sdRare':''}">
    <span class="sdPlate"><canvas width="448" height="640" role="img" aria-label="${esc(subject(b))} · ${esc(label(b))}${adult(b)?" · 战力 "+combat10.score(b):""}"></canvas><span class="sdFoil"></span></span></button>
    <button class="sdFlag" aria-label="${starred(b)?'取消星标':'设为星标'} ${esc(b.name)}" data-star="${b.id}" aria-pressed="${starred(b)}">${starIcon(starred(b))}</button>
   </div>`).join('')||`<div class="sdEmpty">${deckIcon}<strong>${query?'没有找到匹配的卡片':mode==='archive'?'离开饲育室的个体会留在这里':mode==='star'?'点卡片右上角的星，标记想常看的那只':mode==='foil'?'获得稀有色或珍藏色成虫，就能收藏闪卡':'暂时没有符合条件的卡片'}</strong><button id="sdReset">查看全部在养卡片</button></div>`;
  if($('sdReset'))$('sdReset').onclick=()=>open();
  for(const el of slot.querySelectorAll('[data-card]')){
   const b=member(+el.dataset.card);print(el.querySelector('canvas'),b);illuminate(el);
   el.onclick=()=>detail(b.id)
  }
  for(const el of slot.querySelectorAll('[data-star]'))el.onclick=()=>{
   const b=member(+el.dataset.star);mark(b);drawAlbum()
  };
  $('sdNote').textContent=mode==='archive'?'保留最近离开的 100 只个体。':mode==='foil'?'稀有色为银箔卡，珍藏色为幻彩卡。':'每只甲虫有一张独立卡片，随着成长更新。';
 }
 function album(){
  selection=0;
  modal(deckIcon+' 个体卡册',`<section class="sdUI">
    <div class="sdBar"><div id="sdTabs" aria-label="卡片筛选"></div>
     <div class="sdSearch"><label>${icon('zoom')}<input id="sdQuery" type="search" value="${esc(query)}" aria-label="查找卡片" placeholder="名字、品种、特性"></label>
      <select id="sdSort" aria-label="排列顺序"><option value="id">入册顺序</option><option value="last">最新在前</option><option value="tier">珍稀优先</option><option value="size">体长优先</option><option value="power">战力优先</option></select></div>
    </div>
    <div id="sdAlbum"></div>
    <div class="sdFoot"><span id="sdNote"></span><div id="sdPages"></div></div>
   </section>`,'wide');
  $('sdTabs').onclick=e=>{const t=e.target.closest('[data-scope]');if(t){mode=t.dataset.scope;page=0;drawAlbum()}};
  $('sdQuery').oninput=e=>{query=e.target.value;page=0;drawAlbum()};
  $('sdSort').value=order;$('sdSort').onchange=e=>{order=e.target.value;page=0;drawAlbum()};
  drawAlbum()
 }
 function mark(b){b.star=!starred(b);render()}
 function change(dir){
  if(!ids?.length)return;
  if(!selection){page+=dir;drawAlbum();return}
  if(ids.length>1)detail(ids[(ids.indexOf(selection)+dir+ids.length)%ids.length])
 }
 function exportFace(b){
  const a=surface(1400,2000),side=backside?'背面':'正面';
  print(a,b,backside);
  const msg=$('sdFeedback');
  msg.textContent='正在生成 '+side+'…';
  a.toBlob(blob=>{
   if(!blob){msg.textContent='图片生成失败，请重试。';return}
   const tag=document.createElement('a');tag.download='甲虫物语·林间杯_'+serial(b)+'_'+String(b.name).replace(/[\\/:*?"<>|]/g,'_')+'_'+label(b)+'_'+side+'.png';tag.href=URL.createObjectURL(blob);
   tag.click();setTimeout(()=>URL.revokeObjectURL(tag.href),4000);
   msg.textContent='已生成'+side+' PNG · 1400 × 2000'
  },'image/png')
 }
 function detail(id){
  const b=member(id);
  if(!b)return album();
  selection=id;backside=false;page=Math.floor(ids.indexOf(id)/PAGE);
  const live=!!get(id),grown=adult(b),v=spec(b);
  const sec=grown?[[traitLabel(b)+' · '+v.skill,traitPairs[b.talent]],['相扑',fightTrait(b.talent)]]:[[label(b),v.young],['成长记录',b.stage==='ready'?'蛹壳渐渐转深。守候羽化后，卡片将自动显色。':'现在能看到它的成长阶段。羽化后，花色、家纹和天生特性会一起揭晓。']];
  modal(`<button class="sdReturn" id="sdReturn">${icon('left')} 个体卡册</button>`,`<section class="sdUI sdInspect">
    <div class="sdViewer">
     <button class="sdArrow" id="sdOlder" aria-label="上一张卡片" ${ids.length<2?'disabled':''}>${icon('left')}</button>
     <button class="sdSurface ${tier(b)>1?'sdRare':''}" id="sdCard" aria-label="翻转 ${esc(b.name)} 的卡片">
      <span class="sdPlate"><span class="sdFlip"><canvas width="840" height="1200" id="sdFront"></canvas><canvas width="840" height="1200" id="sdBack"></canvas></span><span class="sdFoil"></span></span>
     </button>
     <button class="sdArrow" id="sdNewer" aria-label="下一张卡片" ${ids.length<2?'disabled':''}>${icon('right')}</button>
    </div>
    <div class="sdInfo">
      <div class="sdSerial"><span id="sdType">NO. ${serial(b)}　·　${frameName(b)}卡</span><span>${ids.indexOf(b.id)+1} / ${ids.length}</span></div>
      <div class="sdRow"><h2>${esc(b.name)}</h2><button class="sdStar" id="sdStar"></button></div>
      <div class="sdSpecies">${esc(subject(b))}　·　${esc(label(b))}${live?'':'　·　'+esc(b.why)}</div>
      <div class="sdAge" id="sdAge" role="group" aria-label="回看成长卡面">${phases.map((s,n)=>`<button data-age="${n}" aria-pressed="${n===ticks(b)}" ${n>ticks(b)?'disabled':''}>${s}</button>`).join('')}</div>
      <div class="sdControls"><button id="sdTurn"></button><button id="sdSave">${downloadIcon} 保存此面</button></div>
      <div id="sdFeedback" role="status"></div>
      ${keepsake19.link(b,'deck')}
      ${combat10.panel(b)}${hatch10.card(b)}<div class="sdNotes">
       ${grown?`<div><b>成虫期</b><span>${live?b.age+' / '+heritage.span(b)+' 天　·　余 '+heritage.left(b)+' 天':'归档时 '+b.age+' 天'}${b.burst8?'　·　已完成爆种繁育':live&&heritage.openNow(b)?'　·　可爆种':''}</span></div>`:''}
       ${sec.map(([k,v])=>`<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}
       <div><b>入册</b><span>${esc(birth(b))}　·　${esc(b.source||origin(b))}</span></div>
      </div>
      <div class="sdControls sdJump">
       ${live&&grown?button("送拍","auction10.open("+id+")","au"):""}<button onclick="profile(${id})">${icon('book')} 个体档案</button>
       ${live&&heritage.openNow(b)?button('爆种繁育','heritage.pair('+id+')','au'):''}
       <button id="sdMem12" onclick="memories12.open(${id})">${icon('heart')} 生命履历</button>
       ${typeof broodFilm!=='undefined'?`<button id="sdWatch">${icon('play')} 成长回放</button>`:''}
      </div>
     </div>
   </section>`,'wide');
  $('sdReturn').onclick=album;
  $('sdOlder').onclick=()=>change(-1);$('sdNewer').onclick=()=>change(1);
  const el=$('sdCard');
  let frame=b;
  function showFrame(){
   print($('sdFront'),frame);print($('sdBack'),frame,true);
   $('sdType').textContent='NO. '+serial(b)+'　·　'+frameName(frame)+'卡';
   el.classList.toggle('sdRare',tier(frame)>1)
  }
  showFrame();illuminate(el);
  function sync(){
   el.classList.toggle('sdTurned',backside);
   $('sdTurn').innerHTML=flipIcon+(backside?'看正面':'看背面');
   $('sdFeedback').textContent=frame.frameDate||(backside?'卡背记录来历和成长。':'点卡片翻面，选上方阶段回看成长。');
   $('sdStar').setAttribute('aria-pressed',starred(b));
   $('sdStar').innerHTML=starIcon(starred(b))+(starred(b)?'已星标':'星标')
  }
  sync();
  $('sdAge').onclick=e=>{
   const target=e.target.closest('[data-age]');if(!target||target.disabled)return;
   frame=replay(b,Number(target.dataset.age));
   for(const btn of $('sdAge').children)btn.setAttribute('aria-pressed',btn===target);
   showFrame();sync()
  };
  el.onclick=$('sdTurn').onclick=()=>{backside=!backside;sync()};
  $('sdStar').onclick=()=>{mark(b);sync()};
  $('sdSave').onclick=()=>exportFace(frame)
  if($('sdWatch'))$('sdWatch').onclick=()=>broodFilm.open(id,frame===b?undefined:frame.stage)
 }
 function open(id){
  query='';order='id';mode=id&&!get(id)?'archive':'all';page=0;
  if(id&&member(id)){ids=list().map(b=>b.id);detail(id)}
  else album()
 }
 document.addEventListener('keydown',e=>{
  if(!$('modal').open||!$('modalbody').querySelector('.sdUI')||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select,textarea'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(e.key==='ArrowLeft'?-1:1)}
 });
 return {open}
})();
