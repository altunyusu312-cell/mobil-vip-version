import {hostingBridge} from '../../../../lib/hosting-migration';
import {communityStats,validateCommunity} from '../../../../lib/community';
import {editorialAdmin,editorialMetadata,saveRevision,effectiveRecord} from '../../../../lib/editorial';
import {sendPush} from '../../../../lib/push';
import {bytes,districts,pushTopics,validDate} from '../../../../lib/pro';
import { env } from 'cloudflare:workers';
import { getChatGPTUser } from '../../../chatgpt-auth';
import { defaults, kinds, statuses, reportStatuses, clean } from '../../../../lib/control-defaults';
import {catalog,sourceDetail,combined,decodeRow,baseRows,readSource} from '../../../../lib/catalog';
export const dynamic = 'force-dynamic';
const json = (value: unknown, status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function body(request: Request) {
  const text=await request.text(); if(text.length>200000) throw new Error('İstek çok büyük.'); return JSON.parse(text);
}
async function authenticate(request: Request) {
  if(env.GATEWAY_MODE==='true') {
    const actual=request.headers.get('authorization') || '';
    if(!((env.ADMIN_SERVICE_KEY&&actual===`Bearer ${env.ADMIN_SERVICE_KEY}`)||(env.STUDIO_SERVICE_KEY&&actual===`Bearer ${env.STUDIO_SERVICE_KEY}`))) return null;
    return clean(request.headers.get('x-admin-actor'),200) || 'Yönetici';
  }
  const user=await getChatGPTUser(); return user?.email || null;
}
async function handle(request:Request, context:{params:Promise<{path:string[]}>}) {
  try {
    const bridge=await hostingBridge(request,env);if(bridge)return bridge;
    const actor=await authenticate(request); if(!actor) return json({error:'Oturum açmanız gerekiyor.'},401);
    const {path}=await context.params;
    if(env.GATEWAY_MODE!=='true') {
      if(request.method!=='GET' && request.headers.get('origin')!==new URL(request.url).origin) return json({error:'Geçersiz istek kaynağı.'},403);
      if(!env.GATEWAY_URL || !env.ADMIN_SERVICE_KEY) return json({error:'Mobil API bağlantısı henüz yapılandırılmadı.'},503);
      const target=new URL(`/api/admin/${path.map(encodeURIComponent).join('/')}`,env.GATEWAY_URL); target.search=new URL(request.url).search;
      const result=await fetch(target,{method:request.method,headers:{'Authorization':`Bearer ${env.ADMIN_SERVICE_KEY}`,'X-Admin-Actor':actor,'Content-Type':request.headers.get('content-type')||'application/json','X-File-Name':request.headers.get('x-file-name')||''},body:request.method==='GET'?undefined:path[0]==='magazine-files'?await bytes(request,20971520):path[0]==='editorial'&&path[1]==='media'?await bytes(request,3500000):await request.text()});
      return new Response(result.body,{status:result.status,headers:{'Content-Type':result.headers.get('content-type')||'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
    }
    const db=env.DB; if(!db) return json({error:'Veritabanı bağlanmadı.'},503);
    const editorial=await editorialAdmin(request,path,env,actor);if(editorial)return editorial;
    const now=new Date().toISOString();
    const log=async(action:string,target:string)=>db.prepare('INSERT INTO audit (id,actor,action,target,created_at) VALUES (?,?,?,?,?)').bind(crypto.randomUUID(),actor,action,target,now).run();
    if(path[0]==='statistics'&&request.method==='GET')return json(await communityStats(db));
    if(path[0]==='magazine-files'&&request.method==='POST'){
      if(!env.BUCKET)return json({error:'Dosya deposu bağlı değil.'},503);
      const data=await bytes(request,20971520);if(new TextDecoder().decode(data.slice(0,5))!=='%PDF-')return json({error:'Geçerli bir PDF seçin (en fazla 20 MB).'},400);
      const id=crypto.randomUUID();await env.BUCKET.put('magazines/'+id+'.pdf',data,{httpMetadata:{contentType:'application/pdf'}});
      await log('Dergi PDF dosyası yüklendi',id);
      return json({id,url:new URL('/api/mobile/magazines/'+id,request.url).href},201);
    }
    if(path[0]==='state' && request.method==='GET') {
      const [records,reports,audit,setting]=await Promise.all([
        db.prepare('SELECT * FROM records ORDER BY updated_at DESC').all(),
        db.prepare('SELECT * FROM reports ORDER BY created_at DESC LIMIT 500').all(),
        db.prepare('SELECT * FROM audit ORDER BY created_at DESC LIMIT 100').all(),
        db.prepare("SELECT value FROM settings WHERE id='app'").first<{value:string}>(),
      ]);
      const replies=await db.prepare("SELECT id,value FROM settings WHERE id LIKE 'report-public:%'").all();
      const publicReplies=new Map(replies.results.map((r:any)=>[r.id.slice(14),JSON.parse(r.value).reply||'']));
      return json({records:combined(baseRows(),records.results),reports:reports.results.map((r:any)=>({...r,public_reply:publicReplies.get(r.id)||''})),audit:audit.results,settings:{...defaults,...(setting?JSON.parse(setting.value):{})},actor,upstreamAvailable:!!env.NOVA_API_KEY});
    }
    if(path[0]==='push'&&request.method==='GET'){const sent=await db.prepare("SELECT id,value,updated_at FROM settings WHERE id LIKE 'push:%' ORDER BY updated_at DESC LIMIT 500").all();return json({configured:!!env.FCM_SERVICE_ACCOUNT,deliveries:sent.results.map((r:any)=>({id:r.id.slice(5),status:JSON.parse(r.value).status,updated_at:r.updated_at}))});}
    if(path[0]==='push'&&request.method==='POST'){
      if(!env.FCM_SERVICE_ACCOUNT)return json({error:'Firebase bağlantısı henüz yapılandırılmadı.'},503);
      const input=await body(request);
      const row:any=await db.prepare("SELECT * FROM records WHERE id=? AND kind='notification' AND status='published'").bind(clean(input.id,100)).first();
      if(!row)return json({error:'Önce bildirimi kaydedip yayınlayın.'},400);
      if(row.updated_at!==input.updated_at)return json({error:'Bildirim değişti. Listeyi yenileyin.'},409);
      const key='push:'+row.id;
      const claim=await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING").bind(key,JSON.stringify({status:'sending'}),now).run();
      if(!claim.meta.changes)return json({error:'Bu bildirim için gönderim zaten başlatıldı. Çift gönderimi önlemek için yeniden gönderilmedi.'},409);
      try{const messageId=await sendPush(env.FCM_SERVICE_ACCOUNT,row);await db.prepare('UPDATE settings SET value=?,updated_at=? WHERE id=?').bind(JSON.stringify({status:'accepted',messageId}),now,key).run();await log('Telefon bildirimi Firebase tarafından kabul edildi',row.title);return json({ok:true,messageId});}
      catch{await db.prepare('UPDATE settings SET value=?,updated_at=? WHERE id=?').bind(JSON.stringify({status:'unconfirmed'}),now,key).run();return json({error:'Gönderim doğrulanamadı. Çift bildirim riskinden dolayı otomatik tekrar yapılmadı. Firebase bağlantısını kontrol edin.'},502);}
    }
    if(path[0]==='catalog'&&request.method==='GET'){
      const query=new URL(request.url).searchParams;const kind=query.get('kind')||'news';
      if(!kinds.includes(kind)&&kind!=='headlines')return json({error:'Geçersiz içerik türü.'},400);
      if(path[1]==='detail')return json({row:await sourceDetail(kind,query.get('id')||'')});
      try{return json(await catalog(kind,Math.max(1,Math.min(10000,Number(query.get('page'))||1)),clean(query.get('q'),160),clean(query.get('author'),40)));}
      catch{return json({error:'Haber API’sinden bu sayfa alınamadı. Yerel kayıtlarınız korunuyor; yeniden deneyin.'},502);}
    }
    if(path[0]==='services'&&request.method==='GET'){
      const names=['weather','currencies','pharmacies'];const endpoints=['services/weather/city/istanbul/district/eyupsultan','services/currency/type/formatted','services/pharmacy/city/istanbul/district/eyupsultan'];
      const result=await Promise.allSettled(endpoints.map(readSource));return json(Object.fromEntries(result.map((r,i)=>[names[i],r.status==='fulfilled'?{data:r.value.data,status:'connected'}:{data:null,status:'unavailable'}])));
    }
    if(path[0]==='records'&&path[1]&&request.method==='DELETE'){
      const input=await body(request);const result=await db.prepare("UPDATE records SET status='deleted',updated_at=? WHERE id=? AND updated_at=?").bind(now,path[1],clean(input.updated_at,40)).run();
      if(!result.meta.changes)return json({error:'Kayıt değişmiş olabilir. Listeyi yenileyin.'},409);
      await log('İçerik çöp kutusuna taşındı',path[1]);return json({ok:true});
    }
    if(path[0]==='upstream' && request.method==='GET') {
      if(!env.NOVA_API_KEY) return json({error:'Haber kaynağı anahtarı henüz bağlanmadı.'},503);
      if(path[1]&&!/^\d+$/.test(path[1]))return json({error:'Geçersiz haber.'},400);
      const endpoint=path[1]?`posts/${path[1]}`:'posts/latest/page/1/limit/30';
      const response=await fetch(`https://www.gokturkdergisi.com/api/v2/${env.NOVA_API_KEY}/${endpoint}`,{signal:AbortSignal.timeout(15000)});
      if(!response.ok) return json({error:'Haber kaynağına ulaşılamadı.'},502);
      const value=await response.json() as {data?:unknown}; return json(path[1]?{post:value.data}:{posts:value.data||[]});
    }
    if(path[0]==='records' && (request.method==='POST'||request.method==='PATCH')) {
      const input=await body(request); let id=path[1]||crypto.randomUUID();
      const kind=clean(input.kind,20),title=clean(input.title,180),status=clean(input.status,20);
      if(typeof input.body==='string'&&input.body.length>60000)return json({error:'İçerik metni en fazla 60.000 karakter olabilir.'},400);
      if(!kinds.includes(kind)||!statuses.includes(status)||title.length<3) return json({error:'Tür, başlık veya yayın durumu geçersiz.'},400);
      for(const key of ['image','url']) if(input[key] && new URL(input[key]).protocol!=='https:') return json({error:'Görsel ve bağlantılarda HTTPS kullanın.'},400);
      const values=[kind,title,clean(input.body,60000),clean(input.category,120),clean(input.image,1500),clean(input.url,1500),clean(input.external_id,40)||null,status];
      const placement=kind==='news'?(input.placement||((input.category==='Manşet')?'headline':'feed')):kind;
      if(!['feed','headline','breaking',...kinds].includes(placement))return json({error:'Geçersiz yayın yeri.'},400);
      const metadata:any={};for(const key of ['category_id','author_id','address','phone','rating','date','end_date','label','news_id','action','cta_text','type','district','push_topic','pdf_url','pdf_id','page_urls','edition_date','news_ids','source_name','source_url','verified_at','options'])metadata[key]=clean(String(input.metadata?.[key]??''),key==='options'?2000:key==='source_url'?1500:key==='page_urls'?30000:key==='pdf_url'?1500:key==='address'?400:160);
      const editorialError=editorialMetadata(input.metadata,metadata);if(editorialError)return json({error:editorialError},400);
      if(status==='scheduled'&&(!metadata.scheduled_at||Date.parse(metadata.scheduled_at)<=Date.now()))return json({error:'Planlanan yayın için gelecekte bir tarih seçin.'},400);
      if(['published','scheduled'].includes(status)&&metadata.distribution==='both')return json({error:'TE Bilişim yazma bağlantısı doğrulanmadan iki kanala yayın yapılamaz.'},409);
      if(!districts.includes(metadata.district)||metadata.push_topic&&!pushTopics.includes(metadata.push_topic))return json({error:'Bölge veya bildirim kategorisi geçersiz.'},400);
      if(metadata.pdf_url&&new URL(metadata.pdf_url).protocol!=='https:')return json({error:'PDF bağlantısı HTTPS olmalı.'},400);
      if(metadata.page_urls&&metadata.page_urls.split(/\n/).filter(Boolean).some((url:string)=>new URL(url.trim()).protocol!=='https:'))return json({error:'Sayfa görselleri HTTPS olmalı.'},400);
      if(kind==='event'&&metadata.date&&!validDate(metadata.date))return json({error:'Etkinlik tarihi geçersiz.'},400);
      if(kind==='event'&&metadata.end_date&&(!metadata.date||!validDate(metadata.end_date)||metadata.end_date<=metadata.date))return json({error:'Bitiş başlangıçtan sonra olmalı.'},400);
      if(String(input.metadata?.page_urls||'').length>30000||metadata.page_urls.split(/\n/).filter(Boolean).length>300)return json({error:'En fazla 300 sayfa ve 30.000 karakterlik adres listesi girilebilir.'},400);
      let previous:any=null,hasVotes=false;
      if(kind==='poll'&&request.method==='PATCH'){const old:any=await db.prepare('SELECT metadata FROM records WHERE id=?').bind(id).first();previous=old?JSON.parse(old.metadata||'{}'):null;hasVotes=!!await db.prepare("SELECT id FROM settings WHERE id LIKE ? LIMIT 1").bind('ballot:'+id+':%').first();}
      const invalid=validateCommunity(kind,metadata,previous,hasVotes);if(invalid)return json({error:invalid},400);
      let metadataJson=JSON.stringify(metadata);
      if(kind==='column'&&!metadata.author_id)return json({error:'Köşe yazısı için bir yazar numarası seçin.'},400);
      if(request.method==='POST'&&values[6]){
        const existing=await db.prepare('SELECT id FROM records WHERE kind=? AND external_id=?').bind(kind,values[6]).first<{id:string}>();
        if(existing)return json({error:'Bu kaynak zaten panelde düzenlenmiş. Mevcut kaydı açıp güncelleyin.'},409);
      }
      if(request.method==='POST') await db.prepare('INSERT INTO records (id,kind,title,body,category,image,url,external_id,status,placement,metadata,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(id,...values,placement,metadataJson,now,now).run();
      else {
        const old:any=await db.prepare('SELECT * FROM records WHERE id=?').bind(id).first();
        if(!old||old.updated_at!==input.updated_at)return json({error:'Bu kayıt başka bir işlemde değişti. Listeyi yenileyin.'},409);
        if(status==='scheduled'){const publicVersion=effectiveRecord(old);if(publicVersion.status==='published'){metadata.previous_public=publicVersion;metadataJson=JSON.stringify(metadata);}}
        await saveRevision(db,old,actor);
        const result=await db.prepare('UPDATE records SET kind=?,title=?,body=?,category=?,image=?,url=?,external_id=?,status=?,placement=?,metadata=?,updated_at=? WHERE id=? AND updated_at=?').bind(...values,placement,metadataJson,now,id,clean(input.updated_at,40)).run();
        if(!result.meta.changes) return json({error:'Bu kayıt başka bir işlemde değişti. Listeyi yenileyip tekrar deneyin.'},409);
      }
      await log(request.method==='POST'?'İçerik oluşturuldu':'İçerik güncellendi',title); return json({id});
    }
    if(path[0]==='reports' && path[1] && request.method==='PATCH') {
      const input=await body(request); if(!reportStatuses.includes(input.status)) return json({error:'Geçersiz durum.'},400);
      const result=await db.prepare('UPDATE reports SET status=?,note=?,updated_at=? WHERE id=? AND updated_at=?').bind(input.status,clean(input.note,5000),now,path[1],clean(input.updated_at,40)).run();
      if(!result.meta.changes) return json({error:'Başvuru değişmiş olabilir. Listeyi yenileyin.'},409);
      if(typeof input.public_reply==='string')await db.prepare('INSERT INTO settings (id,value,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at').bind('report-public:'+path[1],JSON.stringify({reply:clean(input.public_reply,3000)}),now).run();
      await log('İhbar durumu güncellendi',path[1]); return json({ok:true});
    }
    if(path[0]==='settings' && request.method==='PUT') {
      const input=await body(request); const output:any={};
      for(const [key,value] of Object.entries(defaults)) output[key]=typeof value==='boolean'?input[key]===true:clean(input[key],key==='tagline'?120:250);
      if(!/^#[0-9a-f]{6}$/i.test(output.accentColor)||!output.appName||!output.welcomeTitle) return json({error:'Marka rengi ve uygulama başlığı gerekli.'},400);
      if(output.websiteUrl && new URL(output.websiteUrl).protocol!=='https:') return json({error:'Web adresi HTTPS olmalı.'},400);
      await db.prepare("INSERT INTO settings (id,value,updated_at) VALUES ('app',?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(JSON.stringify(output),now).run();
      await log('Uygulama ayarları güncellendi','Uygulama'); return json({ok:true});
    }
    if(path[0]==='media' && request.method==='GET') {
      const key=new URL(request.url).searchParams.get('key')||'';
      if(!/^reports\/[a-f0-9-]+\/[0-2]\.(jpg|png|webp)$/.test(key)) return json({error:'Görsel bulunamadı.'},404);
      const file=await env.BUCKET?.get(key); if(!file)return json({error:'Görsel bulunamadı.'},404);
      return new Response(file.body,{headers:{'Content-Type':file.httpMetadata?.contentType||'image/jpeg','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
    }
    return json({error:'İşlem bulunamadı.'},404);
  } catch(error) { console.error('admin request failed',error instanceof Error?error.name:'error'); return json({error:'İşlem tamamlanamadı. Alanları kontrol edip tekrar deneyin.'},400); }
}
export const GET=handle,POST=handle,PATCH=handle,PUT=handle,DELETE=handle;
