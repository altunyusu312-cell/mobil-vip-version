import {env} from 'cloudflare:workers';
import {requireChatGPTUser} from '../chatgpt-auth';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 const url=new URL(request.url),state=url.searchParams.get('state')||'',challenge=url.searchParams.get('challenge')||'';
 if(!/^[A-Za-z0-9_-]{43,128}$/.test(state)||!/^[-_A-Za-z0-9]{43}$/.test(challenge))return new Response('Geçersiz oturum isteği.',{status:400});
 const user=await requireChatGPTUser(url.pathname+url.search);
 const config=env as any;
 if(!config.ADMIN_VERCEL_ORIGIN||!config.GATEWAY_URL||!config.ADMIN_SERVICE_KEY)return new Response('Vercel bağlantısı henüz yapılandırılmadı.',{status:503});
 const destination=new URL(config.ADMIN_VERCEL_ORIGIN);if(destination.protocol!=='https:'||destination.pathname!=='/'||!destination.hostname.endsWith('.vercel.app'))return new Response('Yayıncı adresi doğrulanamadı.',{status:503});
 const result=await fetch(new URL('/api/admin/editorial/tickets',config.GATEWAY_URL),{method:'POST',headers:{'Authorization':'Bearer '+config.ADMIN_SERVICE_KEY,'X-Admin-Actor':user.email,'Content-Type':'application/json'},body:JSON.stringify({action:'issue',email:user.email,name:user.displayName,challenge}),redirect:'error'});
 if(!result.ok)return new Response('Güvenli giriş bağlantısı kurulamadı. Lütfen yeniden deneyin.',{status:502});
 const {code}=await result.json() as {code:string};const callback=new URL('/auth/callback',destination);callback.searchParams.set('code',code);callback.searchParams.set('state',state);
 return new Response(null,{status:303,headers:{Location:callback.href,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
}
