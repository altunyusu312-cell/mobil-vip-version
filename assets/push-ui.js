let pushUiBusy=false;
async function refreshAppPush(){
  const button=document.getElementById('push-toggle'),label=document.getElementById('push-status');
  if(!button||!label||pushUiBusy)return;
  try{
    if(!window.GokturkPush?.configured){label.textContent='Telefon bildirimleri için güncel mobil uygulamayı kullanın.';button.disabled=true;return;}
    const state=await window.GokturkPush.status();
    button.disabled=false;
    button.textContent=state.active?'Bildirimleri kapat':'Bildirimleri aç';
    label.textContent=state.active?'Telefon bildirim izni ve aboneliği açık.':!state.allowed?'Telefonun bildirim izni kapalı. Bildirimleri aç düğmesine basın; izin penceresi çıkmazsa Telefon ayarlarını açın.':'Haber ve duyurular için telefon bildirimlerini açabilirsiniz.';
  }catch{label.textContent='Telefonun bildirim izni doğrulanamadı. Lütfen yeniden deneyin.';button.disabled=false;}
}
async function toggleAppPush(){
  const button=document.getElementById('push-toggle'),label=document.getElementById('push-status');
  if(pushUiBusy)return;
  pushUiBusy=true;button.disabled=true;
  try{
    if(!window.GokturkPush?.configured)throw Error('Telefon bildirimleri için güncel mobil uygulamayı kullanın.');
    const state=await window.GokturkPush.status();
    if(state.active)await window.GokturkPush.disable();
    else await window.GokturkPush.enable();
    pushUiBusy=false;await refreshAppPush();
  }catch(error){label.textContent=/SERVICE_NOT_AVAILABLE|NETWORK|network|offline/i.test(error.message||'')?'Telefonun Google bildirim servisine bağlanılamadı. İzin açık olsa da abonelik henüz tamamlanmadı. İnternet bağlantısını ve Google Play Hizmetlerini kontrol edip yeniden deneyin.':error.message||'Bildirim ayarı değiştirilemedi. Lütfen yeniden deneyin.';}
  finally{pushUiBusy=false;button.disabled=false;}
}
document.addEventListener('DOMContentLoaded',()=>{
  const button=document.getElementById('push-toggle');
  if(button&&window.GokturkPush?.openSettings){
    const settings=document.createElement('button');
    settings.type='button';settings.className='feedback-submit';settings.style.marginTop='10px';settings.textContent='Telefon ayarları';
    settings.onclick=()=>window.GokturkPush.openSettings().catch(error=>{document.getElementById('push-status').textContent=error.message;});
    button.after(settings);
  }
  void refreshAppPush();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshAppPush();});
window.addEventListener('focus',()=>void refreshAppPush());
