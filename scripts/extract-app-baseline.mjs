import vm from 'node:vm';
import {readFile,writeFile} from 'node:fs/promises';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const extract=name=>vm.runInNewContext(html.match(new RegExp('(?:const|let) '+name+' = (\\[[\\s\\S]*?\\n\\s*\\]);'))[1]);
const rows=[];const now='2026-10-21T00:00:00.000Z';
function add(kind,id,title,body,category,image,metadata={}){rows.push({id:`app:${kind}:${id}`,kind,external_id:`app:${id}`,title,body:body||'',category:category||'',image:image||'',url:'',status:'published',placement:kind,metadata,created_at:now,updated_at:now,_source:true});}
for(const v of extract('GOKTURK_VENUES'))add('venue',v.id,v.name,v.address,v.categoryName,v.img,{address:v.address,phone:v.phone,rating:v.rating});
for(const s of extract('GOKTURK_STORIES'))add('story',s.id,s.title,s.desc,s.category,s.img,{label:s.label,news_id:s.newsId,action:s.action,cta_text:s.ctaText});
for(const n of extract('DEFAULT_NOTIFICATIONS'))add('notification',n.id,n.title,n.desc,n.tagText,n.img,{type:n.type,action:n.actionType,news_id:n.newsId});
const numbers=vm.runInNewContext(html.match(/const numbers = (\[[\s\S]*?\n\s*\]);/)[1]);
for(const [i,n] of numbers.entries())add('emergency',String(i),n.title,n.desc,'','',{phone:n.phone});
await writeFile(new URL('../admin-site/lib/baseline-content.json',import.meta.url),JSON.stringify(rows,null,2)+'\n');
console.log(`Exported ${rows.length} existing in-app records for panel management.`);
