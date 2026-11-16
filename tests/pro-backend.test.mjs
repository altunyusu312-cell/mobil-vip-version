import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './control-harness.mjs';
test('Private tracking needs a secret and never exposes internal notes or submitted media',async()=>{
 const h=await harness();try{
 const receipt=await (await h.request('mobile','reports',{method:'POST',body:{title:'Takip testi',description:'Yalnızca editöre gönderilen özel açıklama.',location:'Özel konum'}})).json();
 assert.equal(receipt.tracking_token.length,72);
 assert.equal((await h.request('mobile','report-status',{method:'POST',body:{id:receipt.id}})).status,404);
 assert.equal((await h.request('mobile','report-status',{method:'POST',body:{id:receipt.id,token:crypto.randomUUID()+crypto.randomUUID()}})).status,404);
 let admin=await (await h.request('admin','state',{authorized:true})).json();const row=admin.reports.find(r=>r.id===receipt.id);
 assert.ok(!JSON.stringify(admin).includes(receipt.tracking_token));
 assert.equal((await h.request('admin','reports/'+receipt.id,{method:'PATCH',authorized:true,body:{...row,status:'reviewing',note:'Özel editör notu',public_reply:'Başvurunuzu incelemeye aldık.'}})).status,200);
 const tracked=await (await h.request('mobile','report-status',{method:'POST',body:{id:receipt.id,token:receipt.tracking_token}})).json();
 assert.equal(tracked.status,'reviewing');assert.equal(tracked.reply,'Başvurunuzu incelemeye aldık.');
 for(const word of ['Özel editör','özel açıklama','Özel konum','photos','tracking_token'])assert.ok(!JSON.stringify(tracked).includes(word));
 const batch=await (await h.request('mobile','report-status',{method:'POST',body:{items:[{id:receipt.id,token:receipt.tracking_token},{id:receipt.id,token:'x'}]}})).json();
 assert.equal(batch.reports.length,1);
 assert.equal((await h.request('admin','reports/'+receipt.id,{method:'PATCH',authorized:true,body:{...row,updated_at:'stale',status:'resolved',public_reply:'Yanlış güncelleme'}})).status,409);
 const unchanged=await (await h.request('mobile','report-status',{method:'POST',body:{id:receipt.id,token:receipt.tracking_token}})).json();assert.equal(unchanged.reply,tracked.reply);
 }finally{h.sqlite.close();}
});
test('PDF upload is authenticated and published records control file access',async()=>{
 const h=await harness();try{
 assert.equal((await h.request('admin','magazine-files',{method:'POST',raw:'%PDF-1.4\nexample'})).status,401);
 assert.equal((await h.request('admin','magazine-files',{method:'POST',authorized:true,raw:'invalid'})).status,400);
 const upload=await h.request('admin','magazine-files',{method:'POST',authorized:true,raw:'%PDF-1.4\nexample'});assert.equal(upload.status,201);
 const file=await upload.json();assert.equal((await h.request('mobile','magazines/'+file.id)).status,404);
 const created=await (await h.request('admin','records',{method:'POST',authorized:true,body:{kind:'magazine',title:'Dijital sayı',status:'published',metadata:{pdf_id:file.id,pdf_url:'https://example.test/api/mobile/magazines/'+file.id,district:'Göktürk'}}})).json();
 const response=await h.request('mobile','magazines/'+file.id);assert.equal(response.status,200);assert.equal(response.headers.get('Content-Type'),'application/pdf');assert.equal(response.headers.get('Access-Control-Allow-Origin'),'*');
 const state=await (await h.request('admin','state',{authorized:true})).json(),row=state.records.find(r=>r.id===created.id);
 await h.request('admin','records/'+created.id,{method:'PATCH',authorized:true,body:{...row,status:'archived'}});
 assert.equal((await h.request('mobile','magazines/'+file.id)).status,404);
 }finally{h.sqlite.close();}
});
test('New editorial fields reject invalid region, topic, date and insecure files',async()=>{
 const h=await harness();try{
 const base={title:'Kontrol kaydı',status:'published'};
 for(const body of [
 {...base,kind:'news',metadata:{district:'Bilinmeyen'}},
 {...base,kind:'notification',metadata:{push_topic:'all || bypass'}},
 {...base,kind:'event',metadata:{date:'2026-10-28T12:00',end_date:'2026-10-28T11:00'}},
 {...base,kind:'magazine',metadata:{pdf_url:'http://example.test/a.pdf'}},
 {...base,kind:'magazine',metadata:{page_urls:'javascript:alert(1)'}}]){
 assert.equal((await h.request('admin','records',{method:'POST',authorized:true,body})).status,400);
 }
 }finally{h.sqlite.close();}
});
