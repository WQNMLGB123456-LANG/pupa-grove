'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ids=['rhino','herc','granti','atlas','trident','elephant','fork','goliath','rain','flat','saw','giraffe','elk','metal','miyama','gold','rosalia','jewel','tiger','bomb','frog','diver','lady','bright','rose','sun'];
const folder=process.argv[2]||'dist/atlas-frames',file=process.argv[3]||'dist/蛹·林间杯-v17-rc1-26种建模对照.html';
const headers=fs.readdirSync('docs').filter(f=>f.endsWith('形态核对.md')).flatMap(f=>fs.readFileSync(path.join('docs',f),'utf8').split(/^#{2,3} /m).slice(1));
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=s=>escape(s).replace(/\[([^\]]+)\]\((https?:\/\/[^\s]+?)\)(?=[^a-z0-9]|$)/gi,'<a rel="noreferrer" target="_blank" href="$2">$1</a>').replace(/\*([^*]+)\*/g,'<em>$1</em>').replace(/\x60([^\x60]+)\x60/g,'$1');
const pics=['old-0','new-0','new-1','new-2','new-3'];
const data=ids.map((id,i)=>{
 const {name,latin}=JSON.parse(fs.readFileSync(path.join(folder,id+'.json')));
 const section=headers.find(t=>t.split('\n')[0].includes(latin));
 assert.ok(section,name);
 const notes=section.split('\n').slice(1).filter(t=>t.startsWith('- ')).map(t=>fmt(t.slice(2)));
 assert.ok(notes.length>1&&notes.some(t=>t.includes('<a ')),name);
 const imgs=pics.map(p=>{
  const buf=fs.readFileSync(path.join(folder,p.slice(0,4)+id+p[4]+'.jpg'));
  assert.ok(buf.length>15000&&buf[0]===255);
  return 'data:image/jpeg;base64,'+buf.toString('base64')
 });
 return {id,name,latin,notes,imgs}
});
const html=`<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>林间杯 · 26 种建模对照</title>
<style>
*{box-sizing:border-box}body{margin:0;padding:0 4vw 42px;background:#0c1715;color:#ecf0df;font:15px/1.65 "Microsoft YaHei",sans-serif;--muted:#abc4b8;--gold:#e1c28a;--line:#2e443c}header,main,footer{max-width:1460px;margin:auto}header,nav,.row,.tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap}header{padding:19px 0;border-bottom:1px solid var(--line);justify-content:space-between}header b{font-size:20px;letter-spacing:.12em}small,.muted{color:var(--muted)}small{letter-spacing:.08em}h1{font:600 clamp(24px,3vw,39px)/1.4 STSong,SimSun,serif;letter-spacing:.07em;margin:0}header span,figure b,.counter{color:var(--gold)}em{font:italic 17px Georgia,serif;color:#bed5bf}input,select,button{font:inherit;background:#12231e;border:1px solid #41564a;border-radius:6px;color:inherit;padding:7px 13px;cursor:pointer;min-height:42px}input{max-width:164px;cursor:text}select{min-width:174px}button:hover,button[aria-pressed=true]{background:#e1c28a;color:#18261f;border-color:#e1c28a}nav{gap:6px}nav button{font-size:14px}.row{justify-content:space-between;padding:20px 0 16px}.counter{font:15px monospace;letter-spacing:.08em}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}figure{margin:0;position:relative;overflow:hidden;border-radius:8px;border:1px solid #3b5446}img{display:block;width:100%;cursor:zoom-in;aspect-ratio:48/35}figure b{position:absolute;left:0;top:0;pointer-events:none;font-size:13px;background:#0c1715c7;border-radius:0 0 8px;padding:5px 14px}.muted{font-size:13px;padding:8px 0}.record{display:grid;grid-template-columns:210px minmax(0,1fr);gap:28px;border-top:1px solid var(--line);margin-top:12px;padding:22px 0}h2{font-size:19px;margin:0;color:var(--gold)}p{margin:0 0 10px;max-width:84em;color:#cfdbd2}a{color:#aaddc0;text-underline-offset:4px}footer{font-size:13px;color:var(--muted);border-top:1px solid var(--line);padding-top:14px}dialog{border:1px solid #436257;background:#102422;padding:0;max-width:96vw;max-height:94vh}dialog::backdrop{background:#000c}dialog img{width:95vw;height:92vh;object-fit:contain;cursor:zoom-out}dialog button{position:absolute;right:10px;top:10px}
@media(max-width:770px){body{padding:0 3vw 26px}header{padding:12px 0}.row{padding:12px 0}.row .tools{gap:6px}.record,.pair{grid-template-columns:1fr;gap:9px}main nav,.tools{gap:4px}input{max-width:32vw}select{min-width:0;max-width:38vw}button,select,input,nav button{font-size:13px;padding:5px 8px}figure b{font-size:11px}em{font-size:14px}h1{font-size:24px}header small{font-size:11px}.record{padding-top:14px}#prev,#next{min-width:33px}}
</style>
<header><b>蛹 <span>·</span> 林间杯　<small>甲虫图鉴 / 17</small></b>
<div class="tools"><input type="search" id="search" aria-label="搜索物种" placeholder="搜中文名或学名"><button id="prev" aria-label="上一种">←</button><select id="species" aria-label="物种"></select><button id="next" aria-label="下一种">→</button></div></header>
<main><div class="row"><div class="tools"><span id="num" class="counter"></span><h1></h1><em id="latin"></em></div><nav aria-label="选择对照方式"></nav></div>
<section class="pair"><figure><img tabindex="0"><b></b></figure><figure><img tabindex="0"><b></b></figure></section>
<div class="muted" id="hint"></div>
<section class="record"><div><h2>形态核对</h2><small>资料与模型细节</small></div><div id="notes"></div></section>
</main><footer>游戏内三维渲染 · 按各个体轮廓自动取景，图幅大小不代表实际体长。选用成年普通色样本，遗传花色、羽化时间和战斗擦痕会影响外观。外部资料须联网查看，照片版权归各原作者。左右方向键可换物种。</footer>
<dialog aria-label="放大查看"><img><button>关闭</button></dialog>
<script>
const data=${JSON.stringify(data).replaceAll('<','\\u003c')},$=s=>document.querySelector(s);
let index=Math.max(0,data.findIndex(b=>b.id===location.hash.slice(1))),mode=0;
const modes=[['新旧对照',0,1],['背面与侧面',2,3],['雌雄对照',1,4],['斜视与侧面',1,3]],captions=['V16　雄 · 斜视','V17　雄 · 斜视','V17　雄 · 背面','V17　雄 · 侧面','V17　雌 · 斜视'];
const choices=$('#species'),find=$('#search'),modal=$('dialog');
const pad=i=>String(i+1).padStart(2,'0');
function show(i){
 index=i;
 const b=data[i];
 choices.value=i;
 $('#num').textContent=pad(i)+' / 26';$('h1').textContent=b.name;$('#latin').textContent=b.latin;
 document.querySelectorAll('figure').forEach((f,n)=>{
  const k=modes[mode][n+1],img=f.querySelector('img');
  f.querySelector('b').textContent=captions[k];img.alt=b.name+' '+captions[k];img.src=b.imgs[k];
  img.onclick=()=>{const large=modal.querySelector('img');large.src=img.src;large.alt=img.alt;modal.showModal()};
  img.onkeydown=e=>{if(e.key==='Enter')img.click()}
 });
 [...$('nav').children].forEach((btn,n)=>btn.setAttribute('aria-pressed',n===mode));
 $('#hint').textContent=(i===9?'中华扁锹可留意颚尖间隙，图示是其中一种颚长。　':'')+'点击任意图片可放大查看，按 Esc 或点图返回。';
 $('#notes').innerHTML=b.notes.map(t=>'<p>'+t+'</p>').join('');
}
function filter(){
 const s=find.value.trim().toLowerCase();
 choices.replaceChildren();
 data.forEach((b,i)=>{if((b.name+' '+b.latin).toLowerCase().includes(s))choices.add(new Option(pad(i)+'　'+b.name,i))});
 if(choices.length)show([...choices.options].some(o=>+o.value===index)?index:+choices.value);
 else choices.add(new Option('未找到物种',''))
}
modes.forEach(([name],i)=>{const el=document.createElement('button');el.textContent=name;el.onclick=()=>{mode=i;show(index)};$('nav').append(el)});
const turn=n=>{if(choices.value!=='')show(+choices.options[(choices.selectedIndex+choices.length+n)%choices.length].value)};
choices.onchange=()=>show(+choices.value);find.oninput=filter;$('#prev').onclick=()=>turn(-1);$('#next').onclick=()=>turn(1);modal.onclick=()=>modal.close();
document.addEventListener('keydown',e=>{if(modal.open||e.target===find||e.target===choices)return;if(e.key==='ArrowLeft')turn(-1);if(e.key==='ArrowRight')turn(1)});
filter()
</script></html>`;
fs.writeFileSync(file,html);
console.log('gallery',file,data.length,data.flatMap(d=>d.imgs).length,'images',data.reduce((n,d)=>n+d.notes.join('').match(/<a rel=/g).length,0),'references')
