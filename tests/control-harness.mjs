import {build} from 'esbuild';
import {DatabaseSync} from 'node:sqlite';
import {readFile,mkdir,readdir,mkdtemp} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
export async function harness({source='admin-site',adapterFactory}={}){
  const sqlite=new DatabaseSync(':memory:');
  for(const file of (await readdir(path.join(root,'admin-site/drizzle'))).filter(n=>n.endsWith('.sql')).sort())sqlite.exec(await readFile(path.join(root,'admin-site/drizzle',file),'utf8'));
  const db={prepare(sql){const statement=sqlite.prepare(sql);let values=[];const query={bind(...args){values=args;return query;},async all(){return {results:statement.all(...values)};},async first(){return statement.get(...values)||null;},async run(){const result=statement.run(...values);return {meta:{changes:Number(result.changes)}};}};return query;}};
  const files=new Map();
  const bucket={async put(key,bytes,options){files.set(key,{bytes,options});},async get(key){const item=files.get(key);return item?{body:item.bytes,httpMetadata:item.options.httpMetadata}:null;},async delete(keys){for(const key of Array.isArray(keys)?keys:[keys])files.delete(key);}};
  const env={DB:adapterFactory?adapterFactory(sqlite):db,BUCKET:bucket,GATEWAY_MODE:'true',ADMIN_SERVICE_KEY:'local-test-only'};
  globalThis.__controlTestEnv=env;
  await mkdir(path.join(root,'scratch/control-tests'),{recursive:true});
  const runDirectory=await mkdtemp(path.join(root,'scratch/control-tests/run-'));
  const routes={};
  for(const kind of ['admin','mobile']){
    const outfile=path.join(runDirectory,`${kind}.mjs`);
    await build({entryPoints:[path.join(root,`${source}/app/api/${kind}/[...path]/route.ts`)],outfile,bundle:true,platform:'node',format:'esm',plugins:[{name:'test-bindings',setup(build){build.onResolve({filter:/^cloudflare:workers$/},()=>({path:'env',namespace:'test'}));build.onResolve({filter:/chatgpt-auth$/},()=>({path:'auth',namespace:'test'}));build.onLoad({filter:/.*/,namespace:'test'},({path})=>({contents:path==='env'?'export const env=globalThis.__controlTestEnv;':'export async function getChatGPTUser(){return globalThis.__controlTestUser||null;}'}));}}]});
    routes[kind]=await import(pathToFileURL(outfile).href+'?run='+Date.now());
  }
  async function request(kind,endpoint,{method='GET',body,raw,authorized=false,headers={}}={}){
    const url=new URL(`/api/${kind}/${endpoint}`,'http://127.0.0.1:5173');
    const request=new Request(url,{method,headers:{...(authorized?{authorization:'Bearer '+env.ADMIN_SERVICE_KEY}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:raw??(body?JSON.stringify(body):undefined)});
    return routes[kind][method](request,{params:Promise.resolve({path:url.pathname.split('/').slice(3)})});
  }
  return {env,db,sqlite,files,routes,request};
}
