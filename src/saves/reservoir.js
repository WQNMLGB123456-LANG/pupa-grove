// Preserve normal localStorage saves. For a large collection, only publish a
// pointer after IndexedDB commits. Clearing the pointer also disables restore.
const reservoir11=(()=>{
 const marker='{"bank11":1}',dbName=KEY+'_large',slot=location.protocol==='file:'?location.pathname:KEY;
 let conn=null,serial=0,writing=false,large=false;
 const status=()=>writing?'正在保存…':storageOK?'已自动保存':'无法自动保存，请导出';
 function repaint(){
   const el=$('foot')?.querySelector('button.end');
   if(el)el.innerHTML=icon('clock')+' '+status()
 }
 function database(){
   if(!conn)conn=new Promise((resolve,reject)=>{
     const req=indexedDB.open(dbName,1);
     req.onupgradeneeded=()=>req.result.createObjectStore('slots');
     req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();conn=null};resolve(db)};
     req.onerror=req.onblocked=()=>reject()
   });
   return conn
 }
 async function transfer(value,n){
   const db=await database();
   if(n!==serial)return;
   return new Promise((resolve,reject)=>{
     const op=value===undefined?'readonly':'readwrite',tx=db.transaction('slots',op),store=tx.objectStore('slots');
     const req=value===undefined?store.get(slot):store.put(value,slot);
     tx.oncomplete=()=>resolve(req.result);tx.onabort=tx.onerror=()=>reject()
   })
 }
 function write(){
   const n=++serial;
   let value;
   try{
     value=JSON.stringify(S);
     localStorage.setItem(KEY,value);
     storageOK=true;large=false;
     if(writing){writing=false;repaint()}
     return
   }catch(err){
     if(!value||!(err.name==='QuotaExceededError'||err.code===22)){storageOK=writing=false;repaint();return}
   }
   writing=true;repaint();
   transfer(value,n).then(()=>{
     if(n!==serial)return;
     if(!large)localStorage.setItem(KEY,marker);
     large=storageOK=true;writing=false;repaint()
   }).catch(()=>{
     if(n!==serial)return;
     conn=null;storageOK=writing=false;repaint()
   })
 }
 function start(run){
   try{large=localStorage.getItem(KEY)===marker}catch{}
   if(!large)return run();
   const wait=document.createElement('div');
   wait.id='loading11';wait.textContent='正在读取饲育记录…';document.body.append(wait);
   document.body.inert=true;
   transfer(undefined,serial).then(data=>{
     const state=JSON.parse(data);
     if(!Array.isArray(state?.list))throw Error();
     S=state;document.body.inert=false;wait.remove()
   }).then(run,()=>{
     document.body.inert=false;
     wait.innerHTML='<p>暂时无法读取本机的大型存档。原存档已保留，请检查浏览器存储权限后重试。</p><button class="btn main" onclick="location.reload()">重新读取</button><button class="btn" id="fresh11">清除存档并重新开始</button>';
     $('fresh11').onclick=()=>{
       if(!confirm('清除自动存档并重新开始？此操作无法撤销。'))return;
       try{localStorage.removeItem(KEY);location.reload()}catch{alert('当前浏览器无法清除本机存档。')}
     }
   })
 }
 return {start,write,status}
})();
