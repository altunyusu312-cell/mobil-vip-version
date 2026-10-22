(() => {
  const article = document.getElementById('detail-content');
  const listen = document.getElementById('audio-listen');
  const availability = document.getElementById('audio-availability');
  const native = window.GokturkSpeech;
  const web = window.speechSynthesis;
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 14v-3a9 9 0 0 1 18 0v3M3 12h4v8H3zM17 12h4v8h-4z"/></svg>';
  let currentArticle = null, readable = false, session = null, state = 'idle', index = 0, generation = 0;
  let rate = 1, activeUtterance = null, statusMessage = '';
  try { const value = Number(localStorage.getItem('gokturk_audio_rate')); if ([.75,1,1.25,1.5,1.75,2].includes(value)) rate = value; } catch (_) {}
  const inline = document.createElement('section');
  inline.id = 'audio-inline'; inline.className = 'audio-player audio-inline'; inline.hidden = true;
  document.querySelector('.article-audio').after(inline);
  const mini = document.createElement('section');
  mini.id = 'audio-player'; mini.className = 'audio-player audio-mini'; mini.hidden = true;
  document.body.append(mini);
  const players = [inline, mini];
  for (const player of players) {
    player.setAttribute('aria-label', 'Sesli haber oynatıcısı');
    player.innerHTML = `<div class="audio-player-heading"><div class="audio-emblem">${icon}</div><div class="audio-labels"><strong class="audio-title"></strong><span class="audio-state" role="status" aria-live="polite"></span></div><button data-audio="stop" aria-label="Dinlemeyi kapat">×</button></div>
      <div class="audio-player-controls"><button data-audio="previous" aria-label="Önceki bölüm">‹</button><button class="audio-toggle" data-audio="toggle" aria-label="Oynat">▶</button><button data-audio="next" aria-label="Sonraki bölüm">›</button><label>Hız <select aria-label="Dinleme hızı">${[.75,1,1.25,1.5,1.75,2].map(x=>`<option value="${x}">${String(x).replace('.',',')}×</option>`).join('')}</select></label></div>
      <label class="audio-seek-label">Dinleme bölümü <span class="audio-count"></span><input class="audio-seek" type="range" min="0" max="1" value="0" step="1" aria-label="Dinleme bölümünü seç"/></label>`;
    player.addEventListener('click', event => {
      const button = event.target.closest('[data-audio]');
      if (!button) return;
      const action = button.dataset.audio;
      if (action === 'stop') stop();
      if (action === 'toggle') toggle();
      if (action === 'previous') seek(index - 1);
      if (action === 'next') seek(index + 1);
    });
    player.querySelector('select').value = String(rate);
    player.querySelector('select').addEventListener('change', async event => {
      rate = Number(event.target.value);
      try { localStorage.setItem('gokturk_audio_rate', String(rate)); } catch (_) {}
      if (session) {
        if (native) { try { await native.setRate({ rate }); } catch (_) { fail('Okuma hızı değiştirilemedi.'); } }
        else if (state === 'playing') speakWeb(index);
        else if (state === 'paused') { generation++; web.cancel(); activeUtterance=null; }
      }
      render();
    });
    player.querySelector('input').addEventListener('change', event => seek(Number(event.target.value)));
  }
  function clearHighlight() { document.querySelectorAll('.audio-current').forEach(el => el.classList.remove('audio-current')); }
  function render() {
    const sheetOpen = !!document.querySelector('.sheet-backdrop.active');
    inline.hidden = !session;
    mini.hidden = !session || sheetOpen;
    document.body.classList.toggle('has-audio-player', !!session && !sheetOpen);
    const playing = state === 'playing' || state === 'loading';
    for (const player of players) {
      player.querySelector('.audio-title').textContent = session?.title || '';
      const label = statusMessage || ({playing:'Dinleniyor',paused:'Duraklatıldı',loading:'Ses hazırlanıyor…',ended:'Haber tamamlandı',idle:''}[state] || '');
      player.querySelector('.audio-state').textContent = label;
      const button = player.querySelector('[data-audio=toggle]');
      button.textContent = playing ? 'Ⅱ' : '▶';
      button.setAttribute('aria-label', playing ? 'Dinlemeyi duraklat' : state === 'ended' ? 'Baştan dinle' : 'Dinlemeye devam et');
      player.querySelector('[data-audio=previous]').disabled = index <= 0;
      player.querySelector('[data-audio=next]').disabled = !session || index >= session.chunks.length - 1;
      player.querySelector('select').value = String(rate);
      const range = player.querySelector('input');
      range.max = String(Math.max(0,(session?.chunks.length || 1)-1)); range.value = String(index);
      player.querySelector('.audio-count').textContent = session ? `${index+1} / ${session.chunks.length}` : '';
    }
    clearHighlight();
    if (session?.key === currentArticle) session.nodes[index]?.classList.add('audio-current');
    if (readable) {
      listen.disabled = !native && !web;
      const same = session?.key === currentArticle;
      listen.querySelector('span').textContent = same && playing ? 'Dinlemeyi duraklat' : same && state === 'paused' ? 'Dinlemeye devam et' : 'Haberi dinle';
      availability.textContent = !native && !web ? 'Bu tarayıcı seslendirmeyi desteklemiyor' : native ? 'Cihazın Türkçe sesiyle' : 'Tarayıcı açıkken Türkçe sesle';
    }
  }
  function textOf(node) {
    const clone = node.cloneNode(true);
    clone.querySelectorAll('script,style,iframe,noscript,nav,aside,button,.advertisement,.ads,.social-share,[aria-hidden=true]').forEach(el=>el.remove());
    return clone.textContent.replace(/\s+/g,' ').trim();
  }
  function collect() {
    const title = document.getElementById('detail-heading');
    const selector = 'p,li,h2,h3,h4,blockquote';
    let blocks = [...article.querySelectorAll(selector)].filter(el => !el.querySelector(selector) && !el.closest('aside,nav,[hidden],.advertisement,.ads'));
    if (!blocks.length) blocks = [article];
    const chunks = [], nodes = [];
    for (const node of [title,...blocks]) {
      const text = textOf(node);
      if (!text) continue;
      // Short sentences give reliable boundaries for highlighting and seeking.
      const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g) || [text];
      for (const sentence of sentences) {
        let buffer = '';
        for (const word of sentence.trim().split(/\s+/)) {
          if (buffer.length + word.length > 450 && buffer) { chunks.push(buffer); nodes.push(node); buffer = ''; }
          buffer += (buffer ? ' ' : '') + word;
        }
        if (buffer) { chunks.push(buffer); nodes.push(node); }
      }
    }
    if (chunks.join('').length > 80000) throw new Error('Bu haber seslendirme için çok uzun. Daha kısa bir haber seçin.');
    return { key: currentArticle, title: title.textContent.trim(), chunks, nodes };
  }
  function fail(message) {
    state = 'paused'; statusMessage = message; render();
    if (typeof showToast === 'function') showToast(message);
  }
  async function start() {
    if (!readable) return;
    if (session?.key === currentArticle) return toggle();
    await stop();
    try {
      session = collect();
      if (!session.chunks.length) return fail('Okunacak metin bulunamadı.');
      index = 0; statusMessage = ''; state = 'loading'; render();
      if (native) await native.play({ title: session.title, chunks: session.chunks, rate, index: 0 });
      else speakWeb(0);
    } catch (error) { fail(error.message || 'Seslendirme başlatılamadı.'); }
  }
  async function stop() {
    generation++; activeUtterance = null;
    if (native) { try { await native.stop(); } catch (_) {} }
    else web?.cancel();
    session = null; state = 'idle'; index = 0; statusMessage = ''; clearHighlight(); render();
  }
  async function toggle() {
    if (!session) return start();
    const retry = !!statusMessage || state === 'error' || state === 'idle';
    statusMessage = '';
    try {
      if (state === 'playing' || state === 'loading') {
        state = 'paused'; render();
        if (native) await native.pause(); else web.pause();
      } else if (state === 'ended' || retry) {
        const target = state === 'ended' ? 0 : index;
        if (native) await native.play({ title: session.title, chunks: session.chunks, rate, index: target });
        else speakWeb(target);
      } else {
        if (native) await native.resume();
        else if (web.paused && activeUtterance) { web.resume(); state = 'playing'; }
        else speakWeb(index);
      }
      render();
    } catch (_) { fail('Seslendirme devam ettirilemedi.'); }
  }
  async function seek(value) {
    if (!session) return;
    index = Math.max(0,Math.min(session.chunks.length-1,value)); statusMessage = '';
    if (native) { try { await native.seek({ index }); } catch (_) { fail('Bölüm değiştirilemedi.'); } }
    else speakWeb(index);
    render();
  }
  function speakWeb(value) {
    const token = ++generation;
    web.cancel(); index = value;
    const voices = web.getVoices();
    const voice = voices.find(v=>/^tr(?:-|_)?/i.test(v.lang) && v.localService) || voices.find(v=>/^tr(?:-|_)?/i.test(v.lang));
    if (!voice) return fail('Türkçe ses bulunamadı. Cihazın konuşma ayarlarından Türkçe ses ekleyin.');
    const utterance = new SpeechSynthesisUtterance(session.chunks[index]);
    activeUtterance = utterance; utterance.lang = 'tr-TR'; utterance.voice = voice; utterance.rate = rate;
    utterance.onstart = () => { if (token === generation && state !== 'paused') { state = 'playing'; statusMessage=''; render(); } };
    utterance.onend = () => {
      if (token !== generation || !session) return;
      if (index + 1 < session.chunks.length) {
        if (state === 'paused') { index++; activeUtterance=null; render(); }
        else speakWeb(index+1);
      }
      else { state='ended'; activeUtterance=null; render(); }
    };
    utterance.onerror = event => { if (token === generation && !['interrupted','canceled'].includes(event.error)) fail('Seslendirme kesildi. Yeniden deneyin.'); };
    state='loading'; render(); web.speak(utterance);
  }
  listen.addEventListener('click', start);
  const observer = new MutationObserver(render);
  document.querySelectorAll('.sheet-backdrop').forEach(el=>observer.observe(el,{attributes:true,attributeFilter:['class']}));
  if (native) {
    native.addListener('state', event => {
      if (!session) return;
      state=event.state || state; index=Math.max(0,Math.min(session.chunks.length-1,event.index || 0));
      statusMessage=event.error || ''; render();
    }).catch(()=>fail('Yerel ses motoruna bağlanılamadı.'));
    document.addEventListener('visibilitychange', async () => {
      if (!document.hidden && session) { try { const value=await native.status(); state=value.state; index=value.index || 0; render(); } catch (_) {} }
    });
  } else {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && (state==='playing' || state==='loading')) { web.pause(); state='paused'; statusMessage='Tarayıcı arka plana alındığı için duraklatıldı'; render(); }
    });
  }
  window.GokturkAudio = {
    articleLoading(key) { currentArticle=key; readable=false; listen.disabled=true; availability.textContent='İçerik hazırlanıyor'; clearHighlight(); },
    articleReady(key) { currentArticle=key; readable=true; render(); },
    articleUnavailable() { readable=false; listen.disabled=true; availability.textContent='Önce haberin yüklenmesi gerekiyor'; },
  };
})();
