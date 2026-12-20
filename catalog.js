(()=>{
  const search=document.getElementById('product-search'),type=document.getElementById('product-type'),area=document.getElementById('product-area'),stage=document.getElementById('product-stage'),count=document.getElementById('product-count'),empty=document.getElementById('no-results');
  let cards=[...document.querySelectorAll('.catalog-card')];
  function addOptions(select,attribute,container){const values=[...new Set(cards.map(card=>card.dataset[attribute]).filter(Boolean))].sort();for(const value of values){if(![...select.options].some(option=>option.value===value)){const option=document.createElement('option');option.value=value;option.textContent=value;select.append(option)}}if(container)container.hidden=!values.length}
  addOptions(type,'kind');addOptions(area,'area',document.getElementById('area-filter'));addOptions(stage,'stage',document.getElementById('stage-filter'));
  const controls={q:search,type,area,stage};
  const casLookup=value=>/^(?:\d{2,7}-\d{2}-\d|\d{5,10})$/.test(value.normalize('NFKC').trim());
  function addCatalogReferral(event){
    const link=event.target.closest?.('.catalog-card a[href], #no-results a[href]');if(!link||!casLookup(search.value))return;
    const target=new URL(link.href,location.href);
    if(target.origin!==location.origin||!/^\/(?:contact|(?:catalog|product)-[a-z0-9-]+)(?:\.html)?\/?$/.test(target.pathname))return;
    const referral=target.searchParams.get('source')||new URLSearchParams(location.search).get('source');
    if(!/^news-[a-z0-9-]{1,100}$/.test(referral||''))target.searchParams.set('source','cas-lookup');
    link.href=target.pathname+target.search+target.hash;
  }
  document.addEventListener('click',addCatalogReferral);

  function readLocation(){const params=new URLSearchParams(location.search);for(const [key,control] of Object.entries(controls))control.value=params.get(key)||''}
  function update(writeUrl=false){const q=search.value.trim().toLocaleLowerCase();const digits = /^\d{5,10}$/.test(q) ? q : '';
    let n=0;
    for(const card of cards){
      const cas = digits && card.querySelector?.('.cas')?.textContent.replace(/\D/g,'');
      const show=(!q||card.dataset.search.includes(q)||(digits && digits === cas))&&(!type.value||card.dataset.kind===type.value)&&(!area.value||card.dataset.area===area.value)&&(!stage.value||card.dataset.stage===stage.value);card.hidden=!show;if(show)n++}const tr=(key,fallback)=>typeof window.lentoTranslate==='function'?window.lentoTranslate(key,fallback):fallback;count.textContent=n+' '+tr(n===1?'catalogCountOne':'catalogCountMany',n===1?'product':'products');empty.hidden=n!==0;const lead=empty.querySelector?.('a');if(lead)lead.href='/contact?'+new URLSearchParams({topic:'Supplier search',...(search.value.trim()?{product:search.value.trim().slice(0,180)}:{})}).toString();if(writeUrl){const url=new URL(location.href);for(const [key,control] of Object.entries(controls)){if(control.value.trim())url.searchParams.set(key,control.value.trim());else url.searchParams.delete(key)}history.replaceState(null,'',url)}}
  document.getElementById('clear-product-filters')?.addEventListener('click',()=>{for(const control of Object.values(controls))control.value='';update(true);search.focus()});
  readLocation();update();document.addEventListener('lento:language',()=>update());document.addEventListener('catalog:updated',()=>{cards=[...document.querySelectorAll('.catalog-card')];addOptions(type,'kind');addOptions(area,'area',document.getElementById('area-filter'));addOptions(stage,'stage',document.getElementById('stage-filter'));readLocation();update()});search.addEventListener('input',()=>update(true));for(const control of [type,area,stage])control.addEventListener('change',()=>update(true));window.addEventListener('popstate',()=>{readLocation();update()});
})();
