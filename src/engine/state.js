const life=['egg','L1','L2','L3','pupa','ready','adult'], dur=[3,3,4,8,4,0], labels=['卵','一龄幼虫','二龄幼虫','三龄幼虫','蛹','待羽化','成虫'];
const ticks=b=>life.indexOf(b.stage),adult=b=>b?.stage==='adult',grub=b=>b.stage[0]==='L',canEat=b=>adult(b)||grub(b),label=b=>labels[ticks(b)],spec=b=>SP[b.sp],sex=b=>!adult(b)&&!b.sexed?'':b.sex==='M'?'♂':'♀';
const foodName=b=>spec(b).food==='虫食'?'虫食':adult(b)?spec(b).food:spec(b).sub;
const geneKeys=['c','g','y','h','p'],traits=['健壮','灵巧','强颚','先驱','磐根','耐劳','洞察','韧性','守势','破阵','追击','反扑','蓄锐','后劲','汲取','蛰伏'],characters=['好奇','谨慎','贪吃','好动','好斗','胆小','慵懒','固执','机敏','孤僻'];
const nick=['小栗','花卷','山岚','乌梅','麦芽','青豆','雾松','麻薯','晚星','春笋','金橘','秋水','蓝莓','苔米','薄荷','松子','阿福','月光','琥珀','焦糖'];
const KEY='pupa_grove_v2';
let S,storageOK=true;
function save(){reservoir11.write()}
const get=id=>S.list.find(b=>b.id===id),cur=()=>get(S.focus),day=()=>1+Math.floor((S.time+1)/2),light=()=>S.time%2===1,clock=()=>light()?'07:00':'19:00',now=()=>`第 ${day()} 天 ${clock()}`,funds=n=>S.cash>=n,space=()=>S.cap-S.list.filter(b=>b.reserve9!==true).length;
function log(b,msg){const r={date:now(),id:b?.id||0,name:b?.name||'饲育室',msg};S.events.unshift(r);S.events.length=Math.min(S.events.length,320);if(b){b.notes.unshift({...r});if(b.notes.length>55)b.notes.pop();memories12.onLog(b,msg)}}
function basic(){return {c:'BB',g:'GG',y:'YY',h:'NN',p:'NN',size:[1,1,1,1,1,1]}}
function wild(){let g={c:pick(['Br','Br','rr','BB']),g:pick(['Gg','Gg','gg','GG']),y:pick(['Yy','Yy','yy','YY']),size:Array.from({length:6},()=>rand(3))}; if(g.c+g.g+g.y==='BBGGYY')g.y='Yy';return g}
function potential(g){return g.size.reduce((a,b)=>a+b,0)}
function make(sp,stage,over={}){
 const id=S.next++,type=SP[sp],b={id,sp,stage,name:pick(nick)+pad(id),sex:pick(['M','F']),variant:rand(7),jaw:rand(9)+1,genes:basic(),gen:0,parents:[],talent:pick(traits),line:'',fromTrait:'个体随机',origin:'虫铺',quirk:pick(characters),mark:'',skill:0,wins:0,loss:0,source:'虫铺基础系',light:0,hum:type.wet[0]+14,food:90,energy:95,climate:0,age:0,prog:0,weight:0.1,careSum:0,careN:0,slow:0,risk:0,recover:0,notes:[],born:S.time,measured:[],...over};
 if(adult(b)&&!b.mm)b.mm=sizeOf(b);
 return b
}
function keep(b,msg){heritage.start(b);b.star=!!b.star;b.manual7=false;b.pin7=null;b.history7={[b.stage]:S.time};S.list.push(b);keepsake19.register(b,'entry');habits12.ensure(b);memories12.ensure(b,S);observation12.ensure(b,S);bond13.ensure(b,S);pedigree13.ensure(b,S);ecology13.ensure(b,S);if(adult(b))discover(b);if(b.origin==='野采'&&S.league){S.league.caught++;S.league.best=Math.max(S.league.best,b.wildQuality||0)}log(b,msg||`${b.source} · 入住${spec(b).box}，${label(b)}。`);return b}
function first(){
 S={list:[],hatch10:{seed:rand(4294967296)},next:1,focus:1,cap:16,cash:920,time:0,events:[],walk:-1,archive:[],price:{rain:100,flat:100,rhino:100,bomb:100},audio:false};initializeRound(S);
 startMarket(S,true);
 keep(make('rain','adult',{name:'流萤',origin:'初始',fromTrait:'原始记录',line:'月牙',sex:'M',talent:'灵巧',quirk:'好奇',source:'前任饲育家的雨林系',genes:{...basic(),c:'Br',g:'Gg',y:'Yy',p:'NS'},food:17,energy:82,hum:70,mm:58.4,jaw:8,variant:2,age:9}),'移入朽木箱。右边的果冻快吃完了。');
 keep(make('rhino','adult',{name:'栗丸',origin:'初始',fromTrait:'原始记录',line:'日轮',sex:'M',talent:'健壮',quirk:'贪吃',food:68,hum:66,mm:71.2,jaw:8,variant:3,age:11}));
 keep(make('flat','adult',{name:'墨锭',origin:'初始',fromTrait:'原始记录',line:'山纹',sex:'M',talent:'守势',quirk:'谨慎',hum:46,food:63,energy:77,mm:64.6,variant:1,jaw:7,age:7}));
 keep(make('rain','adult',{name:'晚霞',origin:'初始',fromTrait:'原始记录',line:'星芒',sex:'F',talent:'健壮',quirk:'谨慎',source:'前任饲育家的赤霞系',genes:{...basic(),c:'rr',g:'Gg',y:'Yy',p:'ND',h:'NA'},food:82,hum:78,mm:39.7,jaw:3,variant:4,age:8}));
 keep(make('rhino','L3',{name:'团子',talent:'洞察',origin:'初始',fromTrait:'原始记录',line:'日轮',sex:'M',quirk:'贪吃',weight:18.6,food:42,prog:3,hum:68,measured:[[0,18.6]],sexed:true}),'三龄，称重 18.6 g，腐殖土里出现了新的食痕。');
 keep(make('flat','ready',{name:'小满',origin:'初始',fromTrait:'原始记录',line:'叶脉',sex:'F',talent:'破阵',source:'前任饲育家的枫叶系',genes:{...basic(),c:'rr',y:'yy',p:'NS',h:'NP'},weight:13.8,variant:6,food:0,quirk:'好动'}),'蛹壳已经转深，今天可以守候羽化。');
 keep(make('bomb','adult',{name:'火星',talent:'汲取',origin:'初始',fromTrait:'原始记录',line:'双环',sex:'M',quirk:'好动',food:71,hum:54,mm:10.7,variant:2,age:5}));
}
function sizeOf(b){
 const v=spec(b),f=b.sex==='F',q=b.careN?b.careSum/b.careN:.86;
 let score=1+(potential(b.genes)-6)*.033+(q-.8)*.32+(b.talent==='健壮'?.05:b.talent==='强颚'?.03:0)+(b.slow/22)*.06+(b.variant-3)*.009+(b.nursed?.04:0)+(b.sp!=='bomb'&&!f?(b.jaw-5)*.018:0);
 if(b.weight>.15&&b.careN)score+=clamp(b.weight/v.weight-.9,-.45,.21)*.16;
 return round(v.base[+f]*score)
}
function morph(b){
 const h=hueKey(b),p=patternKey(b),red=b.genes.c==='rr';
 const c=h!=='N'?colors[h]+(red?'红底':''):red?(b.sp==='rain'?'绯红':'枣红'):({rain:b.variant%2?'孔雀绿':'金青',rhino:'栗褐',flat:'墨黑',bomb:'靛蓝',herc:b.sex==='F'?'炭黑':'黄绿',goliath:'栗白',saw:'红棕',jewel:'翠绿',...naturalHues})[b.sp];
 return [isFancy(b)?'特别色·'+colors[h]:c,p!=='N'?coat[p]:'',b.genes.g==='gg'?'镜光':b.genes.g==='Gg'?'亮泽':'',b.genes.y==='yy'?'金纹':''].filter(Boolean).join(' · ')
}
function rank(b){return Number(isFancy(b))*2+Number(b.genes.c==='rr')+Number(b.genes.y==='yy')+Number(b.genes.g==='gg')+2*Number(elite.includes(b.talent))+Number(hueKey(b)!=='N'&&patternKey(b)!=='N')}
function rarity(b){return rank(b)>=3?'珍藏色':rank(b)>=2?'稀有色':rank(b)>=1?'特别色':'原色'}
