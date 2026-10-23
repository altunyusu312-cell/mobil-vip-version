let appFeedbackSending=false;
async function submitAppFeedback(event){
  event.preventDefault();
  if(appFeedbackSending)return;
  const form=event.target,status=document.getElementById('feedback-status'),button=form.querySelector('[type=submit]');
  if(!form.reportValidity())return;
  const values=new FormData(form);
  const payload={category:String(values.get('category')),title:String(values.get('title')||'').trim(),description:String(values.get('description')||'').trim()};
  if(payload.title.length<3||payload.description.length<20){status.textContent='Konu en az 3, mesaj en az 20 karakter olmalı.';return;}
  appFeedbackSending=true;button.disabled=true;button.textContent='Gönderiliyor…';status.textContent='';
  try{
    if(!window.GOKTURK_CONTROL_API)throw Error('Gönderim bağlantısı henüz hazır değil.');
    const response=await fetch(window.GOKTURK_CONTROL_API+'/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(15000)});
    const result=await response.json();
    if(!response.ok||!result.id)throw Error(result.error||'Mesaj kaydedilemedi. Lütfen yeniden deneyin.');
    form.reset();status.textContent='Mesajınız yönetim ekibine iletildi. Teşekkür ederiz. Başvuru numarası: '+result.id;
  }catch(error){status.textContent=error.name==='TimeoutError'?'Bağlantı zaman aşımına uğradı. Mesajınız korunuyor; lütfen tekrar deneyin.':error.message||'Gönderilemedi. Lütfen tekrar deneyin.';}
  finally{appFeedbackSending=false;button.disabled=false;button.textContent='Mesajı gönder';}
}
