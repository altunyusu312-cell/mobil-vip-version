import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
const source=await readFile(new URL('../assets/mobile-polish.js',import.meta.url),'utf8');
function fixture(){
 const {document}=parseHTML('<html><body><div id="sheet-search" class="library-page"><div class="bottom-sheet"><header class="sheet-header"><h3>Arama</h3><button class="sheet-close-btn">Geri</button></header><label><input id="query" value="Göktürk"></label><div class="discover-filters"><select><option>Haberler</option></select></div><div id="search-results-container" class="sheet-scroll-body"></div></div></div></body></html>');
 const observers=[];class MutationObserver{constructor(callback){observers.push(callback);}observe(){}}
 return {document,observers,context:vm.createContext({document,MutationObserver})};
}
test('Shared back navigation retains click handlers and normalizes dynamically added pages',()=>{
 const f=fixture();let closed=0;const back=f.document.querySelector('button');back.onclick=()=>closed++;vm.runInContext(source,f.context);back.click();assert.equal(closed,1);assert.equal(f.document.querySelector('.sheet-header').firstElementChild,back);assert.equal(back.getAttribute('aria-label'),'Geri dön');
 const page=f.document.createElement('section');page.className='library-page';page.innerHTML='<header class="sheet-header"><h3>Başvurularım ve yanıtlar</h3><button class="sheet-close-btn">←</button></header>';f.document.body.append(page);f.observers[0]([{addedNodes:[page]}]);assert.equal(page.querySelector('.sheet-header').firstElementChild,page.querySelector('button'));assert.equal(page.querySelector('button').getAttribute('aria-label'),'Geri dön');
});
test('Refreshing search results keeps the query, filters and input events in the shared scroll area',()=>{
 const f=fixture(),input=f.document.querySelector('#query');let changed=0;input.oninput=()=>changed++;vm.runInContext(source,f.context);const body=f.document.querySelector('.search-page-content');assert.ok(body.contains(input));assert.ok(body.contains(f.document.querySelector('.discover-filters')));
 f.document.querySelector('#search-results-container').replaceChildren(f.document.createElement('article'));assert.equal(input.value,'Göktürk');input.dispatchEvent(new f.document.defaultView.Event('input'));assert.equal(changed,1);assert.ok(body.contains(input));assert.ok(!body.contains(f.document.querySelector('.sheet-header')));
});
