import {Capacitor,CapacitorHttp,registerPlugin} from '@capacitor/core';
const calendar=registerPlugin(Capacitor.getPlatform()==='ios'?'NewsSpeech':'NewsCalendar');
window.GokturkFiles={
  async bytes(url,max=8*1024*1024){
    const address=new URL(url,location.href);if(address.protocol!=='https:'&&address.origin!==location.origin)throw Error('Güvenli bir dosya adresi gerekli.');
    let data,type;
    if(Capacitor.isNativePlatform()){
      const response=await CapacitorHttp.get({url:address.href,responseType:'arraybuffer',connectTimeout:15000,readTimeout:30000});
      if(response.status!==200||typeof response.data!=='string')throw Error('Dosya alınamadı.');
      if(response.data.length>max*1.4)throw Error('Dosya boyutu sınırı aşıldı.');
      data=Uint8Array.from(atob(response.data),c=>c.charCodeAt(0));type=response.headers['content-type']||response.headers['Content-Type']||'';
    }else{
      const response=await fetch(address.href,{credentials:'omit',signal:AbortSignal.timeout(30000)});if(!response.ok||Number(response.headers.get('Content-Length'))>max)throw Error('Dosya alınamadı veya çok büyük.');
      const reader=response.body.getReader(),parts=[];let size=0;
      for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>max){await reader.cancel();throw Error('Dosya boyutu sınırı aşıldı.');}parts.push(value);}
      data=new Uint8Array(size);let i=0;for(const part of parts){data.set(part,i);i+=part.length;}type=response.headers.get('Content-Type')||'';
    }
    if(data.length>max)throw Error('Dosya boyutu sınırı aşıldı.');return {data,type};
  },
  addEvent:Capacitor.isNativePlatform()?value=>calendar.addEvent(value):null
};
