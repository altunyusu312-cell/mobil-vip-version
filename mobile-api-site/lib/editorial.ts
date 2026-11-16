import {clean} from './control-defaults';

const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export const editorialFields:Record<string,number>={summary:500,slug:180,seo_title:180,seo_description:320,tags:1000,image_alt:300,image_credit:200,body_html:90000,scheduled_at:40,video_url:1500,gallery_urls:30000,distribution:30};
export function editorialMetadata(input:any,metadata:any){
 for(const [key,max] of Object.entries(editorialFields)){
  if(typeof input?.[key]==='string'&&input[key].length>max)return `${key} alanı izin verilen uzunluğu aşıyor.`;
  metadata[key]=clean(input?.[key],max);
 }
 if(metadata.scheduled_at&&(!Number.isFinite(Date.parse(metadata.scheduled_at))||!/(Z|[+-]\d{2}:\d{2})$/.test(metadata.scheduled_at)))return 'Yayın zamanı saat dilimiyle birlikte geçerli bir tarih olmalı.';
 if(metadata.distribution&&!['mobile','both'].includes(metadata.distribution))return 'Geçersiz yayın kanalı.';
 for(const key of ['video_url'])if(metadata[key])try{if(new URL(metadata[key]).protocol!=='https:')return 'Video adresi HTTPS olmalı.';}catch{return 'Geçerli bir video adresi girin.';}
 if(metadata.gallery_urls){const urls=metadata.gallery_urls.split('\n').filter(Boolean);if(urls.length>60)return 'Bir galeride en fazla 60 görsel olabilir.';for(const url of urls)try{if(new URL(url.trim()).protocol!=='https:')return 'Galeri adresleri HTTPS olmalı.';}catch{return 'Galeri adresi geçersiz.';}}
 metadata.body_html=sanitizeRichText(metadata.body_html);
 return '';
}
const escape=(text:string)=>text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function sanitizeRichText(input:string){
 const allowed=new Set(['p','br','strong','b','em','i','u','h2','h3','blockquote','ul','ol','li','a']);
 return String(input||'').replace(/<(script|style|iframe|object|svg|math)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,'').replace(/<[^>]*>/g,token=>{
  const match=token.match(/^<\s*(\/?)\s*([a-z0-9]+)\b[\s\S]*>$/i);if(!match||!allowed.has(match[2].toLowerCase()))return '';
  const tag=match[2].toLowerCase();if(match[1])return tag==='br'?'':`</${tag}>`;
  if(tag==='a'){const href=token.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find(v=>v!==undefined)||'';try{const u=new URL(href);if(['https:','mailto:','tel:'].includes(u.protocol))return `<a href="${escape(u.href)}" rel="noopener noreferrer">`;}catch{}return '<a>';}
  return `<${tag}>`;
 });
}
export function effectiveRecord(row:any,now=Date.now()):any{
 const r={...row,metadata:typeof row.metadata==='string'?JSON.parse(row.metadata||'{}'):{...row.metadata}};
 if(r.status==='scheduled'){
  const due=r.metadata.scheduled_at&&Date.parse(r.metadata.scheduled_at)<=now;
  if(!due&&r.metadata.previous_public)return effectiveRecord(r.metadata.previous_public,now);
  r.status=due?'published':'draft';
 }
 delete r.metadata.previous_public;
 if(r.status==='review')r.status='draft';
 return r;
}
export async function saveRevision(db:any,row:any,actor:string){
 if(!row)return;
 const id='revision:'+row.id+':'+Date.now()+':'+crypto.randomUUID();
 await db.prepare('INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)').bind(id,JSON.stringify({record:row,actor,saved_at:new Date().toISOString()}),new Date().toISOString()).run();
 const rows=await db.prepare('SELECT id FROM settings WHERE id LIKE ? ORDER BY updated_at DESC LIMIT 100').bind('revision:'+row.id+':%').all();
 for(const old of rows.results.slice(20))await db.prepare('DELETE FROM settings WHERE id=?').bind(old.id).run();
}
export async function editorialAdmin(request:Request,path:string[],env:any,actor:string):Promise<Response|null>{
 if(path[0]!=='editorial')return null;
 const db=env.DB;if(!db)return json({error:'Veritabanı bağlı değil.'},503);
 if(path[1]==='accounts'){
  if(request.method==='GET'){const row=await db.prepare("SELECT value FROM settings WHERE id='studio-accounts'").first();return json({users:row?JSON.parse(row.value):[]});}
  const input:any=await request.json();
  const valid=(u:any)=>u&&/^[a-z]{3,20}$/.test(u.username)&&typeof u.name==='string'&&u.name.length<60&&['admin','editor'].includes(u.role)&&/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/.test(u.hash)&&Number.isInteger(u.version)&&u.version>0&&typeof u.mustChange==='boolean';
  if(request.method==='POST'){
   if(!Array.isArray(input.users)||input.users.length!==5||!input.users.every(valid)||new Set(input.users.map((u:any)=>u.username)).size!==5)return json({error:'Geçersiz hesaplar.'},400);
   await db.prepare("INSERT OR IGNORE INTO settings (id,value,updated_at) VALUES ('studio-accounts',?,?)").bind(JSON.stringify(input.users),new Date().toISOString()).run();return json({ok:true});
  }
  if(request.method==='PATCH'){
   const stored=await db.prepare("SELECT value FROM settings WHERE id='studio-accounts'").first();if(!stored)return json({error:'Hesap bulunamadı.'},404);
   const users=JSON.parse(stored.value),index=users.findIndex((u:any)=>u.username===input.username&&u.version===input.version);
   if(index<0)return json({error:'Hesap değişti. Yeniden giriş yapın.'},409);
   const next={...users[index],hash:input.hash,version:users[index].version+1,mustChange:false};if(!valid(next))return json({error:'Geçersiz hesap.'},400);users[index]=next;
   const result=await db.prepare("UPDATE settings SET value=?,updated_at=? WHERE id='studio-accounts' AND value=?").bind(JSON.stringify(users),new Date().toISOString(),stored.value).run();return result.meta.changes?json({ok:true,version:next.version}):json({error:'Hesap değişti. Yeniden deneyin.'},409);
  }
  return json({error:'İşlem desteklenmiyor.'},405);
 }
 if(path[1]==='login-limit'&&request.method==='POST'){
  const input:any=await request.json();if(!/^[a-f0-9]{64}$/.test(input.key)||![12,60].includes(input.max))return json({error:'Geçersiz istek.'},400);
  const id='studio-login:'+input.key+':'+Math.floor(Date.now()/900000);
  const row=await db.prepare('INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind(id,Date.now()+1800000).first();
  await db.prepare('DELETE FROM limits WHERE expires<?').bind(Date.now()).run();return json({allowed:row.count<=input.max});
 }
 if(path[1]==='status'&&request.method==='GET')return json({media:!!env.BUCKET,revisions:true,scheduling:true,siteRead:!!env.NOVA_API_KEY,siteWrite:false,siteMessage:'Mevcut TE Bilişim bağlantısı haber okuma için kullanılıyor. Haber yazma uçları ve yetkisi doğrulanmadan siteye yayın açılmaz.',authBridge:!!env.ADMIN_VERCEL_ORIGIN});
 if(path[1]==='revisions'&&path[2]&&request.method==='GET'){
  const result=await db.prepare('SELECT id,value FROM settings WHERE id LIKE ? ORDER BY updated_at DESC LIMIT 20').bind('revision:'+path[2]+':%').all();
  return json({rows:result.results.map((r:any)=>({id:r.id,...JSON.parse(r.value)}))});
 }
 if(path[1]==='media'&&request.method==='GET'){
  const result=await db.prepare("SELECT value FROM settings WHERE id LIKE 'editorial-media:%' ORDER BY updated_at DESC LIMIT 200").all();return json({rows:result.results.map((r:any)=>JSON.parse(r.value))});
 }
 if(path[1]==='media'&&request.method==='POST'){
  if(!env.BUCKET)return json({error:'Medya deposu bağlı değil.'},503);
  const max=3500000,length=Number(request.headers.get('content-length'));
  if(length>max)return json({error:'Görsel en fazla 3,5 MB olabilir.'},413);
  const reader=request.body?.getReader();if(!reader)return json({error:'Dosya seçin.'},400);
  const chunks:Uint8Array[]=[];let size=0;
  while(true){const part=await reader.read();if(part.done)break;size+=part.value.byteLength;if(size>max){await reader.cancel();return json({error:'Görsel en fazla 3,5 MB olabilir.'},413);}chunks.push(part.value);}
  const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
  const png=bytes.length>8&&[137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n),jpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255,webp=new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
  if(!png&&!jpeg&&!webp)return json({error:'JPEG, PNG veya WebP görsel seçin.'},400);
  const id=crypto.randomUUID(),extension=png?'png':jpeg?'jpg':'webp',type='image/'+(png?'png':jpeg?'jpeg':'webp'),key='editorial/'+id+'.'+extension;
  const name=clean(request.headers.get('x-file-name')?decodeURIComponent(request.headers.get('x-file-name')!):'',180)||'Görsel';
  await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:type}});
  const row={id,name,key,type,size,created_at:new Date().toISOString(),url:new URL('/api/mobile/editorial-media/'+id+'.'+extension,request.url).href};
  await db.prepare('INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)').bind('editorial-media:'+id,JSON.stringify(row),row.created_at).run();
  return json(row,201);
 }
 if(path[1]==='tickets'&&request.method==='POST'){
  const input=await request.json() as any;
  if(!env.ADMIN_VERCEL_ORIGIN)return json({error:'Vercel giriş adresi yapılandırılmadı.'},503);
  if(input.action==='issue'){
   // The private panel route supplies this identity after its trusted sign-in gate.
   if(!/^[A-Za-z0-9_-]{43}$/.test(input.challenge||'')||!clean(input.email,200).includes('@'))return json({error:'Geçersiz giriş isteği.'},400);
   const code=crypto.randomUUID()+crypto.randomUUID(),ticket={email:clean(input.email,200),name:clean(input.name,150),challenge:input.challenge,expires:Date.now()+120000};
   await db.prepare('INSERT INTO settings (id,value,updated_at) VALUES (?,?,?)').bind('auth-ticket:'+code,JSON.stringify(ticket),new Date().toISOString()).run();
   await db.prepare("DELETE FROM settings WHERE id LIKE 'auth-ticket:%' AND updated_at<?").bind(new Date(Date.now()-300000).toISOString()).run();
   return json({code});
  }
  if(input.action==='consume'){
   if(!/^[a-f0-9-]{72}$/.test(input.code||'')||!/^[-_A-Za-z0-9]{43,128}$/.test(input.verifier||''))return json({error:'Geçersiz giriş kodu.'},400);
   const key='auth-ticket:'+input.code,stored:any=await db.prepare('SELECT value FROM settings WHERE id=?').bind(key).first();
   if(!stored)return json({error:'Giriş kodu kullanılmış veya süresi dolmuş.'},401);
   const ticket=JSON.parse(stored.value);const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input.verifier)));const challenge=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
   if(ticket.expires<Date.now()||challenge!==ticket.challenge)return json({error:'Giriş doğrulanamadı.'},401);
   const removed=await db.prepare('DELETE FROM settings WHERE id=? AND value=?').bind(key,stored.value).run();if(!removed.meta.changes)return json({error:'Giriş kodu kullanılmış.'},401);
   return json({email:ticket.email,name:ticket.name});
  }
  return json({error:'Geçersiz giriş işlemi.'},400);
 }
 return json({error:'Editoryal işlem bulunamadı.'},404);
}
