import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=(await readFile(new URL('../src/analytics-adapter.js',import.meta.url),'utf8')).replace(/^import[^\n]*\n/,'');
async function setup(saved,platform='android'){
 const values=new Map(saved?[['gokturk_user_consent',JSON.stringify(saved)]]:[]);
 const calls=[],listeners={};
 const context=vm.createContext({Capacitor:{getPlatform:()=>platform},__GOKTURK_PUSH_ANDROID__:true,
 registerPlugin:()=>({setEnabled:async args=>calls.push(['enabled',args.enabled]),screen:async args=>calls.push(['screen',args.name]),article:async args=>calls.push(['article',args.id])}),
 localStorage:{getItem:key=>values.get(key)},window:{addEventListener:(name,cb)=>listeners[name]=cb}});
 vm.runInContext(source,context);
 const api=context.window.GokturkAnalytics;
 await api.updateConsent();
 return {api,calls,values,listeners};
}
test('Analytics does not collect without consent, on refusal or with older consent',async()=>{
 for(const saved of [null,{accepted:true,analytics:false,version:'3.0'},{accepted:true,analytics:true,version:'1.0'},{accepted:true,analytics:true,version:'2.0'}]){
 const {api,calls}=await setup(saved);api.screen('profile');api.article(42);
 assert.ok(calls.every(c=>c[0]==='enabled'&&c[1]===false));
 }
});
test('Consent enables allowlisted screens and IDs, never text or contact details',async()=>{
 const {api,calls}=await setup({accepted:true,analytics:true,version:'3.0'});
 api.screen('profile');api.screen('private@example.com');api.article(42);api.article('my private message');
 assert.ok(calls.some(c=>c[0]==='enabled'&&c[1]===true));
 assert.ok(calls.some(c=>c[0]==='article'&&c[1]==='42'));
 assert.ok(!JSON.stringify(calls).includes('private'));
});
test('Withdrawal immediately blocks events and disables native collection',async()=>{
 const {api,calls,values}=await setup({accepted:true,analytics:true,version:'3.0'});
 values.set('gokturk_user_consent',JSON.stringify({accepted:true,analytics:false,version:'3.0'}));
 const stop=api.updateConsent();api.article(99);api.screen('guide');await stop;
 assert.deepEqual(calls.at(-1),['enabled',false]);
 assert.ok(!calls.some(c=>c[0]==='article'&&c[1]==='99'));
});
test('Data reset stops analytics and a rapid grant/withdraw cannot leave it enabled',async()=>{
 const {api,calls,values}=await setup();
 values.set('gokturk_user_consent',JSON.stringify({accepted:true,analytics:true,version:'3.0'}));
 const start=api.updateConsent();values.clear();const stop=api.updateConsent();await Promise.all([start,stop]);
 assert.deepEqual(calls.at(-1),['enabled',false]);
});
test('Browser/iOS does not call the Android analytics plugin',async()=>{
 for(const platform of ['web','ios']){
 const {api,calls}=await setup({accepted:true,analytics:true,version:'3.0'},platform);
 api.article(42);api.screen('home');assert.equal(calls.length,0);
 }
});
