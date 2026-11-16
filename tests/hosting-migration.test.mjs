import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './control-harness.mjs';
import {d1Adapter} from '../vercel-mobile/lib/database.mjs';
test('Vercel database adapter preserves publishing, tracking privacy, atomic claims and migration freeze',async()=>{
  const h=await harness({source:'mobile-api-site',adapterFactory(sqlite){return d1Adapter({async execute({sql,args=[]}){
    const statement=sqlite.prepare(sql);let rows=[],rowsAffected=0;
    if(statement.columns().length){rows=statement.all(...args);rowsAffected=sqlite.prepare('SELECT changes() AS n').get().n;}else rowsAffected=Number(statement.run(...args).changes);
    return {rows,rowsAffected};
  }});}});
  const call=async(kind,path,options={})=>{const r=await h.request(kind,path,options);return {status:r.status,body:await r.json()};};
  try{
    assert.equal((await call('admin','state')).status,401);
    const created=await call('admin','records',{authorized:true,method:'POST',body:{kind:'news',title:'Taşıma uyumluluğu testi',body:'Yalnızca yerel test içeriğidir.',status:'published',placement:'headline'}});
    assert.equal(created.status,200);
    assert.ok((await call('mobile','bootstrap?v=2')).body.records.some(r=>r.id===created.body.id));
    const report=await call('mobile','feedback',{method:'POST',body:{title:'Yerel taşıma testi',description:'Takip anahtarının taşınma uyumluluğunu doğrulayan test başvurusu.',category:'Öneri',location:'',photos:[]}});
    assert.equal(report.status,201);assert.ok(report.body.tracking_token);
    assert.equal((await call('mobile','report-status',{method:'POST',body:{id:report.body.id,token:report.body.tracking_token}})).status,200);
    assert.equal((await call('mobile','report-status',{method:'POST',body:{id:report.body.id,token:'a'.repeat(72)}})).status,404);
    assert.equal((await h.env.DB.prepare('INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind('atomic',Date.now()+10000).first()).count,1);
    assert.equal((await h.env.DB.prepare('INSERT INTO limits (id,count,expires) VALUES (?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count').bind('atomic',Date.now()+10000).first()).count,2);
    h.sqlite.prepare('INSERT INTO settings VALUES (?,?,?)').run('hosting-migration',JSON.stringify({mode:'freeze',until:Date.now()+60000}),new Date().toISOString());
    assert.equal((await call('mobile','bootstrap')).status,503);
    assert.equal((await call('admin','state',{authorized:true})).status,503);
    h.env.VERCEL_RUNTIME='true';assert.equal((await call('mobile','bootstrap')).status,200);
  }finally{h.sqlite.close();}
});
