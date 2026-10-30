import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
import {IDBFactory} from 'fake-indexeddb';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const source=await readFile(new URL('../assets/pro.js',import.meta.url),'utf8');
function fixture(district=''){
 const {document}=parseHTML(html);const values=new Map([['gokturk_preferences_v1',JSON.stringify({district,textSize:1,contrast:false})]]),events=[],win={addEventListener:()=>{},setInterval:()=>{},GokturkControl:{records:()=>[]},GokturkPush:{getCategories:()=>['breaking','events','magazine','pharmacy']}};
 const context=vm.createContext({document,window:win,localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},escHtml:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),NovaAPI:{getLatest:async()=>({posts:[]})},loadNewsFeed:async()=>{},getAppNotifications:()=>[],switchGuideTab:()=>{},switchNavTab:()=>{},showToast:()=>{},openSheet:()=>{},closeSheet:()=>{},URL,Blob,setTimeout,confirm:()=>false});
 vm.runInContext(source,context);
 return {api:win.GokturkPro,values,document};
}
test('Neighborhood preference ranks matching news without hiding other neighborhoods',()=>{
 const {api,values}=fixture('Göktürk');
 assert.equal(api.regionOf({name:'Kemerburgaz için yeni etkinlik'}),'Kemerburgaz');
 assert.equal(api.regionOf({name:'Genel duyuru',metadata:{district:'Göktürk'}}),'Göktürk');
 const rows=[{name:'Genel'},{name:'Göktürk haberi'},{name:'Kemerburgaz haberi'}];
 assert.equal(api.rank(rows).length,3);
 assert.equal(api.rank(rows)[0].name,'Göktürk haberi');assert.equal(api.rank(rows)[2].name,'Kemerburgaz haberi');
});
test('Calendar exports real Istanbul time, escapes text and rejects missing dates',()=>{
 const {api}=fixture(),row={id:'abc',title:'A,B;C\nYeni satır',body:'Açıklama',metadata:{date:'2030-10-28T14:00',end_date:'2030-10-28T15:00',address:'Göktürk'}};
 const text=api.calendar(row);assert.ok(text.includes('DTSTART:20301028T110000Z'));assert.ok(text.includes('DTEND:20301028T120000Z'));
 assert.ok(text.includes('SUMMARY:A\\,B\\;C\\nYeni satır'));assert.throws(()=>api.calendar({metadata:{}}));
});
async function offlineFixture({failImages=false,hidden=false}={}){
 const {document,DOMParser}=parseHTML('<!doctype html><html><body></body></html>'),values=new Map();
 class Parser{parseFromString(value){return new DOMParser().parseFromString('<!doctype html><html><body>'+value+'</body></html>','text/html');}}
 let online=true,requests=0;
 const post={id:42,name:'Kaydedilen haber',content:'<p>Gerçek haber metni çevrimdışı okunacak.</p><img src="https://img.test/body.png" onerror="steal()"><script>steal()</script><a href="javascript:steal()">x</a>',description:'Özet',image:{original:'https://img.test/hero.png'}};
 const NovaAPI={getPostDetail:async()=>{requests++;if(!online)throw Error('offline');return post;}},win={dispatchEvent:()=>{},GokturkControl:{isHidden:()=>hidden},GokturkFiles:{bytes:async()=>{if(failImages)throw Error('image offline');return {data:new Uint8Array([137,80,78,71]),type:'image/png'};}}};
 const context=vm.createContext({indexedDB:new IDBFactory(),window:win,document,DOMParser:Parser,Blob,URL,location:{href:'https://app.test/'},navigator:{get onLine(){return online;}},NovaAPI,getPostImg:image=>image?.original||'',savedNewsIds:[42],currentDetailNewsId:42,toggleSaveCurrentNews:()=>{},showToast:()=>{},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},Event});
 vm.runInContext(await readFile(new URL('../assets/offline.js',import.meta.url),'utf8'),context);
 return {api:win.GokturkOffline,NovaAPI,disconnect:()=>{online=false;},context};
}
test('Saved article reads its full sanitized body and binary images after network loss',async()=>{
 const f=await offlineFixture();assert.equal(await f.api.save(42),true);assert.equal(f.api.status(42).state,'ready');
 f.disconnect();const post=await f.NovaAPI.getPostDetail(42);
 assert.ok(post.content.includes('Gerçek haber metni'));assert.ok(post.content.includes('blob:'));assert.ok(!post.content.includes('onerror'));assert.ok(!post.content.includes('<script'));assert.ok(!post.content.includes('javascript:'));
 assert.ok(post.image.original.startsWith('blob:'));
 await f.api.clear();assert.equal(await f.NovaAPI.getPostDetail(42),null);
});
test('Image download failure is explicitly partial, never reported fully offline ready',async()=>{
 const f=await offlineFixture({failImages:true});assert.equal(await f.api.save(42),false);assert.equal(f.api.status(42).state,'partial');f.disconnect();assert.ok((await f.NovaAPI.getPostDetail(42)).content.includes('Gerçek haber metni'));
});
test('A withdrawn article is not resurrected from an offline snapshot when its removal is known',async()=>{
 const f=await offlineFixture({hidden:true});await f.api.save(42);f.disconnect();assert.equal(await f.NovaAPI.getPostDetail(42),null);
});
