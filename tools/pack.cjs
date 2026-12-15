'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {zip, unzip} = require('./zip.cjs');
const list = require('../config/modules.json');
const {version} = require('../package.json');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root,name));
const write = (name,data) => { fs.mkdirSync(path.dirname(name),{recursive:true}); fs.writeFileSync(name,data); };
const hash = data => createHash('sha256').update(data).digest('hex');
const json = data => Buffer.from(JSON.stringify(data,null,2)+'\n');
const filename = m => m.id+'.zip';
const fileList = require('../config/files.json');
const output = path.join(root,'dist','packages');
const digest = entry => ({name:entry.name, bytes:entry.data.length, sha256:hash(entry.data)});
function contents(m) {
  const files=fileList[m.id];
  if(!files || files.length===0) throw Error('空模块 '+m.id);
  return files.map(name=>{
    const file=path.resolve(root,name);
    if (!file.startsWith(root+path.sep) || !fs.lstatSync(file).isFile()) throw Error(name);
    return {name,data:read(name)};
  });
}
function pack(selected) {
  const items = selected.length ? list.filter(m=>selected.includes(m.id)) : list;
  for (const id of selected) if(!items.some(m=>m.id===id)) throw Error('未知模块 '+id);
  const archives=[], allFiles=[], index=[];
  for (const m of items) {
    const files=contents(m), details={...m,version,files:files.map(digest)};
    // Metadata can safely be ignored when applying an individual module.
    const data=zip([...files,{name:'.module-info/'+m.id+'.json',data:json(details)}]);
    const entry={name:filename(m),data};
    write(path.join(output,entry.name),data);
    archives.push(entry);
    allFiles.push(...files);
    index.push({...digest(entry),id:m.id,title:m.title,group:m.group,files:files.length});
  }
  if(selected.length) {console.log('已生成',archives.map(a=>a.name).join(' '));return;}
  const html=Buffer.from(`<!doctype html><html lang=zh-CN><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<title>甲虫物语 · 林间杯　模块索引</title>
<style>body{background:#f8f4e9;color:#143d31;max-width:1100px;margin:auto;padding:4vw;font:16px/1.65 system-ui}h1{font:700 40px Georgia,serif}input{border:1px solid #7c927f;padding:13px;border-radius:6px;width:min(80%,400px);font-size:16px}section{margin:16px 0;padding:17px;border:1px solid #d6d3bb;background:#fffdf6;border-radius:8px}a{color:#084d3e;font-weight:bold}small{color:#82592b}p{margin:.4em 0}code{font-size:14px;overflow-wrap:anywhere}</style>
<h1>甲虫物语 · 林间杯</h1><p>v${version}　/　${items.length} 个模块</p>
<p>将所需 ZIP 解压到项目副本根目录，保留内层路径。保存修改后执行 <code>node tools/build.cjs</code>。单个模块需要完整工程才能运行。</p>
<input id=q placeholder="搜索模块、功能或源码文件名" type=search aria-label="搜索模块">
${items.map(m=>`<section><small>${m.group}　/　${m.id}</small><br><a href="${filename(m)}" download>${m.title}　↓</a><p>${m.description}</p><details><summary>查看源码清单</summary><code>${fileList[m.id].join('<br>')}</code></details></section>`).join('')}
<script>const q=document.getElementById('q');q.oninput=()=>{for(const el of document.querySelectorAll('section'))el.hidden=!el.textContent.toLowerCase().includes(q.value.trim().toLowerCase())}</script></html>`);
  const extra=[{name:'index.html',data:html},{name:'index.json',data:json({version,modules:index})},
    {name:'SHA256SUMS.txt',data:Buffer.from(index.map(m=>m.sha256+'  '+m.name).join('\n')+'\n')}];
  for(const e of extra) write(path.join(output,e.name),e.data);
  const folder=path.dirname(output);
  write(path.join(folder,'pupa-grove-modules.zip'),zip([...extra,...archives]));
  write(path.join(folder,'pupa-grove-source.zip'),zip(allFiles.map(e=>({...e,name:'pupa-grove/'+e.name}))));
  console.log(items.length,'个分包',allFiles.length,'个文件');
}
if(require.main===module) pack(process.argv.slice(2));
module.exports={pack,contents,hash};
