/* Keep visual and keyboard order consistent for initial and dynamic page headers. */
(() => {
 const back='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg>';
 function normalizeHeaders(){
  for(const header of document.querySelectorAll('.library-page .sheet-header')){
   const button=header.querySelector('.sheet-close-btn');if(!button||button.dataset.mobileBack==='true')continue;
   button.dataset.mobileBack='true';button.innerHTML=back;button.setAttribute('aria-label','Geri dön');button.setAttribute('type','button');if(header.firstElementChild!==button)header.prepend(button);
  }
 }
 normalizeHeaders();
 new MutationObserver(changes=>{if(changes.some(change=>change.addedNodes.length))normalizeHeaders();}).observe(document.body,{childList:true,subtree:true});
 const open=document.getElementById('daily-open');if(open){open.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';open.setAttribute('aria-label','Günün özetini aç');}
 const search=document.querySelector('#sheet-search>.bottom-sheet');
 if(search&&!search.querySelector('.search-page-content')){
  const content=document.createElement('div');content.className='sheet-scroll-body search-page-content';
  for(const node of [...search.children])if(!node.matches('.sheet-header,.sheet-drag-handle'))content.append(node);
  search.append(content);
 }
})();
