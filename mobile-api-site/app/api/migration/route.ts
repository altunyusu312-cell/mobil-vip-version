import {env as bindings} from 'cloudflare:workers';
import {migrationTables,targetOrigin,fingerprint,validFileKey} from '../../../lib/migration-format';
const env:any=bindings;
export const dynamic='force-dynamic';
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function target(body:unknown){
  const response=await fetch(targetOrigin+'/api/migration',{method:'POST',headers:{'Authorization':'Bearer '+env.MIGRATION_SECRET,'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'manual',signal:AbortSignal.timeout(55000)});
  if(!response.ok)throw Error('Target rejected transfer: '+response.status);
  return response.json() as Promise<any>;
}
async function files(){let cursor:string|undefined;const result:any[]=[];do{const page=await env.BUCKET.list({limit:1000,cursor});for(const object of page.objects){if(!validFileKey(object.key))throw Error('Unsupported object key');result.push({key:object.key,size:object.size});}cursor=page.truncated?page.cursor:undefined;}while(cursor);return result.sort((a,b)=>a.key.localeCompare(b.key));}
async function manifest(){const tables:any={};for(const table of Object.keys(migrationTables)){const rows=await env.DB.prepare('SELECT * FROM '+table+' ORDER BY id').all();tables[table]=await fingerprint(table,rows.results);}return {tables,files:await files()};}
export async function POST(request:Request){
  if(!env.MIGRATION_SECRET||Date.now()>Number(env.MIGRATION_EXPIRES)||request.headers.get('authorization')!=='Bearer '+env.MIGRATION_SECRET)return json({error:'Unauthorized'},401);
  try{
    const text=await request.text();if(text.length>2000)return json({error:'Too large'},413);const input=JSON.parse(text);
    const setting=await env.DB.prepare("SELECT value FROM settings WHERE id='hosting-migration'").first();
    const state=setting?JSON.parse(setting.value):{};
    if(state.mode==='forward'&&input.action!=='manifest')return json({error:'Migration already complete'},409);
    if(input.action==='manifest')return json(await manifest());
    if(input.action==='diagnostic'){
      const response=await fetch(targetOrigin+'/api/migration',{method:'POST',headers:{Authorization:'Bearer '+env.MIGRATION_SECRET,'Content-Type':'application/json'},body:JSON.stringify({action:'status'}),redirect:'manual',signal:AbortSignal.timeout(55000)});
      return json({targetStatus:response.status,targetMessage:(await response.json().catch(()=>({error:'not-json'}))).error||'ok',configured:Object.fromEntries(['ADMIN_SERVICE_KEY','STUDIO_SERVICE_KEY','NOVA_API_KEY','FCM_SERVICE_ACCOUNT'].map(k=>[k,!!env[k]]))});
    }
    if(input.action==='freeze'||input.action==='resume'){
      const value=input.action==='freeze'?{mode:'freeze',until:Date.now()+600000}:{mode:'normal'};
      await env.DB.prepare("INSERT INTO settings (id,value,updated_at) VALUES ('hosting-migration',?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,updated_at=excluded.updated_at").bind(JSON.stringify(value),new Date().toISOString()).run();return json({ok:true,mode:value.mode});
    }
    if(input.action==='config'){
      const config:any={};for(const key of ['ADMIN_SERVICE_KEY','STUDIO_SERVICE_KEY','NOVA_API_KEY','FCM_SERVICE_ACCOUNT','ADMIN_VERCEL_ORIGIN'])if(env[key])config[key]=env[key];
      return json(await target({action:'config',config}));
    }
    if(input.action==='rows'){
      const table=input.table;if(!Object.hasOwn(migrationTables,table)||!Number.isInteger(input.offset)||input.offset<0)return json({error:'Invalid table'},400);
      const rows=await env.DB.prepare('SELECT * FROM '+table+" WHERE id != 'hosting-migration' ORDER BY id LIMIT 10 OFFSET ?").bind(input.offset).all();
      const result=await target({action:'rows',table,rows:rows.results});return json({...result,next:input.offset+rows.results.length,done:rows.results.length<10});
    }
    if(input.action==='file'){
      if(!validFileKey(input.key))return json({error:'Invalid key'},400);const file=await env.BUCKET.get(input.key);if(!file)return json({error:'Missing file'},404);
      const data=new Uint8Array(await file.arrayBuffer());if(data.length>22000000)throw Error('File too large');
      const sha256=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');
      const parts=Math.ceil(data.length/1000000);
      for(let i=0;i<parts;i++){
        const result=await fetch(targetOrigin+'/api/migration?key='+encodeURIComponent(input.key)+'&part='+i,{method:'PUT',headers:{Authorization:'Bearer '+env.MIGRATION_SECRET,'Content-Type':'application/octet-stream'},body:data.slice(i*1000000,(i+1)*1000000),redirect:'manual',signal:AbortSignal.timeout(55000)});
        if(!result.ok)throw Error('File chunk rejected');
      }
      return json(await target({action:'file-complete',key:input.key,parts,size:data.length,sha256,contentType:file.httpMetadata?.contentType||'application/octet-stream'}));
    }
    if(input.action==='commit'){
      if(state.mode!=='freeze'||state.until<Date.now())return json({error:'Freeze required'},409);
      const result=await target({action:'activate',manifest:await manifest()});if(!result.ok)throw Error('Target not verified');
      await env.DB.prepare("UPDATE settings SET value=?,updated_at=? WHERE id='hosting-migration'").bind(JSON.stringify({mode:'forward',at:new Date().toISOString(),target:targetOrigin}),new Date().toISOString()).run();return json({ok:true,target:targetOrigin,verified:result.verified});
    }
    return json({error:'Unknown action'},400);
  }catch(error:any){const status=String(error?.message||'').match(/^Target rejected transfer: (\d+)$/)?.[1];return json({error:'Transfer failed; source records preserved.',targetStatus:status?Number(status):null},503);}
}
