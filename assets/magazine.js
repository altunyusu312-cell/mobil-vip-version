/* Page-at-a-time reader. PDFs run with scripting/eval disabled. */
(() => {
  let documentPDF=null,pages=[],page=1,total=0,zoom=1,generation=0,rendering=0,renderTask=null,publicationId='',touch=null;
  const pane=document.createElement('div');pane.id='sheet-magazine-reader';pane.className='sheet-backdrop library-page';
  pane.innerHTML='<div class="bottom-sheet"><header class="sheet-header"><button class="sheet-close-btn" aria-label="Geri dön" onclick="closeSheet(\'sheet-magazine-reader\')">←</button><h3 id="mag-reader-title">Dergi</h3></header><div class="mag-tools"><button id="mag-prev" aria-label="Önceki sayfa">‹</button><label>Sayfa <input id="mag-page" type="number" min="1" inputmode="numeric" value="1" aria-label="Sayfa numarası"></label><span id="mag-total"></span><button id="mag-next" aria-label="Sonraki sayfa">›</button><button id="mag-out" aria-label="Uzaklaştır">−</button><button id="mag-in" aria-label="Yakınlaştır">+</button><button id="mag-fit">Sığdır</button></div><p id="mag-message" role="status" aria-live="polite"></p><div id="mag-viewport" tabindex="0" aria-label="Dergi sayfası"></div></div>';
  document.body.append(pane);
  const view=pane.querySelector('#mag-viewport'),message=pane.querySelector('#mag-message'),input=pane.querySelector('#mag-page');
  function remember(){try{const saved=JSON.parse(localStorage.getItem('gokturk_magazine_progress')||'{}');saved[publicationId]={page,at:Date.now()};const entries=Object.entries(saved).sort((a,b)=>b[1].at-a[1].at).slice(0,100);localStorage.setItem('gokturk_magazine_progress',JSON.stringify(Object.fromEntries(entries)));}catch{}}
  async function render(){
    if(!total)return;
    const request=++rendering;renderTask?.cancel();renderTask=null;page=Math.max(1,Math.min(total,page));input.value=page;input.max=total;
    pane.querySelector('#mag-total').textContent='/ '+total;pane.querySelector('#mag-prev').disabled=page===1;pane.querySelector('#mag-next').disabled=page===total;
    message.textContent='Sayfa '+page+' / '+total+' · %'+Math.round(zoom*100);view.replaceChildren();
    try{
      if(documentPDF){
        const p=await documentPDF.getPage(page);if(request!==rendering)return;
        const base=p.getViewport({scale:1}),width=Math.max(160,view.clientWidth-12)*zoom,viewport=p.getViewport({scale:width/base.width});
        const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(8000000/(viewport.width*viewport.height)));
        const canvas=document.createElement('canvas');canvas.width=Math.floor(viewport.width*ratio);canvas.height=Math.floor(viewport.height*ratio);canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';canvas.setAttribute('aria-label','Sayfa '+page);canvas.setAttribute('role','img');view.append(canvas);
        renderTask=p.render({canvasContext:canvas.getContext('2d'),viewport,transform:[ratio,0,0,ratio,0,0]});await renderTask.promise;
      }else{
        const image=document.createElement('img');image.src=pages[page-1];image.alt='Sayfa '+page;image.style.width=Math.max(160,view.clientWidth-12)*zoom+'px';image.onerror=()=>{message.textContent='Sayfa görseli yüklenemedi. İnterneti kontrol edip yeniden sayfayı açın.';};view.append(image);
      }
      if(request===rendering){view.scrollTop=0;view.scrollLeft=0;remember();}
    }catch(error){if(request===rendering&&error.name!=='RenderingCancelledException')message.textContent='Sayfa gösterilemedi. Başka bir sayfa seçin veya yayını yeniden açın.';}
  }
  function turn(value){if(!total)return;page=Math.max(1,Math.min(total,value));void render();}
  pane.querySelector('#mag-prev').onclick=()=>turn(page-1);pane.querySelector('#mag-next').onclick=()=>turn(page+1);
  input.onchange=()=>turn(Number(input.value)||1);
  pane.querySelector('#mag-in').onclick=()=>{zoom=Math.min(3,zoom+.25);void render();};pane.querySelector('#mag-out').onclick=()=>{zoom=Math.max(.75,zoom-.25);void render();};pane.querySelector('#mag-fit').onclick=()=>{zoom=1;void render();};
  view.addEventListener('keydown',event=>{if(event.key==='ArrowRight'){event.preventDefault();turn(page+1);}if(event.key==='ArrowLeft'){event.preventDefault();turn(page-1);}});
  view.addEventListener('pointerdown',event=>{touch={x:event.clientX,y:event.clientY};});
  view.addEventListener('pointerup',event=>{if(touch&&zoom===1){const dx=event.clientX-touch.x,dy=event.clientY-touch.y;if(Math.abs(dx)>70&&Math.abs(dy)<45)turn(page+(dx<0?1:-1));}touch=null;});
  let resizeTimer;new ResizeObserver(()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(pane.classList.contains('active'))void render();},150);}).observe(view);
  new MutationObserver(()=>{if(!pane.classList.contains('active')){generation++;rendering++;renderTask?.cancel();if(documentPDF){void documentPDF.destroy();documentPDF=null;}total=0;view.replaceChildren();}}).observe(pane,{attributes:true,attributeFilter:['class']});
  window.openMagazineReader=async function(id){
    const request=++generation;rendering++;renderTask?.cancel();if(documentPDF){void documentPDF.destroy();documentPDF=null;}pages=[];total=0;zoom=1;publicationId=String(id);view.replaceChildren();openSheet(pane.id);message.textContent='Yayın hazırlanıyor…';
    try{
      let post=postsMap.get(Number(id));const row=window.GokturkControl?.records('magazine').find(r=>window.GokturkControl.idOf(r)===Number(id));
      const metadata=row?.metadata||post?.metadata||{};pane.querySelector('#mag-reader-title').textContent=row?.title||post?.name||'Dergi';
      let source=metadata.pdf_url||(/\.pdf(?:[?#]|$)/i.test(row?.url||post?.url||'')?(row?.url||post?.url):'');
      pages=String(metadata.page_urls||'').split(/\n/).map(s=>s.trim()).filter(s=>/^https:\/\//.test(s)).slice(0,300);
      if(!source&&!pages.length){const full=await NovaAPI.getPostDetail(Number(id));if(request!==generation)return;if(full){post=full;postsMap.set(Number(id),full);const parsed=new DOMParser().parseFromString(full.content||'','text/html');source=[...parsed.querySelectorAll('a[href]')].map(link=>link.getAttribute('href')).find(url=>/^https:\/\//.test(url)&&/\.pdf(?:[?#]|$)/i.test(url))||'';}}
      if(source){const {data}=await window.GokturkFiles.bytes(source,20*1024*1024);if(request!==generation)return;const renderer=await import(new URL('assets/pdf-reader.mjs',location.href).href);const pdf=await renderer.open(data);if(request!==generation){await pdf.destroy();return;}documentPDF=pdf;total=pdf.numPages;}
      else total=pages.length;
      if(!total){message.textContent='Bu yayın için sayfa görünümü bulunmuyor. İçeriği yazı olarak okuyabilirsiniz.';const button=document.createElement('button');button.className='pro-button';button.textContent='Yazıyı oku';button.onclick=()=>{closeSheet(pane.id);openNewsDetail(Number(id));};view.append(button);return;}
      try{page=Number(JSON.parse(localStorage.getItem('gokturk_magazine_progress')||'{}')[publicationId]?.page)||1;}catch{page=1;}
      await render();
    }catch{if(request===generation)message.textContent='Dergi alınamadı. İnternet bağlantısını kontrol edip yeniden deneyin.';}
  };
})();
