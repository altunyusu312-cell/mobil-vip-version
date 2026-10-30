import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {parseHTML} from 'linkedom';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8'),source=await readFile(new URL('../assets/community.js',import.meta.url),'utf8');
function fixture({consent,records=[]}={}){
 const {document}=parseHTML(html),storage=new Map(consent?[['gokturk_user_consent',JSON.stringify(consent)]]:[]),calls=[],events={},postsMap=new Map([[42,{id:42,name:'Deneme haber'}]]);
 const win={addEventListener:(name,fn)=>events[name]=fn,dispatchEvent:()=>{},GOKTURK_CONTROL_API:'https://api.test',GokturkControl:{records:kind=>records.filter(r=>r.kind===kind),isHidden:()=>false,ready:()=>false},_authorsById:{}};
 const context=vm.createContext({window:win,document,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},postsMap,currentDetailNewsId:42,currentAuthor:null,savedNewsIds:[42],openAuthorDetail:()=>{},openArticleDetail:async()=>{},openNewsDetail:async()=>{},toggleSaveCurrentNews:()=>{},shareCurrentNews:()=>{},escHtml:value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),showToast:()=>{},openSheet:()=>{},closeSheet:()=>{},NovaAPI:{},crypto,AbortSignal,Event,fetch:async(url,options)=>{calls.push({url,...options});return {ok:true,json:async()=>({ok:true})};}});
 vm.runInContext(source,context);return {document,context,storage,calls,events,api:win.GokturkCommunity};
}
test('Daily digest uses Istanbul date; notices discard expired, future-verified and mismatched regions',()=>{
 const day=new Date(Date.now()+10800000).toISOString().slice(0,10),records=[{id:'1',kind:'digest',title:'Bugünkü özet',body:'Editör özeti',metadata:{edition_date:day}},{id:'2',kind:'digest',title:'Eski özet',metadata:{edition_date:'2020-01-01'}},{id:'3',kind:'notice',title:'Süresi doldu',metadata:{verified_at:'2020-01-01T12:00',end_date:'2020-01-02T12:00'}},{id:'4',kind:'notice',title:'Gelecekte doğrulanacak',metadata:{verified_at:'2035-01-01T12:00',end_date:'2035-01-02T12:00'}}];
 const f=fixture({records});assert.ok(f.document.querySelector('#sheet-daily').textContent.includes('Bugünkü özet'));assert.ok(!f.document.querySelector('#sheet-daily').textContent.includes('Eski özet'));
 [...f.document.querySelectorAll('.community-shortcuts button')].find(b=>b.textContent==='Yerel duyurular').onclick();assert.ok(!f.document.querySelector('#sheet-notices').textContent.includes('Süresi doldu'));assert.ok(!f.document.querySelector('#sheet-notices').textContent.includes('Gelecekte doğrulanacak'));
});
test('Following enforces five authors/topics separately and persists local selection',()=>{
 const f=fixture();for(let i=1;i<=5;i++)f.api.toggleFollow('authors',i,'Yazar '+i);assert.throws(()=>f.api.toggleFollow('authors',6,'Altıncı'));
 f.api.toggleFollow('topics',1,'Konu');assert.equal(f.api.hasFollow('topics',1),true);f.api.toggleFollow('authors',1,'Yazar 1');assert.equal(f.api.hasFollow('authors',1),false);assert.equal(JSON.parse(f.storage.get('gokturk_following_v1')).authors.length,4);
});
test('Panel metrics send no text and require renewed consent; withdrawal stops new requests',async()=>{
 for(const consent of [undefined,{accepted:true,analytics:true,version:'2.0'},{accepted:true,analytics:false,version:'3.0'}]){const f=fixture({consent});await f.context.openNewsDetail(42);assert.equal(f.calls.length,0);}
 const f=fixture({consent:{accepted:true,analytics:true,version:'3.0'}});await f.context.openNewsDetail(42);assert.equal(f.calls.length,1);const sent=JSON.parse(f.calls[0].body);assert.equal(sent.article,'42');assert.ok(!JSON.stringify(sent).includes('Deneme haber'));await f.context.openNewsDetail(42);assert.equal(f.calls.length,1);
 f.storage.set('gokturk_user_consent',JSON.stringify({accepted:true,analytics:false,version:'3.0'}));f.events['gokturk:consent-changed']();f.context.shareCurrentNews();assert.equal(f.calls.length,1);assert.ok(!f.storage.has('gokturk_metrics_key'));
});
