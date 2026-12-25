import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=(await readFile(new URL('../src/reminder-adapter.js',import.meta.url),'utf8')).replace(/^import[^\n]+\n/gm,'');
function fixture({allowed=true,native=true}={}){
 const values=new Map(),pending=[],calls=[],listeners={};
 const plugin={checkPermissions:async()=>({display:allowed?'granted':'denied'}),requestPermissions:async()=>({display:allowed?'granted':'denied'}),createChannel:async()=>{},schedule:async({notifications})=>{calls.push('schedule');for(const row of notifications){const index=pending.findIndex(r=>r.id===row.id);if(index>=0)pending.splice(index,1);pending.push(row);}},getPending:async()=>({notifications:pending}),cancel:async({notifications})=>{calls.push('cancel');for(const n of notifications){const i=pending.findIndex(r=>r.id===n.id);if(i>=0)pending.splice(i,1);}},addListener:async(name,fn)=>{listeners[name]=fn;}};
 const context=vm.createContext({window:{addEventListener:()=>{},switchNavTab:value=>calls.push(value),switchGuideTab:value=>calls.push(value)},Capacitor:{isNativePlatform:()=>native,getPlatform:()=>native?'android':'web'},LocalNotifications:plugin,localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}});vm.runInContext(source,context);return {api:context.window.GokturkReminders,values,pending,calls,listeners};
}
const event={id:'event-1',title:'Göktürk buluşması',metadata:{date:'2035-10-29T18:00'}};
test('Reminder permission denial and browser preview never claim a scheduled notification',async()=>{
 for(const options of [{allowed:false},{native:false}]){const f=fixture(options);await assert.rejects(f.api.schedule(event));assert.equal(f.pending.length,0);assert.equal(f.values.size,0);}
});
test('Reminder scheduling updates one notification, cleans withdrawn/changed events and supports reset',async()=>{
 const f=fixture();await f.api.schedule(event,15);assert.equal(f.pending.length,1);await f.api.schedule(event,60);assert.equal(f.pending.length,1);assert.equal((await f.api.pending()).length,1);
 await f.api.reconcile([{...event,metadata:{date:'2035-10-30T18:00'}}]);assert.equal(f.pending.length,0);
 await f.api.schedule(event);await f.api.reconcile([]);assert.equal(f.pending.length,0);
 await f.api.schedule(event);await f.api.clear();assert.equal(f.pending.length,0);assert.equal(f.values.size,0);
});
test('Foreground push taps are not hijacked by the event reminder listener',()=>{
 const f=fixture();f.listeners.localNotificationActionPerformed({notification:{extra:{gokturkPush:true}}});assert.deepEqual(f.calls,[]);
 f.listeners.localNotificationActionPerformed({notification:{extra:{eventId:'event-1'}}});assert.deepEqual(f.calls,['guide','events']);
});
