import { env } from 'cloudflare:workers';
import { defaults,clean } from '../../../../lib/control-defaults';
import {combined,baseRows} from '../../../../lib/catalog';
export const dynamic='force-dynamic';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','X-Content-Type-Options':'nosniff'};
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{...cors,'Cache-Control':'no-store'}});
export async function OPTIONS(){return new Response(null,{status:204,headers:cors});}
async function limitedJson(request:Request) {
  const reader=request.body?.getReader(); if(!reader)throw new Error('empty');
  const parts:Uint8Array[]=[];let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>2300000){await reader.cancel();throw new Error('large');}parts.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const part of parts){bytes.set(part,offset);offset+=part.length;}return JSON.parse(new TextDecoder().decode(bytes));
}
async function handle(request:Request,context:{params:Promise<{path:string[]}>}) {
  if(env.GATEWAY_MODE!=='true'||!env.DB)return json({error:'Endpoint bulunamadı.'},404);
  const db=env.DB;const {path}=await context.params;
  const settings=await db.prepare("SELECT value FROM settings WHERE id='app'").first<{value:string}>();
  const config={...defaults,...(settings?JSON.parse(settings.value):{})};
  if(path[0]==='bootstrap'&&request.method==='GET'){
    const records=await db.prepare("SELECT * FROM records ORDER BY updated_at DESC").all();
    const modern=new URL(request.url).searchParams.get('v')==='2';
    const rows=combined(modern?baseRows():[],records.results);
    return json({settings:config,records:rows.filter((r:any)=>r.status!=='draft'||r.external_id).map((r:any)=>r.status!=='published'?{id:r.id,kind:r.kind,status:modern?r.status:'archived',external_id:r.external_id}:r),revision:rows.map((r:any)=>r.updated_at).sort().at(-1)||''});
  }
  const feedback=path[0]==='feedback';
  if((path[0]!=='reports'&&!feedback)||request.method!=='POST')return json({error:'Endpoint bulunamadı.'},404);
  if(!feedback&&!config.reportEnabled)return json({error:'İhbar alımı geçici olarak kapalı.'},403);
  try {
    const input=await limitedJson(request);
    if(feedback){if(!['Öneri','Şikâyet','Hata bildirimi'].includes(input.category))return json({error:'Başvuru türünü seçin.'},400);input.location='';input.photos=[];}
    const title=clean(input.title,180),description=clean(input.description,10000),category=clean(input.category,100)||'Genel',location=clean(input.location,400);
    if(title.length<3||description.length<20)return json({error:'Başlık ve en az 20 karakterlik bir açıklama yazın.'},400);
    const window=Math.floor(Date.now()/3600000);const ip=request.headers.get('cf-connecting-ip')||'unknown';
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${env.ADMIN_SERVICE_KEY}:${window}:${ip}`));
    const hash=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
    const limit=await db.prepare('INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind(hash,Date.now()+7200000).first<{count:number}>();
    if((limit?.count||0)>10)return json({error:'Çok sık başvuru gönderildi. Lütfen daha sonra deneyin.'},429);
    await db.prepare('DELETE FROM limits WHERE expires<?').bind(Date.now()).run();
    const photos=Array.isArray(input.photos)?input.photos:[];if(photos.length>3)return json({error:'En fazla üç görsel eklenebilir.'},400);
    const validated=photos.map((photo:unknown)=>{
      if(typeof photo!=='string'||photo.length>700000)throw new Error('invalid photo');
      const match=/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(photo);if(!match)throw new Error('invalid photo');
      const bytes=Uint8Array.from(atob(match[2]),char=>char.charCodeAt(0));const type=match[1];
      if(type==='jpeg' && !(bytes[0]===255&&bytes[1]===216&&bytes[2]===255))throw new Error('invalid photo');
      if(type==='png' && !(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71))throw new Error('invalid photo');
      if(type==='webp' && !(new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP'))throw new Error('invalid photo');
      return {bytes,type};
    });
    const id=(feedback?'feedback-':'')+crypto.randomUUID(),now=new Date().toISOString(),keys:string[]=[];
    try {
      for(let i=0;i<validated.length;i++){if(!env.BUCKET)throw new Error('storage missing');const {bytes,type}=validated[i];const key=`reports/${id}/${i}.${type==='jpeg'?'jpg':type}`;await env.BUCKET.put(key,bytes,{httpMetadata:{contentType:`image/${type}`}});keys.push(key);}
      await db.prepare('INSERT INTO reports (id,title,category,location,description,photos,status,note,created_at,updated_at) VALUES (?,?,?,?,?,?,\'new\',\'\',?,?)').bind(id,title,category,location,description,JSON.stringify(keys),now,now).run();
    }catch(error){if(keys.length)await env.BUCKET?.delete(keys);throw error;}
    return json({id,status:'received'},201);
  }catch{return json({error:'Başvuru kaydedilemedi. Metni ve görselleri kontrol edip yeniden deneyin.'},400);}
}
export const GET=handle,POST=handle;
