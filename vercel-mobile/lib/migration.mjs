import {timingSafeEqual,createHash} from 'node:crypto';
import {database,tables,schema} from './database.mjs';
import {readPrivate,writePrivate,readConfig,saveConfig} from './storage.mjs';
import {migrationTables,fingerprint,transferRow,validFileKey} from '../../mobile-api-site/lib/migration-format.ts';
import {handle as api} from './handler.mjs';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
function authorized(request){
  const actual=Buffer.from(request.headers.get('authorization')||''),expected=Buffer.from('Bearer '+(process.env.MIGRATION_SECRET||''));
  return !!process.env.MIGRATION_SECRET&&Date.now()<Number(process.env.MIGRATION_EXPIRES)&&actual.length===expected.length&&timingSafeEqual(actual,expected);
}
async function ready(){try{return (await readConfig()).MIGRATION_READY===true;}catch{return false;}}
async function currentManifest(){
  const db=database(),result={};for(const table of Object.keys(tables)){const rows=await db.execute('SELECT * FROM '+table+' ORDER BY id');result[table]=await fingerprint(table,rows.rows);}
  const file=await readPrivate('system/migration-files.json');return {tables:result,files:file?await new Response(file.stream).json():[]};
}
export async function handle(request){
  if(!authorized(request))return json({error:'Unauthorized'},401);
  let stage='input';
  try{
    const url=new URL(request.url),db=database();
    if(request.method==='PUT'){
      if(await ready())return json({error:'Migration closed'},409);
      const key=url.searchParams.get('key')||'',part=Number(url.searchParams.get('part'));
      if(!validFileKey(key)||!Number.isInteger(part)||part<0||part>24)return json({error:'Invalid file'},400);
      const bytes=Buffer.from(await request.arrayBuffer());if(bytes.length>1000000)return json({error:'Too large'},413);
      await writePrivate('transfer/'+key+'/'+part,bytes);return json({ok:true});
    }
    if(request.method!=='POST')return json({error:'Method not allowed'},405);
    const text=await request.text();if(text.length>3500000)return json({error:'Too large'},413);
    const input=JSON.parse(text);
    stage=input.action;
    if(input.action==='status')return json({ready:await ready(),...await currentManifest()});
    if(input.action==='verify-api'){
      const config=await readConfig(),checks={};
      for(const path of ['mobile/bootstrap?v=2','admin/state','admin/push','admin/editorial/status','admin/catalog?kind=news&page=1']){
        const response=await api(new Request('https://gokturk-app.vercel.app/api/'+path,{headers:path.startsWith('admin/')?{Authorization:'Bearer '+config.ADMIN_SERVICE_KEY}:{}}));
        const data=await response.json();
        checks[path]={status:response.status,records:data.records?.length,rows:data.rows?.length,accounts:undefined,configured:data.configured,siteRead:data.siteRead};
        if(response.status!==200)throw Error('API verification failed');
      }
      const unauthorized=await api(new Request('https://gokturk-app.vercel.app/api/admin/state'));if(unauthorized.status!==401)throw Error('Admin access not protected');
      return json({ok:true,checks,unauthorized:unauthorized.status});
    }
    if(await ready())return json({error:'Migration closed'},409);
    if(input.action==='prepare'){
      await db.batch(schema,'write');return json({ok:true});
    }
    if(input.action==='reset'){
      // Only the newly provisioned, not-yet-live destination can be reset.
      await db.batch(Object.keys(tables).map(t=>'DELETE FROM '+t),'write');return json({ok:true});
    }
    if(input.action==='config'){
      const config={MIGRATION_READY:false};
      for(const key of ['ADMIN_SERVICE_KEY','STUDIO_SERVICE_KEY','NOVA_API_KEY','FCM_SERVICE_ACCOUNT','ADMIN_VERCEL_ORIGIN'])if(typeof input.config?.[key]==='string')config[key]=input.config[key];
      if(!config.ADMIN_SERVICE_KEY||!config.NOVA_API_KEY||!config.FCM_SERVICE_ACCOUNT)throw Error('Incomplete configuration');
      await saveConfig(config);return json({ok:true,keys:Object.keys(config).filter(k=>k!=='MIGRATION_READY')});
    }
    if(input.action==='rows'){
      const fields=tables[input.table];if(!fields||!Array.isArray(input.rows)||input.rows.length>10)return json({error:'Invalid rows'},400);
      const rows=input.rows.filter(r=>!(input.table==='settings'&&r.id==='hosting-migration')).map(transferRow);
      if(rows.some(row=>typeof row.id!=='string'||fields.some(f=>row[f]===undefined)))return json({error:'Invalid record'},400);
      const sql='INSERT INTO '+input.table+' ('+fields.join(',')+') VALUES ('+fields.map(()=>'?').join(',')+') ON CONFLICT(id) DO UPDATE SET '+fields.filter(k=>k!=='id').map(k=>k+'=excluded.'+k).join(',');
      if(rows.length)await db.batch(rows.map(row=>({sql,args:fields.map(k=>row[k])})),'write');return json({ok:true,count:rows.length});
    }
    if(input.action==='file-complete'){
      const {key,parts,size,sha256}=input;
      if(!validFileKey(key)||!Number.isInteger(parts)||parts<1||parts>24||!Number.isInteger(size)||size<1||size>22000000||! /^[a-f0-9]{64}$/.test(sha256))return json({error:'Invalid file'},400);
      const chunks=[];for(let i=0;i<parts;i++){const file=await readPrivate('transfer/'+key+'/'+i);if(!file)throw Error('Missing chunk');chunks.push(Buffer.from(await new Response(file.stream).arrayBuffer()));}
      const bytes=Buffer.concat(chunks);if(bytes.length!==size||createHash('sha256').update(bytes).digest('hex')!==sha256)throw Error('File integrity failed');
      const types=['image/jpeg','image/png','image/webp','application/pdf'];const contentType=types.includes(input.contentType)?input.contentType:'application/octet-stream';
      await writePrivate('files/'+key,bytes,contentType);
      const previous=await readPrivate('system/migration-files.json');const index=previous?await new Response(previous.stream).json():[];
      const next=index.filter(f=>f.key!==key);next.push({key,size,sha256});next.sort((a,b)=>a.key.localeCompare(b.key));
      await writePrivate('system/migration-files.json',JSON.stringify(next),'application/json');return json({ok:true,key,size,sha256});
    }
    if(input.action==='activate'){
      const actual=await currentManifest(),expected=input.manifest;
      if(!expected?.tables||Object.keys(migrationTables).some(t=>actual.tables[t].count!==expected.tables[t]?.count||actual.tables[t].sha256!==expected.tables[t]?.sha256))return json({error:'Database verification failed'},409);
      if(!Array.isArray(expected.files)||expected.files.length!==actual.files.length||expected.files.some(f=>!actual.files.some(a=>a.key===f.key&&a.size===f.size)))return json({error:'File verification failed'},409);
      const config=await readConfig();config.MIGRATION_READY=true;await saveConfig(config);
      await writePrivate('system/migration-proof.json',JSON.stringify({...actual,verifiedAt:new Date().toISOString()}),'application/json');
      return json({ok:true,verified:{tables:actual.tables,files:actual.files.length}});
    }
    return json({error:'Unknown action'},400);
  }catch(error){console.error('migration_operation_failed',{stage,type:error?.constructor?.name});return json({error:'Transfer failed',stage,type:error?.constructor?.name},503);}
}
export default {fetch:handle};
