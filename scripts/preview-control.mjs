// Local UI QA only. This server is never included in either hosted Site.
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {build} from 'esbuild';
import {harness} from '../tests/control-harness.mjs';
const h=await harness();
if(process.argv.includes('--live-source')){const html=await readFile(new URL('../index.html',import.meta.url),'utf8');h.env.NOVA_API_KEY=html.match(/apiKey:\s*['"]([^'"]+)['"]/)?.[1]||'';}
const root=new URL('../',import.meta.url);
const out=new URL('../scratch/control-tests/panel.js',import.meta.url);
await build({stdin:{contents:"import React from 'react';import {createRoot} from 'react-dom/client';import Admin from './app/newsroom';createRoot(document.getElementById('root')).render(<Admin user={{name:'Göktürk Yayın Ekibi',email:'preview@example.test'}}/>);",resolveDir:new URL('../admin-site/',import.meta.url).pathname.replace(/^\/([A-Z]:)/,'$1'),loader:'tsx'},outfile:out.pathname.replace(/^\/([A-Z]:)/,'$1'),bundle:true,platform:'browser',format:'iife',jsx:'automatic',define:{'process.env.NODE_ENV':'"development"'}});
const server=createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1:5173');
    if(url.pathname.startsWith('/api/')){
      let body='';for await(const chunk of req)body+=chunk;
      const kind=url.pathname.split('/')[2];const method=req.method;
      if(!h.routes[kind]?.[method]){res.writeHead(404).end();return;}
      const request=new Request(url,{method,headers:{...req.headers,authorization:'Bearer local-test-only'},body:['GET','HEAD'].includes(method)?undefined:body});
      const response=await h.routes[kind][method](request,{params:Promise.resolve({path:url.pathname.split('/').slice(3)})});
      res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));return;
    }
    if(url.pathname==='/panel.js'){res.setHeader('Content-Type','text/javascript');res.end(await readFile(out));return;}
    if(url.pathname==='/brand.png'){res.setHeader('Content-Type','image/png');res.end(await readFile(new URL('assets/apple-touch-icon.png',root)));return;}
    if(url.pathname==='/style.css'){res.setHeader('Content-Type','text/css');res.end('html,body{margin:0}button,input,textarea,select{font:inherit}\n'+await readFile(new URL('admin-site/app/newsroom.css',root),'utf8'));return;}
    const layout=await readFile(new URL('admin-site/app/layout.tsx',root),'utf8');
    const initialize=JSON.parse(layout.match(/__html:(".*?")}}/)[1]);
    res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<!doctype html><html lang="tr"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Göktürk Yönetim · Yerel kontrol</title><script>'+initialize+'</script><link rel="stylesheet" href="/style.css"></head><body><div id="root"></div><script src="/panel.js"></script></body></html>');
  }catch(error){console.error(error);res.writeHead(500).end('Preview error');}
});
server.listen(5173,'127.0.0.1',()=>console.log('Local UI QA: http://127.0.0.1:5173 (ephemeral test database; hosted sign-in tested separately)'));
