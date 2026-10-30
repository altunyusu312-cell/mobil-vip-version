import {Capacitor,registerPlugin} from '@capacitor/core';
const messaging=registerPlugin('FirebaseMessaging');
const androidSettings=registerPlugin('NewsNotificationSettings');
const configured=Capacitor.getPlatform()==='android'?__GOKTURK_PUSH_ANDROID__:Capacitor.getPlatform()==='ios'?__GOKTURK_PUSH_IOS__:false;
const topic='gokturk_public';
const categories=['breaking','events','magazine','pharmacy'];
function getCategories(){try{const value=JSON.parse(localStorage.getItem('gokturk_push_categories'));return Array.isArray(value)?categories.filter(key=>value.includes(key)):categories.slice();}catch{return categories.slice();}}
async function applyTopics(selected=getCategories()){
  for(const key of categories)if(selected.includes(key))await messaging.subscribeToTopic({topic:'gokturk_'+key});
  for(const key of categories)if(!selected.includes(key))await messaging.unsubscribeFromTopic({topic:'gokturk_'+key});
  await messaging.unsubscribeFromTopic({topic});
}
async function setCategories(selected){
  const next=categories.filter(key=>selected.includes(key));if(!next.length)throw Error('En az bir kategori seçin. Tümünü kapatmak için telefon bildirimlerini kapatın.');
  if(configured&&localStorage.getItem('gokturk_push_opt_in')==='true')await applyTopics(next);
  localStorage.setItem('gokturk_push_categories',JSON.stringify(next));return next;
}
let busy=false;
async function status(){
  const optedIn=localStorage.getItem('gokturk_push_opt_in')==='true';
  if(!configured)return {configured:false,active:false,optedIn,allowed:false};
  const permission=await messaging.checkPermissions();
  const system=Capacitor.getPlatform()==='android'?await androidSettings.status():{enabled:permission.receive==='granted'};
  const allowed=permission.receive==='granted'&&system.enabled;
  return {configured:true,optedIn,allowed,active:optedIn&&allowed};
}
async function enable(){
  if(!configured)throw Error('Bildirim bağlantısı henüz etkinleştirilmedi.');
  if(busy)return;busy=true;
  try{
    if(Capacitor.getPlatform()==='android')await androidSettings.status();
    const permission=await messaging.requestPermissions();
    if(permission.receive!=='granted')throw Error('Telefon bildirim izni kapalı. Telefon ayarları düğmesinden izin verebilirsiniz.');
    if(!(await status()).allowed)throw Error('Telefon ayarlarında uygulama veya Göktürk Haberleri bildirimleri kapalı.');
    await messaging.getToken();
    if(Capacitor.getPlatform()==='android')await messaging.createChannel({id:'gokturk_news',name:'Göktürk Haberleri',description:'Yayın ekibinden haber ve duyurular',importance:4});
    await applyTopics();localStorage.setItem('gokturk_push_opt_in','true');
    return true;
  }finally{busy=false;}
}
async function disable(){
  await window.GokturkReminders?.clear();
  if(configured){for(const key of categories)await messaging.unsubscribeFromTopic({topic:'gokturk_'+key});await messaging.unsubscribeFromTopic({topic});await messaging.deleteToken();}
  localStorage.removeItem('gokturk_push_opt_in');
}
window.GokturkPush={configured,enable,disable,status,getCategories,setCategories,openSettings:Capacitor.getPlatform()==='android'?()=>androidSettings.openSettings():null};
function openTarget(notification){
  const data=notification?.data||{};
  // Notification payloads may select app destinations, never execute URLs/code.
  const run=()=>{
    if(data.action==='news'&&/^\d+$/.test(String(data.news_id))&&Number.isSafeInteger(Number(data.news_id)))window.openNewsDetail(Number(data.news_id));
    else if(data.action==='magazine')window.switchNavTab('magazine');
    else if(data.action==='pharmacy')window.openPharmacySheet();
    else if(data.action==='events'){window.switchNavTab('guide');window.switchGuideTab('events');}
    else window.switchNavTab('home');
  };
  if(document.readyState==='complete')run();else window.addEventListener('load',run,{once:true});
}
if(configured){
  messaging.addListener('notificationActionPerformed',event=>openTarget(event.notification)).catch(()=>{});
  messaging.addListener('notificationReceived',event=>{if(document.visibilityState==='visible')window.showToast?.(event.notification?.title||'Yeni bildirim');window.GokturkControl?.refresh();}).catch(()=>{});
  messaging.addListener('tokenReceived',()=>{if(localStorage.getItem('gokturk_push_opt_in')==='true')applyTopics().catch(()=>{});}).catch(()=>{});
  const restore=async()=>{if(localStorage.getItem('gokturk_push_opt_in')!=='true')return;try{const permission=await messaging.checkPermissions();if(permission.receive==='granted'){await messaging.getToken();await applyTopics();}}catch{}};
  void restore();document.addEventListener('visibilitychange',()=>{if(!document.hidden)void restore();});
}
