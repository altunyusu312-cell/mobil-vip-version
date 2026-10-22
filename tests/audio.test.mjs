import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';

const html = await readFile(new URL('../index.html', import.meta.url),'utf8');
const audioCode = await readFile(new URL('../assets/audio.js', import.meta.url),'utf8');
const tick = () => new Promise(resolve => setImmediate(resolve));
test('Audio initialization waits for the deferred native bridge on Android WebView',()=>{
  const scripts=[...html.matchAll(/<script\b([^>]*)\bsrc="([^"]+)"([^>]*)>/g)].map(match=>({src:match[2],attributes:match[1]+match[3]}));
  const bridgeIndex=scripts.findIndex(script=>script.src==='assets/native.js');
  const playerIndex=scripts.findIndex(script=>script.src.startsWith('assets/audio.js'));
  assert.ok(bridgeIndex>=0 && playerIndex>bridgeIndex);
  assert.match(scripts[bridgeIndex].attributes,/\bdefer\b/);
  assert.match(scripts[playerIndex].attributes,/\bdefer\b/, 'A normal bottom-of-body script runs before the deferred native adapter');
});
function fixture({ voices = [{lang:'tr-TR',localService:true}], native = false } = {}) {
  const {window,document} = parseHTML(html);
  // Linkedom exposes select.value as read-only; emulate the browser setter.
  Object.defineProperty(window.HTMLSelectElement.prototype,'value',{
    configurable:true,
    get(){ return this.querySelector('option[selected]')?.getAttribute('value') || ''; },
    set(value){ for(const option of this.options) option.toggleAttribute('selected',option.getAttribute('value')===String(value)); },
  });
  const values = new Map(), utterances = [], calls = [];
  const synthesis = {
    paused:false, cancelCount:0,
    getVoices:()=>voices,
    speak(value){ utterances.push(value); value.onstart?.(); },
    cancel(){ this.cancelCount++; this.paused=false; },
    pause(){ this.paused=true; }, resume(){ this.paused=false; },
  };
  window.speechSynthesis = synthesis;
  class Utterance { constructor(text){ this.text=text; } }
  let nativeListener;
  window.GokturkSpeech = native ? {
    async addListener(name,callback){ nativeListener=callback; },
    async play(value){ calls.push(['play',value]); nativeListener({state:'playing',index:value.index}); },
    async stop(){ calls.push(['stop']); nativeListener?.({state:'idle',index:0}); },
    async pause(){ calls.push(['pause']); nativeListener({state:'paused',index:0}); },
    async resume(){ calls.push(['resume']); nativeListener({state:'playing',index:0}); },
    async seek(value){ calls.push(['seek',value]); nativeListener({state:'playing',index:value.index}); },
    async setRate(value){ calls.push(['rate',value]); },
    async status(){ return {state:'playing',index:0}; },
  } : null;
  const storage = {getItem:key=>values.get(key) ?? null,setItem:(key,value)=>values.set(key,value)};
  vm.runInNewContext(audioCode,{window,document,MutationObserver:window.MutationObserver,SpeechSynthesisUtterance:Utterance,localStorage:storage,showToast:()=>{}});
  function article(key='news-1', title='Göktürk haberi', body='<p>İlk paragraf okunur.</p><p>İkinci paragraf okunur.</p>'){
    window.GokturkAudio.articleLoading(key);
    document.getElementById('detail-heading').textContent=title;
    document.getElementById('detail-content').innerHTML=body;
    window.GokturkAudio.articleReady(key);
  }
  const click = selector=>document.querySelector(selector).click();
  return {window,document,synthesis,utterances,values,calls,article,click,nativeEvent:value=>nativeListener?.(value)};
}

test('Reads article text only, selects Turkish, highlights the active paragraph', async()=>{
  const f=fixture();
  f.article('news-1','Başlık','<p>Birinci cümle.</p><aside><p>Reklam okunmaz.</p></aside><p>Son cümle.</p>');
  f.click('#audio-listen'); await tick();
  assert.equal(f.utterances[0].text,'Başlık');
  assert.equal(f.utterances[0].voice.lang,'tr-TR');
  f.utterances[0].onend();
  assert.equal(f.utterances[1].text,'Birinci cümle.');
  assert.equal(f.document.querySelector('.audio-current').textContent,'Birinci cümle.');
  f.utterances[1].onend();
  assert.equal(f.utterances[2].text,'Son cümle.');
});

