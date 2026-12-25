import {Capacitor} from '@capacitor/core';
import {LocalNotifications} from '@capacitor/local-notifications';
const native=Capacitor.isNativePlatform(),key='gokturk_event_reminders_v1';
let queue=Promise.resolve();
const read=()=>{try{const rows=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(rows)?rows.filter(r=>r&&Number.isInteger(r.id)&&typeof r.eventId==='string').slice(0,30):[];}catch{return [];}};
const store=rows=>localStorage.setItem(key,JSON.stringify(rows));
const serial=fn=>{const result=queue.catch(()=>{}).then(fn);queue=result;return result;};
async function cancel(eventId){return serial(async()=>{const rows=read(),row=rows.find(r=>r.eventId===eventId);if(row&&native)await LocalNotifications.cancel({notifications:[{id:row.id}]});store(rows.filter(r=>r.eventId!==eventId));});}
async function schedule(event,minutes=15){return serial(async()=>{
 if(!native)throw Error('Telefon hatırlatmaları kurulu uygulamada kullanılabilir. Web’de Takvime ekle seçeneğini kullanın.');
 const start=Date.parse(event.metadata?.date+'+03:00'),at=start-minutes*60000;
 if(![15,60].includes(minutes)||!Number.isFinite(at)||at<Date.now()+10000)throw Error('Hatırlatma zamanı geçmiş. Daha kısa süre seçin veya başka bir etkinlik deneyin.');
 let permission=await LocalNotifications.checkPermissions();if(permission.display!=='granted')permission=await LocalNotifications.requestPermissions();if(permission.display!=='granted')throw Error('Telefon bildirimlerine izin verilmedi.');
 if(Capacitor.getPlatform()==='android')await LocalNotifications.createChannel({id:'gokturk_reminders',name:'Etkinlik hatırlatmaları',importance:4,visibility:1});
 const rows=read(),old=rows.find(r=>r.eventId===event.id);if(!old&&rows.length>=30)throw Error('En fazla 30 etkinlik hatırlatması eklenebilir.');
 let id=old?.id;while(!id||(!old&&rows.some(r=>r.id===id)))id=100000+Math.floor(Math.random()*2000000000);
 await LocalNotifications.schedule({notifications:[{id,title:event.title,body:minutes+' dakika sonra başlayacak. '+(event.metadata?.address||''),channelId:'gokturk_reminders',smallIcon:'ic_stat_news',isExactNotification:false,schedule:{at:new Date(at),allowWhileIdle:false},extra:{eventId:event.id}}]});
 const pending=await LocalNotifications.getPending();if(!pending.notifications.some(n=>n.id===id))throw Error('Hatırlatma telefonda doğrulanamadı.');
 store([...rows.filter(r=>r.eventId!==event.id),{id,eventId:event.id,title:event.title,start,at,minutes}]);return {at};
 });}
async function pending(){if(!native)return [];const permission=await LocalNotifications.checkPermissions();if(permission.display!=='granted')return [];const ids=new Set((await LocalNotifications.getPending()).notifications.map(n=>n.id));return read().filter(r=>ids.has(r.id)&&r.at>Date.now());}
async function reconcile(events){return serial(async()=>{
 if(!native)return;const rows=read(),now=Date.now(),keep=[];
 for(const row of rows){const event=events.find(e=>e.id===row.eventId),start=Date.parse(event?.metadata?.date+'+03:00');if(!event||start!==row.start||row.at<=now){await LocalNotifications.cancel({notifications:[{id:row.id}]});}else keep.push(row);}store(keep);
 });}
async function clear(){return serial(async()=>{const rows=read();if(native&&rows.length)await LocalNotifications.cancel({notifications:rows.map(r=>({id:r.id}))});localStorage.removeItem(key);});}
window.GokturkReminders={native,schedule,cancel,pending,reconcile,clear};
if(native)void LocalNotifications.addListener('localNotificationActionPerformed',event=>{if(event.notification?.extra?.gokturkPush===true)return;if(typeof window.switchNavTab==='function'){window.switchNavTab('guide');window.switchGuideTab('events');}else window.addEventListener('load',()=>{window.switchNavTab?.('guide');window.switchGuideTab?.('events');},{once:true});});
