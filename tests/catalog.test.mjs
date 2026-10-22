import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './control-harness.mjs';
test('API catalog supports later pages without leaking metadata URLs; all legacy content is manageable',async()=>{
  const h=await harness();h.env.NOVA_API_KEY='test-source-secret';const original=globalThis.fetch;
  globalThis.fetch=async url=>{const page=Number(String(url).match(/page\/(\d+)/)?.[1]||1);return Response.json({data:Array.from({length:25},(_,i)=>({id:(page-1)*25+i+1,name:'API haberi '+((page-1)*25+i+1),content:'Tam haber metni',categories:{7:'Göktürk'},image:{original:'https://example.test/cover.png'}})),meta:{total:50,has_more:page===1,path:'https://source.example/test-source-secret'}});};
  const call=async(path,options={})=>{const response=await h.request('admin',path,{authorized:true,...options});return {status:response.status,value:await response.json()};};
  try{
    const page=await call('catalog?kind=news&page=2');assert.equal(page.status,200);assert.equal(page.value.rows[0].external_id,'26');assert.equal(page.value.meta.has_more,false);assert.ok(!JSON.stringify(page.value).includes('test-source-secret'));
    assert.equal((await call('catalog?kind=invalid')).status,400);
    const source=page.value.rows[0];delete source.id;
    const created=await call('records',{method:'POST',body:{...source,status:'published',placement:'headline'}});assert.equal(created.status,200);
    assert.equal((await call('records',{method:'POST',body:source})).status,409);
    let state=(await call('state')).value;let row=state.records.find(r=>r.id===created.value.id);
    assert.equal(row.placement,'headline');assert.ok(state.records.some(r=>r.kind==='venue'&&r._source));assert.ok(state.records.some(r=>r.kind==='story'));
    const removed=await call('records/'+row.id,{method:'DELETE',body:{updated_at:row.updated_at}});assert.equal(removed.status,200);
    let response=await h.request('mobile','bootstrap?v=2');let publicRows=(await response.json()).records;let tombstone=publicRows.find(r=>r.external_id==='26');assert.equal(tombstone.status,'deleted');assert.ok(!('body' in tombstone));
    row=(await call('state')).value.records.find(r=>r.id===row.id);await call('records/'+row.id,{method:'PATCH',body:{...row,status:'published'}});
    response=await h.request('mobile','bootstrap?v=2');assert.equal((await response.json()).records.find(r=>r.external_id==='26').title,'API haberi 26');
    const venue=state.records.find(r=>r.kind==='venue'&&r._source);const virtual={...venue,status:'deleted'};delete virtual.id;
    assert.equal((await call('records',{method:'POST',body:virtual})).status,200);
    response=await h.request('mobile','bootstrap?v=2');publicRows=(await response.json()).records;assert.equal(publicRows.filter(r=>r.kind==='venue'&&r.external_id===venue.external_id).length,1);assert.equal(publicRows.find(r=>r.kind==='venue'&&r.external_id===venue.external_id).status,'deleted');
    assert.equal((await call('records',{method:'POST',body:{kind:'column',title:'Yazarsız yazı',status:'published',body:'Yazı metni'}})).status,400);
  }finally{globalThis.fetch=original;h.sqlite.close();}
});
