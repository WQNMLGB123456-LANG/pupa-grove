window.palm = (() => {
 const lan=location.protocol==='http:'&&/^\/[a-f0-9]{24}\/$/.test(location.pathname);
 function intro(){
   return `<section id="palm">
    <div class="palmHead"><b>蛹 · 林间杯 v15 RC1 · 手机版</b><span>${storageOK?reservoir11.status():'请手动备份'}</span></div>
    <small>${lan?'本页已载入游戏。当前页面可继续玩，重新打开时请在电脑上运行扫码工具。手机和电脑各自存档，换浏览器或网址前请导出。':'本机独立存档。移动文件、清理应用数据或换浏览器前请先备份。'}</small>
    <div class="palmGrid">
     <button class="btn main" id="phoneSave" onclick="exportSave()">导出存档</button>
     <button class="btn" id="phoneLoad" onclick="document.getElementById('upload').click()">导入存档</button>
     <button class="btn" id="phoneText" onclick="palm.backup()">复制或粘贴存档</button>
     ${lan?'<a class="btn" href="./file" download="Pupa-Mobile-v15-rc1.html">下载离线网页</a>':document.fullscreenEnabled?'<button class="btn" onclick="palm.screen()">切换全屏</button>':''}
    </div>
    ${lan?'<small>离线网页需在支持本地 HTML 的浏览器中打开。当前网址和下载的文件各自存档。</small>':''}
    <button class="btn" onclick="closeBox()">继续饲育</button>
   </section>`
 }
 async function screen(){
   try{ if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen() }catch(e){toast('此浏览器未开启全屏功能。')}
 }
 function backup(paste=false){
   pending=null;
   modal('手机存档',`<section id="palm">
     <div class="palmGrid"><button class="btn ${paste?'':'main'}" onclick="palm.backup()">备份到文本</button><button id="palmPaste" class="btn ${paste?'main':''}" onclick="palm.backup(true)">从文本恢复</button></div>
     <p>${paste?'粘贴完整的存档文字，核对天数和个体数后再确认导入。':'下方是第 '+day()+' 天的完整存档。复制后保存在备忘录中。若内容太长，优先使用导出文件。'}</p>
     <textarea id="palmData" spellcheck="false" autocorrect="off" autocomplete="off" aria-label="存档内容" ${paste?'placeholder="长按粘贴完整 JSON"':'readonly'}></textarea>
     <small id="fileMsg" role="status">${paste?'只使用自己保存的进度。':'如复制失败，可长按文本并全选复制。'}</small>
     <div class="palmGrid"><button class="btn" onclick="settings()">返回设置</button>
     <button id="palmAct" class="btn main" onclick="${paste?'palm.read()':'palm.copy()'}">${paste?'检查存档':'复制全部'}</button></div></section>`);
   if(!paste)$('palmData').value=JSON.stringify({format:KEY,data:S})
 }
 async function copy(){
  const ta=$('palmData');if(!ta)return;
  ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length);
  let ok=false;
  try{ok=document.execCommand('copy')}catch(_){}
  if(!ok&&navigator.clipboard)try{await navigator.clipboard.writeText(ta.value);ok=true}catch(_){}
  if($('fileMsg'))$('fileMsg').textContent=ok?'已复制，请粘贴到备忘录并保存。':'已选择文字，请长按复制。'
 }
 function read(){
   const str=$('palmData').value.trim();
   if(!str){$('fileMsg').textContent='请先粘贴完整的存档文字。';return}
   readSave(new Blob([str],{type:'application/json'}))
 }
 return {intro,screen,backup,copy,read}
})();