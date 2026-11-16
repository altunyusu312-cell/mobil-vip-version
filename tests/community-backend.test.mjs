import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './control-harness.mjs';
const record=(kind,metadata,extra={})=>({kind,title:'Göktürk deneme yayını',body:'Editör tarafından hazırlanmış açıklama.',status:'published',metadata,...extra});
const create=async(h,row)=>{const response=await h.request('admin','records',{authorized:true,method:'POST',body:row});assert.equal(response.status,200,JSON.stringify(await response.clone().json()));return (await response.json()).id;};
test('Poll votes are durable, device-deduplicated, private and options cannot drift after voting',async()=>{
 const h=await harness();try{
 const id=await create(h,record('poll',{options:JSON.stringify(['Park','Kültür']),end_date:'2035-01-01T12:00'}));
 const ballot_key=crypto.randomUUID();const vote=()=>h.request('mobile','polls/'+id,{method:'POST',body:{option:1,ballot_key}});
 assert.equal((await vote()).status,200);assert.equal((await vote()).status,409);
 const result=await(await h.request('mobile','polls/'+id)).json();assert.deepEqual(result.counts,[0,1]);assert.equal(result.total,1);assert.ok(!JSON.stringify(result).includes(ballot_key));
 const stored=h.sqlite.prepare("SELECT id FROM settings WHERE id LIKE 'ballot:%'").get();assert.ok(!stored.id.includes(ballot_key));
 const row=(await(await h.request('admin','state',{authorized:true})).json()).records.find(r=>r.id===id);
 assert.equal((await h.request('admin','records/'+id,{authorized:true,method:'PATCH',body:{...row,metadata:{...row.metadata,options:'["Başka","Seçenek"]'}}})).status,400);
 const edited=await h.request('admin','records/'+id,{authorized:true,method:'PATCH',body:{...row,metadata:{...row.metadata,end_date:'2020-01-01T12:00'}}});assert.equal(edited.status,200);
 assert.equal((await vote()).status,409);
 const state=await(await h.request('admin','state',{authorized:true})).json();assert.ok(!JSON.stringify(state).includes('ballot:'));
 const stats=await(await h.request('admin','statistics',{authorized:true})).json();assert.equal(stats.polls[0].options[1].count,1);
 assert.equal((await h.request('admin','statistics')).status,401);
 }finally{h.sqlite.close();}
});
test('New editorial kinds validate source, expiry, dates and options',async()=>{
 const h=await harness();try{
 for(const row of [record('notice',{source_name:'Kurum'}),record('digest',{edition_date:'2026-02-30'}),record('poll',{options:'["A","a"]',end_date:'2030-01-01T12:00'}),record('poll',{options:'["A","B"]',end_date:'bad'})])assert.equal((await h.request('admin','records',{authorized:true,method:'POST',body:row})).status,400);
 await create(h,record('digest',{edition_date:'2026-10-29',news_ids:'123,456'}));
 await create(h,record('notice',{district:'Göktürk',source_name:'Belediye',source_url:'https://example.test/duyuru',verified_at:'2026-10-29T12:00',end_date:'2026-10-30T12:00'}));
 const bootstrap=await(await h.request('mobile','bootstrap?v=2')).json();assert.ok(bootstrap.records.some(r=>r.kind==='notice'));
 }finally{h.sqlite.close();}
});
test('Metrics require renewed consent, count once per device/day/event and expose only aggregates to admins',async()=>{
 const h=await harness();try{
 const payload={event:'view',article:'42',client_key:crypto.randomUUID(),consent:true,consent_version:'3.0'};
 const send=body=>h.request('mobile','metrics',{method:'POST',body});
 assert.equal((await send({...payload,consent:false})).status,400);assert.equal((await send({...payload,consent_version:'2.0'})).status,400);
 assert.equal((await send(payload)).status,200);assert.equal((await send(payload)).status,200);
 assert.equal((await send({...payload,event:'save'})).status,200);assert.equal((await send({...payload,client_key:crypto.randomUUID()})).status,200);
 const stats=await(await h.request('admin','statistics',{authorized:true})).json();assert.deepEqual(stats.totals,{view:2,save:1,share:0});assert.ok(!JSON.stringify(stats).includes(payload.client_key));
 const all=JSON.stringify(h.sqlite.prepare('SELECT * FROM limits').all());assert.ok(!all.includes(payload.client_key));
 assert.equal((await h.request('mobile','statistics')).status,404);
 }finally{h.sqlite.close();}
});
test('Discovery applies region/date filters, suppresses unpublished records and does not leak credentials',async()=>{
 const h=await harness();try{
 await create(h,record('news',{district:'Göktürk'},{title:'Göktürk özel arama haberi'}));
 await create(h,record('news',{district:'Kemerburgaz'},{title:'Kemerburgaz özel arama haberi'}));
 await create(h,record('news',{district:'Göktürk'},{title:'Göktürk gizli arama haberi',status:'draft'}));
 const response=await h.request('mobile','discover?q=arama&kind=news&district='+encodeURIComponent('Göktürk'));assert.equal(response.status,200);
 const result=await response.json();assert.equal(result.rows.length,1);assert.equal(result.partial,true);assert.ok(!JSON.stringify(result).includes('gizli'));assert.ok(!JSON.stringify(result).includes(h.env.ADMIN_SERVICE_KEY));
 assert.equal((await h.request('mobile','discover?q=arama&from=2026-02-30')).status,400);
 }finally{h.sqlite.close();}
});
test('Correction reports require and retain the related article, and stay private',async()=>{
 const h=await harness();try{
 const body={title:'Düzeltme bildirimi',category:'Haber düzeltme',description:'İlgili haber için yeterince uzun düzeltme açıklaması.'};
 assert.equal((await h.request('mobile','feedback',{method:'POST',body})).status,400);
 const response=await h.request('mobile','feedback',{method:'POST',body:{...body,news_id:'42'}});assert.equal(response.status,201);const receipt=await response.json();assert.ok(receipt.tracking_token);
 const state=await(await h.request('admin','state',{authorized:true})).json();assert.ok(state.reports[0].description.startsWith('İlgili haber #42'));
 const bootstrap=await(await h.request('mobile','bootstrap')).json();assert.ok(!JSON.stringify(bootstrap).includes(body.description));
 }finally{h.sqlite.close();}
});
