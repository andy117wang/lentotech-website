/* Shared public navigation and local Spotlight. Only public product intelligence. */
(()=>{
  const header=document.querySelector('.editorial-header'),dialog=document.querySelector('#global-spotlight');if(!header||!dialog)return;
  const field=dialog.querySelector('#spotlight-query'),results=dialog.querySelector('[data-spotlight-results]'),opener=header.querySelector('[data-spotlight-open]'),close=dialog.querySelector('[data-spotlight-close]');
  const menu=header.querySelector('.site-menu'),nav=header.querySelector('#primary-links'),lang=header.querySelector('#language');
  const code=()=>document.documentElement.lang.startsWith('zh')?'zh':document.documentElement.lang.split('-')[0];
  const copy={en:['Search API, CAS number or CDMO','Search results','Browse all sourcing materials','No matching materials. Submit a sourcing request.','Close search','Search','Supplier procurement','Privacy','Terms','Request a quote'],zh:['搜索原料药、CAS 或 CDMO','搜索结果','查看全部寻源物料','未找到匹配物料，可提交采购需求。','关闭检索','检索','供应商采购合作','隐私','使用说明','询单报价'],ja:['原薬、CAS、CDMOを検索','検索結果','すべての調達対象','該当なし。調達相談をご利用ください。','検索を閉じる','検索','調達パートナー','プライバシー','利用条件','見積依頼'],es:['Buscar API, CAS o CDMO','Resultados','Ver todos los materiales','Sin coincidencias. Envíe una consulta.','Cerrar búsqueda','Buscar','Proveedores','Privacidad','Condiciones','Solicitar cotización'],pt:['Pesquisar IFA, CAS ou CDMO','Resultados','Ver materiais','Sem resultados. Envie uma consulta.','Fechar pesquisa','Pesquisar','Fornecedores','Privacidade','Condições','Solicitar cotação']};
  const words=()=>copy[code()]||copy.en;
  const footerCopy={en:["Pharmaceutical sourcing, technical documentation and CDMO partner coordination.","© 2026 LentoTech. Information is for business discussion only; listings do not establish stock, approval or qualification. Not regulatory or medical advice."],zh:["医药原料药寻源、技术资料与CDMO项目协调。","© 2026 LentoTech。信息仅用于商务讨论，不代表现货、注册批准或资质确认，亦不构成法规或医疗建议。"],ja:["医薬品の調達、技術資料、CDMO パートナーの調整。","© 2026 LentoTech。本情報は商談用です。在庫、承認、資格を保証せず、規制・医療上の助言ではありません。"],es:["Suministro farmacéutico, documentación técnica y coordinación CDMO.","© 2026 LentoTech. Información para conversaciones comerciales; no acredita existencias, aprobación ni cualificación. No es asesoramiento médico ni regulatorio."],pt:["Fornecimento farmacêutico, documentação técnica e coordenação CDMO.","© 2026 LentoTech. Informação para discussão comercial; não comprova estoque, aprovação ou qualificação. Não constitui aconselhamento médico ou regulatório."]};
  function refresh(){const w=words();const f=footerCopy[code()]||footerCopy.en;const a=document.querySelector('[data-shell-brandcopy]'),b=document.querySelector('[data-shell-disclaimer]');if(a)a.textContent=f[0];if(b)b.textContent=f[1];field.placeholder=w[0];field.setAttribute('aria-label',w[0]);results.setAttribute('aria-label',w[1]);close.setAttribute('aria-label',w[4]);opener.setAttribute('aria-label',w[5]);for(const n of document.querySelectorAll('[data-shell-word]')){const j=Number(n.dataset.shellWord);n.textContent=w[j]||n.textContent}}
  // Copy only public routing parameters. Keep draft fields out of URLs and persistent storage.
  const transferable=new Set(['q','type','area','stage','vertical','product','cas','item','topic','trade_code','focus','source','intent','role','ref','docs']);
  const draftKey='lentotech:locale-draft';
  const form=/^\/(?:zh\/)?contact\/?$/.test(location.pathname)?document.querySelector('#inquiry-form'):null;
  const fields=['type','product','company','name','email','stage','market','quantity','specification','documents','requirement'];
  const autoTemplates=[
    ['Please confirm which quality and regulatory documents are available for this product.','请确认该产品可提供哪些质量和注册资料。'],
    ['Please assess R&D feasibility. Target market, intended use and project stage: ','请评估研发项目可行性。目标市场、用途与项目阶段：']
  ];
  const translateAutoNote=val=>{
    const trimmed=String(val||'').trim();
    const targetZh=code()==='zh';
    for(const [en,zh] of autoTemplates){
      if(trimmed===en.trim()||trimmed===zh.trim())return targetZh?zh:en;
    }
    return val;
  };
  const control=name=>form?.elements.namedItem(name);
  function route(a){
    const next=new URL(a.getAttribute('href'),location.href);
    next.search='';
    for(const [key,value] of new URLSearchParams(location.search))if(transferable.has(key))next.searchParams.append(key,value);
    return next.pathname+next.search;
  }
  try{
    const raw=sessionStorage.getItem(draftKey);
    if(raw){
      sessionStorage.removeItem(draftKey);
      const draft=JSON.parse(raw);
      if(form&&draft.target===location.pathname+location.search&&draft.until>Date.now()){
        for(const key of fields){
          const input=control(key),value=draft.values[key];
          if(!input||typeof value!=='string')continue;
          input.value=key==='requirement'?translateAutoNote(value):value;
          if(key==='product'||key==='requirement')input.dispatchEvent(new Event('input',{bubbles:true}));
        }
        control('documents')?.dispatchEvent(new Event('input',{bubbles:true}));
        if(draft.open)form.querySelector('.sourcing-brief-fields')?.setAttribute('open','');
      }
    }
  }catch{}
  for(const a of header.querySelectorAll('[data-static-lang]')){
    a.setAttribute('href',route(a));
    a.addEventListener('click',event=>{
      const target=route(a);
      a.setAttribute('href',target);
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      if(a.dataset.staticLang===code()){event.preventDefault();return}
      try{localStorage.setItem('lentotech-language',a.dataset.staticLang)}catch{}
      if(!form)return;
      const values={};
      for(const key of fields)if(control(key))values[key]=control(key).value;
      const open=!!form.querySelector('.sourcing-brief-fields[open]');
      try{
        sessionStorage.setItem(draftKey,JSON.stringify({target,until:Date.now()+60000,values,open}));
      }catch{
        // If storage is disabled leave the draft intact unless the buyer agrees to navigate.
        if(!window.confirm(code()==='zh'?'切换语言会清空已填写的内容。继续吗？':'Switching languages will clear your draft. Continue?'))event.preventDefault();
      }
    });
  }
  refresh();document.addEventListener('lento:language',()=>{refresh();if(dialog.open)draw()});
  if(header.dataset.shellStatic==='yes'){
    const narrow=matchMedia('(max-width:880px)');
    const setOpen=open=>{menu.hidden=!narrow.matches;nav.hidden=narrow.matches&&!open;menu.setAttribute('aria-expanded',String(open));document.body.classList.toggle('swiss-menu-open',narrow.matches&&open)};
    setOpen(false);narrow.addEventListener('change',()=>setOpen(false));menu.addEventListener('click',()=>setOpen(nav.hidden));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&narrow.matches&&!nav.hidden){setOpen(false);menu.focus()}});
  }
  if(header.dataset.shellStatic==='yes'||document.querySelector('link[rel=alternate][hreflang="zh-CN"]'))lang?.addEventListener('change',()=>{const choice=lang.value,alt=document.querySelector('link[rel=alternate][hreflang="'+(choice==='zh'?'zh-CN':choice)+'"]');if(alt||header.dataset.shellStatic==='yes')location.href=alt?.href||('/?lang='+encodeURIComponent(choice));});
  let data=null,loading=null;const norm=x=>String(x||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  async function load(){if(data)return data;if(!loading)loading=fetch('/public-search.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(x=>{data=Array.isArray(x)?x:[];return data}).catch(()=>{data=[];return data});return loading}
  let tick=0;
  function safePath(x){return typeof x==='string'&&x.startsWith('/')&&!x.startsWith('//')}
  async function draw(){const my=++tick,q=norm(field.value).replace(/^(?:cas(?:no|number|rn|号|编号)?|登记号)(?=\d{5,10}$)/,'');const w=words();results.replaceChildren();if(q.length<2){const a=document.createElement('a');a.href=code()==='zh'?'/zh/products':'/products';a.textContent=w[2]+' ›';results.append(a);return}const all=await load();if(my!==tick)return;
    const sections=[
      ['/services','CDMO project assessment','CDMO 项目评估','technology transfer partner selection 技术转移 合同研发'],
      ['/sourcing/cdmo/fermentation-cdmo/','Fermentation CDMO','发酵 CDMO','fermentation scale up 发酵 放大'],
      ['/sourcing/cdmo/manufacturing-network/','Manufacturing network','合作制造网络','facility audit plant capacity 工厂 产能 验厂'],
      ['/quality/','Supplier qualification','供应商质量评估','quality GMP COA audit DMF CEP 质量 审计 质检'],
      ['/insights/','Technical procurement guides','采购技术指南','insights technical guides 技术洞察'],
      ['/news','Pharma intelligence','产业情报','news industry 新闻 资讯'],
      ['/contact','Request a quote','提交询价','quote RFQ contact 联系 报价']
    ];
    for(const [path,en,zh,terms] of sections){
      if(!norm([en,zh,terms].join(' ')).includes(q))continue;
      const link=document.createElement('a');link.className='spotlight-result';
      link.href=(code()==='zh'?'/zh':'')+path;
      link.textContent=code()==='zh'?zh:en;results.append(link);
    }
    const scored=all.map(x=>{const name=norm(x.name),cas=norm(x.cas),alias=norm(x.alias),zh=norm(x.zh),formula=norm(x.formula),category=norm(x.category);if(/^\d{5,10}$/.test(q))return {x,score:cas===q?100:0};return {x,score:cas===q||name===q||zh===q||formula===q?100:name.startsWith(q)||cas.startsWith(q)||zh.startsWith(q)?70:name.includes(q)||alias.includes(q)||cas.includes(q)||zh.includes(q)||formula.includes(q)||category.includes(q)?35:0}}).filter(v=>v.score).sort((a,b)=>b.score-a.score);
    const seen=new Set();for(const {x} of scored){const key=norm(x.cas)||norm(x.name);if(seen.has(key))continue;seen.add(key);const url=code()==='zh'&&safePath(x.zhPath)?x.zhPath:x.path;if(!safePath(url))continue;const a=document.createElement('a');a.href=url;a.className='spotlight-result';const strong=document.createElement('strong');strong.textContent=code()==='zh'&&x.zh?x.zh:x.name;const meta=document.createElement('small');meta.textContent=[x.cas?'CAS '+x.cas:'',String(x.category||'').split(' / ')[code()==='zh'?1:0]||String(x.category||'').split(' / ')[0]].filter(Boolean).join(' · ');a.append(strong,meta);results.append(a);if(seen.size>=(q==="cdmo"?12:8))break}
    if(!results.children.length){const p=document.createElement('p');p.textContent=w[3];results.append(p);const a=document.createElement('a');a.href=(code()==='zh'?'/zh/contact':'/contact')+'?topic=Supplier%20search&product='+encodeURIComponent(field.value.trim().slice(0,180));a.textContent=w[9]+' ›';results.append(a)}
  }
  const type=document.querySelector('#product-type');
  if(type){
    const group=document.createElement('div');group.className='editorial-segment';group.setAttribute('role','group');group.setAttribute('aria-label',code()==='zh'?'物料类别':'Product categories');
    const controls=[['','All','全部'],['API','APIs','原料药'],['Intermediate','Intermediates','中间体'],['Research','R&D / CDMO','研发 / CDMO']];
    const buttons=controls.map(([value,en,zh])=>{const b=document.createElement('button');b.type='button';b.dataset.catalogSegment=value;b.textContent=code()==='zh'?zh:en;b.addEventListener('click',()=>{const vertical=document.querySelector('#core-vertical');if(value&&vertical?.value&&![...document.querySelectorAll('.catalog-card')].some(c=>c.dataset.kind===value&&c.dataset.vertical===vertical.value)){vertical.value='';vertical.dispatchEvent(new Event('change',{bubbles:true}));}type.value=value;type.dispatchEvent(new Event('change',{bubbles:true}));updateSegments()});group.append(b);return b});
    const updateSegments=()=>{buttons.forEach((b,i)=>{b.textContent=code()==='zh'?controls[i][2]:controls[i][1];b.setAttribute('aria-pressed',String(controls[i][0]===type.value))})};
    const filter=type.closest('.catalog-controls');if(filter){const row=document.createElement('div');row.className='editorial-filter-row';filter.before(row);row.append(group,filter);}type.closest('label')?.classList.add('editorial-type-select');type.addEventListener('change',updateSegments);document.addEventListener('catalog:filters',updateSegments);document.addEventListener('lento:language',updateSegments);updateSegments();
  }
  function open(){refresh();if(!dialog.open)dialog.showModal();field.focus();field.select();draw()}
  opener.addEventListener('click',open);close.addEventListener('click',()=>dialog.close());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dialog.open){e.preventDefault();e.stopImmediatePropagation();dialog.close();return}if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}},true);
  dialog.addEventListener('cancel',e=>{e.preventDefault();if(dialog.open)dialog.close()});
  field.addEventListener('input',draw);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>opener.focus());
})();
