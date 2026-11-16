// Run only by the operator. The short-lived transfer secret is accepted on
// hidden stdin, never command arguments, log output or a credential file.
import process from 'node:process';
if(process.stdin.isTTY)process.stdin.setRawMode(true);
process.stdin.resume();
console.log('Ready for hidden migration input.');
const input=await new Promise(resolve=>{let text='';const listener=data=>{text+=data.toString();if(/[\r\n]/.test(text)){process.stdin.off('data',listener);resolve(JSON.parse(text.trim()));}};process.stdin.on('data',listener);});
const secret=input.secret;
async function call(origin,body){
  const response=await fetch(origin+'/api/migration',{method:'POST',headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(65000)});
  const value=await response.json().catch(()=>({error:'Non-JSON response'}));if(!response.ok)throw Error(body.action+': '+response.status+' '+(value.error||'')+' targetStatus='+(value.targetStatus??'')+' stage='+(value.stage??'')+' type='+(value.type??''));return value;
}
const source='https://gokturk-mobil-api.altunyusu312.chatgpt.site',target='https://gokturk-app.vercel.app';
try{
  if(input.mode==='call')console.log(JSON.stringify(await call(input.side==='source'?source:target,input.body)));
  else if(input.mode==='copy'){
    const manifest=await call(source,{action:'manifest'});console.log(JSON.stringify({source:manifest}));
    if(input.final){await call(source,{action:'freeze'});console.log('Source temporarily frozen.');await call(target,{action:'reset'});}
    await call(source,{action:'config'});
    for(const table of ['records','reports','settings','audit','limits']){
      let offset=0,done=false;
      while(!done){if(input.final)await call(source,{action:'freeze'});const result=await call(source,{action:'rows',table,offset});offset=result.next;done=result.done;}
      console.log(JSON.stringify({table,copied:offset}));
    }
    for(const file of manifest.files){if(input.final)await call(source,{action:'freeze'});const result=await call(source,{action:'file',key:file.key});console.log(JSON.stringify({file:result.key,bytes:result.size,verified:!!result.sha256}));}
    if(input.final){const result=await call(source,{action:'commit'});console.log(JSON.stringify({committed:result}));}
    else console.log(JSON.stringify({staging:await call(target,{action:'status'})}));
  }else throw Error('Unknown mode');
}catch(error){
  console.error(error.message);
  if(input.final){try{await call(source,{action:'resume'});console.error('Source resumed; migration not committed.');}catch{console.error('Source auto-resumes after the 10-minute freeze timeout if not committed.');}}
  process.exitCode=1;
}finally{process.stdin.pause();}
