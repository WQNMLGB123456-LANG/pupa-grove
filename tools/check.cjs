'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const {unzip}=require('./zip.cjs');
const {pack,contents,hash}=require('./pack.cjs');
const build=require('./build.cjs');
const modules=require('../config/modules.json');
function read(name){return fs.readFileSync(path.join(root,'dist',name))}
build();pack([]);
const all=unzip(read('pupa-grove-modules.zip'));
const lookup=new Map(all.map(e=>[e.name,e.data]));
const index=JSON.parse(lookup.get('index.json')).modules;
const sources=unzip(read('pupa-grove-source.zip'));
const files=new Map(sources.map(e=>[e.name.slice('pupa-grove/'.length),e.data]));
assert.equal(modules.length,index.length);
const seen=new Set();
for(const m of modules) {
  const row=index.find(r=>r.id===m.id), data=lookup.get(row.name);
  assert.equal(hash(data),row.sha256);
  const parts=unzip(data), meta=JSON.parse(parts.pop().data);
  assert.equal(meta.id,m.id);
  const expected=contents(m);
  assert.equal(parts.length,expected.length);
  parts.forEach(({name,data},n)=>{
    assert(!seen.has(name),name);seen.add(name);
    assert.equal(name,expected[n].name);
    assert(data.equals(expected[n].data) && data.equals(files.get(name)),name);
    assert.equal(hash(data),meta.files[n].sha256);
  });
}
assert.equal(seen.size,files.size);
console.log('已核对所有模块内容、源码路径、完整包与分包校验值');
