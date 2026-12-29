/* LentoTech's public catalog matcher. Deterministic local search; never supplier qualification or AI predictions. */
(function(root){
  'use strict';
  const normalize=value=>String(value||'').normalize('NFKC').trim().toLocaleLowerCase().replace(/\s+/g,' ');
  const compact=value=>normalize(value).replace(/[^\p{L}\p{N}]/gu,'');
  function casKey(value){
    const raw=normalize(value).replace(/[‐‑‒–—−]/g,'-').replace(/^(?:cas(?:\s*(?:no\.?|number|rn|号|编号))?|登记号)\s*[:#]?\s*/,'').replace(/\s/g,'');
    return /^(?:\d{2,7}-\d{2}-\d|\d{5,10})$/.test(raw)?raw.replace(/-/g,''):'';
  }
  function rankProducts(index,raw){
    const q=normalize(raw),key=compact(raw);if(key.length<2)return [];
    const numericCAS=casKey(raw);
    return index.map(item=>{
      const name=normalize(item.name),aliases=[item.alias,item.zh].filter(Boolean).join(';').split(/[,;，；\n]+/).map(normalize).filter(Boolean),formula=normalize(item.formula),cas=casKey(item.cas);
      let score=0,reason='';
      if(numericCAS){if(cas&&cas===numericCAS){score=110;reason='matchCAS'}}
      else if(name===q||compact(name)===key){score=100;reason='matchName'}
      else if(aliases.some(x=>x===q||compact(x)===key)){score=95;reason='matchAlias'}
      else if(formula&&compact(formula)===key){score=90;reason='matchFormula'}
      else if(name.startsWith(q)||aliases.some(x=>x.startsWith(q))){score=70;reason='matchPartial'}
      else if(name.includes(q)||aliases.some(x=>x.includes(q)||compact(x).includes(key))){score=55;reason='matchPartial'}
      return {item,score,reason};
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.item.name.localeCompare(b.item.name,'en'));
  }
  const casQuery=query=>!!casKey(query);
  const withCAS=(href,query)=>casQuery(query)?href+(href.includes('?')?'&':'?')+'source=cas-lookup':href;
  const requestURL=query=>'/contact?'+new URLSearchParams({product:String(query||'').trim().slice(0,180),topic:'Supplier search'}).toString();
  // Only public deterministic routing. Never infer stock, grade, quantity or supplier identity.
  const focusAliases={'卡泊芬净':'Caspofungin','米卡芬净':'Micafungin','两性霉素b':'Amphotericin B','制霉菌素':'Nystatin','利福霉素':'Rifamycin','利福昔明':'Rifaximin','利福平':'Rifampicin','阿尼芬净':'Anidulafungin','吡美莫司':'Pimecrolimus','达巴万星':'Dalbavancin','达托霉素':'Daptomycin','纳他霉素':'Natamycin','头孢维星钠':'Cefovecin sodium','ニュスタチン':'Nystatin','カスポファンギン':'Caspofungin','ミカファンギン':'Micafungin'};
  function intentQuery(raw){
    const q=normalize(raw),supplier=/\b(?:i (?:supply|manufacture|produce)|we (?:supply|manufacture|produce)|supplier offer|offer supply|become a supplier|supplier registration)\b|我是供应商|提供供应|供货能力|供应商入驻|我司生产|供給したい|ofrecer suministro|oferecer fornecimento/i.test(q);
    const docs=/\b(?:coa|certificate of analysis|dmf|cep|gmp|documents?|specifications?)\b|质检|质量资料|检测报告|检验报告|质量标准|技术资料|規格書|documentación|documentação/i.test(q);
    const cdmo=/\b(?:cdmo|cmo|technology transfer|scale.up|contract manufacturing|process development|manufacturing capacity|production capacity|finished dosage form manufacturing|manufacturing partner|manufacturing network|API factory|formulation factory)\b|产能|制剂工厂|原料药工厂|合作工厂|药物工厂|制剂委托|委托加工|技术转移|委托生产|工艺开发|中试放大|受託製造|transferencia tecnológica/i.test(q);
    const news=/\b(?:news|insights|regulatory|market news|latest)\b|新闻|资讯|行业动态|市场动态|ニュース|noticias|notícias/i.test(q);
    const quote=/\b(?:rfq|quot[eation]+|price|buy|purchase|source|sourcing|need|looking for)\b|询价|报价|采购|价格|购买|探す|見積|cotización|cotação/i.test(q);
    let term=q.replace(/\b(?:i need|we need|looking for|request|please|find|coa|certificate of analysis|dmf|cep|gmp|documents?|specifications?|rfq|quote|quotation|price|buy|purchase|source|sourcing|news|insights|latest|regulatory|market news|for|of|about)\b/gi,' ').replace(/质检|质量资料|检测报告|检验报告|质量标准|技术资料|询价|报价|采购|价格|购买|新闻|资讯|行业动态|市场动态|帮我|需要|寻找|查询/g,' ').replace(/\s+/g,' ').trim();
    for(const [a,b] of Object.entries(focusAliases))if(term.includes(a))term=term.replace(a,b==='Rifamycin'?b+' ':b);term=term.replace(/\s+/g,' ').trim();
    const cas=q.replace(/[‐‑‒–—−]/g,'-').match(/\b\d{2,7}\s*-\s*\d{2}\s*-\s*\d\b/)?.[0]?.replace(/\s/g,'');
    return {kind:supplier?'supplier':cdmo?'cdmo':docs?'documents':quote?'quote':news?'news':'discover',term:cas||term,hasIntent:supplier||docs||cdmo||news||quote};
  }
  function intentMatches(items,term,raw){
    const ranked=rankProducts(items,term);if(ranked.length||casQuery(term))return ranked;
    const q=normalize(raw),c=compact(raw);return items.filter(x=>[x.name,...String(x.alias||'').split(/[,;，；\n]+/)].some(a=>{const n=normalize(a),k=compact(a);return n.length>=5&&q.includes(n)||k.length>=3&&c.includes(k)})).map(item=>({item,score:45,reason:'matchPartial'})).sort((a,b)=>b.item.name.length-a.item.name.length);
  }
  // Only document categories are passed as URL options. A requested file is never treated as available.
  function requestedDocuments(query){
    const q=normalize(query);
    const kinds=[['COA',/\bcoa\b|certificate of analysis|检测报告|检验报告/],['GMP',/\bgmp\b/],['DMF',/\bdmf\b/],['CEP',/\bcep\b/]];
    return kinds.filter(([,pattern])=>pattern.test(q)).map(([key])=>key);
  }
  function requestLink(query,kind,selected){
    const parsed=intentQuery(query);
    const subject=casQuery(parsed.term)?parsed.term:query;
    const url=selected?validInquiry(selected):requestURL(subject);
    if(kind!=='documents'||selected?.category==='Research')return url;
    const docs=requestedDocuments(query);
    return url+'&intent=documents'+(docs.length?'&docs='+encodeURIComponent(docs.join(',')):'');
  }
  function validInquiry(item){
    const params=new URLSearchParams(String(item.inquiry||'').replace(/^\/(?:zh\/)?contact\?/,''));
    params.set('product',item.name);
    if(item.cas)params.set('cas',item.cas);
    return '/contact?'+params;
  }
  function suggestProducts(index,query){
    const key=compact(query);
    if(casKey(query)||/^\d+$/.test(key)||key.length>80||key.length<(/[\u4e00-\u9fff]/.test(key)?3:5))return [];
      const edit=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let m=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(c[j]<m)m=c[j]}if(m>2)return 9;p=c}return p[b.length]};
      const dym=index.map(item=>({item,d:Math.min(edit(key,compact(item.name)),...([item.zh,...String(item.alias||'').split(/[;；]/)].filter(x=>x&&/[\u4e00-\u9fff]/.test(x)).map(x=>edit(key,compact(x).replace(/[a-z]+$/,'')))),...String(item.name).split(/\s+/).filter(w=>w.length>=4).map(w=>edit(key,compact(w))))})).filter(x=>x.d<=2).sort((a,b)=>a.d-b.d).slice(0,2);
    return dym;
  }
  root.LentoSourcing={suggestProducts,rankProducts,requestURL,intentQuery,intentMatches,requestLink};
  if(typeof document==='undefined')return;
  const form=document.querySelector('.hero-search-form'),input=document.querySelector('#catalog-query'),panel=document.querySelector('#sourcing-results'),data=document.querySelector('#sourcing-index');if(!form||!input||!panel||!data)return;
  let index;try{index=JSON.parse(data.textContent);if(!Array.isArray(index))return}catch{return}
  let intent=null,intentLoading=null;const intentNode=document.querySelector('#intent-index');
  try{if(intentNode?.textContent.trim())intent=JSON.parse(intentNode.textContent)}catch{}
  function loadIntent(){if(intent||intentLoading||!intentNode?.dataset.src)return intentLoading;const u=intentNode.dataset.src;if(!/^\/intent-index-(?:en|zh)-[a-f0-9]{12}\.json$/.test(u))return null;intentLoading=fetch(u,{cache:'force-cache'}).then(r=>r.ok?r.json():null).then(v=>{if(v&&Array.isArray(v.scope)){intent=v;if(input.value.trim())render()}}).catch(()=>{});return intentLoading}
  input.addEventListener('focus',loadIntent,{once:true});
  const tr=(key,fallback)=>typeof root.lentoTranslate==='function'?root.lentoTranslate(key,fallback):fallback;
  const el=(tag,cls,txt)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node};
  function local(href){
    if(!document.documentElement?.lang?.startsWith('zh'))return href;
    const path=href.replace(/^\/sourcing\/zh\//,'/zh/sourcing/');
    return /^\/(?:contact|products|supplier-partners|sourcing|services|news)(?:[/?#]|$)/.test(path)?'/zh'+path:path;
  }
  const link=(label,href,cls)=>{const a=el('a',cls,label);a.href=local(href);return a};
  const validDetail=item=>/^\/(?:catalog-|product-|products\/)[a-z0-9-]+$/.test(item.path||'')?item.path:'/products';
  const labels={
    en:['Sourcing materials','Related industry intelligence','Explore material','Request a quote','Request documents','Discuss a CDMO project','Submit supply capability privately','No matching material. Tell LentoTech what you need.','Open industry news','Material sourcing scope','No confirmed availability is implied.'],
    zh:['重点采购物料','相关产业情报','查看物料','申请报价','申请质量资料','提出 CDMO 项目','私下提交供应能力','未找到匹配物料，请向 LentoTech 说明需求。','查看行业资讯','采购范围','不代表已确认供货。'],
    ja:['調達対象原料','関連業界情報','原料情報','見積依頼','資料請求','CDMO相談','供給能力を非公開で提出','原料が見つかりません。LentoTechにご相談ください。','業界ニュース','調達範囲','供給確約ではありません。'],
    es:['Materiales de interés','Información sectorial','Explorar material','Solicitar cotización','Solicitar documentos','Consultar proyecto CDMO','Presentar capacidad de suministro en privado','No se encontró material. Consulte a LentoTech.','Ver noticias','Ámbito de abastecimiento','No implica disponibilidad confirmada.'],
    pt:['Materiais de interesse','Informações do setor','Explorar material','Solicitar cotação','Solicitar documentos','Consultar projeto CDMO','Enviar capacidade de fornecimento em privado','Material não encontrado. Consulte a LentoTech.','Ver notícias','Escopo de fornecimento','Não implica disponibilidade confirmada.']
  };
  const copy=()=>labels[document.documentElement?.lang?.split('-')[0]]||labels.en;
  function renderIntent(query,feed){
    const parsed=intentQuery(query),t=copy(),zh=document.documentElement?.lang?.startsWith('zh');
    const specialties=(feed.specialties||[]).filter(x=>{try{return new RegExp(x.pattern,'i').test(query)}catch{return false}}).slice(0,2).map(x=>({label:zh?x.zh:x.name,href:zh?'/sourcing/zh/'+x.slug+'/':x.path}));
    const action=(message,label,href)=>{const group=el('div','intent-action');if(message)group.append(el('p','',message));group.append(link(label,href));panel.append(group)};
    const group=(title,rows)=>{if(!rows.length)return;const box=el('section','intent-result-group');box.append(el('h3','',title));for(const row of rows){const r=el('div','intent-result-row');r.append(link(row.label,row.href),el('span','',row.meta||''));box.append(r)}panel.append(box)};
    if(parsed.kind==='supplier'){const possible=intentMatches(feed.scope||[],parsed.term,query);const exact=possible.length===1?possible[0].item:null;action(exact?.name||'',t[6],'/supplier-partners'+(exact?'?product='+encodeURIComponent(exact.name):''));return}
    if(parsed.kind==='cdmo'){const project=rankProducts(index,parsed.term.replace(/\b(?:cdmo|cmo|project)\b|项目/gi," ").trim()).find(x=>x.score>=90&&x.item.category==='Research');if(project){action(project.item.name,t[5],validInquiry(project.item));return}action('',t[5],'/contact?source=sourcing-cdmo&topic=CDMO%20project');const base='/sourcing/'+(zh?'zh/':'')+'cdmo/';group(tr('spHeading','Explore by specialty'),[{label:zh?'五类合作工厂与产能对接':'Manufacturing partner network & capacity',href:base+'manufacturing-network/'},{label:zh?'发酵 CDMO 与中试放大':'Fermentation CDMO and scale-up',href:base+'fermentation-cdmo/'},{label:zh?'精制、制备色谱和半合成 CDMO':'API purification and semi-synthesis CDMO',href:base+'api-purification/'},...specialties]);const material=intentMatches(feed.scope||[],parsed.term,query);group(t[0],material.slice(0,5).map(({item})=>({label:zh&&item.zh?item.zh:item.name,href:zh&&item.zhPath?item.zhPath:item.path,meta:item.cas?'CAS '+item.cas:''})));group(t[1],[{label:tr('buyerGuide','Manufacturing and qualification guide'),href:'/cdmo-guide'},{label:tr('partnerScope','Explore capabilities'),href:'/services'}]);return}
    const catalog=intentMatches(index,parsed.term,query);
    const scope=intentMatches(Array.isArray(feed.scope)?feed.scope:[],parsed.term,query)
      .filter(x=>!catalog.some(y=>y.item.path===x.item.path||(x.item.cas&&x.item.cas===y.item.cas)));
    const candidates=[...scope,...catalog];const exact=candidates.filter(x=>x.score>=90),distinct=rows=>[...new Map(rows.map(x=>[casKey(x.item.cas)||normalize(x.item.name),x.item])).values()];const selected=distinct(exact).length===1?distinct(exact)[0]:distinct(candidates).length===1?distinct(candidates)[0]:null;
    if(parsed.kind==='documents'||parsed.kind==='quote'){
      action(selected?(zh&&selected.zh?selected.zh:selected.name):candidates.length?'':t[7],selected?.category==='Research'?t[5]:parsed.kind==='documents'?t[4]:t[3],requestLink(query,parsed.kind,selected));
    }
    if(parsed.kind!=='news'){
      group(t[0],scope.slice(0,5).map(({item})=>({label:zh&&item.zh?item.zh:item.name,href:zh&&item.zhPath?item.zhPath:item.path,meta:[item.cas?'CAS '+item.cas:'',(zh?String(item.category||'').split(' / ')[1]||String(item.category||'').split(' / ')[0]:String(item.category||'').split(' / ')[0])].filter(Boolean).join(' · ')})));
      group(tr('buyerCatalog','Catalog entries'),catalog.slice(0,4).map(({item,reason})=>({label:zh&&item.zh?item.zh:item.name,href:withCAS(validDetail(item),query),meta:[tr(reason,reason==='matchCAS'?'Exact CAS':'Catalog match'),item.cas?'CAS '+item.cas:''].filter(Boolean).join(' · ')})));
    }
    group(tr('spHeading','Explore by specialty'),specialties);
    const term=normalize(parsed.term);
    const recent=(Array.isArray(feed.news)?feed.news:[]).filter(n=>!term&&parsed.kind==='news'||term.length>=3&&normalize(n.title+' '+n.terms).includes(term));
    group(t[1],recent.slice(0,4).map(n=>({label:n.title,href:n.path,meta:n.date})));
    if(parsed.kind==='news')action('',t[8],'/news');
    else if(!scope.length&&!catalog.length&&!recent.length&&!specialties.length&&parsed.kind==='discover'){action(t[7],t[3],requestURL(query))}
    else if(parsed.kind==='discover'){if(selected)action(t[10],selected.category==='Research'?t[5]:t[3],validInquiry(selected));else if(!specialties.length)action('',t[8],'/news')}
  }
  function render(){
    const query=input.value.trim(),key=compact(query);panel.replaceChildren();
    if(key.length<2){
      if(query)panel.append(el('p','',document.documentElement?.lang?.startsWith('zh')?'请至少输入两个字符。':'Enter at least two characters.'));
      return;
    }
    if(!intent)loadIntent();
    const matches=rankProducts(index,query);
    const dym=matches.length?[]:suggestProducts(index,query);
    if(intentQuery(query).hasIntent||(!matches.length&&intent&&(!dym.length||intentMatches(intent.scope||[],query,query).length))){renderIntent(query,intent||{});return}
    const status=el('div','matcher-status');status.append(el('strong','',String(matches.length)),el('span','',matches.length===1 ? tr('matcherSingle','catalog match') : tr('matcherResults','catalog matches')));panel.append(status);
    if(!matches.length){
      const zh=document.documentElement?.lang?.startsWith('zh');
      const empty=el('div','matcher-empty');
      if(dym.length){const hint=el('p','',zh?'您是否要找：':'Did you mean: ');for(const {item} of dym){const b=el('button','matcher-example',(zh&&item.zh?item.zh:item.name));b.type='button';b.onclick=()=>{input.value=zh&&item.zh?item.zh:item.name;render();input.focus()};hint.append(b)}empty.append(hint)}
      empty.append(el('p','',tr('matcherNoMatch','No catalog match found. We can review your requirement without claiming supply.')),link(tr('matcherRequest','Send a sourcing request ↗'),withCAS(requestURL(query),query),'matcher-request'));panel.append(empty);return
    }
    const grid=el('div','matcher-results-list');
    for(const {item,reason} of matches.slice(0,3)){
      const row=el('article','matcher-result');const main=el('div','matcher-result-main');const label=el('span','matcher-match-label',tr(reason,({matchCAS:'Exact CAS',matchName:'Exact product name',matchAlias:'Exact synonym',matchFormula:'Exact formula',matchPartial:'Name / synonym match'})[reason]));
      main.append(label,link(document.documentElement?.lang?.startsWith('zh')&&item.zh?item.zh:item.name,withCAS(validDetail(item),query),'matcher-product'),el('span','matcher-result-meta',[item.category,item.cas?'CAS '+item.cas:''].filter(Boolean).join(' · ')));
      const evidence=el('div','matcher-result-evidence');evidence.append(el('span',item.specification?'ev-present':'ev-request',item.specification?tr('specListed','Specification listed'):tr('specRequest','Specification on request')),el('span',item.documentation?'ev-present':'ev-request',item.documentation?tr('docsListed','Documentation listed'):tr('docsRequest','Documentation on request')));
      const actions=el('div','matcher-result-actions');
      if(item.category==='Research'){
        evidence.replaceChildren(el('span','ev-request',document.documentElement.lang.startsWith('zh')?'仅限授权研发评估':'Authorized research only'));
        actions.append(link(copy()[5],validInquiry(item),'matcher-request'));
      }else actions.append(link(copy()[4],requestLink(query,'documents',item),'matcher-detail'),link(copy()[3],withCAS(validInquiry(item),query),'matcher-request'));
      row.append(main,evidence,actions);grid.append(row);
    }
    panel.append(grid,link(tr('matcherAll','Full catalog ↗'),withCAS('/products?q='+encodeURIComponent(query),query),'matcher-all-results'));if(intent){const associated=(intent.news||[]).filter(n=>normalize(n.title+' '+n.terms).includes(normalize(matches[0].item.name))).slice(0,3);if(associated.length){const section=el('section','intent-result-group');section.append(el('h3','',copy()[1]));for(const n of associated){const row=el('div','intent-result-row');row.append(link(n.title,n.path),el('span','',n.date));section.append(row)}panel.append(section)}}
  }
  const examples=document.querySelector('[data-sourcing-examples]');if(examples){examples.replaceChildren();const first=index[0];if(first){for(const value of [...new Set([first.name,first.cas,index[1]?.name].filter(Boolean))].slice(0,3)){const b=el('button','matcher-example',value);b.type='button';b.addEventListener('click',()=>{input.value=value;render();input.focus()});examples.append(b)}}}
  input.addEventListener('input',render);form.addEventListener('submit',event=>{if(!input.value.trim())return;event.preventDefault();
    const query=input.value.trim(),matches=rankProducts(index,query);
    if(casQuery(query)&&matches.length===1&&matches[0].score===110){
      root.location.assign(local(withCAS(validDetail(matches[0].item),query)));return;
    }
    render();form.scrollIntoView?.({block:'start'})});document.addEventListener('lento:language',render);render();
})(typeof window!=='undefined'?window:globalThis);
