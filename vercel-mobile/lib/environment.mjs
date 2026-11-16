import {database,d1Adapter} from './database.mjs';
import {bucket,readConfig} from './storage.mjs';
export const env={};
let pending;
export async function initialize(){
  if(!pending)pending=(async()=>{
    const config=await readConfig();
    if(config.MIGRATION_READY!==true)throw Error('Migration not verified');
    Object.assign(env,config,{DB:d1Adapter(database()),BUCKET:bucket,GATEWAY_MODE:'true',VERCEL_RUNTIME:'true'});
  })().catch(error=>{pending=undefined;throw error;});
  return pending;
}
