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


test('Changing in-app notices preserves current analytics choice and cannot upgrade legacy analytics consent',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');const start=html.indexOf('function setInAppNotificationPreference('),end=html.indexOf('function acceptAllConsent(',start);let stored=null;const calls=[];const context=vm.createContext({getStoredConsent:()=>stored,saveConsent:(...args)=>calls.push(args)});vm.runInContext(html.slice(start,end),context);
 stored={version:'1.0',analytics:true};context.setInAppNotificationPreference(true);assert.deepEqual(calls.pop(),[false,true]);
 stored={version:'3.0',analytics:false};context.setInAppNotificationPreference(true);assert.deepEqual(calls.pop(),[false,true]);
 stored={version:'3.0',analytics:true};context.setInAppNotificationPreference(false);assert.deepEqual(calls.pop(),[true,false]);
 stored=null;context.setInAppNotificationPreference(false);assert.deepEqual(calls.pop(),[false,false]);
});
