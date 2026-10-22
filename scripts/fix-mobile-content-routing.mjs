import {readFile,writeFile} from 'node:fs/promises';
const file=new URL('../index.html',import.meta.url);let html=await readFile(file,'utf8');
html=html.replace("await Promise.all([loadHeadlinesAndBreaking(), loadNewsFeed(true)]);","await window.GokturkControl?.refresh();\n          await Promise.all([loadCategories(), loadHeadlinesAndBreaking(), loadNewsFeed(true)]);");
const start=html.indexOf('      // Default pills',html.indexOf('async function loadCategories()'));
const end=html.indexOf('      categoriesList = cats;',start);
if(start<0||end<0)throw Error('Category loader anchor missing');
html=html.slice(0,start)+`      let cats = [{ id: null, name: 'TÜMÜ' }];
      try {
        const apiCats = await NovaAPI.getCategories();
        for (const cat of apiCats || []) if(cat.name && !cats.some(c=>String(c.id)===String(cat.id))) cats.push({id:cat.id,name:cat.name});
      } catch (_) {}

`+html.slice(end);
// Category names are API text, not executable inline handlers.
const catStart=html.indexOf('      container.innerHTML = cats.map',start);
const catEnd=html.indexOf(".join('');",catStart)+".join('');".length;
if(catStart<0||catEnd<10)throw Error('Category renderer anchor missing');
html=html.slice(0,catStart)+`      container.innerHTML = '';
      cats.forEach((cat,index)=>{const button=document.createElement('button');button.className='cat-pill'+(index===0?' active':'');button.textContent=cat.name;button.onclick=()=>selectCategoryTab(button,cat.name,cat.id);container.append(button);});`+html.slice(catEnd);
await writeFile(file,html);
