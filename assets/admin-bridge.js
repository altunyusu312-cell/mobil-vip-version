/* Public content synchronization. Administrative credentials never enter the app. */
(() => {
  const base=window.GOKTURK_CONTROL_API;
  if(!base||typeof NovaAPI==='undefined')return;
  let records=[],categories=[],pending=null,lastFetch=0,loaded=false,signature='';
  const esc=value=>String(value||'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const fold=value=>String(value||'').trim().toLocaleLowerCase('tr');
  function idOf(r){if(r.external_id&&/^\d+$/.test(r.external_id)&&['news','magazine','author','column','category'].includes(r.kind))return Number(r.external_id);if(/^[a-f0-9]{8}-/i.test(r.id||''))return 8000000000000+parseInt(r.id.slice(0,8),16);let hash=2166136261;for(const char of `${r.kind}:${r.external_id||r.id}`)hash=Math.imul(hash^char.charCodeAt(0),16777619);return 8000000000000+(hash>>>0);}
  const live=kind=>records.filter(r=>r.kind===kind&&r.status==='published');
  const isHidden=(kind,id)=>records.some(r=>r.kind===kind&&r.status!=='published'&&(String(r.external_id)===String(id)||idOf(r)===Number(id)));
  const place=r=>r.placement||(r.category==='Manşet'?'headline':'feed');
  const postOf=r=>({id:idOf(r),name:r.title,description:(r.body||'').slice(0,240),content:(r.body||'').split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join(''),image:r.image?{original:r.image,cropped:{large:r.image,medium:r.image,thumb:r.image}}:null,categories:{0:r.category||'Göktürk'},created_at:r.created_at,updated_at:r.updated_at,url:r.url||'https://www.gokturkdergisi.com',author:{name:'Göktürk Dergisi'},control_kind:r.kind,metadata:r.metadata,district:r.metadata.district||''});
  function merge(items,kind,extras=[],placement){
    const replacements=new Map(live(kind).filter(r=>r.external_id).map(r=>[String(r.external_id),r]));
    const source=(Array.isArray(items)?items:[]).filter(p=>!isHidden(kind,p.id)).map(p=>{const row=replacements.get(String(p.id));return row?postOf(row):p;}).filter(p=>!placement||!p.control_kind||live(kind).some(r=>idOf(r)===Number(p.id)&&place(r)===placement));
    return [...extras,...source].filter((p,i,list)=>list.findIndex(x=>String(x.id)===String(p.id))===i);
  }
  function settings(s){
    if(s.welcomeTitle&&document.querySelector('.edition-heading h1'))document.querySelector('.edition-heading h1').textContent=s.welcomeTitle==='Bugüne bakış'?'Gündem':s.welcomeTitle;
    if(s.tagline&&document.querySelector('.edition-eyebrow'))document.querySelector('.edition-eyebrow').textContent=s.tagline;
    if(s.appName)document.title=s.appName+' — Mobil Uygulama';
    if(/^#[a-f0-9]{6}$/i.test(s.accentColor)){document.documentElement.style.setProperty('--app-accent',s.accentColor);document.documentElement.style.setProperty('--app-accent-light',s.accentColor+'10');document.documentElement.style.setProperty('--app-accent-border',s.accentColor+'28');}
    document.querySelectorAll('.stories-tray,.stories-section-heading').forEach(el=>el.style.display=s.storiesEnabled===false?'none':'');
    const audio=document.querySelector('.article-audio');if(audio)audio.style.display=s.speechEnabled===false?'none':'';
    const report=document.querySelector('.btn-submit-report');if(report){report.disabled=s.reportEnabled===false;if(report.disabled)report.textContent='İhbar alımı geçici olarak kapalı';else if(report.textContent==='İhbar alımı geçici olarak kapalı')report.textContent='İhbarı Editöre İlet';}
    if(s.supportEmail)document.querySelectorAll('a[href^="mailto:info@"],[data-control-email]').forEach(link=>{link.dataset.controlEmail='true';link.href='mailto:'+s.supportEmail;if(!link.childElementCount)link.textContent=s.supportEmail;});
  }
  function applyStories(){
    if(typeof GOKTURK_STORIES==='undefined')return;
    GOKTURK_STORIES=live('story').map(r=>({id:r.id,label:r.metadata.label||r.title,title:r.title,desc:r.body,category:r.category,img:r.image,newsId:Number(r.metadata.news_id)||idOf(r),action:r.metadata.action||'news',ctaText:r.metadata.cta_text||'İçeriği aç'}));
    window.GOKTURK_STORIES=GOKTURK_STORIES;
    const container=document.querySelector('.stories-tray');if(container)container.innerHTML='';
    if(typeof renderStories==='function')renderStories();
  }
  function guide(container,kind){
    if(!container)return;container.innerHTML='';
    for(const r of live(kind)){
      const card=document.createElement('article');card.className='venue-card';
      const m=r.metadata;const image=r.image?`<div class="venue-img-wrap"><img class="venue-img" src="${esc(r.image)}" alt="" loading="lazy"></div>`:'';
      card.innerHTML=`${image}<div class="venue-info"><span class="venue-cat">${esc(r.category|| (kind==='event'?'Etkinlik':'Rehber'))}</span><h4 class="venue-name">${esc(r.title)}</h4><p class="venue-address">${esc(kind==='venue'?(m.address||r.body):r.body)}</p>${m.rating?`<p class="venue-address">Puan: ${esc(m.rating)} / 5</p>`:''}${kind==='event'&&m.address?`<p class="venue-address">${esc(m.address)}</p>`:''}${m.date?`<p class="venue-address">${esc(m.date.replace('T',' '))}</p>`:''}<div class="venue-bottom"></div></div>`;
      const actions=card.querySelector('.venue-bottom');
      if(m.phone){const a=document.createElement('a');a.className='pharmacy-action-btn call';a.href='tel:'+m.phone.replace(/[^+\d]/g,'');a.textContent='Ara';actions.append(a);}
      if(kind==='venue'){const a=document.createElement('a');a.className='pharmacy-action-btn map';a.href='https://maps.google.com/?q='+encodeURIComponent(m.address||r.title);a.target='_blank';a.rel='noopener noreferrer';a.textContent='Harita';actions.append(a);}
      if(/^https:\/\//.test(r.url)){const a=document.createElement('a');a.className='pharmacy-action-btn map';a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Bağlantıyı aç';actions.append(a);}
      container.append(card);
    }
    if(!container.children.length){const p=document.createElement('p');p.className='authors-state';p.textContent='Bu bölümde yayınlanmış kayıt yok.';container.append(p);}
  }
  function applyContent(){
    if(typeof GOKTURK_VENUES!=='undefined')GOKTURK_VENUES.splice(0,GOKTURK_VENUES.length,...live('venue').map(r=>({id:r.id,name:r.title,address:r.metadata.address||r.body,phone:r.metadata.phone||'',rating:r.metadata.rating||'',categoryName:r.category,img:r.image})));
    applyStories();
    if(typeof updateNotifBadge==='function')updateNotifBadge();
    const active=document.querySelector('.guide-tab-btn.active');
    if(active?.id==='gtab-venues')guide(document.getElementById('guide-section-content'),'venue');
    if(active?.id==='gtab-events')guide(document.getElementById('guide-section-content'),'event');
    if(active?.id==='gtab-emergency')guide(document.getElementById('guide-section-content'),'emergency');
    window.dispatchEvent?.(new Event('gokturk:content'));
  }
  async function refresh(force=false){
    if(pending)return pending;
    if(!force&&Date.now()-lastFetch<1500)return;
    pending=(async()=>{try{
      const response=await fetch(`${base}/bootstrap?v=2`,{cache:'no-store',signal:AbortSignal.timeout(4500)});if(!response.ok)throw Error('API');const data=await response.json();
      const next=JSON.stringify(data);const changed=signature!==next;const wasLoaded=loaded;
      records=(Array.isArray(data.records)?data.records:[]).map(r=>({...r,metadata:typeof r.metadata==='string'?JSON.parse(r.metadata||'{}'):r.metadata||{}}));signature=next;loaded=true;lastFetch=Date.now();
      try{localStorage.setItem('gokturk_public_content',JSON.stringify(data));}catch{}
      if(changed){settings(data.settings||{});applyContent();}
      if(typeof postsMap!=='undefined')for(const [id,post] of postsMap){if(isHidden(post.control_kind||'news',id))postsMap.delete(id);}
      if(changed&&wasLoaded){
        if(typeof authorsLoaded!=='undefined')authorsLoaded=false;
        if(typeof magPostsLoaded!=='undefined')magPostsLoaded=false;
        if(typeof loadCategories==='function')void loadCategories();
        if(typeof loadNewsFeed==='function')void loadNewsFeed(true);
        if(typeof loadHeadlinesAndBreaking==='function')void loadHeadlinesAndBreaking();
        if(typeof currentActiveTab!=='undefined'&&currentActiveTab==='magazine'&&typeof loadMagazinePosts==='function')void loadMagazinePosts(false);
        if(typeof currentActiveTab!=='undefined'&&currentActiveTab==='authors'&&typeof loadAuthors==='function'){void loadAuthors().then(()=>{if(typeof currentAuthor!=='undefined'&&currentAuthor&&typeof openAuthorDetail==='function')openAuthorDetail(currentAuthor.id);});}
      }
    }catch{/* Keep the last public snapshot during an outage. */}finally{pending=null;}})();return pending;
  }
  try{const cached=JSON.parse(localStorage.getItem('gokturk_public_content')||'null');if(cached?.records){records=cached.records.map(r=>({...r,metadata:r.metadata||{}}));settings(cached.settings||{});}}catch{}
  const boot=refresh(true);
  window.GokturkControl=Object.freeze({refresh:()=>refresh(true),idOf,isHidden,ready:()=>loaded,records:kind=>live(kind).map(r=>({...r,metadata:{...r.metadata}}))});
  function wrap(name,transform){const original=NovaAPI[name];if(!original)return;NovaAPI[name]=async(...args)=>{const localOnly=Number(args[0])>=8000000000000&&['getCategoryPosts','getAuthorArticles'].includes(name);const result=localOnly?(name==='getCategoryPosts'?{posts:[],meta:{has_more:false}}:{articles:[],meta:{has_more:false}}):await original.apply(NovaAPI,args);await boot;return transform(result,args);};}
  wrap('getLatest',(result,args)=>{const posts=merge(result.posts,'news',args[0]===1?live('news').map(postOf):[]);return {...result,posts,error:posts.length?false:result.error};});
  wrap('getHeadlines',result=>merge(result,'news',live('news').filter(r=>place(r)==='headline').map(postOf),'headline'));
  wrap('getBreaking',result=>merge(result,'news',live('news').filter(r=>place(r)==='breaking').map(postOf),'breaking'));
  wrap('getPopular',result=>merge(result,'news'));
  wrap('search',(result,args)=>merge(result,'news',live('news').filter(r=>fold(r.title+' '+r.body).includes(fold(args[0]))).map(postOf)));
  wrap('getCategories',result=>{const replacements=new Map(live('category').filter(r=>r.external_id).map(r=>[String(r.external_id),r]));categories=[...live('category').map(r=>({id:idOf(r),control_id:r.id,name:r.title})),...(result||[]).filter(r=>!isHidden('category',r.id)).map(r=>replacements.has(String(r.id))?{...r,name:replacements.get(String(r.id)).title}:r)];for(const row of live('news')){const id=String(row.metadata.category_id||'');if(/^\d+$/.test(id)&&row.category&&!categories.some(c=>String(c.id)===id)&&!isHidden('category',id))categories.push({id:Number(id),name:row.category});}categories=categories.filter((r,i,list)=>list.findIndex(c=>String(c.id)===String(r.id))===i);return categories;});
  wrap('getCategoryPosts',(result,args)=>{const magazine=Number(args[0])===17;const kind=magazine?'magazine':'news';const category=categories.find(c=>Number(c.id)===Number(args[0]));const extras=args[1]===1?live(kind).filter(r=>magazine||[String(args[0]),String(category?.control_id||'')].includes(String(r.metadata.category_id))||fold(r.category)===fold(category?.name)).map(postOf):[];const posts=merge(result.posts,kind,extras);return {...result,posts,error:posts.length?false:result.error};});
  const originalDetail=NovaAPI.getPostDetail;
  NovaAPI.getPostDetail=async id=>{await boot;const kinds=['news','magazine','event','venue','story'];const local=records.find(r=>kinds.includes(r.kind)&&idOf(r)===Number(id));if(local)return local.status==='published'?postOf(local):null;return originalDetail.call(NovaAPI,id);};
  wrap('getAuthors',result=>{const replacements=new Map(live('author').filter(r=>/^\d+$/.test(r.external_id||'')).map(r=>[String(r.external_id),r]));const toAuthor=r=>({id:idOf(r),name:r.title,description:r.body,image:r.image?{original:r.image}:null});return [...live('author').map(toAuthor),...(result||[]).filter(r=>!isHidden('author',r.id)).map(r=>replacements.has(String(r.id))?toAuthor(replacements.get(String(r.id))):r)].filter((r,i,list)=>list.findIndex(x=>String(x.id)===String(r.id))===i);});
  wrap('getAuthorArticles',(result,args)=>{const author=live('author').find(r=>idOf(r)===Number(args[0]));const posts=live('column').filter(r=>[String(args[0]),String(author?.id||''),String(author?.external_id||'')].includes(String(r.metadata.author_id)));return {articles:merge(result?.articles,'column',args[1]===1?posts.map(postOf):[]),meta:result?.meta||{}};});
  const originalArticle=NovaAPI.getArticleDetail;if(originalArticle)NovaAPI.getArticleDetail=async id=>{await boot;const local=records.find(r=>r.kind==='column'&&idOf(r)===Number(id));return local?(local.status==='published'?postOf(local):null):originalArticle.call(NovaAPI,id);};
  const originalHit=NovaAPI.trackHit;NovaAPI.trackHit=id=>{if(Number(id)<8000000000000)return originalHit.call(NovaAPI,id);};
  const originalRelated=NovaAPI.getRelatedPosts;if(originalRelated)NovaAPI.getRelatedPosts=async(id,...args)=>{await boot;return Number(id)>=8000000000000?[]:merge(await originalRelated.call(NovaAPI,id,...args),'news');};
  if(typeof populateStoriesFromHeadlines==='function')populateStoriesFromHeadlines=()=>applyStories();
  if(typeof renderGuideVenues==='function')renderGuideVenues=()=>guide(document.getElementById('guide-section-content'),'venue');
  if(typeof renderGuideEmergency==='function')renderGuideEmergency=()=>guide(document.getElementById('guide-section-content'),'emergency');
  if(typeof renderGuidePharmacies==='function'){const original=renderGuidePharmacies;renderGuidePharmacies=()=>{const tab=document.querySelector('.guide-tab-btn.active');if(!tab||tab.id==='gtab-pharmacy')original();};}
  if(typeof openVenueSheet==='function')openVenueSheet=()=>{guide(document.getElementById('sheet-venue-list'),'venue');openSheet('sheet-venue');};
  if(typeof switchGuideTab==='function'){const original=switchGuideTab;switchGuideTab=tab=>{original(tab);if(tab==='events')guide(document.getElementById('guide-section-content'),'event');};}
  if(typeof getAppNotifications==='function')getAppNotifications=()=>{let saved=[],dismissed=[];try{saved=JSON.parse(localStorage.getItem('gokturk_user_notifications')||'[]');dismissed=JSON.parse(localStorage.getItem('gokturk_dismissed_notifications')||'[]');}catch{}return live('notification').map(r=>{const id=(r.external_id?.replace(/^app:/,'')||r.id).replace(/[^a-zA-Z0-9_-]/g,'_');return {id,publishedAt:r.updated_at,title:r.title,desc:r.body,tagText:r.category,type:r.metadata.type||'local',time:typeof formatTimeAgo==='function'?formatTimeAgo(r.updated_at):'',img:r.image,actionType:r.metadata.action||'toast',newsId:Number(r.metadata.news_id)||null,topic:r.metadata.push_topic||(r.metadata.action==='magazine'?'magazine':r.metadata.action==='pharmacy'?'pharmacy':'breaking'),unread:saved.find(n=>n.id===id)?.unread!==false};}).filter(r=>!dismissed.includes(r.id)&&(r.topic!=='pharmacy'||Number.isFinite(Date.parse(r.publishedAt))&&Date.now()-Date.parse(r.publishedAt)>=0&&Date.now()-Date.parse(r.publishedAt)<86400000));};
  if(typeof dismissNotification==='function'){const original=dismissNotification;dismissNotification=(id,event)=>{try{const ids=JSON.parse(localStorage.getItem('gokturk_dismissed_notifications')||'[]');localStorage.setItem('gokturk_dismissed_notifications',JSON.stringify([...new Set([...ids,id])].slice(-500)));}catch{}return original(id,event);};}
  const tabs=document.querySelector('.guide-tabs-pill');if(tabs&&!document.getElementById('gtab-events')){const button=document.createElement('button');button.id='gtab-events';button.className='guide-tab-btn';button.textContent='Etkinlikler';button.onclick=()=>switchGuideTab('events');tabs.append(button);}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refresh(true);});
  window.addEventListener?.('online',()=>void refresh(true));
  if(typeof window.setInterval==='function')window.setInterval(()=>{if(!document.hidden)void refresh();},2000);

  async function compress(photo){const image=new Image();image.src=photo;await image.decode();const scale=Math.min(1,1400/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const result=canvas.toDataURL('image/jpeg',.7);if(result.length>700000)throw new Error('Görsellerden biri çok büyük. Daha küçük bir görsel seçin.');return result;}
  handleReportSubmit=async(event)=>{
    event.preventDefault();const form=event.target;const button=form.querySelector('button[type=submit]');if(button.disabled)return;
    const original=button.innerHTML;button.disabled=true;button.textContent='Editör masasına iletiliyor…';
    try{
      const payload={title:document.getElementById('report-title').value,category:document.getElementById('report-category').value,location:document.getElementById('selected-location-label').textContent,description:document.getElementById('report-desc').value,photos:await Promise.all(reportSelectedPhotos.slice(0,3).map(compress))};
      const response=await fetch(`${base}/reports`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(25000)});const result=await response.json();if(!response.ok)throw new Error(result.error||'Başvuru kaydedilemedi.');
      try{const history=JSON.parse(localStorage.getItem('gokturk_user_reports')||'[]');history.unshift({id:result.id,title:payload.title,category:payload.category,location:payload.location,desc:payload.description,tracking_token:result.tracking_token,photoCount:payload.photos.length,date:new Date().toISOString(),status:'Editör masasına ulaştı'});localStorage.setItem('gokturk_user_reports',JSON.stringify(history.slice(0,50)));}catch(_){}
      window.dispatchEvent?.(new Event('gokturk:report-received'));
      form.reset();reportSelectedPhotos=[];renderReportThumbnails();showToast('İhbarınız editör masasına kaydedildi.');
    }catch(error){showToast(error.message||'Bağlantı kurulamadı. Başvurunuz silinmedi, yeniden deneyin.');}
    finally{button.disabled=false;button.innerHTML=original;}
  };
})();
