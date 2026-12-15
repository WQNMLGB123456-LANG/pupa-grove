'use strict';
const fs=require('node:fs'),path=require('node:path');
const dest=path.resolve(__dirname,'../../dist');
const input=path.join(dest,'甲虫物语·林间杯.html');
const load=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
const icon=fs.readFileSync(path.join(__dirname,'icon.png')).toString('base64');
if(!fs.existsSync(input))throw Error('请先构建桌面网页 '+input);
let out=fs.readFileSync(input,'utf8');
function change(from,to){
 const p=out.indexOf(from);
 if(p<0||out.indexOf(from,p+from.length)>=0)throw Error('Expected one match: '+from);
 out=out.slice(0,p)+to+out.slice(p+from.length)
}
change('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover');
change(out.match(/<title>[^<]*<\/title>/)?.[0]||'<title>',`<title>甲虫物语 · 林间杯 v19 生命质感</title><meta name="theme-color" content="#102c22"><meta name="referrer" content="no-referrer"><meta name="mobile-web-app-capable" content="yes"><link rel="icon" type="image/png" href="data:image/png;base64,${icon}">`);
change('</style>',load('mobile.css')+'\n</style>');
change('<body>',`<body>
<div id="palmLoad"><img alt="" src="data:image/png;base64,${icon}"><b>甲虫物语 · 林间杯</b><small>v19　生命质感</small><i></i><span id="palmProgress">正在装入饲育室与甲虫图鉴…</span></div>
<script>setTimeout(function(){var hint=document.getElementById('palmProgress');if(hint)hint.textContent=location.protocol==='http:'?'仍在载入，请保持同一 Wi-Fi。若长时间无反应，请使用系统浏览器打开。':'仍在载入，请用支持本地 HTML 的浏览器打开。'},14000)</script>`);
const section='<h3>第一次来，可以试试这几件事</h3>';
change(section,'${palm.intro()}'+section);
// palm must be global even when restoring a large save delays game startup.
const palm=load('mobile.js');
const init='boot();chronos.init(true);effect("");render();requestAnimationFrame(animate);';
change('reservoir11.start(()=>{'+init+'});',palm+'\nreservoir11.start(()=>{'+init+'document.getElementById("palmLoad").remove();});');
if(!out.includes('window.palm =')||!out.includes('const reservoir11='))throw Error('Incomplete mobile boot');
for(const item of out.matchAll(/<script>([\s\S]*?)<\/script>/gi))new Function(item[1]);
fs.mkdirSync(dest,{recursive:true});
const file=path.join(dest,'甲虫物语·林间杯-v19-手机离线网页.html');
fs.writeFileSync(file,out,'utf8');
console.log('Built mobile HTML',file,Buffer.byteLength(out));
