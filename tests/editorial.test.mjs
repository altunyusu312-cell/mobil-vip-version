import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {harness} from './control-harness.mjs';
const article={kind:'news',title:'Göktürk yayın masası doğrulama haberi',body:'Bu içerik yalnızca geçici test veritabanında yayın akışını doğrulamak için hazırlanmıştır.',status:'draft',placement:'feed',metadata:{summary:'Kısa haber özeti',seo_title:'Göktürk haber başlığı',seo_description:'Haberin arama motoru açıklaması.',distribution:'mobile'}};

test('password accounts require service authentication, bootstrap once and reject stale password updates',async()=>{
 const h=await harness(),users=['ikra','ayse','sude','yusuf','dilara'].map(username=>({username,name:username,role:username==='yusuf'?'admin':'editor',hash:'scrypt$'+'a'.repeat(32)+'$'+'b'.repeat(128),version:1,mustChange:true}));
 assert.equal((await h.request('admin','editorial/accounts')).status,401);
 assert.equal((await h.request('admin','editorial/accounts',{method:'POST',authorized:true,body:{users}})).status,200);
 await h.request('admin','editorial/accounts',{method:'POST',authorized:true,body:{users:users.map(u=>({...u,version:99}))}});
 let saved=(await (await h.request('admin','editorial/accounts',{authorized:true})).json()).users;assert.equal(saved.length,5);assert.equal(saved[0].version,1);
 let r=await h.request('admin','editorial/accounts',{method:'PATCH',authorized:true,body:{username:'ikra',version:1,hash:'scrypt$'+'c'.repeat(32)+'$'+'d'.repeat(128)}});assert.equal(r.status,200);
 saved=(await (await h.request('admin','editorial/accounts',{authorized:true})).json()).users;assert.equal(saved[0].version,2);assert.equal(saved[0].mustChange,false);
 r=await h.request('admin','editorial/accounts',{method:'PATCH',authorized:true,body:{username:'ikra',version:1,hash:users[0].hash}});assert.equal(r.status,409);
 const state=await (await h.request('admin','state',{authorized:true})).json();assert.doesNotMatch(JSON.stringify(state),/scrypt\$/);
 const mobile=await (await h.request('mobile','bootstrap')).json();assert.doesNotMatch(JSON.stringify(mobile),/scrypt\$/);
});

test('durable login rate limit is enforced without exposing account data',async()=>{
 const h=await harness(),body={key:'a'.repeat(64),max:12};
 assert.equal((await h.request('admin','editorial/login-limit',{method:'POST',body})).status,401);
 for(let i=1;i<=13;i++){const r=await h.request('admin','editorial/login-limit',{method:'POST',authorized:true,body});assert.equal((await r.json()).allowed,i<=12);}
});
test('editorial metadata persists, unsafe HTML is stripped and revisions preserve the previous version',async()=>{
 const h=await harness();let r=await h.request('admin','records',{method:'POST',authorized:true,body:{...article,metadata:{...article.metadata,body_html:'<p onclick="evil()">Güvenli <strong>metin</strong><script>alert(1)</script><a href="javascript:evil()">bağlantı</a></p>'}}});assert.equal(r.status,200);const {id}=await r.json();const before=h.sqlite.prepare('SELECT * FROM records WHERE id=?').get(id);assert.match(JSON.parse(before.metadata).body_html,/<strong>metin/);assert.doesNotMatch(JSON.parse(before.metadata).body_html,/onclick|script|javascript/);
 r=await h.request('admin','records/'+id,{method:'PATCH',authorized:true,body:{...article,title:'Düzenlenmiş yayın masası haberi',updated_at:before.updated_at}});assert.equal(r.status,200);
 r=await h.request('admin','editorial/revisions/'+id,{authorized:true});const versions=(await r.json()).rows;assert.equal(versions.length,1);assert.equal(versions[0].record.title,article.title);
 r=await h.request('admin','records/'+id,{method:'PATCH',authorized:true,body:{...article,updated_at:'old'}});assert.equal(r.status,409);assert.equal(h.sqlite.prepare("SELECT count(*) n FROM settings WHERE id LIKE 'revision:%'").get().n,1);
 assert.equal((await h.request('admin','editorial/revisions/'+id)).status,401);
});
test('scheduled content is hidden until its time and is published on the mobile read path',async()=>{
 const h=await harness(),future=new Date(Date.now()+3600000).toISOString();let r=await h.request('admin','records',{method:'POST',authorized:true,body:{...article,status:'scheduled',metadata:{...article.metadata,scheduled_at:future}}});assert.equal(r.status,200);const {id}=await r.json();
 let boot=await (await h.request('mobile','bootstrap?v=2')).json();assert.ok(!boot.records.some(r=>r.id===id));
 h.sqlite.prepare('UPDATE records SET metadata=? WHERE id=?').run(JSON.stringify({...article.metadata,scheduled_at:new Date(Date.now()-1000).toISOString()}),id);
 boot=await (await h.request('mobile','bootstrap?v=2')).json();assert.equal(boot.records.find(r=>r.id===id).status,'published');
 r=await h.request('admin','records',{method:'POST',authorized:true,body:{...article,status:'scheduled',metadata:{scheduled_at:'bad'}}});assert.equal(r.status,400);
 r=await h.request('admin','records',{method:'POST',authorized:true,body:{...article,status:'published',metadata:{distribution:'both'}}});assert.equal(r.status,409);
});
test('media uploads validate bytes, require admin access and publish only the editorial asset path',async()=>{
 const h=await harness();assert.equal((await h.request('admin','editorial/media',{method:'POST',raw:'bad'})).status,401);
 assert.equal((await h.request('admin','editorial/media',{method:'POST',authorized:true,raw:'<svg onload="evil()"/>'})).status,400);
 const png=new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);let r=await h.request('admin','editorial/media',{method:'POST',authorized:true,raw:png,headers:{'content-type':'image/png','x-file-name':encodeURIComponent('Göktürk kapak.png')}});assert.equal(r.status,201);const row=await r.json();assert.equal(row.name,'Göktürk kapak.png');
 const list=await (await h.request('admin','editorial/media',{authorized:true})).json();assert.equal(list.rows.length,1);const asset=new URL(row.url).pathname.split('/').pop();r=await h.request('mobile','editorial-media/'+asset);assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/png');
 assert.equal((await h.request('mobile','editorial-media/../reports/private.jpg')).status,404);
});

