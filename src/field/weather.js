const trekTools=[
 ['net','高级捕虫网',135,'beetle','兜网半径增大，橡树坡接近时间缩短约四分之一，月湾接网范围扩大。'],
 ['shoes','静音鞋',165,'leaf','橡树坡预警延长 0.36 秒。出手时不会惊走附近的其他个体。'],
 ['uv','紫外诱虫灯',230,'moon','夜间多出现一只甲虫，单只稀有率提高 12 个百分点，月湾的光丝更长。'],
 ['brush','精密软毛刷',120,'edit','菌光朽木的刷力多约 37%，允许更长的搜索路线。'],
 ['lens','微距镜头',185,'zoom','观察倍率从 1.8 倍提升至 2.7 倍，花甸对焦速度提高 55%。'],
 ['box','便携采集箱',450,'rack','每天可带回两只。购买当天立即生效，仍需空饲育箱。']
];
function hasGear(k){return Array.isArray(S.tools)&&S.tools.includes(k)}
function validateField(s){
 if(s.tools!==undefined&&(!Array.isArray(s.tools)||s.tools.some(k=>!trekTools.some(row=>row[0]===k))||new Set(s.tools).size!==s.tools.length))throw Error();
 if(s.fieldCount!==undefined&&![0,1,2].includes(s.fieldCount))throw Error();
 if(s.fieldBest!==undefined&&(!Array.isArray(s.fieldBest)||s.fieldBest.length!==6||s.fieldBest.some(n=>![0,1,2,3].includes(n))))throw Error()
}
function dailyRoom(){return Math.max(0,(hasGear('box')?2:1)-(S.walk===day()?(S.fieldCount||1):0))}
const sovereigns=[
 {line:'极光',sp:'rain',j:2,h:'U',p:'V',talent:'踏风',rule:'满月夜',test:v=>v.full},
 {line:'金冠',sp:'goliath',j:4,h:'Z',p:'S',talent:'鎏金',rule:'晴朗的白天',test:v=>v.sunny&&v.bright},
 {line:'赤月',sp:'rhino',j:0,h:'R',p:'D',talent:'逆鳞',rule:'雨后夜晚',test:v=>v.sky==='雨后'&&!v.bright},
 {line:'黑曜',sp:'flat',j:3,h:'X',p:'L',talent:'铁壁',rule:'雷雨后的倒木',test:v=>v.sky==='雷雨后'},
 {line:'白夜',sp:'herc',j:2,h:'I',p:'S',talent:'月蚀',rule:'薄雾夜',test:v=>v.sky==='薄雾'&&!v.bright}
];
function weatherAt(t=S.time){
 const dayNo=1+Math.floor((t+1)/2),bright=t%2===1,season=stockSeasons[stockCycle(t)],delta=(dayNo-1)%10;
 const full=!bright&&delta===0;
 let sky=['晴朗','晴朗','雨后','雷雨后','薄雾','雨后','晴朗','晴朗','薄雾','雷雨后'][delta];
 if(dayNo%7===0&&bright)sky='高温';
 if(full)sky='满月';
 const sunny=sky==='晴朗',nightUV=!bright&&hasGear('uv');
 const favored=['rose','sun','fork','gold','lady','jewel','bright'];
 const v={t,dayNo,bright,full,season,sky,sunny,nightUV,label:season+'季 · '+(bright?'白昼':'夜晚')+' · '+sky,
  note:full?'月湾有极光一系的踪迹。':sky==='雷雨后'?'朽木林多了一截倒木，留意新出现的虫。':sky==='高温'?'部分甲虫藏进阴影，找一找树洞和石缝。':sky==='雨后'?'橡树坡的树汁吸引了更多独角仙。':sunny&&bright?'日光下，花甸里更容易看见金属光泽的甲虫。':sky==='薄雾'?'雾气笼着水面，长戟大兜虫在月湾活动。':'夜行甲虫正往树干和灯旁聚集。'};
 v.favored=full?['rain','granti']:sky==='薄雾'?['herc','trident']:sky==='雨后'?['rhino','rhino','atlas','elephant']:sunny&&bright?favored:!bright?['saw','elk','giraffe','diver','flat']:['bomb','tiger','rosalia','frog'];
 v.rare=12+(nightUV?12:0)+(full?5:0);
 v.boss=sovereigns.find(x=>x.test(v));
 return v
}
function traceTime(def){
 for(let i=0;i<50;i++){
  const w=weatherAt(S.time+i);if(def.test(w))return i?'第 '+w.dayNo+' 天 · '+(w.bright?'白天':'夜晚'):'此刻出没'
 }
 return '暂无线索'
}
function fieldLeader(def){
 const next=S.next;let b;
 try{b=makeCatch(def.sp,2,'首领 · '+def.line)}finally{S.next=next}
 Object.assign(b,{name:def.line,sex:'M',jaw:9,variant:6,energy:100,line:def.line,talent:def.talent,fromTrait:'野生首领 · '+def.line,founder:true,age:2,food:92});
 b.genes={...basic(),g:'gg',y:'yy',h:def.h.repeat(2),p:def.p.repeat(2),size:[2,2,2,2,2,2]};
 b.mm=sizeOf(b);return b
}
function hasLeader(def){return S.disc.lines.includes(def.line)}
