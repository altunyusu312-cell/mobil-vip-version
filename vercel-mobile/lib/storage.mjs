import {get,put,del} from '@vercel/blob';
import {createCipheriv,createDecipheriv,randomBytes} from 'node:crypto';
export async function readPrivate(key){return get(key,{access:'private',useCache:false,headers:{'Accept-Encoding':'identity'}});}
export async function writePrivate(key,body,contentType='application/octet-stream'){
  return put(key,body,{access:'private',addRandomSuffix:false,allowOverwrite:true,contentType,cacheControlMaxAge:60});
}
export const bucket={
  async put(key,body,options={}){return writePrivate('files/'+key,body,options.httpMetadata?.contentType);},
  async get(key){const file=await readPrivate('files/'+key);return file?.statusCode===200?{body:file.stream,httpMetadata:{contentType:file.blob.contentType}}:null;},
  async delete(keys){for(const key of Array.isArray(keys)?keys:[keys])await del('files/'+key);}
};
function configKey(){const key=Buffer.from(process.env.CONFIG_ENCRYPTION_KEY||'','hex');if(key.length!==32)throw Error('Configuration encryption missing');return key;}
export async function saveConfig(config){
  const nonce=randomBytes(12),cipher=createCipheriv('aes-256-gcm',configKey(),nonce);
  const data=Buffer.concat([cipher.update(JSON.stringify(config),'utf8'),cipher.final()]);
  return writePrivate('system/config.enc',Buffer.concat([nonce,cipher.getAuthTag(),data]));
}
export async function readConfig(){
  const file=await readPrivate('system/config.enc');if(!file||file.statusCode!==200)throw Error('Configuration not migrated');
  const data=Buffer.from(await new Response(file.stream).arrayBuffer());
  const decipher=createDecipheriv('aes-256-gcm',configKey(),data.subarray(0,12));decipher.setAuthTag(data.subarray(12,28));
  return JSON.parse(Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString('utf8'));
}
