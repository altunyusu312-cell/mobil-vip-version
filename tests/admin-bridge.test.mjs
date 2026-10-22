import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {parseHTML} from 'linkedom';
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const code=await readFile(new URL('../assets/admin-bridge.js',import.meta.url),'utf8');
async function fixture({settings={},records=[],fail=false}={}){
  const {document}=parseHTML(html);const calls=[],notices=[];const storage=new Map();
  const upstream=[{id:1,name:'Kaynak haber'},{id:2,name:'Arşivlenecek haber'}];
  const NovaAPI={getLatest:async()=>({posts:upstream,meta:{}}),getHeadlines:async()=>upstream,getBreaking:async()=>upstream,getCategories:async()=>[{id:10,name:'Göktürk'}],getCategoryPosts:async(id)=>{calls.push({type:'source-category',id});return {posts:[],error:true};},getPostDetail:async()=>null,getAuthors:async()=>[],getAuthorArticles:async(id)=>{calls.push({type:'source-author',id});return {articles:[],meta:{}};},getArticleDetail:async()=>null,search:async()=>[],getRelatedPosts:async()=>[],trackHit:()=>{}};
  const context=vm.createContext({window:{GOKTURK_CONTROL_API:'https://example.test/api/mobile'},document,NovaAPI,AbortSignal,Image:class{},postsMap:new Map(),openNewsDetail(){},reportSelectedPhotos:[],renderReportThumbnails(){},handleReportSubmit(){},showToast:message=>notices.push(message),localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},fetch:async(url,options)=>{calls.push({url,options});return {ok:!fail,json:async()=>url.includes('/bootstrap')?{settings,records}:fail?{error:'Bağlantı kurulamadı'}:{id:'server-receipt'}};}});
  vm.runInContext(code,context);await NovaAPI.getLatest(1);
  return {context,NovaAPI,document,calls,notices,storage};
}
test('Mobile bridge applies settings, replaces and hides upstream posts, and shows local category posts when the source fails',async()=>{
  const records=[{id:'abcdef00-0000-0000-0000-000000000000',external_id:'1',kind:'news',status:'published',title:'Düzenlenen haber',body:'Güvenli <script>metin</script>',category:'Göktürk',image:''},{kind:'news',status:'archived',external_id:'2'},{id:'abcdef01-0000-0000-0000-000000000000',kind:'news',status:'published',title:'Yeni haber',body:'Yerel metin',category:'Göktürk',image:''}];
  const f=await fixture({records,settings:{welcomeTitle:'Yeni güne bakış',accentColor:'#334455'}});
  const latest=await f.NovaAPI.getLatest(1);assert.equal(latest.posts.length,2);assert.equal(latest.posts.find(p=>p.id===1).name,'Düzenlenen haber');assert.ok(!(latest.posts.find(p=>p.id===1).content.includes('<script>')));
  assert.equal(f.document.querySelector('.edition-heading h1').textContent,'Yeni güne bakış');
  await f.NovaAPI.getCategories();const category=await f.NovaAPI.getCategoryPosts(10,1);assert.equal(category.error,false);assert.ok(category.posts.some(p=>p.name==='Yeni haber'));
  assert.equal((await f.NovaAPI.search('Yeni haber'))[0].name,'Yeni haber');
});
test('Content kinds and placement stay separate; trash suppresses only the matching source kind',async()=>{
  const row=(id,kind,title,metadata={})=>({id,kind,title,body:'İçerik metni',status:'published',metadata});
  const records=[{...row('abcde001-0000-0000-0000-000000000000','news','Manşet'),placement:'headline',metadata:{category_id:'10'}},{...row('abcde002-0000-0000-0000-000000000000','magazine','Dergi'),external_id:'2'},row('abcde003-0000-0000-0000-000000000000','venue','Mekân'),row('abcde004-0000-0000-0000-000000000000','event','Etkinlik'),{kind:'news',external_id:'2',status:'deleted'},row('abcde005-0000-0000-0000-000000000000','column','Köşe yazısı',{author_id:'8'})];
  const f=await fixture({records});const latest=(await f.NovaAPI.getLatest(1)).posts;
  assert.ok(latest.some(p=>p.name==='Manşet'));for(const title of ['Dergi','Mekân','Etkinlik','Köşe yazısı'])assert.ok(!latest.some(p=>p.name===title));assert.ok(!latest.some(p=>p.id===2));
  assert.ok((await f.NovaAPI.getHeadlines()).some(p=>p.name==='Manşet'));
  assert.ok(!(await f.NovaAPI.getBreaking()).some(p=>p.name==='Manşet'));
  const magazine=(await f.NovaAPI.getCategoryPosts(17,1)).posts;assert.equal(magazine[0].name,'Dergi');assert.equal((await f.NovaAPI.getPostDetail(magazine[0].id)).name,'Dergi');
  const columns=(await f.NovaAPI.getAuthorArticles(8,1)).articles;assert.equal(columns[0].name,'Köşe yazısı');assert.equal((await f.NovaAPI.getArticleDetail(columns[0].id)).name,'Köşe yazısı');
  const other=(await f.NovaAPI.getAuthorArticles(9,1)).articles;assert.equal(other.length,0);
});
test('Report success waits for a server receipt; a failed request preserves the form',async()=>{
  for(const fail of [false,true]){
    const f=await fixture({fail});f.document.getElementById('report-title').value='Test başvurusu';f.document.getElementById('report-desc').value='Gönderim sırasında korunacak açıklama.';
    const form=f.document.querySelector('.report-form');let reset=false;form.reset=()=>{reset=true;};
    await f.context.handleReportSubmit({preventDefault(){},target:form});
    assert.equal(reset,!fail);assert.equal(f.storage.has('gokturk_user_reports'),!fail);assert.equal(form.querySelector('button[type=submit]').disabled,false);
    if(!fail)assert.equal(JSON.parse(f.storage.get('gokturk_user_reports'))[0].id,'server-receipt');
  }
});
test('Older-source authors and categories remain visible; refresh applies newly published and removed content',async()=>{
  const records=[{id:'abcde011-0000-0000-0000-000000000000',kind:'author',external_id:'999',title:'Kaynak yazar',body:'Biyografi',status:'published'},{id:'abcde012-0000-0000-0000-000000000000',kind:'news',title:'Yeni kategori haberi',body:'Metin',category:'Yeni kategori',metadata:{category_id:'900'},status:'published'}];
  const f=await fixture({records});assert.equal((await f.NovaAPI.getAuthors())[0].name,'Kaynak yazar');assert.ok((await f.NovaAPI.getCategories()).some(c=>c.id===900));
  records.push({id:'abcde013-0000-0000-0000-000000000000',kind:'news',title:'Sonradan yayınlandı',body:'Metin',status:'published'});
  await f.context.window.GokturkControl.refresh();assert.ok((await f.NovaAPI.getLatest(1)).posts.some(p=>p.name==='Sonradan yayınlandı'));
  records[2].status='deleted';await f.context.window.GokturkControl.refresh();assert.ok(!(await f.NovaAPI.getLatest(1)).posts.some(p=>p.name==='Sonradan yayınlandı'));
  const category={id:'abcde021-0000-0000-0000-000000000000',kind:'category',title:'Adı değişen kategori',body:'',status:'published'};
  const author={id:'abcde022-0000-0000-0000-000000000000',kind:'author',title:'Yerel yazar',body:'',status:'published'};
  records.push(category,author,{id:'abcde023-0000-0000-0000-000000000000',kind:'news',title:'Kategori bağlantısı',body:'Metin',category:'Eski kategori adı',metadata:{category_id:category.id},status:'published'},{id:'abcde024-0000-0000-0000-000000000000',kind:'column',title:'Yerel yazar yazısı',body:'Metin',metadata:{author_id:author.id},status:'published'});
  await f.context.window.GokturkControl.refresh();await f.NovaAPI.getCategories();const categoryId=f.context.window.GokturkControl.idOf(category);const authorId=f.context.window.GokturkControl.idOf(author);
  assert.ok((await f.NovaAPI.getCategoryPosts(categoryId,1)).posts.some(r=>r.name==='Kategori bağlantısı'));assert.ok((await f.NovaAPI.getAuthorArticles(authorId,1)).articles.some(r=>r.name==='Yerel yazar yazısı'));
  assert.ok(!f.calls.some(c=>c.id===categoryId||c.id===authorId),'Local IDs must never be sent to source API routes');
});
