'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const layout = require('../config/build.json');
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/^\uFEFF/, '');
const used = new Set();
function source(name) {
  if (used.has(name)) throw Error('重复引用 ' + name);
  used.add(name);
  return read(name).replace(/\/\*#include ([^*]+)\*\/\r?\n/g, (_, ref) => source(ref));
}
function once(data, key, value) {
  if (data.split(key).length !== 2) throw Error('找不到唯一的插入位置 ' + key);
  return data.replace(key, () => value);
}
function build() {
  used.clear();
  // 旧版的部分文件没有分号。分组里的片段依原顺序拼回，组之间保留一个换行。
  const js = layout.js.map(group => [group].flat().map(source).join('')).join('\n') +
    '\n' + read('config/start.js').trim();
  new Function(js);
  const css = layout.css.map(source).join('\n');
  let page = once(source(layout.template), '</style>', css + '\n</style>');
  // Vendor code is separated from the game's classic script. Keep the MIT
  // notice both in the source distribution and inside each offline page.
  const engine=source('assets/three/three.min.js');
  const notice=read('assets/three/LICENSE');
  page = once(page, '/*MODULES*/', '/*\n'+notice+'\n*/\n'+engine+'\n;</script><script>\n'+js);
  for (const [index, image] of layout.art.entries()) {
    const png = fs.readFileSync(path.join(root, image));
    if (png.readUInt32BE(0) !== 0x89504e47) throw Error(image);
    used.add(image);
    page = once(page, '!atlas' + index + '!', png.toString('base64'));
  }
  if (/!atlas\d+!|\/\*#include |\/\*MODULES\*\//.test(page)) throw Error('存在未展开的插入点');
  for (const base of ['src','assets']) {
    for (const name of fs.readdirSync(path.join(root, base), {recursive:true})) {
      const file = base + '/' + name.split(path.sep).join('/');
      if (/\.(js|css|inc|html|png)$/.test(file) && !used.has(file)) throw Error('未加入构建 ' + file);
    }
  }
  const dir = path.join(root, 'dist');
  fs.mkdirSync(dir, {recursive:true});
  fs.writeFileSync(path.join(dir, '甲虫物语·林间杯.html'), page);
  console.log('构建完成', used.size, '个文件', Buffer.byteLength(page), '字节', crypto.createHash('sha256').update(page).digest('hex'));
}
if (require.main === module) build();
module.exports = build;
