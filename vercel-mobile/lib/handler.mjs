import * as admin from '../../mobile-api-site/app/api/admin/[...path]/route.ts';
import * as mobile from '../../mobile-api-site/app/api/mobile/[...path]/route.ts';
import {initialize} from './environment.mjs';
export async function handle(request){
  const url=new URL(request.url);
  const routed=url.pathname==='/api/service'?'/api/'+(url.searchParams.get('__route')||''):url.pathname;
  const parts=routed.split('/').filter(Boolean);
  if(parts[0]!=='api'||!['admin','mobile'].includes(parts[1])||parts.length<3)return Response.json({error:'Endpoint bulunamadı.'},{status:404});
  const route=parts[1]==='admin'?admin:mobile;
  const method=request.method.toUpperCase();if(!route[method])return Response.json({error:'Geçersiz işlem.'},{status:405});
  if(method==='OPTIONS')return route.OPTIONS();
  try{
    await initialize();
    // Vercel owns this IP header. Ignore any client-supplied Cloudflare header.
    const headers=new Headers(request.headers);
    headers.set('cf-connecting-ip',request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()||'unknown');
    const normalized=new Request(request,{headers});
    return await route[method](normalized,{params:Promise.resolve({path:parts.slice(2)})});
  }catch{
    console.error('mobile_service_request_failed',{method,path:url.pathname});
    return Response.json({error:'Hizmete şu anda ulaşılamıyor. Lütfen yeniden deneyin.'},{status:503,headers:{'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'}});
  }
}
export default {fetch:handle};
