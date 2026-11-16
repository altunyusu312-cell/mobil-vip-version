export const sourceOrigin='https://gokturk-mobil-api.blithemole256.chatgpt.site';
export const targetOrigin='https://gokturk-app.vercel.app';
export const migrationTables={
  records:['id','kind','title','body','category','image','url','external_id','status','updated_at','created_at','placement','metadata'],
  reports:['id','title','category','location','description','photos','status','note','created_at','updated_at'],
  settings:['id','value','updated_at'],audit:['id','actor','action','target','created_at'],limits:['id','count','expires']
};
export function transferRow(row:any){return Object.fromEntries(Object.entries(row).map(([k,v])=>[k,typeof v==='string'?v.replaceAll(sourceOrigin,targetOrigin):v]));}
export async function fingerprint(table:string,rows:any[]){
  const fields=migrationTables[table as keyof typeof migrationTables];if(!fields)throw Error('Invalid table');
  const text=JSON.stringify(rows.filter(r=>!(table==='settings'&&r.id==='hosting-migration')).map(transferRow).map(row=>fields.map(k=>row[k]??null)));
  return {count:rows.filter(r=>!(table==='settings'&&r.id==='hosting-migration')).length,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('')};
}
export function validFileKey(key:string){return /^(?:reports\/(?:feedback-)?[a-f0-9-]{36}\/\d+\.(?:jpg|png|webp)|editorial\/[a-f0-9-]{36}\.(?:jpg|png|webp)|magazines\/[a-f0-9-]{36}\.pdf)$/.test(key);}
