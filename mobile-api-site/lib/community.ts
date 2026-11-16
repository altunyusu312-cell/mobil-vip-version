import {clean} from './control-defaults';
import {digest,bytes,validDate} from './pro';
import {catalog,combined,baseRows} from './catalog';

const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fold=(value:unknown)=>String(value||'').toLocaleLowerCase('tr');
export function validateCommunity(kind:string,m:any,previous?:any,hasVotes=false){
 if(kind==='digest'){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(m.edition_date)||!validDate(m.edition_date+'T12:00'))return 'Özet için geçerli bir yayın günü seçin.';
  if(m.news_ids&&!/^\d{1,16}(\s*,\s*\d{1,16}){0,9}$/.test(m.news_ids))return 'En fazla 10 haber numarasını virgülle ayırın.';
 }
 if(kind==='notice'){
  if(!m.source_name||!/^https:\/\//.test(m.source_url)||!validDate(m.verified_at)||!validDate(m.end_date))return 'Duyuruda kaynak adı, HTTPS kaynak adresi, doğrulama ve bitiş zamanı gerekli.';
  if(m.end_date<=m.verified_at)return 'Duyuru bitişi doğrulama zamanından sonra olmalı.';
 }
 if(kind==='poll'){
  let options:any;try{options=JSON.parse(m.options);}catch{return 'Anket seçenekleri geçersiz.';}
  if(!Array.isArray(options)||options.length<2||options.length>6||options.some(o=>typeof o!=='string'||o.trim().length<1||o.length>120)||new Set(options.map((o:string)=>fold(o.trim()))).size!==options.length)return 'Birbirinden farklı 2–6 seçenek yazın (en fazla 120 karakter).';
  if(!validDate(m.end_date))return 'Anket kapanış tarihi gerekli.';
  if(hasVotes&&previous?.options!==m.options)return 'Oy kullanılan ankette seçenekler değiştirilemez. Yeni anket oluşturun.';
 }
 return '';
}
async function limited(db:any,env:any,request:Request,prefix:string,max:number){
 const hour=Math.floor(Date.now()/3600000),id=await digest(prefix+':'+env.ADMIN_SERVICE_KEY+':'+hour+':'+(request.headers.get('cf-connecting-ip')||'unknown'));
 const result=await db.prepare('INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind(id,Date.now()+7200000).first();
 await db.prepare('DELETE FROM limits WHERE expires<?').bind(Date.now()).run();return result.count<=max;
}
async function input(request:Request){return JSON.parse(new TextDecoder().decode(await bytes(request,12000)));}
export async function communityMobile(request:Request,path:string[],env:any):Promise<Response|null>{
 const db=env.DB;
 if(path[0]==='discover'&&request.method==='GET'){
  const p=new URL(request.url).searchParams,kind=p.get('kind')||'news',q=clean(p.get('q'),100),page=Math.max(1,Math.min(100,Number(p.get('page'))||1));
  if(!['news','magazine','author','venue'].includes(kind)||q.length<2)return json({error:'En az iki karakter ve geçerli içerik türü gerekli.'},400);
  if(!await limited(db,env,request,'discover',240))return json({error:'Biraz sonra yeniden deneyin.'},429);
  const from=clean(p.get('from'),10),to=clean(p.get('to'),10),district=clean(p.get('district'),40);
  if((from&&!validDate(from+'T00:00'))||(to&&!validDate(to+'T00:00'))||(from&&to&&from>to)||!['','Göktürk','Kemerburgaz','Eyüpsultan'].includes(district))return json({error:'Tarih veya bölge filtresi geçersiz.'},400);
  const stored=await db.prepare('SELECT * FROM records WHERE kind=?').bind(kind).all();
  let upstream:any={rows:[],meta:{has_more:false}},partial=false;
  try{upstream=await catalog(kind,page,q);}catch{partial=true;}
  const overrides=combined(baseRows(kind),stored.results,kind),hidden=new Set(overrides.filter((r:any)=>r.status!=='published').map((r:any)=>r.external_id).filter(Boolean));
  const source=(upstream.rows||[]).filter((r:any)=>!hidden.has(r.external_id));
  const rows=combined(source,overrides,kind).filter((r:any)=>{
   if(r.status!=='published'||!fold(r.title+' '+r.body).includes(fold(q)))return false;
   const day=String(r.created_at||'').slice(0,10),region=r.metadata?.district||'';
   if(['news','magazine'].includes(kind)&&((from&&day<from)||(to&&day>to)))return false;
   if(district&&(region?region!==district:!fold(r.title+' '+r.body).includes(fold(district))))return false;
   return true;
  }).map((r:any)=>({...r,body:String(r.body||'').slice(0,1000),_source:undefined}));
  return json({rows,page,has_more:!!upstream.meta?.has_more,partial});
 }
 if(path[0]==='polls'){
  const id=clean(path[1],100);if(!/^[a-f0-9-]{36}$/.test(id))return json({error:'Anket bulunamadı.'},404);
  const row:any=await db.prepare("SELECT * FROM records WHERE id=? AND kind='poll' AND status='published'").bind(id).first();if(!row)return json({error:'Anket bulunamadı.'},404);
  const m=JSON.parse(row.metadata),options=JSON.parse(m.options||'[]'),closed=new Date(m.end_date+'+03:00').getTime()<=Date.now();
  if(request.method==='POST'){
   try{
    const value=await input(request);
    if(closed)return json({error:'Bu anket sona erdi.'},409);
    if(!Number.isInteger(value.option)||value.option<0||value.option>=options.length||!/^[a-f0-9-]{36}$/.test(value.ballot_key||''))return json({error:'Geçerli bir seçenek seçin.'},400);
    if(!await limited(db,env,request,'poll',30))return json({error:'Çok sık oy isteği. Daha sonra deneyin.'},429);
    const key='ballot:'+id+':'+await digest(env.ADMIN_SERVICE_KEY+':'+id+':'+value.ballot_key);
    const claim=await db.prepare('INSERT INTO settings (id,value,updated_at) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING').bind(key,String(value.option),new Date().toISOString()).run();
    if(!claim.meta.changes)return json({error:'Bu cihazdan bu ankete oy kullanılmış.'},409);
   }catch{return json({error:'Oy kaydedilemedi.'},400);}
  }else if(request.method!=='GET')return json({error:'Geçersiz işlem.'},405);
  const result=await db.prepare("SELECT value,COUNT(*) AS count FROM settings WHERE id LIKE ? GROUP BY value").bind('ballot:'+id+':%').all();
  const counts=options.map((_:any,i:number)=>Number(result.results.find((r:any)=>r.value===String(i))?.count||0));
  return json({id,options,counts,total:counts.reduce((a:number,b:number)=>a+b,0),closed});
 }
 if(path[0]==='metrics'&&request.method==='POST'){
  try{
   const value=await input(request),event=clean(value.event,20),article=String(value.article||'');
   if(value.consent!==true||value.consent_version!=='3.0'||!['view','save','share'].includes(event)||!/^\d{1,16}$/.test(article)||!/^[a-f0-9-]{36}$/.test(value.client_key||''))return json({error:'Ölçüm izni veya olay geçersiz.'},400);
   if(!await limited(db,env,request,'metrics',300))return json({error:'İstek sınırı.'},429);
   const day=new Date(Date.now()+10800000).toISOString().slice(0,10),dedupe=await digest('metric:'+env.ADMIN_SERVICE_KEY+':'+day+':'+event+':'+article+':'+value.client_key);
   const claim=await db.prepare('INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind(dedupe,Date.now()+172800000).first();
   if(claim.count===1){const key='metric:'+day+':'+event+':'+article;await db.prepare('INSERT INTO settings (id,value,updated_at) VALUES (?,\'1\',?) ON CONFLICT(id) DO UPDATE SET value=CAST(CAST(value AS INTEGER)+1 AS TEXT),updated_at=excluded.updated_at').bind(key,new Date().toISOString()).run();}
   const before=new Date(Date.now()-90*86400000).toISOString().slice(0,10);await db.prepare("DELETE FROM settings WHERE id LIKE 'metric:%' AND substr(id,8,10)<?").bind(before).run();
   return json({ok:true});
  }catch{return json({error:'Ölçüm alınamadı.'},400);}
 }
 return null;
}
export async function communityStats(db:any){
 const before=new Date(Date.now()-29*86400000+10800000).toISOString().slice(0,10);
 const rows=await db.prepare("SELECT id,value FROM settings WHERE id LIKE 'metric:%' AND substr(id,8,10)>=? ORDER BY id").bind(before).all();
 const totals:any={view:0,save:0,share:0},articles=new Map<string,any>(),days=new Map<string,any>();
 for(const row of rows.results){const [,day,event,id]=row.id.split(':');if(!(event in totals))continue;const count=Number(row.value)||0;totals[event]+=count;const a=articles.get(id)||{id,view:0,save:0,share:0};a[event]+=count;articles.set(id,a);const d=days.get(day)||{day,view:0,save:0,share:0};d[event]+=count;days.set(day,d);}
 const records=await db.prepare("SELECT id,external_id,title,kind FROM records WHERE kind IN ('news','magazine') AND status='published'").all();
 for(const a of articles.values()){const record=records.results.find((r:any)=>String(r.external_id)===a.id||String(8000000000000+parseInt(r.id.slice(0,8),16))===a.id);a.title=record?.title||'Haber #'+a.id;}
 const polls=await db.prepare("SELECT id,title,metadata,status FROM records WHERE kind='poll' AND status!='deleted'").all();
 const ballots=await db.prepare("SELECT substr(id,8,36) AS poll_id,value,COUNT(*) AS count FROM settings WHERE id LIKE 'ballot:%' GROUP BY substr(id,8,36),value").all();
 return {since:before,totals,articles:[...articles.values()].sort((a,b)=>b.view-a.view).slice(0,50),days:[...days.values()],polls:polls.results.map((r:any)=>{const m=JSON.parse(r.metadata||'{}');return {id:r.id,title:r.title,status:r.status,options:JSON.parse(m.options||'[]').map((label:string,i:number)=>({label,count:Number(ballots.results.find((b:any)=>b.poll_id===r.id&&b.value===String(i))?.count||0)}))};})};
}