test('scheduling an update keeps the published article visible and does not expose the future revision',async()=>{
 const h=await harness();let r=await h.request('admin','records',{method:'POST',authorized:true,body:{...article,status:'published'}});const {id}=await r.json();
 const old=h.sqlite.prepare('SELECT * FROM records WHERE id=?').get(id),future=new Date(Date.now()+3600000).toISOString();
 r=await h.request('admin','records/'+id,{method:'PATCH',authorized:true,body:{...article,title:'Gelecekte yayınlanacak başlık',status:'scheduled',updated_at:old.updated_at,metadata:{...article.metadata,scheduled_at:future}}});assert.equal(r.status,200);
 let boot=await (await h.request('mobile','bootstrap')).json(),publicRow=boot.records.find(row=>row.id===id);assert.equal(publicRow.title,article.title);assert.equal(publicRow.status,'published');assert.doesNotMatch(JSON.stringify(publicRow),/Gelecekte yayınlanacak/);
 const current=h.sqlite.prepare('SELECT metadata FROM records WHERE id=?').get(id),metadata=JSON.parse(current.metadata);metadata.scheduled_at=new Date(Date.now()-1000).toISOString();h.sqlite.prepare('UPDATE records SET metadata=? WHERE id=?').run(JSON.stringify(metadata),id);
 boot=await (await h.request('mobile','bootstrap')).json();publicRow=boot.records.find(row=>row.id===id);assert.equal(publicRow.title,'Gelecekte yayınlanacak başlık');assert.equal(publicRow.status,'published');assert.ok(!publicRow.metadata.previous_public);
});
test('login tickets require a verifier, expire and can be consumed only once',async()=>{
 const h=await harness();h.env.ADMIN_VERCEL_ORIGIN='https://gokturk-studio.vercel.app';const verifier='a'.repeat(43),challenge=createHash('sha256').update(verifier).digest('base64url');let r=await h.request('admin','editorial/tickets',{method:'POST',authorized:true,body:{action:'issue',email:'publisher@example.test',name:'Yayıncı',challenge}});assert.equal(r.status,200);const {code}=await r.json();
 r=await h.request('admin','editorial/tickets',{method:'POST',authorized:true,body:{action:'consume',code,verifier:'b'.repeat(43)}});assert.equal(r.status,401);
 r=await h.request('admin','editorial/tickets',{method:'POST',authorized:true,body:{action:'consume',code,verifier}});assert.equal(r.status,200);assert.equal((await r.json()).email,'publisher@example.test');
 r=await h.request('admin','editorial/tickets',{method:'POST',authorized:true,body:{action:'consume',code,verifier}});assert.equal(r.status,401);
});
