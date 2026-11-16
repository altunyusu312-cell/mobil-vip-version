import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdir,mkdtemp} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

test('panel enforces session, first-password-change, role, CSRF and internal-account boundaries',async()=>{
 await mkdir('scratch/control-tests',{recursive:true});const run=await mkdtemp('scratch/control-tests/permissions-'),outfile=path.resolve(run,'proxy.mjs');
 await build({entryPoints:['vercel-admin/app/api/admin/[...path]/route.ts'],outfile,bundle:true,format:'esm',platform:'node',plugins:[{name:'session-fixture',setup(b){b.onResolve({filter:/\/lib\/session$/},()=>({path:'session',namespace:'fixture'}));b.onLoad({filter:/.*/,namespace:'fixture'},()=>({contents:'export async function session(){return globalThis.__studioUser;} export async function gateway(path,options){globalThis.__studioForward={path,options};return Response.json({ok:true});}'}));}}]});
 const route=await import(pathToFileURL(outfile).href),origin='https://studio.example.test';const previous=process.env.APP_ORIGIN;process.env.APP_ORIGIN=origin;
 const request=(endpoint,method='GET',source=origin)=>route[method](new Request(origin+'/api/admin/'+endpoint,{method,headers:{origin:source,'Content-Type':'application/json'},body:method==='GET'?undefined:'{}'}),{params:Promise.resolve({path:endpoint.split('/')})});
 try{
  globalThis.__studioUser=null;assert.equal((await request('state')).status,401);
  globalThis.__studioUser={email:'ikra',role:'editor',mustChange:true};assert.equal((await request('state')).status,403);
  globalThis.__studioUser.mustChange=false;
  for(const [p,m] of [['settings','PUT'],['push','POST'],['editorial/accounts','GET'],['editorial/accounts','PATCH'],['editorial/tickets','POST'],['editorial/login-limit','POST']])assert.equal((await request(p,m)).status,403,p);
  assert.equal((await request('records','POST','https://untrusted.example')).status,403);
  assert.equal((await request('records','POST')).status,200);assert.equal(globalThis.__studioForward.options.headers['X-Admin-Actor'],'ikra');
  globalThis.__studioUser={email:'yusuf',role:'admin',mustChange:false};assert.equal((await request('settings','PUT')).status,200);assert.equal((await request('editorial/accounts')).status,403);
 }finally{if(previous===undefined)delete process.env.APP_ORIGIN;else process.env.APP_ORIGIN=previous;delete globalThis.__studioUser;delete globalThis.__studioForward;}
});
