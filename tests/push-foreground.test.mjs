import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source=(await readFile(new URL('../src/push-adapter.js',import.meta.url),'utf8')).replace(/^import[^\n]*\n/,'').replace('  void restore();','  /* no automatic network restore in fixture */');
function fixture({platform='android',visible=true,allowed=true,optedIn=true}={}){
 const listeners={},localListeners={},scheduled=[],opened=[];
 const values=new Map(optedIn?[['gokturk_push_opt_in','true']]:[]);
 const messaging={checkPermissions:async()=>({receive:allowed?'granted':'denied'}),addListener:async(name,fn)=>{listeners[name]=fn;}};
 const local={addListener:async(name,fn)=>{localListeners[name]=fn;},schedule:async value=>scheduled.push(...value.notifications)};
 const settings={status:async()=>({enabled:allowed})};
 const document={visibilityState:visible?'visible':'hidden',readyState:'complete',addEventListener:()=>{}};
 const context=vm.createContext({Capacitor:{getPlatform:()=>platform},registerPlugin:name=>name==='FirebaseMessaging'?messaging:name==='LocalNotifications'?local:settings,__GOKTURK_PUSH_ANDROID__:true,__GOKTURK_PUSH_IOS__:true,localStorage:{getItem:key=>values.get(key)},window:{showToast:()=>{},openNewsDetail:id=>opened.push(id),switchNavTab:tab=>opened.push(tab)},document});
 vm.runInContext(source,context);
 return {listeners,localListeners,scheduled,opened};
}
const message={notification:{id:'fcm-message-1',title:'Yeni haber',body:'Haber açıklaması',data:{action:'news',news_id:'123',record_id:'row-1'}}};
test('Foreground Android push shows one native notification and tapping opens the selected news',async()=>{
 const f=fixture();await f.listeners.notificationReceived(message);await f.listeners.notificationReceived(message);
 assert.equal(f.scheduled.length,1);const notification=f.scheduled[0];assert.equal(notification.channelId,'gokturk_news');assert.ok(notification.id<0&&notification.id>=-2147483648);assert.equal(notification.title,'Yeni haber');assert.equal(notification.body,'Haber açıklaması');assert.equal(notification.extra.gokturkPush,true);
 f.localListeners.localNotificationActionPerformed({notification});assert.deepEqual(f.opened,[123]);
 f.localListeners.localNotificationActionPerformed({notification:{extra:{eventId:'reminder'}}});assert.deepEqual(f.opened,[123]);
});
test('Background, disabled and iOS push events do not create a second notification',async()=>{
 for(const options of [{visible:false},{allowed:false},{optedIn:false},{platform:'ios'}]){const f=fixture(options);await f.listeners.notificationReceived(message);assert.equal(f.scheduled.length,0,JSON.stringify(options));}
});
