/* Keyboard access and modal focus follow the same flows as touch controls. */
(() => {
  const controls = '.story-item, .cat-pill, .news-item-card, .quick-guide-card, .author-card, .mag-card, .brand-logo-wrap, #breaking-ticker-wrap, .setting-item[onclick], .pro-entry[onclick], .location-picker-trigger, .photo-upload-box';
  function enhanceControls(root) {
    root.querySelectorAll(controls).forEach(el => {
      if (!el.hasAttribute('onclick') || el.matches('button, a') || el.querySelector('button, a, input')) return;
      el.setAttribute('role', 'button');
      el.tabIndex = 0;
    });
    root.querySelectorAll('button').forEach(button => {
      if (!button.textContent.trim() && !button.getAttribute('aria-label') && button.title) button.setAttribute('aria-label', button.title);
    });
    root.querySelectorAll('.sheet-close-btn').forEach(button => button.setAttribute('aria-label', button.closest('.library-page') ? 'Geri dön' : 'Kapat'));
  }
  enhanceControls(document);
  const observer = new MutationObserver(records => {
    if (records.some(record => record.addedNodes.length)) enhanceControls(document);
  });
  observer.observe(document.getElementById('app-root'), { childList: true, subtree: true });

  let previousFocus = null;
  let currentDialog = null;
  const sheets = [...document.querySelectorAll('.sheet-backdrop')];
  const background = [...document.querySelectorAll('#app-header, #bottom-nav-bar, #live-context-strip, #breaking-ticker-wrap, #screens-wrapper')];
  function updateDialogs() {
    const active = sheets.filter(sheet => sheet.classList.contains('active'));
    const top = active[active.length - 1] || null;
    background.forEach(el => { el.inert = !!top; });
    sheets.forEach(sheet => {
      sheet.inert = sheet !== top;
      sheet.setAttribute('aria-hidden', String(sheet !== top));
    });
    if (top === currentDialog) return;
    if (top) {
      if (!currentDialog) previousFocus = document.activeElement;
      const dialog = top.querySelector('.bottom-sheet');
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'true');
      const heading = dialog.querySelector('h3');
      if (heading) {
        heading.id ||= `${top.id}-title`;
        dialog.setAttribute('aria-labelledby', heading.id);
      }
      dialog.tabIndex = -1;
      dialog.focus({ preventScroll: true });
    } else if (previousFocus?.isConnected) {
      previousFocus.focus({ preventScroll: true });
    }
    currentDialog = top;
  }
  const dialogObserver = new MutationObserver(updateDialogs);
  sheets.forEach(sheet => dialogObserver.observe(sheet, { attributes: true, attributeFilter: ['class'] }));
  const addedDialogs = new MutationObserver(records => {
    if (!records.some(record => record.addedNodes.length)) return;
    for (const sheet of document.querySelectorAll('.sheet-backdrop')) {
      if (sheets.includes(sheet)) continue;
      sheets.push(sheet);
      dialogObserver.observe(sheet, { attributes: true, attributeFilter: ['class'] });
    }
    updateDialogs();
  });
  addedDialogs.observe(document.body, {childList:true,subtree:true});
  updateDialogs();
  document.addEventListener('keydown', event => {
    if (event.target.matches('[role="button"]') && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      event.target.click();
    }
    if (!currentDialog) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      const close = currentDialog.querySelector('.sheet-close-btn');
      if (close && getComputedStyle(close).display !== 'none') close.click();
    }
    if (event.key === 'Tab') {
      const focusable = [...currentDialog.querySelectorAll('button, a[href], input, textarea, select, [tabindex="0"]')]
        .filter(el => !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (!first) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || !focusable.includes(document.activeElement))) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !focusable.includes(document.activeElement))) {
        event.preventDefault(); first.focus();
      }
    }
  });
})();
