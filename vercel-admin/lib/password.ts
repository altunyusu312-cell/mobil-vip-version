import {scrypt,randomBytes,timingSafeEqual} from 'node:crypto';
const derive=(password:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:67108864},(error,key)=>error?reject(error):resolve(key)));
export const normalizeUsername=(value:string)=>value.trim().toLocaleLowerCase('tr').replaceAll('ı','i').replaceAll('ş','s');
export async function hashPassword(password:string){const salt=randomBytes(16).toString('hex');return 'scrypt$'+salt+'$'+(await derive(password,salt)).toString('hex');}
export async function verifyPassword(password:string,hash:string){const parts=hash.split('$'),valid=parts.length===3&&parts[0]==='scrypt'&&/^[a-f0-9]{32}$/.test(parts[1])&&/^[a-f0-9]{128}$/.test(parts[2]);const computed=await derive(password,valid?parts[1]:'0'.repeat(32));return valid&&timingSafeEqual(computed,Buffer.from(parts[2],'hex'));}
