(()=>{
  const search=document.getElementById('product-search'),type=document.getElementById('product-type'),area=document.getElementById('product-area'),stage=document.getElementById('product-stage'),count=document.getElementById('product-count'),empty=document.getElementById('no-results');
  let cards=[...document.querySelectorAll('.catalog-card')];
  const grid=document.querySelector?.('.catalog-grid');let pageLimit=25,more;
  if(grid?.after&&document.createElement){more=document.createElement('button');more.type='button';more.id='catalog-more';more.className='button';more.hidden=true;more.addEventListener('click',()=>{pageLimit+=25;update(false,true)});grid.after(more);}

  function addOptions(select,attribute,container){const values=[...new Set(cards.map(card=>card.dataset[attribute]).filter(Boolean))].sort();for(const value of values){if(![...select.options].some(option=>option.value===value)){const option=document.createElement('option');option.value=value;option.textContent=document.documentElement?.lang?.startsWith('zh')?({'API':'原料药','Intermediate':'医药中间体','Anti-infective':'抗感染','Cardiovascular':'心脑血管','Respiratory':'呼吸系统','Central nervous system':'中枢神经系统','Commercial':'商业化','Development':'研发','Research':'研发档案','R&D':'研发'}[value]||value):value;select.append(option)}}if(container)container.hidden=!values.length}
  addOptions(type,'kind');addOptions(area,'area',document.getElementById('area-filter'));addOptions(stage,'stage',document.getElementById('stage-filter'));
  const vertical=document.getElementById('core-vertical');const controls={q:search,type,area,stage,...(vertical?{vertical}:{})};
  function classify(){for(const c of cards){if(c.dataset.vertical)continue;const s=c.dataset.search||'';c.dataset.vertical=c.dataset.stage==='R&D'?'Research':/floxacin|quinolone/.test(s)?'Quinolones':/ceph|cef[a-z]|7-aca|7-adca|7-acca/.test(s)?'Cephalosporins':/inhalation|budesonide|fluticasone|formoterol|tiotropium|glycopyrronium|beclomethasone|mometasone|indacaterol|ipratropium|levalbuterol|revefenacin|umeclidinium|vilanterol|ensifentrine/.test(s)?'Inhalation APIs':/fermentation|amphotericin|nystatin|caspofungin|micafungin|anidulafungin|rifamycin|daptomycin/.test(s)?'Fermentation APIs':c.dataset.kind==='Intermediate'?'Key Intermediates':'Extended Catalog'}}classify();
  // Search identifiers independently of presentation, labels and typographic hyphens.
  const clean=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[‐‑‒–—−]/g,'-').trim();
  const identifier=value=>{
    const term=clean(value).replace(/^(?:cas(?:\s*(?:no\.?|number|rn|号|编号))?|登记号)\s*[:#]?\s*/,'').replace(/\s/g,'');
    return /^(?:\d{2,7}-\d{2}-\d|\d{5,10})$/.test(term)?term.replace(/-/g,''):'';
  };
  const casLookup=value=>!!identifier(value);
  const compact=value=>clean(value).replace(/[\s-]/g,'');
  function editDist(a,b){if(Math.abs(a.length-b.length)>2)return 9;const m=a.length,n=b.length;let prev=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const cur=[i];let rowMin=i;for(let j=1;j<=n;j++){const cost=a[i-1]===b[j-1]?0:1;cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+cost);if(cur[j]<rowMin)rowMin=cur[j]}if(rowMin>2)return 9;prev=cur}return prev[n]}
  const zhHomophones={'霉':'梅','塑':'素','肃':'素','希':'西','惜':'西','琳':'林','临':'林','蒂':'替','地':'替','莎':'沙','还':'环','包':'孢','胞':'孢','奎':'喹','若':'诺','铜':'酮','算':'酸','安':'氨','绿':'氯','弗':'氟','假':'甲','黄':'磺','啊':'阿','默':'莫','投':'头','皮':'匹','洛':'罗','每':'美','啦':'拉','座':'唑','左':'唑','纯':'醇','脂':'酯','纸':'酯','迷':'醚','分':'酚','派':'哌','赛':'噻','比':'吡','密':'嘧','定':'啶','清':'嗪','太':'肽','肝':'苷','甘':'苷','硝':'消','芬':'分','普':'谱','氟':'伏'};
  const zhFold=s=>[...String(s||'')].map(ch=>zhHomophones[ch]||ch).join('');
  function suggest(q){
    const term=compact(q),hasHan=/[\u4e00-\u9fff]/.test(term);
    if((hasHan?term.length<2:term.length<4)||/^\d+$/.test(term))return [];
    const zh=document.documentElement?.lang?.startsWith('zh'),maxD=term.length<=5?1:2,hits=[];
    const fTerm=hasHan?zhFold(term):term;
    for(const card of cards){
      const title=(card.querySelector?.('h2 a')?.textContent||'').trim();
      const cas=card.querySelector?.('.cas')?.textContent?.match(/\d{2,7}-\d{2}-\d/)?.[0]||'';
      const tokens=(clean(card.dataset.search).split(/[\s,;()]+/)).filter(w=>(/[\u4e00-\u9fff]/.test(w)?w.length>=2:w.length>=4)&&!/^\d+$/.test(w));
      let best=9;
      const tComp=compact(title),fTitle=hasHan?zhFold(tComp):tComp,fCore=hasHan?fTitle.replace(/[a-z]+$/,''):fTitle;
      if(tComp)best=Math.min(best,editDist(term,tComp),hasHan?editDist(fTerm,fTitle):9,hasHan&&fCore.length>=2?editDist(fTerm,fCore):9,editDist(term,tComp.slice(0,Math.max(term.length,tComp.length))));
      for(const w of tokens){const d=Math.min(editDist(term,w),hasHan?editDist(fTerm,zhFold(w)):9,hasHan?editDist(fTerm,zhFold(w).replace(/[a-z]+$/,'')):9);if(d<best)best=d;if(best<=0)break}
      if(best<=maxD)hits.push({title,cas,query:title,d:best});
    }
    return hits.sort((a,b)=>a.d-b.d||a.title.localeCompare(b.title)).filter((h,i,arr)=>arr.findIndex(x=>x.title===h.title)===i).slice(0,3);
  }
  function addCatalogReferral(event){
    const link=event.target.closest?.('.catalog-card a[href], #no-results a[href]');if(!link||!casLookup(search.value))return;
    const target=new URL(link.href,location.href);
    if(target.origin!==location.origin||!/^\/(?:zh\/)?(?:contact|products\/[a-z0-9-]+|(?:catalog|product)-[a-z0-9-]+)(?:\.html)?\/?$/.test(target.pathname))return;
    const referral=target.searchParams.get('source')||new URLSearchParams(location.search).get('source');
    if(!/^news-[a-z0-9-]{1,100}$/.test(referral||''))target.searchParams.set('source','cas-lookup');
    link.href=target.pathname+target.search+target.hash;
  }
  document.addEventListener('click',addCatalogReferral);

  const scopeResult=document.getElementById('scope-search-results'),scopeData=document.getElementById('scope-search-index');
  let scope=[];try{if(scopeData)scope=JSON.parse(scopeData.textContent)}catch{}
  function showScope(q,seen){
    if(!scopeResult)return 0;
    const term=compact(q),zh=document.documentElement?.lang?.startsWith('zh'),digits=identifier(q);
    const found=[];
    if(term.length>=2&&!vertical?.value&&!area.value&&!stage.value){
      for(const item of scope){
        if(type.value&&item.kind!==type.value)continue;
        const cas=identifier(item.cas);
        if(seen.has(item.path)||(cas&&seen.has(cas)))continue;
        if(digits?digits!==cas:![item.name,item.alias,item.zh].some(v=>compact(v).includes(term)))continue;
        found.push(item);
        seen.add(item.path);
        if(cas)seen.add(cas);
        if(found.length===8)break;
      }
    }
    scopeResult.replaceChildren();scopeResult.hidden=!found.length;
    if(found.length){const h=document.createElement('p');h.textContent=zh?'匹配的寻源资料（不代表确认供货）':'Matching sourcing profiles (availability subject to confirmation)';scopeResult.append(h);const links=document.createElement('div');links.className='home-focus-links';for(const x of found){const a=document.createElement('a');a.href=zh&&x.zhPath?x.zhPath:x.path;a.textContent=(zh&&x.zh?x.zh:x.name)+(x.cas?' · CAS '+x.cas:'');links.append(a)}scopeResult.append(links)}
    return found.length;
  }
  let ignoredParams=[],filterWarn=null;
  if(count?.before&&typeof document.createElement==='function'){filterWarn=document.createElement('p');filterWarn.id='filter-warning';filterWarn.className='lt-filter-warn';filterWarn.setAttribute?.('role','status');filterWarn.hidden=true;const bar=count.closest?.('.catalog-view-toggle');(bar?.before?bar:count).before(filterWarn)}
  function readLocation(){
    ignoredParams=[];
    const params=new URLSearchParams(location.search);
    for(const [key,control] of Object.entries(controls)){
      const raw=params.get(key)||'';
      if(key==='q'){control.value=raw;continue}
      const mapped=raw==='Phase 3 Pipeline'&&key==='vertical'?'Research':raw;
      if(!mapped){control.value='';continue}
      const valid=!control.options||[...control.options].some(o=>o.value===mapped);
      if(valid)control.value=mapped;
      else{control.value='';ignoredParams.push(key+'='+raw.slice(0,40))}
    }
  }
  function update(writeUrl=false,keepLimit=false){
    if(!keepLimit)pageLimit=25;
    const paged=Boolean(more&&!search.value.trim()&&!type.value&&!area.value&&!stage.value&&!vertical?.value);
    const q=clean(search.value),digits=identifier(q),term=compact(q),seen=new Set();
    let n=0;
    for(const card of cards){
      const data=card.dataset;
      const cas=identifier(card.querySelector?.('.cas')?.textContent||data.search.match(/\d{2,7}-\d{2}-\d\b/)?.[0]);
      const partialCas=/^\d{4,9}$/.test(term)&&!digits&&cas?compact(cas).includes(term):false;
      const matches=digits?digits===cas:partialCas||!q||clean(data.search).includes(q)||(term.length>1&&compact(data.search).includes(term));
      const show=matches&&(!type.value||data.kind===type.value)&&(!area.value||data.area===area.value)
        &&(!stage.value||data.stage===stage.value)&&(!vertical?.value||data.vertical===vertical.value);
      card.hidden=!show||(paged&&n>=pageLimit);
      if(show){
        n++;
        if(cas)seen.add(cas);
        const path=card.querySelector?.('h2 a')?.getAttribute?.('href');
        if(path)seen.add(path.replace(/^\/zh\//,'/'));
      }
    }
    const tr=(key,fallback)=>typeof window.lentoTranslate==='function'?window.lentoTranslate(key,fallback):fallback;count.textContent=document.documentElement?.lang?.startsWith('zh')?n+' 项物料':n+' '+tr(n===1?'catalogCountOne':'catalogCountMany',n===1?'product':'products');if(filterWarn){if(ignoredParams.length){const zh=document.documentElement?.lang?.startsWith('zh');filterWarn.textContent=zh?`未识别的筛选条件（${ignoredParams.join('、')}）已忽略，当前显示全部 ${n} 项物料。`:`Unrecognized filter (${ignoredParams.join(', ')}) was ignored — showing ${n} matching materials.`;filterWarn.hidden=false}else filterWarn.hidden=true}if(more){more.hidden=!paged||n<=pageLimit;more.textContent=document.documentElement?.lang?.startsWith('zh')?`继续查看（已显示 ${Math.min(n,pageLimit)} / ${n} 项）`:`Show more profiles (${Math.min(n,pageLimit)} / ${n})`;}const scopeCount=showScope(q,seen);if(scopeCount)count.textContent+=document.documentElement?.lang?.startsWith('zh')?' · '+scopeCount+' 项扩展档案':' · '+scopeCount+' additional profiles';empty.hidden=n!==0||scopeCount>0;
    let dym=empty.querySelector?.('.lt-dym');
    if(!empty.hidden&&typeof document.createElement==='function'&&typeof empty.prepend==='function'){
      const alts=suggest(q);
      if(alts.length){
        if(!dym){dym=document.createElement('div');dym.className='lt-dym';empty.prepend(dym)}
        dym.replaceChildren();
        const zh=document.documentElement?.lang?.startsWith('zh');
        const label=document.createElement('span');label.textContent=zh?'您是否要找：':'Did you mean:';dym.append(label);
        for(const alt of alts){
          const b=document.createElement('button');b.type='button';b.textContent=alt.title+(alt.cas?' · CAS '+alt.cas:'');
          b.onclick=()=>{search.value=alt.query;update(true);search.focus()};dym.append(b);
        }
      }else if(dym)dym.remove();
    }else if(dym)dym.remove();
    const lead=empty.querySelector?.('p a');if(lead)lead.href=(document.documentElement?.lang?.startsWith('zh')?'/zh/contact?':'/contact?')+new URLSearchParams({topic:'Supplier search',...(search.value.trim()?{product:search.value.trim().slice(0,180)}:{})}).toString();if(writeUrl){const url=new URL(location.href);for(const [key,control] of Object.entries(controls)){if(control.value.trim())url.searchParams.set(key,control.value.trim());else url.searchParams.delete(key)}history.replaceState(null,'',url)}}
  function syncControls(){
    if(typeof CustomEvent==='function')document.dispatchEvent(new CustomEvent('catalog:filters'));
  }
  document.getElementById('clear-product-filters')?.addEventListener('click',()=>{ignoredParams=[];for(const control of Object.values(controls))control.value='';update(true);syncControls();search.focus()});
  document.querySelectorAll('[data-catalog-view]').forEach(button=>button.addEventListener?.('click',()=>{const compact=button.dataset.catalogView==='table';document.querySelector('.catalog-grid')?.classList.toggle('compact-view',compact);document.querySelectorAll('[data-catalog-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
  readLocation();update();document.addEventListener('lento:language',()=>update());document.addEventListener('catalog:updated',()=>{cards=[...document.querySelectorAll('.catalog-card')];addOptions(type,'kind');addOptions(area,'area',document.getElementById('area-filter'));addOptions(stage,'stage',document.getElementById('stage-filter'));readLocation();update();syncControls()});search.addEventListener('input',()=>{ignoredParams=[];update(true)});for(const control of [type,area,stage,...(vertical?[vertical]:[])])control.addEventListener('change',()=>{ignoredParams=[];update(true)});window.addEventListener('popstate',()=>{readLocation();update();syncControls()});
})();
