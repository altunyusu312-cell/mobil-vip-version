/* Search and reading library share the app's existing navigation and data. */
(() => {
  const state = (title, text, symbol='⌕') => `<div class="library-state"><span class="library-state-symbol" aria-hidden="true">${symbol}</span><strong>${escHtml(title)}</strong>${escHtml(text)}</div>`;
  for (const id of ['sheet-search','sheet-notifications']) {
    const page = document.getElementById(id);
    page.classList.add('library-page');
    const close = page.querySelector('.sheet-close-btn');
    close.textContent='←'; close.setAttribute('aria-label','Geri dön');
    if(id==='sheet-notifications')page.querySelector('.sheet-header').prepend(close);
    const caption=document.createElement('p');caption.className='library-caption';
    caption.textContent=id==='sheet-search'?'Göktürk’te olup biteni keşfet.':'Bölgenizden gelişmeler, tek bir yerde.';
    page.querySelector('.sheet-header').after(caption);
  }
  const input=document.getElementById('live-search-input');
  input.type='search';input.placeholder='Haberlerde ara';input.setAttribute('aria-label','Haberlerde ara');
  const label=document.createElement('label');label.className='library-search';
  input.parentElement.replaceWith(label);label.innerHTML='<span aria-hidden="true">⌕</span>';label.append(input);
  const results=document.getElementById('search-results-container');
  results.setAttribute('aria-live','polite');results.setAttribute('aria-atomic','true');
  let generation=0, timer;
  const cache=new Map();
  function card(n, sheet, removable=false) {
    const id=Number(n.id);if(!Number.isSafeInteger(id))return '';
    const cached=window.GokturkOffline?.status(id),label=cached?.state==='ready'?'Çevrimdışı hazır':cached?.state==='saving'?'İndiriliyor…':cached?.state==='partial'?'Metin hazır · görseller eksik':cached?.state==='error'?'Yeniden indir':'Çevrimdışı indir';
    return `<article class="library-result"><button class="library-open" onclick="closeSheet('${sheet}'); openNewsDetail(${id})"><img src="${escHtml(getPostImg(n.image,'thumb'))}" alt="" loading="lazy" onerror="this.src='${DEFAULT_IMG}'"/><span class="library-result-copy"><small>${escHtml(getPostCategory(n))}</small><strong>${escHtml(n.name||'Haber')}</strong></span></button>${removable?`<button class="library-remove" aria-label="Kaydı kaldır: ${escHtml(n.name||'Haber')}" onclick="removeSavedItem(${id})">−</button>`:''}</article>`;
  }
  function idle() {
    results.innerHTML=state('Ne okumak istersiniz?','Bir başlık ya da konuyla aramaya başlayın.')+'<div class="library-chips">'+['Göktürk','Kültür','Yaşam'].map(q=>`<button onclick="document.getElementById('live-search-input').value='${q}'; handleSearch('${q}')">${q}</button>`).join('')+'</div>';
  }
  openSearchModal=function(){openSheet('sheet-search');if(!input.value.trim())idle();};
  handleSearch=function(query){
    clearTimeout(timer);const request=++generation,q=query.trim();
    if(!q){results.removeAttribute('aria-busy');idle();return;}
    const show=rows=>{results.removeAttribute('aria-busy');results.innerHTML=rows.length?`<p class="library-count">${rows.length} haber bulundu</p>`+rows.map(n=>card(n,'sheet-search')).join(''):state('Sonuç bulunamadı','Daha kısa veya farklı bir kelimeyle tekrar deneyin.');};
    if(cache.has(q)){show(cache.get(q));return;}
    results.setAttribute('aria-busy','true');results.innerHTML=state('Aranıyor…','Haberleri sizin için buluyoruz.');
    timer=setTimeout(async()=>{try{const rows=await NovaAPI.search(q);if(request!==generation)return;const list=Array.isArray(rows)?rows:[];list.forEach(n=>postsMap.set(n.id,n));cache.set(q,list);if(cache.size>20)cache.delete(cache.keys().next().value);show(list);}catch{if(request===generation){results.removeAttribute('aria-busy');results.innerHTML=state('Bağlantı kurulamadı','İnternet bağlantınızı kontrol edip tekrar deneyin.');}}},250);
  };
  let snapshots={};try{snapshots=JSON.parse(localStorage.getItem('gokturk_saved_snapshots')||'{}');}catch{}
  function persist(){try{localStorage.setItem('gokturk_saved_snapshots',JSON.stringify(snapshots));}catch{}}
  const originalSave=toggleSaveCurrentNews;
  toggleSaveCurrentNews=function(){originalSave();if(savedNewsIds.includes(currentDetailNewsId)){const post=postsMap.get(currentDetailNewsId);if(post)snapshots[currentDetailNewsId]=post;}else delete snapshots[currentDetailNewsId];persist();};
  window.renderSavedLibrary=function(){
    const q=document.getElementById('saved-filter').value.trim().toLocaleLowerCase('tr');
    Object.values(snapshots).forEach(post=>{if(post&&Number.isSafeInteger(Number(post.id))&&!postsMap.has(post.id))postsMap.set(post.id,post);});
    const rows=[...savedNewsIds].reverse().map(id=>postsMap.get(id)||snapshots[id]).filter(Boolean);
    const filtered=rows.filter(n=>(n.name||'').toLocaleLowerCase('tr').includes(q));
    document.getElementById('saved-results').innerHTML=filtered.length?`<p class="library-count">${filtered.length} kaydedilen haber</p>`+filtered.map(n=>card(n,'sheet-saved',true)+`<button class="offline-download" onclick="downloadSavedArticle(${Number(n.id)})" ${window.GokturkOffline?.status(n.id)?.state==='saving'?'disabled':''}>${window.GokturkOffline?.status(n.id)?.state==='ready'?'✓ Metin ve görseller çevrimdışı hazır':window.GokturkOffline?.status(n.id)?.state==='saving'?'İndiriliyor…':window.GokturkOffline?.status(n.id)?.state==='partial'?'Metin hazır · görselleri yeniden indir':'Çevrimdışı indir / yeniden dene'}</button>`).join(''):state(q?'Eşleşen kayıt yok':'Okuma listeniz burada','Beğendiğiniz haberlerdeki kaydet simgesine dokunun. Daha sonra buradan kolayca ulaşın.','♡');
  };
  window.removeSavedItem=function(id){savedNewsIds=savedNewsIds.filter(value=>value!==id);localStorage.setItem('gokturk_saved_news',JSON.stringify(savedNewsIds));delete snapshots[id];persist();renderSavedLibrary();updateProfileStats();if(currentDetailNewsId)updateDetailSaveButton(currentDetailNewsId);};
  showSavedNews=async function(){
    openSheet('sheet-saved');document.getElementById('saved-filter').value='';
    savedNewsIds.forEach(id=>{const post=postsMap.get(id);if(post)snapshots[id]=post;});renderSavedLibrary();
    // Recover older saves that predate persistent previews, in bounded batches.
    const missing=savedNewsIds.filter(id=>!postsMap.has(id)&&!snapshots[id]);
    for(let i=0;i<missing.length;i+=4){await Promise.all(missing.slice(i,i+4).map(async id=>{try{const post=await NovaAPI.getPostDetail(id);if(post){postsMap.set(id,post);snapshots[id]=post;}}catch{}}));if(document.getElementById('sheet-saved').classList.contains('active'))renderSavedLibrary();}persist();
  };
})();
