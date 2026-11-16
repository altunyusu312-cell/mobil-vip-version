import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './control-harness.mjs';
test('Push requires admin access and configuration; a saved broadcast is submitted only once',async()=>{
  const h=await harness();const originalFetch=globalThis.fetch;
  try{
    assert.equal((await h.request('admin','push',{method:'POST',body:{id:'x'}})).status,401);
    assert.equal((await h.request('admin','push',{method:'POST',authorized:true,body:{id:'x'}})).status,503);
    const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
    const pem=Buffer.from(await crypto.subtle.exportKey('pkcs8',pair.privateKey)).toString('base64');
    h.env.FCM_SERVICE_ACCOUNT=JSON.stringify({project_id:'test-project',client_email:'test@example.test',private_key:'-----BEGIN PRIVATE KEY-----\n'+pem+'\n-----END PRIVATE KEY-----'});
    let sends=0;globalThis.fetch=async(url,options)=>{if(String(url).includes('oauth2'))return Response.json({access_token:'test-token',expires_in:3600});sends++;const payload=JSON.parse(options.body);assert.equal(payload.message.condition,"'gokturk_public' in topics || 'gokturk_breaking' in topics");assert.equal(payload.message.data.action,'news');return Response.json({name:'projects/test-project/messages/1'});};
    const created=await (await h.request('admin','records',{method:'POST',authorized:true,body:{kind:'notification',title:'Yeni haber',body:'Göktürk haberleri',status:'published',metadata:{action:'news',news_id:'123'}}})).json();
    const state=await (await h.request('admin','state',{authorized:true})).json();const row=state.records.find(r=>r.id===created.id);
    const body={id:row.id,updated_at:row.updated_at};
    assert.equal((await h.request('admin','push',{method:'POST',authorized:true,body})).status,200);
    assert.equal((await h.request('admin','push',{method:'POST',authorized:true,body})).status,409);
    assert.equal(sends,1);
  }finally{globalThis.fetch=originalFetch;h.sqlite.close();}
});
