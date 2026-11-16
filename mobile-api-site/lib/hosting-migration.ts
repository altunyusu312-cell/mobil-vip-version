import {targetOrigin} from './migration-format';
export async function hostingBridge(request:Request,env:any):Promise<Response|null>{
  if(env.VERCEL_RUNTIME==='true'||!env.DB)return null;
  const row=await env.DB.prepare("SELECT value FROM settings WHERE id='hosting-migration'").first();if(!row)return null;
  const state=JSON.parse(row.value);
  if(state.mode==='forward'){
    const incoming=new URL(request.url),target=new URL(incoming.pathname+incoming.search,targetOrigin);
    const headers=new Headers();
    for(const key of ['accept','content-type','authorization','x-admin-actor','x-file-name']){
      const value=request.headers.get(key);if(value)headers.set(key,value);
    }
    const response=await fetch(target.href,{method:request.method,headers,body:['GET','HEAD'].includes(request.method)?undefined:await request.arrayBuffer(),redirect:'manual',signal:AbortSignal.timeout(50000)});
    if(response.status>=300&&response.status<400)return Response.json({error:'Servis yönlendirmesi reddedildi.'},{status:502});
    // Vinext adds response headers. A fetched response has immutable headers.
    return new Response(response.body,{status:response.status,headers:new Headers(response.headers)});
  }
  if(state.mode==='freeze'&&state.until>Date.now())return Response.json({error:'Hizmet taşıması sürüyor. Birkaç dakika sonra tekrar deneyin.'},{status:503,headers:{'Cache-Control':'no-store','Retry-After':'60','Access-Control-Allow-Origin':'*'}});
  return null;
}
