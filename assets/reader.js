/* Article reading preferences and per-article progress stay on this device. */
(() => {
  const sheet = document.getElementById('detail-sheet');
  const scroller = document.getElementById('detail-scroll-body');
  const content = document.getElementById('detail-content');
  const progress = document.getElementById('reading-progress');
  const time = document.getElementById('reading-time');
  const resume = document.getElementById('reader-resume');
  const sizes = [16, 18, 20, 22, 24];
  const storage = {
    read(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (_) { return fallback; } },
    write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} },
  };
  const prefs = storage.read('gokturk_reader_preferences', {});
  let size = sizes.includes(prefs.size) ? prefs.size : 18;
  let focused = prefs.focused === true;
  let key = null, ready = false, savedPosition = 0, saveTimer = null, frame = null;
  let positions = storage.read('gokturk_reading_positions', {});
  if (!positions || typeof positions !== 'object' || Array.isArray(positions)) positions = {};
  const contentTop = () => content.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  const position = () => Math.max(0, Math.min(1, (scroller.scrollTop - contentTop()) / Math.max(1, content.scrollHeight)));
  function persistPosition() {
    positions[key] = { ratio: position(), at: Date.now() };
    positions = Object.fromEntries(Object.entries(positions).sort((a, b) => b[1].at - a[1].at).slice(0, 80));
    storage.write('gokturk_reading_positions', positions);
  }
  function flush() {
    clearTimeout(saveTimer);
    if (!key || !ready || !sheet.classList.contains('active') || !resume.hidden) return;
    // Bound local history to the most recent 80 articles.
    persistPosition();
  }
  function paint() {
    frame = null;
    if (!ready) return;
    const fraction = Math.max(0, Math.min(1, (scroller.scrollTop + scroller.clientHeight - contentTop()) / Math.max(1, content.scrollHeight)));
    const percent = Math.round(fraction * 100);
    progress.value = percent;
    document.getElementById('reading-percent').textContent = `%${percent}`;
  }
  function applyPreferences() {
    sheet.style.setProperty('--reader-font-size', `${size}px`);
    sheet.classList.toggle('reader-focused', focused);
    document.getElementById('reader-focus').setAttribute('aria-pressed', String(focused));
    document.getElementById('reader-size').textContent = `${size}`;
    document.getElementById('reader-smaller').disabled = size === sizes[0];
    document.getElementById('reader-larger').disabled = size === sizes[sizes.length - 1];
    storage.write('gokturk_reader_preferences', { size, focused });
  }
  function changePreference(update) {
    const anchor = position(), reading = scroller.scrollTop > contentTop();
    update(); applyPreferences();
    if (ready && reading) scroller.scrollTop = contentTop() + anchor * content.scrollHeight;
    paint();
  }
  document.getElementById('reader-smaller').addEventListener('click', () => changePreference(() => { size = sizes[Math.max(0, sizes.indexOf(size) - 1)]; }));
  document.getElementById('reader-larger').addEventListener('click', () => changePreference(() => { size = sizes[Math.min(sizes.length - 1, sizes.indexOf(size) + 1)]; }));
  document.getElementById('reader-focus').addEventListener('click', () => changePreference(() => { focused = !focused; }));
  document.getElementById('reader-continue').addEventListener('click', () => {
    resume.hidden = true;
    scroller.scrollTop = contentTop() + savedPosition * content.scrollHeight;
    paint();
  });
  document.getElementById('reader-restart').addEventListener('click', () => {
    resume.hidden = true; scroller.scrollTop = 0; paint();
  });
  scroller.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(paint);
    clearTimeout(saveTimer); saveTimer = setTimeout(flush, 350);
  }, { passive: true });
  new ResizeObserver(() => { if (!frame) frame = requestAnimationFrame(paint); }).observe(content);
  new MutationObserver(() => {
    if (!sheet.classList.contains('active')) {
      // The final scroll has already been sampled; retain it on quick closes too.
      if (key && ready && resume.hidden) persistPosition();
      ready = false;
    }
  }).observe(sheet, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  window.addEventListener('pagehide', flush);
  window.GokturkReader = {
    begin(articleKey) {
      window.GokturkAudio?.articleLoading(articleKey);
      flush(); key = articleKey; ready = false; resume.hidden = true;
      progress.value = 0; document.getElementById('reading-percent').textContent = '';
      time.textContent = 'Haber hazırlanıyor';
      sheet.setAttribute('aria-busy', 'true');
      document.getElementById('detail-related-section').style.display = 'none';
      content.innerHTML = '<div class="reader-loading" role="status">İçerik yükleniyor…</div>';
      document.getElementById('detail-heading').textContent = '';
      applyPreferences();
    },
    ready() {
      window.GokturkAudio?.articleReady(key);
      ready = true; sheet.setAttribute('aria-busy', 'false');
      const words = content.textContent.trim().split(/\s+/).filter(Boolean).length;
      time.textContent = `${Math.max(1, Math.ceil(words / 200))} dk okuma`;
      const ratio = positions[key]?.ratio;
      savedPosition = typeof ratio === 'number' && Number.isFinite(ratio) ? Math.max(0, Math.min(.98, ratio)) : 0;
      resume.hidden = savedPosition < .03 || savedPosition > .94;
      paint();
    },
    unavailable() {
      window.GokturkAudio?.articleUnavailable();
      sheet.setAttribute('aria-busy', 'false'); time.textContent = 'Bağlantı kurulamadı';
      content.textContent = 'Haber yüklenemedi. Pencereyi kapatıp yeniden deneyebilirsiniz.';
    },
  };
  applyPreferences();
})();
