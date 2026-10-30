import {WORDS, ANSWERS, normalize, isWord, dateKey, dailyAnswer, scoreGuess, hardError, outcome, restoreGame, summarize, shareText} from './wordle-engine.mjs';

(() => {
  const KEY='gokturk_kelime_v1';
  const letters='ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
  const names={correct:'doğru yerde',present:'kelimede var, başka yerde',absent:'bu sayıda kelimede yok'};
  const read=()=>{try{const r=JSON.parse(localStorage.getItem(KEY));return r&&typeof r==='object'&&!Array.isArray(r)?r:{};}catch{return {};}};
  let data=read(),mode='daily',panel='play',draft='',message='',timer;
  let settings={contrast:data.settings?.contrast===true,motion:data.settings?.motion===true};
  function persist(){try{data.settings=settings;localStorage.setItem(KEY,JSON.stringify(data));return true;}catch{message='Depolama dolu veya kapalı. Oyun bu oturumda devam eder; ilerleme saklanamayabilir.';return false;}}
  function practice(){const recent=(Array.isArray(data.practiceHistory)?data.practiceHistory:[]).slice(-20).map(r=>r.answer);const pool=ANSWERS.filter(w=>!recent.includes(w));const answer=pool[Math.floor(Math.random()*pool.length)]||ANSWERS[0];return restoreGame({},answer,'p-'+Date.now()+'-'+Math.random().toString(36).slice(2,7));}
  function load(){
    data=read();settings={contrast:data.settings?.contrast===true,motion:data.settings?.motion===true};
    const key=dateKey();data.daily=data.daily&&typeof data.daily==='object'&&!Array.isArray(data.daily)?data.daily:{};
    daily=restoreGame(data.daily[key],dailyAnswer(key),key);daily.hints=[];
    const raw=data.practice;training=raw&&ANSWERS.includes(raw.answer)&&/^p-/.test(raw.id)?restoreGame(raw,raw.answer,raw.id):practice();
    draft='';message='';saveGame();
  }
  let daily,training;
  const game=()=>mode==='daily'?daily:training;
  function saveGame(){
    data.daily[daily.id]=daily;data.practice=training;
    for(const key of Object.keys(data.daily).sort().slice(0,-730))delete data.daily[key];
    for(const [g,key] of [[daily,'dailyHistory'],[training,'practiceHistory']])if(outcome(g)!=='playing'){
      const records=Array.isArray(data[key])?data[key]:[];
      if(!records.some(r=>r.id===g.id))records.push({id:g.id,answer:g.answer,result:outcome(g),attempts:g.guesses.length,assisted:g.hints.length>0,hard:g.hard});
      data[key]=records.slice(-730);
    }
    persist();
  }
  load();
  const sheet=document.createElement('div');sheet.id='sheet-wordle';sheet.className='sheet-backdrop library-page';
  sheet.innerHTML=`<div class="bottom-sheet"><header class="sheet-header"><button type="button" class="sheet-close-btn" aria-label="Geri dön">←</button><h3>Göktürk Kelime</h3><nav class="wg-tools" aria-label="Oyun araçları"><button type="button" data-panel="stats" aria-label="İstatistikler" title="İstatistikler">▥</button><button type="button" data-panel="help" aria-label="Nasıl oynanır" title="Nasıl oynanır">?</button><button type="button" data-panel="settings" aria-label="Oyun ayarları" title="Oyun ayarları">⚙</button></nav></header><div class="sheet-scroll-body wg-body"><div class="wg-tabs" role="group" aria-label="Oyun modu"><button type="button" data-mode="daily">Günün kelimesi</button><button type="button" data-mode="practice">Alıştırma</button></div><section id="wg-play"><div class="wg-meta"><span id="wg-date"></span><button type="button" id="wg-hard" aria-pressed="false">Zor mod</button></div><div class="wg-board" role="group" aria-label="Altı denemede beş harfli kelime"></div><p id="wg-message" role="status" aria-live="polite" aria-atomic="true"></p><div id="wg-result" hidden><strong></strong><p></p><div class="wg-result-actions"><button type="button" class="wg-primary" id="wg-share">Sonucu paylaş</button><button type="button" id="wg-next">Yeni alıştırma</button></div><textarea id="wg-share-copy" aria-label="Paylaşılacak sonuç" readonly hidden></textarea></div><div class="wg-keyboard" role="group" aria-label="Türkçe oyun klavyesi"></div><div class="wg-bottom"><span id="wg-footnote"></span><button type="button" id="wg-hint">İpucu al · 2</button></div></section><section id="wg-panel" hidden tabindex="-1"></section></div></div>`;
  document.body.append(sheet);
  const $=selector=>sheet.querySelector(selector),$$=selector=>sheet.querySelectorAll(selector);
  $('.sheet-close-btn').onclick=()=>{clearInterval(timer);window.closeSheet('sheet-wordle');};
  function open(){load();panel='play';window.openSheet('sheet-wordle');render();clearInterval(timer);timer=setInterval(()=>{if(!sheet.classList.contains('active')){clearInterval(timer);return;}checkDay();updateFootnote();},30000);}
  const entry=(parent,label,cls)=>{if(!parent)return;const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=open;parent.append(b);};
  entry(document.querySelector('.community-shortcuts'),'Kelime','pro-button');
  entry(document.querySelector('#community-entries'),'Göktürk Kelime ›','pro-entry');
  window.GokturkWordGame={open};
  for(const row of ['ERTYUIOPĞÜ','ASDFGHJKLŞİ','↵ZCVBNMÖÇ⌫']){
    const line=document.createElement('div');line.className='wg-key-row';
    for(const letter of row){const b=document.createElement('button');b.type='button';b.dataset.key=letter;b.textContent=letter==='↵'?'Dene':letter;b.setAttribute('aria-label',letter==='↵'?'Tahmini gönder':letter==='⌫'?'Son harfi sil':letter);if(letter==='↵'||letter==='⌫')b.className='wg-key-wide';b.onclick=()=>input(letter);line.append(b);}
    $('.wg-keyboard').append(line);
  }
  for(let row=0;row<6;row++){const el=document.createElement('div');el.className='wg-row';el.setAttribute('role','group');for(let col=0;col<5;col++){const cell=document.createElement('span');cell.className='wg-tile';cell.setAttribute('aria-hidden','true');el.append(cell);}$('.wg-board').append(el);}
  function checkDay(){if(daily.id===dateKey())return false;daily=restoreGame(data.daily[dateKey()],dailyAnswer(),dateKey());daily.hints=[];if(mode==='daily'){draft='';message='Yeni günün kelimesi hazır.';}saveGame();render();return true;}
  function updateFootnote(){
    if(mode==='practice')$('#wg-footnote').textContent='Sınırsız · Bu cihazda saklanır';
    else{const now=new Date(),parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now).split(':').map(Number);const left=1440-parts[0]*60-parts[1];$('#wg-footnote').textContent=`Yeni kelimeye ${Math.floor(left/60)} sa ${left%60} dk · Türkiye saati`;}
  }
  function render(){
    const g=game(),state=outcome(g);sheet.classList.toggle('wg-contrast',settings.contrast);sheet.classList.toggle('wg-still',settings.motion);
    $('#wg-play').hidden=panel!=='play';$('#wg-panel').hidden=panel==='play';$('.wg-tabs').hidden=panel!=='play';
    $$('[data-panel]').forEach(b=>b.setAttribute('aria-pressed',String(panel===b.dataset.panel)));
    $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));
    if(panel!=='play'){renderPanel();return;}
    $('#wg-date').textContent=mode==='daily'?new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'long',year:'numeric'}).format(new Date(g.id+'T12:00:00+03:00')):'Sınırsız kelime, kendi hızında';
    $('#wg-hard').setAttribute('aria-pressed',String(g.hard));$('#wg-hard').disabled=g.guesses.length>0||g.hints.length>0;
    const keys={};
    $$('.wg-row').forEach((row,i)=>{
      const guess=g.guesses[i],clues=guess?scoreGuess(g.answer,guess):[];const text=guess||(i===g.guesses.length&&state==='playing'?draft:'');
      const description=[];
      [...row.children].forEach((cell,j)=>{const hint=!guess&&i===g.guesses.length&&g.hints.includes(j)&&state==='playing';cell.textContent=text[j]||(hint?g.answer[j]:'');cell.dataset.state=clues[j]||(hint?'hint':text[j]?'typed':'empty');if(clues[j]){const rank={absent:1,present:2,correct:3};if(!keys[guess[j]]||rank[clues[j]]>rank[keys[guess[j]]])keys[guess[j]]=clues[j];description.push(guess[j]+': '+names[clues[j]]);}});
      const hintText=!guess&&i===g.guesses.length&&state==='playing'?g.hints.map(j=>`${j+1}. konum ipucu ${g.answer[j]}`).join(', '):'';
      row.setAttribute('aria-label',`Deneme ${i+1}: ${guess?description.join(', '):[text?text.split('').join(' '):'boş',hintText].filter(Boolean).join('; ')}`);
    });
    $$('[data-key]').forEach(b=>{const status=keys[b.dataset.key]||'';b.dataset.state=status;b.disabled=state!=='playing';b.setAttribute('aria-label',b.dataset.key==='↵'?'Tahmini gönder':b.dataset.key==='⌫'?'Son harfi sil':b.dataset.key+(status?', '+names[status]:''));});
    $('#wg-message').textContent=message||(state==='playing'?(g.guesses.length?`${6-g.guesses.length} deneme kaldı.`:'Beş harfli bir kelimeyle başla.'):'');
    $('#wg-result').hidden=state==='playing';$('.wg-keyboard').hidden=state!=='playing';
    if(state!=='playing'){
      $('#wg-result strong').textContent=state==='won'?(g.guesses.length<=2?'Harika buldun!':'Kelimeyi buldun!'):'Bir sonraki kelimede görüşelim';
      $('#wg-result p').textContent=`Kelime: ${g.answer} · ${g.guesses.length}/6 deneme${g.hints.length?' · İpuçlu oyun':''}.`;
      $('#wg-next').textContent=mode==='daily'?'Alıştırma yap':'Yeni alıştırma';
    }
    $('#wg-hint').hidden=mode!=='practice'||state!=='playing';$('#wg-hint').disabled=g.hints.length>=2;$('#wg-hint').textContent=`İpucu al · ${2-g.hints.length}`;
    updateFootnote();
  }
  function input(key){
    if(panel!=='play'||!sheet.classList.contains('active'))return;
    if(checkDay()&&mode==='daily')return;
    const g=game();if(outcome(g)!=='playing')return;
    message='';
    if(key==='⌫')draft=draft.slice(0,-1);
    else if(key==='↵'){
      if(draft.length!==5)message='Beş harfi tamamla.';
      else if(!isWord(draft))message='Bu kelime oyunun sözlüğünde yok. Başka bir kelime dene.';
      else if(g.guesses.includes(draft))message='Bu kelimeyi zaten denedin.';
      else if(g.hard&&(message=hardError(g.answer,g.guesses,draft,g.hints))){}
      else{g.guesses.push(draft);draft='';const last=scoreGuess(g.answer,g.guesses.at(-1));message=`${last.filter(s=>s==='correct').length} doğru yerde · ${last.filter(s=>s==='present').length} farklı yerde.`;saveGame();}
    }else if(letters.includes(key)&&draft.length<5)draft+=key;
    render();
  }
  $$('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;panel='play';draft='';message='';$('#wg-share-copy').hidden=true;checkDay();render();});
  $$('[data-panel]').forEach(b=>b.onclick=()=>{panel=panel===b.dataset.panel?'play':b.dataset.panel;render();if(panel!=='play')$('#wg-panel').focus();});
  $('#wg-hard').onclick=()=>{const g=game();if(g.guesses.length||g.hints.length)return;g.hard=!g.hard;message=g.hard?'Zor mod açık: bulduğun harfleri sonraki tahminlerde kullan.':'Standart mod açık.';saveGame();render();};
  $('#wg-hint').onclick=()=>{
    const g=game();if(mode!=='practice'||g.hints.length>=2||outcome(g)!=='playing')return;
    const possible=[0,1,2,3,4].filter(i=>!g.hints.includes(i)&&!g.guesses.some(w=>w[i]===g.answer[i]));
    if(!possible.length){message='Tüm konumları zaten buldun. Harfleri bir araya getir!';render();return;}
    const i=possible[Math.floor(Math.random()*possible.length)];g.hints.push(i);message=`İpucu: ${i+1}. harf ${g.answer[i]}. Bu oyun ipuçlu olarak kaydedilecek.`;saveGame();render();
  };
  $('#wg-next').onclick=()=>{if(mode==='daily')mode='practice';else training=practice();draft='';message='';$('#wg-share-copy').hidden=true;saveGame();render();};
  $('#wg-share').onclick=async()=>{
    const text=shareText(game(),mode,settings.contrast);
    try{
      if(window.Capacitor?.isNativePlatform?.()&&window.GokturkNative?.share)await window.GokturkNative.share({title:'Göktürk Kelime',text});
      else if(navigator.share)await navigator.share({title:'Göktürk Kelime',text});
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);message='Sonucun kopyalandı. İstediğin yerde paylaşabilirsin.';render();}
      else throw Error('clipboard');
    }catch(error){if(error?.name==='AbortError'||/cancel/i.test(error?.message||''))return;const area=$('#wg-share-copy');area.hidden=false;area.value=text;area.focus();area.select();message='Sonucu aşağıdaki alandan kopyalayabilirsin.';$('#wg-message').textContent=message;}
  };
  function renderPanel(){
    const area=$('#wg-panel');area.replaceChildren();
    const add=(tag,text,cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;area.append(e);return e;};
    const back=add('button','Oyuna dön','wg-panel-back');back.type='button';back.onclick=()=>{panel='play';render();$('[data-panel="'+(previousPanel||'help')+'"]').focus();};
    const previousPanel=panel;
    if(panel==='help'){
      add('h2','Beş harf. Altı deneme.');add('p','Türkçe kelimeyi en fazla altı tahminde bul. Her tahminden sonra kutular sana yol gösterir.');
      for(const [state,text] of [['correct',(settings.contrast?'Mavi':'Yeşil')+': harf doğru yerde.'],['present',(settings.contrast?'Turuncu':'Sarı')+': harf kelimede var, yeri farklı.'],['absent','Gri: harf kelimede bu sayıda bulunmuyor.']]){const p=add('p',text,'wg-rule');const dot=document.createElement('span');dot.className='wg-rule-dot';dot.dataset.state=state;dot.setAttribute('aria-hidden','true');p.prepend(dot);}
      add('h3','Tekrarlayan harfler');add('p','Bir harfin iki kez yazılması, kelimede iki tane olduğu anlamına gelmez. Önce doğru konumlar, sonra kalan harfler işaretlenir.');
      add('h3','Günlük ve alıştırma');add('p','Günün kelimesi Türkiye saatine göre gece yarısında değişir ve herkes için aynıdır. Alıştırmada sınırsız yeni oyun açabilir, oyun başına iki konum ipucu alabilirsin. Günlük oyunda ipucu yoktur.');
      add('h3','Zor mod');add('p','İlk geçerli tahminden veya ipucundan önce açılır. Doğru yerdeki harfler sabit kalır; sarı harfler başka bir yerde ve bulunan sayıda kullanılmalıdır.');
      add('h3','Türkçe harfler ve sözlük');add('p',`İ ve I farklı harflerdir. Ekrandaki Türkçe klavyeyi veya fiziksel klavyeni kullanabilirsin. Oyun, ${WORDS.length} kelimelik yerleşik bir liste kullanır; tüm Türkçe kelimeleri kapsamaz. Hedefler bu listenin yaygın kelimelerinden seçilir.`);
      add('h3','Saklama ve paylaşma');add('p','İlerlemen ve sonuçların yalnızca bu cihazda saklanır. En son 730 günlük kayıt ve 730 alıştırma sonucu tutulur. Uygulama verilerini silmek oyun geçmişini de siler. Paylaşımda kelime ve tahminler görünmez; yalnızca renkli sonuç kutuları gönderilir. Mobil uygulamada oyun internet olmadan çalışır.');
    }else if(panel==='stats'){
      add('h2','Kelime yolculuğun');add('p','Günlük ve alıştırma sonuçların ayrı tutulur. Yarım kalan oyunlar sonuçlara dahil edilmez.');
      for(const [key,title] of [['dailyHistory','Günün kelimesi'],['practiceHistory','Alıştırma']]){
        const rows=Array.isArray(data[key])?data[key]:[],s=summarize(rows);add('h3',title);
        const cards=add('div','','wg-stat-cards');for(const [n,label] of [[s.played,'Oyun'],[s.rate+'%','Başarı'],...(key==='dailyHistory'?[[s.streak,'Günlük seri'],[s.best,'En iyi seri']]:[[rows.filter(r=>r.assisted).length,'İpuçlu oyun']])]){const card=document.createElement('div');const strong=document.createElement('strong');strong.textContent=n;const small=document.createElement('span');small.textContent=label;card.append(strong,small);cards.append(card);}
        const graph=add('div','','wg-distribution');graph.setAttribute('aria-label',title+' kazanılan oyunlarda deneme dağılımı');s.distribution.forEach((n,i)=>{const row=document.createElement('div');row.className='wg-distribution-row';const label=document.createElement('span');label.textContent=i+1;const bar=document.createElement('div');bar.style.setProperty('--bar',Math.max(8,n/Math.max(1,...s.distribution)*100)+'%');bar.textContent=n;row.append(label,bar);row.setAttribute('aria-label',`${i+1} denemede ${n} oyun`);graph.append(row);});
        if(!s.played)add('p','İlk tamamladığın oyun burada görünecek.','wg-muted');
      }
      add('p','Günlük seri, art arda kazandığın günlerdir. Bugünün oyunu bitmeden dünkü seri korunur; atlanan veya kaybedilen gün seriyi keser. İstatistikler saklanan son 730 sonuç üzerinden hesaplanır.','wg-muted');
    }else{
      add('h2','Sana göre ayarla');
      for(const [key,title,description] of [['contrast','Renk erişilebilirliği','Yeşil ve sarı yerine mavi ve turuncu kullan.'],['motion','Hareketleri azalt','Kutuların geçiş efektlerini kapat.']]){
        const label=add('label','','wg-setting');const text=document.createElement('span');const strong=document.createElement('strong');strong.textContent=title;const small=document.createElement('small');small.textContent=description;text.append(strong,small);const input=document.createElement('input');input.type='checkbox';input.checked=settings[key];input.onchange=()=>{settings[key]=input.checked;persist();sheet.classList.toggle('wg-contrast',settings.contrast);sheet.classList.toggle('wg-still',settings.motion);};label.append(text,input);
      }
      add('p','Bu tercihler yalnızca kelime oyunu için geçerlidir. Telefonun hareket azaltma tercihi de dikkate alınır.','wg-muted');
    }
  }
  document.addEventListener('keydown',event=>{
    if(!sheet.classList.contains('active')||panel!=='play'||event.ctrlKey||event.metaKey||event.altKey||event.isComposing)return;
    const active=[...document.querySelectorAll('.sheet-backdrop.active')].at(-1);if(active!==sheet)return;
    if(event.target?.closest('input,textarea,select,[contenteditable="true"]'))return;
    const key=event.key==='Backspace'?'⌫':event.key==='Enter'?'↵':normalize(event.key);
    if(key==='↵'&&event.target?.closest('button:not([data-key])'))return;
    if(key==='↵'||key==='⌫'||(key.length===1&&letters.includes(key))){event.preventDefault();input(key);}
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sheet.classList.contains('active'))checkDay();});
  window.addEventListener('storage',event=>{if((event.key===KEY||event.key===null)&&sheet.classList.contains('active')){load();render();}});
  render();
})();
