import {env} from 'cloudflare:workers';
import baseline from './baseline-content.json';
export const plain=(value:unknown)=>String(value||'').replace(/<\/(?:p|div|h[1-6])>/gi,'\n\n').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#039;/g,"'").trim();
export function decodeRow(row:any){const metadata=typeof row.metadata==='string'?JSON.parse(row.metadata||'{}'):row.metadata||{};return {...row,placement:row.placement==='feed'&&row.category==='Manşet'&&!Object.keys(metadata).length?'headline':row.placement||'feed',metadata};}
export const baseRows=(kind?:string)=>(baseline as any[]).filter(r=>!kind||r.kind===kind).map(decodeRow);
export async function readSource(endpoint:string){
  if(!env.NOVA_API_KEY)throw new Error('Haber API anahtarı bağlı değil.');
  const response=await fetch(`https://www.gokturkdergisi.com/api/v2/${env.NOVA_API_KEY}/${endpoint}`,{signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error('Haber API bağlantısı yanıt vermedi.');
  return await response.json() as any;
}
export function sourceRow(raw:any,kind:string){
  const cats=Array.isArray(raw.categories)?raw.categories:Object.values(raw.categories||{});
  const first:any=cats[0];
  return {id:`source:${kind}:${raw.id}`,kind,external_id:String(raw.id),title:plain(raw.name||raw.title),body:plain(raw.content||raw.description||raw.bio),category:typeof first==='string'?first:first?.name||'',image:typeof raw.image==='string'?raw.image:raw.image?.original||raw.image?.cropped?.large||raw.image?.cropped?.square||'',url:raw.url||'',status:'published',placement:kind==='news'?'feed':kind,created_at:raw.created_at||new Date().toISOString(),updated_at:raw.updated_at||raw.created_at||new Date().toISOString(),metadata:{category_id:first?.id||Object.keys(raw.categories||{})[0]||'',author_id:raw.author?.id||'',source:true},_source:true};
}
export async function catalog(kind:string,page=1,q='',author=''){
  const limit=25;
  let endpoint='';
  if(kind==='news')endpoint=q?`posts/search?q=${encodeURIComponent(q)}&page=${page}&per_page=${limit}`:`posts/latest/page/${page}/limit/${limit}`;
  if(kind==='magazine')endpoint=`posts/category/17/page/${page}/limit/${limit}`;
  if(kind==='author')endpoint=`authors/page/${page}/per-page/${limit}`;
  if(kind==='category')endpoint=`categories/page/${page}/per-page/${limit}`;
  if(kind==='headlines')endpoint='posts/headlines/limit/30';
  if(kind==='column'&&/^\d+$/.test(author))endpoint=`authors/${author}/articles?page=${page}`;
  if(!endpoint)return {rows:baseRows(kind),meta:{has_more:false},source:false};
  const result=await readSource(endpoint);
  const raw=Array.isArray(result.data)?result.data:[];
  const meta=result.meta||{};
  const total=Number(meta.total||meta.total_count)||null;
  const hasMore=typeof meta.has_more==='boolean'?meta.has_more:meta.last_page? page<Number(meta.last_page):total!==null?page*limit<total:raw.length>=limit;
  return {rows:raw.map((r:any)=>{const row=sourceRow(r,kind==='headlines'?'news':kind);if(kind==='column')row.metadata.author_id=author;if(kind==='headlines')row.placement='headline';return row;}),meta:{has_more:kind==='headlines'?false:hasMore,total,page},source:true};
}
export async function sourceDetail(kind:string,id:string){
  if(!/^\d+$/.test(id))return null;
  const endpoint=kind==='author'?`authors/${id}`:kind==='column'?`articles/${id}`:['news','magazine'].includes(kind)?`posts/${id}`:'';
  if(!endpoint)return null;
  return sourceRow((await readSource(endpoint)).data,kind);
}
export function combined(rows:any[],overrides:any[],kind?:string){
  const local=overrides.filter(r=>!kind||r.kind===kind).map(decodeRow);
  const keys=new Set(local.filter(r=>r.external_id).map(r=>`${r.kind}:${r.external_id}`));
  return [...local,...rows.filter(r=>!keys.has(`${r.kind}:${r.external_id}`))];
}
