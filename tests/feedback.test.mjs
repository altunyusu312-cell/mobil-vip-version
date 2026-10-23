import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './control-harness.mjs';
test('Feedback is saved privately, validated and managed in the admin inbox',async()=>{
  const h=await harness();
  const body={title:'Arama önerisi',category:'Öneri',description:'Arama sonuçlarında tarih filtresi görmek istiyorum.'};
  const invalid=await h.request('mobile','feedback',{method:'POST',body:{...body,description:'kısa'}});assert.equal(invalid.status,400);
  const response=await h.request('mobile','feedback',{method:'POST',body});assert.equal(response.status,201);
  const receipt=await response.json();assert.ok(receipt.id.startsWith('feedback-'));
  assert.equal((await h.request('admin','state')).status,401);
  const state=await (await h.request('admin','state',{authorized:true})).json();const row=state.reports.find(r=>r.id===receipt.id);assert.equal(row.description,body.description);
  const publicData=await (await h.request('mobile','bootstrap?v=2')).json();assert.ok(!JSON.stringify(publicData).includes(body.description));
  h.sqlite.close();
});
