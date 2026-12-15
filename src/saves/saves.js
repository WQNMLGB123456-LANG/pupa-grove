function settings(){
 modal('甲虫物语 · 林间杯',`<h3>第一次来，可以试试这几件事</h3>
 <p>在全景下方打开「3D 生态箱」，拖动环绕，滚轮或双指缩放。点甲虫把它拿起来，翻看背甲、头部、腹面和跗爪。点「放回原处」后它会接着走。也能从成虫近看画面直接点虫体拿起。选择地点或点「跟拍」，等它开始活动后记入履历。顶部可以切换自己的成虫与 26 种图鉴演示。点个体的「相处」看它偏爱的招呼，连续打扰会让它想静一静。家族图谱能查看隐性翅纹、祖先和配对概率。</p><p>点玻璃箱进入个体观察，在下方查成长影像、换瓶、同窝对照和个体卡。新手可以先看小满羽化。时间条能切换倍率，默认会自动补食保湿。卡册按编号收录每一只。</p><p>点流萤的箱子，试试「送轻风」「遮一遮」「送食香」，或者轻点树皮。等它靠近食碟，口器开始开合时点「记录 · 取食」。每只成虫都有六种动作可以收进观察簿。送食香不会补充食物，看到食物将尽时记得点食碟。打开「生命履历」能写手记、查亲子和战绩。3D 生态箱中的「轻敲」和「寻食」可以观察反应，不会补充或消耗食量。演示可以切换初羽、成熟、久战和暮年。在养成虫点「留影」可把三张照片收入个体卡和生命履历的「成长相册」。点「照片」可以直接下载。切到墨锭那一箱，沿壁喷一次雾。点小满的蛹，守候第一次羽化。点右侧特性条可查融合配方。时间旁的下拉菜单里有「委托巡箱」，能加快幼体培养。用方向键 ← → 可以切换个体。</p>
 <p>野采有六处场景。点画面里的甲虫，对比体长与花色，再选择捕获对象。每天可带回一只，升级采集箱后可带回两只。稀有色、珍藏色、特别色和首领必须派成虫赢下野采相扑。六处都调查成功，每天会多一条稀有踪迹。顶部「相扑」可练习双重交锋、封堵退路、闪身反制、挑角翻身和爆发连打，也可以在「招式观摩」中慢放查看各个品种的专属动作。赛前掷骰选择场地，招式旁的 ↑ 和 ↓ 代表场地加减分。林间杯共九站，普通站二选一，每三站挑战一位擂主。后期场次上限增加到 13 回合。成虫卡面可查看战力，点开战力分解了解优势。每周拍卖行可送拍 3 只成虫、竞买 1 只特邀甲虫。每季 30 天，完成委托可领取虫币。</p><p>可在饲育室暂停、调速或按事件快进。湿度条上两道刻线之间是舒适区。缺食和环境不适会消耗活力，持续不适后恢复可能留下坚韧、敏感或体弱的经历。食材与喷雾免费。</p>
 <p>点顶部「股票」可用虫币买卖 ${Object.keys(SP).length} 种物种股。早晚各更新一次，虫铺购入、成虫出售和相扑结果会立即影响报价。在「我的持仓」里查看交易记录和盈亏。</p>
 <p>饲育室上方点「扩建」可以反复增建，每 500 虫币增加 4 格，满 16 格后续建下一室。点房号查看各室，点旁边的箭头切换。主架依次排满，新增个体会优先填补前面的空位。点「整理」可把暂时不用的甲虫移到 8 格备用架，空出的主架位置可立即接收野采。备用架上的甲虫也会成长、消耗食物和计龄，仍能参赛、繁育。星标可防止出售和放归。野采每日可带回数量由采集箱决定。</p>
 <p>成虫寿命从羽化起算。点「寿命手册」可查每只成虫的剩余天数和参考资料。进入暮年会自动暂停，此时可选择一次爆种繁育，最多安置 6 枚卵。没有合适配偶时可以向保育站借配。完成后仍可照料亲本至自然离世。</p>
 <p>试试让流萤和晚霞配对。带有隐性基因的亲本能生出外观不同的后代，幼虫的体重、温度与照料也会影响体长。称重会留下记录，蛹期无需投食。</p>
 <div class="observe">这是独立试玩版，使用单独的本地存档。外出时先暂停，回房再补算进度。可在自动巡箱设置中关闭外出成长或开启离线成长。移动文件、换浏览器或清除数据前，请先导出存档。</div>
 <div class="bar">${button('导出存档','exportSave()','main')}${button('导入存档',`document.getElementById('upload').click()`)}${button('重新开始','confirmReset()','bad')}</div>
 <input id="upload" type="file" accept=".json" hidden onchange="readSave(this.files[0])">
 <small id="fileMsg">可导入《林间饲育室》或本版导出的存档。${storageOK?'自动保存已开启。':'浏览器未允许本地保存，请手动导出。'}</small>
 <div class="bar">${button('寿命手册','heritage.book()')}${button('查看观察资料','journal(2)')}${button('继续饲育','closeBox()','main')}</div>`)
}
function exportSave(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:KEY,data:S})],{type:'application/json'}));a.download=`甲虫物语·林间杯_第${day()}天.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function confirmReset(){
 modal('从第 1 天重新开始？',`<div class="res">第 ${day()} 天　·　${S.list.length} 只甲虫　·　${S.cash.toLocaleString('zh-CN')} 虫币</div>
 <p>确认后会覆盖当前自动存档，重置甲虫、家谱、图鉴、虫币、股票持仓和赛季记录。想保留这份进度，可以先导出备份。</p>
 <div class="bar">${button('取消','closeBox()','main')}${button('导出备份','exportSave()')}${button('确认重新开始','resetNow()','bad')}</div>`)
}
function resetNow(){
 const audio=S.audio;
 pending=null;first();S.audio=audio;chronos.init(false);filter=0;effect('');closeBox();render();
 scrollTo(0,0);toast('已重新开始，欢迎回到第 1 天。')
}
let pending=null;
async function readSave(file){
 if(!file)return;
 try{
  if(file.size===0)throw Error();
  const raw=JSON.parse(await file.text()),s=raw.data;
  if(raw.format==='pupa_grove_v1'&&s){delete s.league;delete s.medals;initializeRound(s)}
  if(s?.price)for(const [k,v]of Object.entries(SP))if(v.familyArt&&!Object.hasOwn(s.price,k))s.price[k]=100;
  if(![KEY,'pupa_grove_v1'].includes(raw.format)||!s||![s.next,s.cap,s.focus,s.time,s.cash,s.walk].every(Number.isSafeInteger)||s.cap<1||!rackOffice.valid(s)||s.time<0||s.archive.length>100||!Array.isArray(s.events)||!Object.keys(SP).every(k=>Number.isFinite(s.price[k]))||s.list.length&&!s.list.some(b=>b.id===s.focus))throw Error();
  const found=new Set;
  for(const b of [...s.list,...s.archive]){
   if(!Object.hasOwn(SP,b.sp)||!life.includes(b.stage)||!['M','F'].includes(b.sex)||!Number.isInteger(b.variant)||!Number.isInteger(b.jaw)||!Number.isSafeInteger(b.id)||b.id<1||b.id>=s.next||found.has(b.id)||typeof b.name!=='string'||b.name.length>12||!Array.isArray(b.notes)||!Array.isArray(b.measured)||!Array.isArray(b.parents)||!b.parents.every(Number.isSafeInteger)||!b.measured.every(e=>Array.isArray(e)&&e.every(Number.isFinite))||!allTraits.includes(b.talent)||!['',...LINES].includes(b.line)||!b.genes||!/^[NACPWRTFIBUXZ]{2}$/.test(b.genes.h)||!/^[NSDLV]{2}$/.test(b.genes.p)||!characters.includes(b.quirk)||!['','坚韧','敏感','体弱'].includes(b.mark))throw Error();
   if(!['jaw','variant','age','gen','prog','weight','food','energy','climate','hum','wins','loss','recover','born','slow','careN','careSum','risk'].every(k=>Number.isFinite(b[k]))||b.jaw<1||b.jaw>9||b.variant<0||b.variant>6||adult(b)&&(!Number.isFinite(b.mm)||b.mm<1||b.mm>200)||!['BB','Br','rr'].includes(b.genes.c)||!['GG','Gg','gg'].includes(b.genes.g)||!['YY','Yy','yy'].includes(b.genes.y)||b.genes.size.length!==6||!b.genes.size.every(n=>[0,1,2].includes(n)))throw Error();
   found.add(b.id)
  }
  for(const e of [...s.events,...s.list.flatMap(b=>b.notes),...s.archive.flatMap(b=>b.notes)])if(typeof e.date!=='string'||/[<>]/.test(e.date)||typeof e.name!=='string'||typeof e.msg!=='string')throw Error();
  validateLeague(s);validateField(s);chronos.sanitize(s);startMarket(s);validateMarket(s);s.outing=null;pending=s;modal('导入饲养记录',`<p>即将载入第 ${1+Math.floor((s.time+1)/2)} 天的 ${s.list.length} 只甲虫，已持有 ${STOCK_SPECIES.reduce((n,k)=>n+s.market.book[k].qty,0)} 股，当前试玩存档会被替换。</p><div class="bar">${button('取消','closeBox()')}${button('先导出当前存档','exportSave()')}${button('确认导入','loadPending()','main')}</div>`)
 }catch{if($('fileMsg'))$('fileMsg').textContent='无法读取，请使用本试玩版导出的完整 JSON 文件。'}
}
function loadPending(){if(!pending)return;S=pending;pending=null;chronos.init(false);filter=0;effect('');closeBox();render();toast('已载入存档。')}
