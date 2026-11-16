import { env } from 'cloudflare:workers';
import { requireChatGPTUser } from './chatgpt-auth';
import Admin from './newsroom';
export const dynamic='force-dynamic';
export default async function Page(){
  if(env.GATEWAY_MODE==='true')return <main style={{padding:48,fontFamily:'system-ui'}}><h1>Göktürk Mobil API</h1><p>Bu adres mobil uygulamanın içerik ve başvuru bağlantısıdır. Yönetim paneli burada sunulmaz.</p></main>;
  const user=await requireChatGPTUser('/');
  return <Admin user={{name:user.displayName,email:user.email}}/>;
}
