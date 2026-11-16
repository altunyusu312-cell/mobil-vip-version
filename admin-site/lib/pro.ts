export async function digest(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),n=>n.toString(16).padStart(2,'0')).join('');}
export async function bytes(request:Request,max:number){
  const reader=request.body?.getReader();if(!reader)throw Error('Dosya yok.');
  const chunks:Uint8Array[]=[];let total=0;
  for(;;){const {value,done}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();throw Error('Dosya çok büyük.');}chunks.push(value);}
  const output=new Uint8Array(total);let offset=0;for(const part of chunks){output.set(part,offset);offset+=part.length;}return output;
}
export const districts=['','Göktürk','Kemerburgaz','Eyüpsultan'];
export const pushTopics=['breaking','events','magazine','pharmacy'];
export function validDate(value:string){if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return false;const time=new Date(value+'+03:00').getTime();return Number.isFinite(time)&&new Date(time+10800000).toISOString().slice(0,16)===value;}
