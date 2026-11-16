import fs from 'node:fs/promises';
import {build} from 'esbuild';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),target=path.join(root,'vercel-mobile');
await fs.mkdir(path.join(target,'api'),{recursive:true});
const bindings={name:'vercel-bindings',setup(b){
  b.onResolve({filter:/^cloudflare:workers$/},()=>({path:path.join(target,'lib/environment.mjs')}));
  b.onResolve({filter:/chatgpt-auth$/},()=>({path:'auth',namespace:'vercel'}));
  b.onLoad({filter:/.*/,namespace:'vercel'},()=>({contents:'export async function getChatGPTUser(){return null;}'}));
}};
for(const [source,name] of [['lib/handler.mjs','service'],['lib/migration.mjs','migration']]){
  await build({entryPoints:[path.join(target,source)],outfile:path.join(target,'api',name+'.mjs'),bundle:true,platform:'node',format:'esm',target:'node22',packages:'external',plugins:[bindings]});
}
for(const name of ['privacy.html','contact.html','index.html','data-deletion.html'])await fs.copyFile(path.join(root,'legal-site',name),path.join(target,name));
const security=JSON.parse(await fs.readFile(path.join(root,'legal-site/vercel.json'),'utf8'));
await fs.writeFile(path.join(target,'vercel.json'),JSON.stringify({...security,regions:['dub1'],functions:{'api/*.mjs':{maxDuration:60}},rewrites:[{source:'/api/admin/:path*',destination:'/api/service?__route=admin/:path*'},{source:'/api/mobile/:path*',destination:'/api/service?__route=mobile/:path*'}]},null,2));
console.log('Vercel mobile API prepared; no secrets copied into sources.');
