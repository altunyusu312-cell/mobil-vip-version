import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
test('Read analytics requires explicit permission and stops after consent is revoked',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const start=html.indexOf('trackHit(postId) {');
  const end=html.indexOf('\n    };',start);
  let consent=null;const requests=[];
  const context=vm.createContext({getStoredConsent:()=>consent,NOVA_CONFIG:{host:'https://example.test'},fetch:(...args)=>{requests.push(args);return Promise.resolve();},encodeURIComponent});
  const api=vm.runInContext('({'+html.slice(start,end)+'})',context);
  api.trackHit(123);assert.equal(requests.length,0);
  consent={analytics:false};api.trackHit(123);assert.equal(requests.length,0);
  consent={analytics:true};api.trackHit(123);assert.equal(requests.length,1);
  consent={analytics:false};api.trackHit(123);assert.equal(requests.length,1);
});
