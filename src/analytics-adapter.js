import {Capacitor,registerPlugin} from '@capacitor/core';
const native=Capacitor.getPlatform()==='android'&&__GOKTURK_PUSH_ANDROID__;
const plugin=native?registerPlugin('NewsAnalytics'):null;
const screens=new Set(['home','magazine','authors','guide','report','profile','search','notifications','saved']);
let allowed=false,currentScreen='home',queue=Promise.resolve(),revision=0;
function hasConsent(){try{const saved=JSON.parse(localStorage.getItem('gokturk_user_consent'));return saved?.accepted===true&&saved.version==='3.0'&&saved.analytics===true;}catch{return false;}}
function updateConsent(){
  allowed=false;
  const generation=++revision,enabled=hasConsent();
  queue=queue.catch(()=>{}).then(async()=>{
    if(!plugin||generation!==revision)return;
    await plugin.setEnabled({enabled});
    allowed=generation===revision&&enabled&&hasConsent();
    if(allowed)await plugin.screen({name:currentScreen});
  }).catch(()=>{allowed=false;});
  return queue;
}
function screen(name){
  if(!screens.has(name)||name===currentScreen)return;
  currentScreen=name;
  if(allowed&&hasConsent())void plugin.screen({name}).catch(()=>{});
}
function article(id){
  if(allowed&&hasConsent()&&/^\d{1,16}$/.test(String(id)))void plugin.article({id:String(id)}).catch(()=>{});
}
window.GokturkAnalytics={updateConsent,screen,article};
window.addEventListener('gokturk:consent-changed',()=>void updateConsent());
void updateConsent();
