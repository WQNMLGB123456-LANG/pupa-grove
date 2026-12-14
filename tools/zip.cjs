'use strict';

// Single-volume ZIP32, UTF-8, regular files only. All entries use DOS 1980-01-01.
const { deflateRawSync, inflateRawSync } = require('node:zlib');
const { isUtf8 } = require('node:buffer');
const limit = 512 * 1024 * 1024;
const table = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let i = 0; i < 8; ++i) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0);
  return n;
});
function crc(data) {
  let value = -1;
  for (let i = 0; i < data.length; ++i) value = table[(value ^ data[i]) & 255] ^ (value >>> 8);
  return (value ^ -1) >>> 0;
}
function check(ok, reason = 'ZIP 格式不受支持或数据损坏') {
  if (!ok) throw Error(reason);
}
function paths() {
  const files = new Set(), dirs = new Set();
  return name => {
    check(typeof name === 'string' && name && Buffer.from(name).toString() === name &&
      Buffer.byteLength(name) <= 65535 && !/[\\:*?"<>|\x00-\x1f]/.test(name), 'ZIP 路径无效');
    const parts = name.normalize('NFC').toUpperCase().split('/');
    let path = '';
    for (const part of parts) {
      check(part && !/[. ]$/.test(part) &&
        !/^(CON|PRN|AUX|NUL|COM[1-9¹²³]|LPT[1-9¹²³]) *(?:\.|$)/.test(part), 'ZIP 路径不安全');
      if (path) dirs.add(path);
      path = path ? path + '/' + part : part;
      check(!files.has(path), 'ZIP 路径重复或冲突');
    }
    check(!dirs.has(path), 'ZIP 路径与目录冲突');
    files.add(path);
  };
}
function zip(entries) {
  check(Array.isArray(entries) && entries.length < 65535);
  const body = [], central = [], validate = paths();
  let offset = 0, size = 0, total = 0;
  for (const { name, data } of entries) {
    validate(name);
    check(Buffer.isBuffer(data) && (total += data.length) <= limit);
    const filename = Buffer.from(name);
    const compressed = deflateRawSync(data, { level: 9 });
    const payload = compressed.length < data.length ? compressed : data;
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x800, 6);
    header.writeUInt16LE(payload === data ? 0 : 8, 8);
    header.writeUInt16LE(33, 12);
    header.writeUInt32LE(crc(data), 14);
    header.writeUInt32LE(payload.length, 18);
    header.writeUInt32LE(data.length, 22);
    header.writeUInt16LE(filename.length, 26);
    const descriptor = Buffer.alloc(46);
    descriptor.writeUInt32LE(0x02014b50);
    descriptor.writeUInt16LE(20, 4);
    header.copy(descriptor, 6, 4);
    descriptor.writeUInt32LE(offset, 42);
    body.push(header, filename, payload);
    central.push(descriptor, filename);
    offset += header.length + filename.length + payload.length;
    size += descriptor.length + filename.length;
    check(offset + size + 22 <= limit);
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...body, ...central, end]);
}
function unzip(buffer) {
  check(Buffer.isBuffer(buffer) && buffer.length >= 22 && buffer.length <= limit);
  const u16 = i => buffer.readUInt16LE(i), u32 = i => buffer.readUInt32LE(i);
  const end = buffer.length - 22, count = u16(end + 10), start = u32(end + 16);
  check(u32(end) === 0x06054b50 && !u32(end + 4) && !u16(end + 20));
  check(count < 65535 && count === u16(end + 8) && start + u32(end + 12) === end);
  const validate = paths(), result = [];
  let dir = start, pos = 0, total = 0;
  for (let i = 0; i < count; ++i) {
    check(dir + 46 <= end && u32(dir) === 0x02014b50);
    const n = u16(dir + 28), method = u16(dir + 10);
    const packed = u32(dir + 20), size = u32(dir + 24);
    check(dir + 46 + n <= end && !u32(dir + 30) && !u16(dir + 34) && !u32(dir + 38));
    check(u16(dir + 8) === 0x800 && (method === 0 || method === 8));
    const begin = pos + 30 + n, next = begin + packed;
    check(pos === u32(dir + 42) && next <= start && u32(pos) === 0x04034b50);
    check(buffer.subarray(pos + 4, pos + 30).equals(buffer.subarray(dir + 6, dir + 32)));
    const rawName = buffer.subarray(pos + 30, begin);
    check(isUtf8(rawName) && rawName.equals(buffer.subarray(dir + 46, dir + 46 + n)));
    const name = rawName.toString();
    validate(name);
    check((total += size) <= limit);
    const payload = buffer.subarray(begin, next);
    const data = method === 8 ? inflateRawSync(payload, { maxOutputLength: size || 1 }) : Buffer.from(payload);
    check(data.length === size && crc(data) === u32(dir + 16), 'ZIP 文件长度或 CRC 错误');
    result.push({ name, data });
    pos = next;
    dir += 46 + n;
  }
  check(pos === start && dir === end);
  return result;
}
module.exports = { zip, unzip };
