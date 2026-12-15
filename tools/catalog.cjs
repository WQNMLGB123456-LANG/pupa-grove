'use strict';
// 项目索引只使用已加入 Git 的路径，不扫描本机未跟踪的配置或开发文件。
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'), list=require('../config/modules.json');
const version=require('../package.json').version;
const preview=version.includes('-');
const url='https://github.com/WQNMLGB123456-LANG/pupa-grove/releases/download/v'+version+'/';
const files={}, seen=new Set();
const put=(n,data)=>fs.writeFileSync(path.join(root,n),data);
const tracked=cp.execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
for(const m of list) {
  if(seen.has(m.id)||!/^[a-z-]+$/.test(m.id)) throw Error(m.id);
  seen.add(m.id);
  files[m.id]=[];
}
const targets=['README.md','config/files.json','docs/模块索引.md', ...list.filter(m=>/^(src|assets)\//.test(m.folder)).map(m=>m.folder+'/README.md')];
for(const name of [...new Set([...tracked,...targets])].sort()) {
  if(/^(dist|node_modules|\.git|\.module-info)\/|\.(zip|log|exe|p12|pem|key|env|keystore|bundle)$/i.test(name))throw Error('请检查文件 '+name);
  const owner=list.find(m=>name.startsWith(m.folder+'/'));
  if(!owner && !/^(tools|docs|config)\//.test(name) && name.includes('/'))throw Error('请分配文件归属 '+name);
  files[owner?.id || 'tooling'].push(name);
}
const rows=['# 甲虫物语 · 林间杯　模块地图','',preview?'本地候选版 v'+version+'。在项目根目录执行 `node tools/pack.cjs` 可生成所有独立模块和离线检索页。单独生成某一包时，在命令后附模块 ID。表格中的包名对应 `dist/packages/` 下的文件。':'每个链接都可以打开源码目录。需要整套分包时，下载[全部模块与离线检索页]('+url+'pupa-grove-modules.zip)。单包按仓库的目录结构保存，用于在完整项目中查看和更新。','','更新前先建分支，核对版本，解压到仓库根目录后查看 Git 差异。每个压缩包附带文件清单、关联模块和 SHA-256 校验值。',''];
let group='';
for(const m of list){
  if(group!==m.group){group=m.group;rows.push('## '+group,'','| 功能 | 独立分包 | 维护内容 |','|---|---|---|')}
  rows.push('| ['+m.title+'](../'+m.folder+'/) | '+(preview?'`'+m.id+'.zip`':'['+m.id+'.zip]('+url+m.id+'.zip)')+' | '+m.description+' |');
  if(/^(src|assets)\//.test(m.folder)){
    const related=m.related.map(id=>list.find(v=>v.id===id));
    const names=files[m.id].filter(f=>!f.endsWith('/README.md'));
    const rel=related.map(v=>'['+v.title+'](../../'+v.folder+'/)').join(' · ');
    put(m.folder+'/README.md',['# '+m.title,'',m.description,'','## 维护文件','',...names.map(f=>' - ['+path.basename(f)+'](./'+path.basename(f)+')'),'','## 关联功能','',rel,'','## 更新与测试','','将分包解压到同版本项目的根目录，保留内部路径。修改后在根目录运行以下命令。','','```sh','node tools/build.cjs','node tools/pack.cjs '+m.id,'```','','生成的独立分包在 `dist/packages/'+m.id+'.zip`。改动交互后按[浏览器测试说明](../../tests/README.md)回归。','',preview?'[全部模块](../../docs/模块索引.md) · 本地候选版 v'+version:'[全部模块](../../docs/模块索引.md) · [下载 v'+version+' 独立分包]('+url+m.id+'.zip)',''].join('\n'));
  }
  if(list[list.indexOf(m)+1]?.group!==group)rows.push('');
}
put('config/files.json',JSON.stringify(files,null,2)+'\n');
put('docs/模块索引.md',rows.join('\n'));
console.log(list.length,'个模块，',Object.values(files).flat().length,'个文件');
