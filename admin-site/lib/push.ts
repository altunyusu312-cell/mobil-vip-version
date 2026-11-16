// Runs only on the authenticated server. No service-account key enters the app.
const encode=(value:Uint8Array|string)=>btoa(typeof value==='string'?value:Array.from(value,c=>String.fromCharCode(c)).join('')).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
let cached:{token:string,expires:number,email:string}|null=null;
async function accessToken(account:any){
  if(cached&&cached.email===account.client_email&&cached.expires>Date.now()+60000)return cached.token;
  const now=Math.floor(Date.now()/1000);
  const header=encode(JSON.stringify({alg:'RS256',typ:'JWT'}));
  const payload=encode(JSON.stringify({iss:account.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600}));
  const pem=account.private_key.replace(/-----[^-]+-----/g,'').replace(/\s/g,'');
  const key=await crypto.subtle.importKey('pkcs8',Uint8Array.from(atob(pem),c=>c.charCodeAt(0)),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
  const assertion=header+'.'+payload+'.'+encode(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,new TextEncoder().encode(header+'.'+payload))));
  const res=await fetch('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion}),signal:AbortSignal.timeout(15000)});
  const data:any=await res.json();if(!res.ok||!data.access_token)throw Error('Firebase authorization failed');
  cached={token:data.access_token,email:account.client_email,expires:Date.now()+Number(data.expires_in||3600)*1000};return cached.token;
}
export async function sendPush(secret:string,row:any){
  const account=JSON.parse(secret);if(!account.project_id||!account.client_email||!account.private_key)throw Error('Firebase is not configured');
  const metadata=typeof row.metadata==='string'?JSON.parse(row.metadata):row.metadata||{};
  const action=['news','magazine','feed','pharmacy','events'].includes(metadata.action)?metadata.action:'feed';
  const category=['breaking','events','magazine','pharmacy'].includes(metadata.push_topic)?metadata.push_topic:action==='magazine'?'magazine':action==='pharmacy'?'pharmacy':action==='events'?'events':'breaking';
  const token=await accessToken(account);
  const res=await fetch(`https://fcm.googleapis.com/v1/projects/${encodeURIComponent(account.project_id)}/messages:send`,{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({message:{condition:`'gokturk_public' in topics || 'gokturk_${category}' in topics`,notification:{title:String(row.title).slice(0,120),body:String(row.body||'').slice(0,500)},data:{action,news_id:String(metadata.news_id||''),record_id:String(row.id)},android:{priority:'HIGH',ttl:'86400s',notification:{channel_id:'gokturk_news',icon:'ic_stat_news'}},apns:{headers:{'apns-push-type':'alert','apns-priority':'10'},payload:{aps:{sound:'default'}}}}}),signal:AbortSignal.timeout(15000)});
  const result:any=await res.json();if(!res.ok||!result.name)throw Error('Firebase send failed');return result.name;
}
