import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
for(const dir of['app','lib','public'])await mkdir(path.join(root,'vercel-admin',dir),{recursive:true});
for(const [source,target] of[['admin-site/app/newsroom.css','app/newsroom.css'],['admin-site/lib/control-defaults.ts','lib/control-defaults.ts'],['assets/apple-touch-icon.png','public/brand.png']])await copyFile(path.join(root,source),path.join(root,'vercel-admin',target));
// The standalone SEO workspace belongs to Vercel Studio; the legacy Site keeps its own API.
let newsroom=await readFile(path.join(root,'admin-site/app/newsroom.tsx'),'utf8');
for(const [before,after] of [["dashboard:'Yayın masası'","seo:'SEO Masası',dashboard:'Yayın masası'"],["['media',FolderOpen]","['media',FolderOpen],['seo',Tags]"],["function navigate(id:string){","function navigate(id:string){if(id==='seo'){window.location.assign('/seo');return;}"]]){
 if(!newsroom.includes(before))throw Error('Vercel SEO navigation preparation needs review: '+before);
 newsroom=newsroom.replace(before,after);
}
await writeFile(path.join(root,'vercel-admin/app/newsroom.tsx'),newsroom);
console.log('Vercel panel source prepared. Private environment files are not copied.');
