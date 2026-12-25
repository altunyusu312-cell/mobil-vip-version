import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

async function setup({permission='granted',enabled=true,optedIn=true,tokenFails=false}={}){
  const calls=[];
  const values=new Map(optedIn?[['gokturk_push_opt_in','true']]:[]);
  const messaging={
    checkPermissions:async()=>({receive:permission}),
    requestPermissions:async()=>{calls.push('permission');return {receive:permission};},
    getToken:async()=>{calls.push('token');if(tokenFails)throw Error('offline');},
    createChannel:async()=>{},subscribeToTopic:async()=>calls.push('subscribe'),unsubscribeFromTopic:async()=>{},
    addListener:async()=>{},
  };
  const settings={status:async()=>{calls.push('channel');return {enabled};},openSettings:async()=>calls.push('settings')};
  const context=vm.createContext({
    Capacitor:{getPlatform:()=> 'android'},registerPlugin:name=>name==='FirebaseMessaging'?messaging:name==='LocalNotifications'?{addListener:async()=>{}}:settings,
    __GOKTURK_PUSH_ANDROID__:true,__GOKTURK_PUSH_IOS__:false,
    localStorage:{getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)},
    window:{},document:{addEventListener:()=>{}},
  });
  const source=(await readFile(new URL('../src/push-adapter.js',import.meta.url),'utf8')).replace(/^import[^\n]*\n/,'').replace('  void restore();','  /* Restore is tested through enable/status here. */');
  vm.runInContext(source,context);
  return {api:context.window.GokturkPush,calls,values};
}
test('Saved opt-in never reports active when Android permission is denied',async()=>{
  const {api}=await setup({permission:'denied'});
  assert.equal((await api.status()).active,false);
});
test('Blocked Android app/channel overrides granted runtime permission',async()=>{
  const {api}=await setup({enabled:false});
  assert.equal((await api.status()).active,false);
  await assert.rejects(api.enable(),/kapalı/);
});
test('Local channel is prepared before permission and failing network request',async()=>{
  const {api,calls,values}=await setup({optedIn:false,tokenFails:true});
  await assert.rejects(api.enable(),/offline/);
  assert.equal(calls[0],'channel');assert.equal(calls[1],'permission');
  assert.equal(values.get('gokturk_push_opt_in'),undefined);
  assert.equal(calls.includes('subscribe'),false);
});
test('Successful opt-in subscribes and settings opens directly',async()=>{
  const {api,calls}=await setup({optedIn:false});
  await api.enable();assert.equal((await api.status()).active,true);
  assert.ok(calls.includes('subscribe'));await api.openSettings();assert.ok(calls.includes('settings'));
});