test('Closing the article preserves playback and reveals the mini player',async()=>{
  const f=fixture(); f.article();
  f.document.getElementById('detail-sheet').classList.add('active');
  f.click('#audio-listen'); await tick();
  assert.equal(f.document.getElementById('audio-player').hidden,true);
  f.document.getElementById('detail-sheet').classList.remove('active'); await tick();
  assert.equal(f.document.getElementById('audio-player').hidden,false);
  assert.match(f.document.querySelector('#audio-player .audio-state').textContent,/Dinleniyor/);
});

test('A canceled previous article cannot advance the new article',async()=>{
  const f=fixture(); f.article(); f.click('#audio-listen'); await tick();
  const stale=f.utterances[0];
  f.article('news-2','Yeni başlık','<p>Yeni içerik.</p>'); f.click('#audio-listen'); await tick();
  const count=f.utterances.length;
  stale.onend(); assert.equal(f.utterances.length,count);
  assert.equal(f.utterances.at(-1).text,'Yeni başlık');
});

test('Changing speed while paused applies to resumed speech and is remembered',async()=>{
  const f=fixture(); f.article(); f.click('#audio-listen'); await tick();
  f.click('#audio-inline [data-audio=toggle]'); await tick();
  const select=f.document.querySelector('#audio-inline select');
  select.value='1.5'; select.dispatchEvent(new f.window.Event('change')); await tick();
  f.click('#audio-inline [data-audio=toggle]'); await tick();
  assert.equal(f.utterances.at(-1).rate,1.5);
  assert.equal(f.values.get('gokturk_audio_rate'),'1.5');
});

test('Missing Turkish voice reports an error instead of claiming playback',async()=>{
  const f=fixture({voices:[{lang:'en-US'}]}); f.article(); f.click('#audio-listen'); await tick();
  assert.equal(f.utterances.length,0);
  assert.match(f.document.querySelector('#audio-inline .audio-state').textContent,/Türkçe ses bulunamadı/);
});

test('Stopping removes the player and paragraph highlighting',async()=>{
  const f=fixture(); f.article(); f.click('#audio-listen'); await tick();
  f.click('#audio-inline [data-audio=stop]'); await tick();
  assert.equal(f.document.getElementById('audio-player').hidden,true);
  assert.equal(f.document.querySelectorAll('.audio-current').length,0);
});

test('Pausing at a sentence boundary does not automatically start the next sentence',async()=>{
  const f=fixture(); f.article(); f.click('#audio-listen'); await tick();
  f.click('#audio-inline [data-audio=toggle]'); await tick();
  f.utterances[0].onend();
  assert.equal(f.utterances.length,1);
  assert.match(f.document.querySelector('#audio-inline .audio-state').textContent,/Duraklatıldı/);
  f.click('#audio-inline [data-audio=toggle]'); await tick();
  assert.equal(f.utterances[1].text,'İlk paragraf okunur.');
});

test('Native lock-screen events update highlights; service loss can restart',async()=>{
  const f=fixture({native:true}); f.article(); f.click('#audio-listen'); await tick();
  f.nativeEvent({state:'playing',index:1});
  assert.match(f.document.querySelector('.audio-current').textContent,/İlk paragraf/);
  f.nativeEvent({state:'idle',index:1}); f.click('#audio-inline [data-audio=toggle]'); await tick();
  assert.equal(f.calls.filter(call=>call[0]==='play').length,2);
  assert.equal(f.calls.at(-1)[1].index,1);
});

test('Installed native/PWA launches remove the web splash; browser keeps one',()=>{
  const first=html.match(/<body>\s*<script>([\s\S]*?)<\/script>/)[1];
  const splash=html.match(/function dismissSplashScreen\(\)[\s\S]*?(?=<\/script>)/)[0];
  for(const installed of [false,true]){
    const {window,document}=parseHTML(html);
    window.Capacitor={isNativePlatform:()=>installed};
    const context={window,document,navigator:{standalone:false},matchMedia:()=>({matches:false}),localStorage:{getItem:()=>null},setTimeout:()=>0};
    vm.runInNewContext(first,context); vm.runInNewContext(splash,context);
    document.dispatchEvent(new window.Event('DOMContentLoaded'));
    assert.equal(!!document.getElementById('splash-screen'),!installed);
  }
});
