/* Saved articles use IndexedDB for complete text and image bytes, not URL-only previews. */
(() => {
  const DB='gokturk-offline-v1',STORE='articles',MAX=100*1024*1024;
  let database,activeUrls=[],states=new Map(),pending=new Map(),epoch=0;
  function db(){return database||(database=new Promise((resolve,reject)=>{const request=indexedDB.open(DB,1);request.onupgradeneeded=()=>request.result.createObjectStore(STORE,{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(Error('Çevrimdışı depolama açılamadı.'));}));}
  async function operation(mode,fn){const database=await db();return new Promise((resolve,reject)=>{const transaction=database.transaction(STORE,mode),request=fn(transaction.objectStore(STORE));let result;request.onsuccess=()=>{result=request.result;};transaction.oncomplete=()=>resolve(result);transaction.onerror=()=>reject(Error('Depolama alanı yetersiz veya erişilemiyor.'));transaction.onabort=transaction.onerror;});}
  const read=id=>operation('readonly',store=>store.get(Number(id)));
  function notify(){window.dispatchEvent(new Event('gokturk:offline'));if(document.getElementById('sheet-saved')?.classList.contains('active'))window.renderSavedLibrary?.();}
  function safeURL(url){try{const value=new URL(url,location.href);return value.protocol==='https:'?value.href:'';}catch{return '';}}
  function sanitize(html){
    const documentCopy=new DOMParser().parseFromString(String(html||''),'text/html');
    documentCopy.querySelectorAll('script,style,iframe,object,embed,form,input,button,video,audio,source,link,meta,base,title,template,svg,math').forEach(el=>el.remove());
    for(const el of documentCopy.body.querySelectorAll('*')){
      for(const attr of [...el.attributes])if(!['src','href','alt','colspan','rowspan'].includes(attr.name))el.removeAttribute(attr.name);
      if(el.hasAttribute('src')){const url=safeURL(el.getAttribute('src'));if(url)el.setAttribute('src',url);else el.removeAttribute('src');}
      if(el.hasAttribute('href')){const url=safeURL(el.getAttribute('href'));if(url){el.setAttribute('href',url);el.setAttribute('target','_blank');el.setAttribute('rel','noopener noreferrer');}else el.removeAttribute('href');}
    }
    return documentCopy.body.innerHTML;
  }
  function imageSources(post){const parsed=new DOMParser().parseFromString(post.content,'text/html');return [...new Set([safeURL(getPostImg(post.image,'large')),...[...parsed.querySelectorAll('img[src]')].map(el=>safeURL(el.src))].filter(Boolean))];}
  const fetchDetail=NovaAPI.getPostDetail.bind(NovaAPI);
  async function save(id){
    id=Number(id);if(pending.has(id))return pending.get(id);
    const started=epoch,stillWanted=()=>started===epoch&&savedNewsIds.some(value=>Number(value)===id);
    const task=(async()=>{
      states.set(id,{state:'saving'});notify();
      try{
        const post=await fetchDetail(id);if(!post?.content||new DOMParser().parseFromString(post.content,'text/html').body.textContent.trim().length<10)throw Error('Tam haber metni alınamadı. İnternete bağlıyken yeniden deneyin.');
        const clean={...post,content:sanitize(post.content),description:sanitize(post.description)};
        const media=[],sources=imageSources(clean);let size=new Blob([JSON.stringify(clean)]).size,missing=Math.max(0,sources.length-21);
        for(const url of sources.slice(0,21)){if(!stillWanted())throw Error('İndirme iptal edildi.');try{const {data,type}=await window.GokturkFiles.bytes(url,8*1024*1024);if(!/^image\/(jpeg|png|webp|gif|avif)/i.test(type)||size+data.length>20*1024*1024)throw Error();size+=data.length;media.push({url,blob:new Blob([data],{type:type.split(';')[0]})});}catch{missing++;}}
        const all=await operation('readonly',store=>store.getAll());
        if(all.reduce((n,r)=>n+(r.id===id?0:r.size||0),size)>MAX)throw Error('Çevrimdışı alan 100 MB sınırına ulaştı. Eski indirmeleri kaldırın.');
        const row={id,post:clean,media,size,date:new Date().toISOString(),complete:missing===0};
        if(!stillWanted()){states.delete(id);notify();return false;}
        await operation('readwrite',store=>store.put(row));states.set(id,{state:row.complete?'ready':'partial',size,date:row.date});notify();
        return row.complete;
      }catch(error){if(started===epoch){states.set(id,{state:'error',error:error.message});notify();}throw error;}
      finally{pending.delete(id);}
    })();pending.set(id,task);return task;
  }
  async function offline(id){
    const row=await read(id);if(!row)return null;
    activeUrls.forEach(url=>URL.revokeObjectURL(url));activeUrls=[];
    const media=new Map(row.media.map(item=>{const url=URL.createObjectURL(item.blob);activeUrls.push(url);return [item.url,url];}));
    const post={...row.post,offline:true},parsed=new DOMParser().parseFromString(post.content,'text/html');
    parsed.querySelectorAll('img[src]').forEach(img=>{const source=img.getAttribute('src');if(media.has(source))img.src=media.get(source);else{img.removeAttribute('src');img.alt='Bu görsel çevrimdışı kaydedilemedi.';}});
    const hero=media.get(safeURL(getPostImg(post.image,'large')));
    post.image=hero?{original:hero,cropped:{large:hero,medium:hero,thumb:hero}}:{original:'assets/app-icon.png'};
    post.content=parsed.body.innerHTML;return post;
  }
  NovaAPI.getPostDetail=async id=>{
    if(window.GokturkControl?.isHidden('news',id)||window.GokturkControl?.isHidden('magazine',id))return null;
    if(navigator.onLine!==false){try{const post=await fetchDetail(id);if(post)return {...post,content:sanitize(post.content),description:sanitize(post.description)};}catch{}}
    return offline(id);
  };
  async function remove(id){await operation('readwrite',store=>store.delete(Number(id)));states.delete(Number(id));notify();}
  async function clear(){epoch++;await Promise.allSettled([...pending.values()]);await operation('readwrite',store=>store.clear());states.clear();activeUrls.forEach(url=>URL.revokeObjectURL(url));activeUrls=[];notify();}
  const originalSave=toggleSaveCurrentNews;
  toggleSaveCurrentNews=function(){const id=currentDetailNewsId;originalSave();if(savedNewsIds.includes(id))void save(id).then(complete=>showToast(complete?'Haber ve görseller çevrimdışı hazır.':'Haber metni hazır. Bazı görseller için yeniden indirin.')).catch(error=>showToast(error.message));else void remove(id).catch(()=>{});};
  const originalRemove=window.removeSavedItem;
  window.removeSavedItem=function(id){originalRemove(id);void remove(id).catch(()=>{});};
  window.GokturkOffline={save,remove,clear,sanitize,status:id=>states.get(Number(id)),usage:()=>[...states.values()].reduce((n,row)=>n+(row.size||0),0)};
  window.downloadSavedArticle=id=>{void save(id).then(complete=>showToast(complete?'Metin ve görseller hazır.':'Metin hazır, bazı görseller indirilemedi.')).catch(error=>showToast(error.message));};
  operation('readonly',store=>store.getAll()).then(rows=>{rows.forEach(row=>states.set(row.id,{state:row.complete?'ready':'partial',size:row.size,date:row.date}));notify();}).catch(()=>{});
})();
