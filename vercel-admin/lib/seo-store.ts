import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import type {SeoPlan} from './seo';
export class SeoConflict extends Error{}
export async function read<T>(key:string):Promise<{value:T;etag:string}|null>{const r=await get('seo/'+key,{access:'private',useCache:false,headers:{'Accept-Encoding':'identity'},abortSignal:AbortSignal.timeout(12000)});if(!r||r.statusCode!==200)return null;return {value:await new Response(r.stream).json() as T,etag:r.blob.etag};}
export async function mutate<T>(key:string,initial:T,fn:(value:T)=>T){for(let i=0;i<4;i++){const old=await read<T>(key),next=fn(old?structuredClone(old.value):structuredClone(initial));try{await put('seo/'+key,JSON.stringify(next),{access:'private',addRandomSuffix:false,allowOverwrite:!!old,ifMatch:old?.etag,contentType:'application/json',cacheControlMaxAge:60,abortSignal:AbortSignal.timeout(15000)});return next;}catch(e){if(e instanceof BlobPreconditionFailedError||String(e).includes('already exists'))continue;throw e;}}throw new SeoConflict('Bu kayıt başka bir işlemle değişti. Yenileyip tekrar deneyin.');}
export type PlanSummary=Omit<SeoPlan,'site'|'history'|'note'>;
export function summary(plan:SeoPlan):PlanSummary{const {site,history,note,...result}=plan;return result;}
export async function index(){return (await read<Record<string,PlanSummary>>('index.json'))?.value||{};}
export async function updateIndex(plan:SeoPlan){return mutate<Record<string,PlanSummary>>('index.json',{},v=>{if(!v[plan.id]||v[plan.id].version<=plan.version)v[plan.id]=summary(plan);return v;});}
