const wing=(()=>{
 const img=new Image();img.src='data:image/png;base64,!atlas3!';
 let zone=0;
 const names=['晨光饲育室','雨林生态馆','血统繁育室','低温培育柜','冠军陈列室','恒温孵化柜','微距摄影棚'];
 const notes=['总览所有个体，点箱进入近看','展示成虫，点开可观察进食和活动','按家族陈列亲本和子代','优先显示低温慢养的幼虫，比较增重','按奖杯和胜场陈列，优先展示冠军','只看卵、蛹和待羽化个体','点箱拍摄，切换镜头与背景，保存写真'];
 function sort(arr){
  if(zone===0||zone===6)return arr;
  if(zone===1)return arr.filter(adult);
  if(zone===2)return arr.filter(b=>b.parents.length||adult(b)).sort((a,b)=>b.gen-a.gen||a.sp.localeCompare(b.sp)||a.id-b.id);
  if(zone===3)return arr.filter(grub).sort((a,b)=>a.climate-b.climate||b.weight-a.weight);
  if(zone===4)return arr.filter(adult).sort((a,b)=>(b.crowns||0)-(a.crowns||0)||b.wins-a.wins||Number(b.star)-Number(a.star)||rank(b)-rank(a));
  return arr.filter(b=>!adult(b)&&!grub(b)).sort((a,b)=>ticks(b)-ticks(a))
 }
 function bar(){return `<button class="zone7" onclick="wing.menu()">${names[zone]} ${icon('down')}</button>`}
 function menu(){
  modal('选择饲育分室',`<p>同一只甲虫可在多个分室观察，卡片和记录同步。恒温效果需要安装设备，低温慢养可在幼虫近看页的「环境」调整。</p>
   <div class="zoneList7">${names.map((name,j)=>`<button class="${j===zone?'zChosen7':''}" onclick="wing.visit(${j})"><canvas id="zr7${j}" width="480" height="240"></canvas><b>${name}${j===zone?'  ✓':''}</b><span>${notes[j]}</span></button>`).join('')}<button onclick="pair11.open()" id="showPair11"><canvas id="pairTile11" width="480" height="240"></canvas><b>羽化对比</b><span>两只同步回放，观察破壳、抽足和展翅</span></button></div>`,'wide');
   pair11.tile();
   for(let j=0;j<7;j++){let c=$('zr7'+j).getContext('2d');c.scale(480/1774,240/887);
    if(j===0){if($('roomCanvas'))c.drawImage($('roomCanvas'),0,0);else{const g=new Image();g.onload=()=>c.drawImage(g,0,0);g.src=studio.image()}}
    else bg(c,0,j,true)
   }
 }
 function set(i){zone=i}
 function visit(i){set(i);closeBox();studio.startPage();studio.home()}
 function bg(c,t,j=zone,preview=false){
  if(!j)return false;
  if(j===6){
   const g=c.createRadialGradient(901,383,25,888,417,1120);g.addColorStop(0,'#283c38');g.addColorStop(1,'#030d0e');c.fillStyle=g;c.fillRect(0,0,1774,887);
   for(let l of [0,1]){
    c.save();c.translate(l?1655:121,177);c.rotate(l?-.34:.34);c.shadowColor='#d0ffed9a';c.shadowBlur=42;c.fillStyle='#edfff4';c.fillRect(-26,-150,52,286);c.restore()
   }
   for(let y of [392,660]){c.fillStyle='#a2a990';c.fillRect(242,y,1300,2);c.fillStyle='#050c0e';c.fillRect(242,y+2,1300,19)}
   if(preview&&cur())drawBug(c,cur(),886,454,710,.48,0,false);
   return true
  }
  if(!img.naturalWidth)return false;
  const id=[0,0,3,1,2,1][j],w=img.naturalWidth/2,h=img.naturalHeight/2;
  c.drawImage(img,(id%2)*w+2,Math.floor(id/2)*h+3,w-5,h-6,0,0,1774,887);
  if(j===5){c.fillStyle='#ffbf6e4b';c.fillRect(0,0,1774,887)}
  if(!preview&&(!S.studio7.light||!light()&&[1,2].includes(j))){
   c.fillStyle=S.studio7.light?'#0b1d4273':'#080e1bb5';c.fillRect(0,0,1774,887)
  }
  if(!preview&&j===4){
   c.textAlign='center';c.fillStyle='#f7d791';c.font='bold 24px Microsoft Yahei';
   c.fillText(S.medals.length?'冠军纪念　/　'+S.medals.slice(0,3).map(a=>'第 '+a.no+' 季 · '+a.name).join('　　'):'林 间 杯　　/　　候 补 展 台',888,756,1110)
  }
  return true
 }
 function geometry(i,x,y){
  return [x+(zone&&zone!==6?-53:0),zone?[0,32,-40,32,-46,32,0][zone]+y:y]
 }
 function photo(id){
  const b=get(id);if(!b)return;
  modal('微距写真 · '+esc(b.name),`<canvas id="ph7" width="1600" height="940"></canvas><div class="bar"><button class="btn" id="phBack7">切换衬景</button><label>角度 <input type="range" min="-180" max="180" value="23" id="phSpin7"></label><label>倍率 <input type="range" min="60" max="154" value="95" id="phSize7"></label><button id="phSave7" class="btn main">保存写真</button>${button('打开卡片','specimenDeck.open('+id+')')}</div>`,'wide');
  let scene=0;const cv=$('ph7'),c=cv.getContext('2d');
  function draw(){
   c.fillStyle='#0c211e';c.fillRect(0,0,1600,940);
   const col=[['#688778','#071c1e'],['#b89669','#290f0d'],['#7579a1','#130c27']][scene];
   const g=c.createRadialGradient(760,338,4,790,395,932);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);c.fillStyle=g;c.fillRect(0,0,1600,814);
   c.save();c.beginPath();c.rect(0,0,1600,814);c.clip();
   const z=+$('phSize7').value*.01,ang=+$('phSpin7').value*Math.PI/180;
   if(adult(b)){if(scene===0){c.globalAlpha=.72;c.drawImage(habitat(b),0,0,1600,814);c.globalAlpha=1}drawBug(c,b,800,411,866*z,ang,0,false,Math.sign(ang))}
   else{c.translate(800,408);c.rotate(ang);c.scale(z,z);c.translate(-740,-390);broodFilm.draw(c,b,0,1480,780)}
   c.restore();c.textAlign='left';c.fillStyle='#fbf0cd';c.font='bold 40px Microsoft YaHei';c.fillText(b.name+'   /   '+spec(b).name+' '+sex(b),50,891,945);
   c.font='italic 32px Georgia';c.textAlign='right';c.fillStyle='#d7c396';c.fillText(spec(b).latin+'   ·   No. '+pad(b.id),1550,890,490)
  }
  $('phBack7').onclick=()=>{scene=(scene+1)%3;draw()};$('phSize7').oninput=$('phSpin7').oninput=draw;
  $('phSave7').onclick=()=>{const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='甲虫物语·林间杯_'+pad(b.id)+'_'+b.name+'_微距写真.png';a.click()};draw()
 }
 return {zone:()=>zone,sort,visit,set,bar,menu,bg,geometry,photo}
})();