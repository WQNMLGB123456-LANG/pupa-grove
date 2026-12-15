'use strict';
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const mobile=path.join(dist,'蛹·林间杯-v13-rc1-手机离线网页.html');
const dir=path.join(dist,'HarmonyPupa');
if(!fs.existsSync(mobile)) throw Error('请先构建手机网页');
if(fs.existsSync(dir)) throw Error('目标工程已存在，请先保存并移走 dist/HarmonyPupa，避免覆盖本机签名或其他改动');
fs.mkdirSync(dir);
for(const name of require('../config/harmony.json')){
 const out=path.join(dir,name);
 fs.mkdirSync(path.dirname(out),{recursive:true});
 fs.copyFileSync(path.join(root,'platforms/harmony',name),out);
}
const raw=path.join(dir,'entry/src/main/resources/rawfile');
fs.mkdirSync(raw,{recursive:true});
fs.copyFileSync(mobile,path.join(raw,'index.html'));
console.log('已生成未签名的 HarmonyPupa 工程');
