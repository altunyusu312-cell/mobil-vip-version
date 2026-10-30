import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
import * as engine from '../src/wordle-engine.mjs';
const source=(await readFile(new URL('../src/word-game.js',import.meta.url),'utf8')).replace(/^import[^\n]+\n/,'');
function fixture(initial){
  const {document}=parseHTML('<html><body><div class="community-shortcuts"></div><div id="community-entries"></div></body></html>');
  const storage=new Map(initial?[['gokturk_kelime_v1',JSON.stringify(initial)]]:[]);
  const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
  const window={addEventListener(){},openSheet(id){document.getElementById(id).classList.add('active');},closeSheet(id){document.getElementById(id).classList.remove('active');}};
  const context=vm.createContext({...engine,document,window,localStorage,navigator:{},setInterval:()=>1,clearInterval(){},console});
  vm.runInContext(source,context);const click=selector=>document.querySelector(selector).click();
  const type=word=>{for(const letter of word)click('[data-key="'+letter+'"]');click('[data-key="↵"]');};
  return {document,window,click,type,state:()=>JSON.parse(storage.get('gokturk_kelime_v1'))};
}
test('daily victory survives reopen, cannot replay and is counted once',()=>{
  const f=fixture();f.window.GokturkWordGame.open();f.type(engine.dailyAnswer());
  assert.equal(f.document.querySelector('#wg-result').hidden,false);
  assert.equal(f.document.querySelector('#wg-result strong').textContent,'Harika buldun!');
  assert.equal(f.state().dailyHistory.length,1);
  f.click('.sheet-close-btn');f.window.GokturkWordGame.open();
  assert.equal(f.state().dailyHistory.length,1);assert.equal(f.document.querySelector('[data-key="A"]').disabled,true);
  assert.equal(f.document.querySelector('#wg-hint').hidden,true);
});
test('practice hints are limited and saved, and settings survive restart',()=>{
  const f=fixture();f.window.GokturkWordGame.open();f.click('[data-mode="practice"]');
  f.click('#wg-hint');f.click('#wg-hint');assert.equal(f.state().practice.hints.length,2);
  assert.match(f.document.querySelector('.wg-row').getAttribute('aria-label'),/konum ipucu/);
  assert.equal(f.document.querySelector('#wg-hint').disabled,true);
  f.type(f.state().practice.answer);assert.equal(f.state().practiceHistory[0].assisted,true);
  f.click('#wg-next');assert.equal(f.state().practice.guesses.length,0);assert.equal(f.state().practice.hints.length,0);
  f.click('[data-panel="settings"]');const input=f.document.querySelector('.wg-setting input');input.checked=true;input.onchange();
  f.click('.sheet-close-btn');f.window.GokturkWordGame.open();assert.ok(f.document.querySelector('#sheet-wordle').classList.contains('wg-contrast'));
});
test('invalid guesses do not consume an attempt; hard mode locks after a valid one',()=>{
  const f=fixture();f.window.GokturkWordGame.open();f.click('#wg-hard');f.type('ZZZZZ');
  assert.equal(f.state().daily[engine.dateKey()].guesses.length,0);
  assert.match(f.document.querySelector('#wg-message').textContent,/sözlüğünde yok/);
  for(let i=0;i<5;i++)f.click('[data-key="⌫"]');f.type('KALEM');
  assert.equal(f.state().daily[engine.dateKey()].guesses.length,1);assert.equal(f.document.querySelector('#wg-hard').disabled,true);
});
test('corrupt stored data recovers without breaking the app entry',()=>{
  const f=fixture({daily:'broken',practice:{answer:'invalid'},settings:null});
  f.window.GokturkWordGame.open();assert.equal(f.state().daily[engine.dateKey()].guesses.length,0);
  assert.ok(engine.ANSWERS.includes(f.state().practice.answer));
});
