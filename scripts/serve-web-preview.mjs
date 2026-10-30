import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../www/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.pdf':'application/pdf','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.json':'application/json'};
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1:3456');
    if(url.pathname==='/__splash-preview'){
      let html=await readFile(new URL('../scratch/splash-preview.html',import.meta.url),'utf8');
      if(url.searchParams.get('theme')==='light')html=html.replace('body class="dark"','body');
      res.writeHead(200,{'Content-Type':types['.html'],'Cache-Control':'no-store'}).end(html);return;
    }
    const relative=decodeURIComponent(url.pathname==='/'?'index.html':url.pathname.slice(1));
    const file=path.resolve(root,relative);
    if(!file.startsWith(root)||relative.split(/[\\/]/).some(part=>part.startsWith('.')))throw new Error('Not found');
    const data=await readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);
  }catch{res.writeHead(404).end('Not found');}
}).listen(Number(process.env.GOKTURK_PREVIEW_PORT)||3456,'127.0.0.1',function(){console.log('Mobile preview: http://127.0.0.1:'+this.address().port);});
