import {mkdir,copyFile,readFile,writeFile,readdir,cp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import NewsContent from './news-content.js';
import {moreProfiles,moreIdentity,materialCN,cnPath,altLinks,buildDiscovery,serviceUrls,serviceGEO,discoveryLinks} from './fermentation-discovery.mjs';
import {expandedScope,coverageGEO,coverageLinks} from './material-coverage.mjs';
import {buildSpecialties,specialtyUrls,specialtyGEO,specialtyIndex,specialtyRelatedLinks} from './specialties.mjs';

const root=fileURLToPath(new URL('.',import.meta.url)),dist=join(root,'dist');
await rm(dist,{recursive:true,force:true});
await mkdir(dist,{recursive:true});
for(const item of await readdir(root,{withFileTypes:true})){
  if(item.isFile()&&/\.(html|css|js|json|jpe?g|png|webp|svg|xml|txt)$/i.test(item.name)&&!['package-lock.json','tech-transfer-workbench.html','transfer-workbench.js'].includes(item.name))await copyFile(join(root,item.name),join(dist,item.name));
  if(item.isDirectory()&&['uploads','molecules'].includes(item.name))await cp(join(root,item.name),join(dist,item.name),{recursive:true});
}
try{await readFile(join(root,'assistant','chat-widget.js'));await mkdir(join(dist,'assistant'),{recursive:true});await copyFile(join(root,'assistant','chat-widget.js'),join(dist,'assistant','chat-widget.js'))}catch(e){if(e.code!=='ENOENT')throw e}
try{const fontFiles=await readdir(join(root,'fonts'));await mkdir(join(dist,'fonts'),{recursive:true});for(const name of fontFiles)if(/^[A-Za-z0-9_.-]+\.(?:woff2|css|txt)$/.test(name))await copyFile(join(root,'fonts',name),join(dist,'fonts',name))}catch(e){if(e.code!=='ENOENT')throw e}
const content=JSON.parse(await readFile(join(root,'content.json'),'utf8'));
const esc=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let moleculeIndex={};try{moleculeIndex=JSON.parse(await readFile(join(root,'molecule-index.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const structureMarkup=(cas,name='',eager=false,placeholder=true)=>{const r=moleculeIndex[cas]||moleculeIndex['name:'+String(name).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'')];if(!r||!Number.isSafeInteger(r.cid)||r.source!=='https://pubchem.ncbi.nlm.nih.gov/compound/'+r.cid)return placeholder?'<div class="molecule-structure identity-placeholder" aria-label="Chemical identification panel; not a structural formula"><strong class="identity-data">'+esc(cas||name)+'</strong><span data-i18n="structurePending">Chemical identification</span></div>':'';return '<div class="molecule-structure"><img src="/molecules/'+r.cid+'.svg" alt="'+esc('2D reference structure: '+(r.title||name))+'" width="280" height="160" loading="'+(eager?'eager':'lazy')+'" decoding="async"></div><a class="structure-reference" href="'+esc(r.source)+'" rel="noopener noreferrer">PubChem CID '+r.cid+(r.identity==='name-reference-only'?' · Name reference, CAS not provided':'')+'</a>'};

const splitAlias=value=>String(value||'').split(/[,;，；\n]+/).map(x=>x.trim()).filter(Boolean);
const aliasMarkup=value=>splitAlias(value).map(a=>'<span class="'+(/[\p{Script=Han}]/u.test(a)?'native-alias':'western-alias')+'">'+esc(a)+'</span>').join(' ');
const englishName=value=>String(value||'').replace(/（/g,'(').replace(/）/g,')');
const terms=value=>[...new Set(String(value||'').split(/[,，;；\n]+/).map(x=>x.trim()).filter(Boolean))];
const termsMarkup=value=>{const items=terms(value);return items.length?'<p class="related-terms"><strong>Related terms:</strong> '+items.map(esc).join(' · ')+'</p>':''};
const cleanText=value=>String(value||'').replace(/!?\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/<[^>]*>/g,' ').replace(/[#*_`>]/g,' ').replace(/\s+/g,' ').trim();
const url=value=>{try{const u=new URL(value,'https://lentotech.com/');if(!['http:','https:'].includes(u.protocol))return '';return u.origin==='https://lentotech.com'?u.pathname+u.search+u.hash:u.href}catch{return ''}};
// Only explicitly public fields from the Mac trade workbench enter this feed.
const baseProducts=(content.products||[]).map(x=>({...x}));
let tradeFeed={products:[]};
try{tradeFeed=JSON.parse(await readFile(join(root,'trade-catalog.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
const publicFields=['code','name','category','identifier','description','specification','markets'];
if(!tradeFeed||!Array.isArray(tradeFeed.products)||Object.keys(tradeFeed).some(k=>!['generated_at','products'].includes(k)))throw Error('Invalid public trade catalog feed');
const key=v=>String(v||'').normalize('NFKC').trim().toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const usedCodes=new Set(),acceptedTrade=[];
for(const row of tradeFeed.products){
  if(!row||Object.keys(row).length!==publicFields.length||publicFields.some(k=>typeof row[k]!=='string')||Object.keys(row).some(k=>!publicFields.includes(k))||!/^PRO-[a-f0-9]{12}$/.test(row.code)||!row.name.trim()||usedCodes.has(row.code))throw Error('Invalid or duplicate public trade product');
  usedCodes.add(row.code);
  const cas=/^\d{2,7}-\d{2}-\d$/.test(row.identifier.trim())?row.identifier.trim():'';
  const match=baseProducts.find(x=>key(x.name)===key(row.name)||(cas&&x.cas===cas));
  if(match){if(match.publication!=='offline'&&!match.tradeCode)match.tradeCode=row.code;continue;}
  const dup=acceptedTrade.some(x=>key(x.name)===key(row.name)||(cas&&x.cas===cas));if(dup)continue;
  const categories={'API':'API','Advanced Intermediate':'Intermediate','Intermediate':'Intermediate','Finished Dosage Form':'Finished Dosage Form','Excipient':'Excipient','Equipment':'Equipment','CDMO Services':'CDMO Services','Other':'Other'};
  acceptedTrade.push({id:row.code,name:row.name,category:categories[row.category]||'Other',cas,description:row.description,specification:row.specification,keywords:[row.code,cas?'':row.identifier,row.markets].filter(Boolean).join('; '),tradeCode:row.code});
}
const activeProducts=[...baseProducts,...acceptedTrade].filter(x=>x.name&&x.publication!=='offline');
const inquiryHref=x=>'contact.html?product='+encodeURIComponent(x.name)+(x.tradeCode?'&trade_code='+encodeURIComponent(x.tradeCode):'');
const offlineProducts=(content.products||[]).filter(x=>x.publication==='offline');
for(const x of offlineProducts){if(/^product-[a-z0-9-]+\.html$/.test(x.detail||''))await rm(join(dist,x.detail),{force:true})}
const productPath=x=>/^product-[a-z0-9-]+\.html$/.test(x.detail||'')?x.detail:'catalog-'+(x.id||createHash('sha256').update(x.name).digest('hex').slice(0,16)).replace(/[^a-z0-9-]/gi,'').toLowerCase()+'.html';
// Stable semantic paths are keyed to existing product records; legacy URLs remain permanent redirects.
const semanticByLegacy=new Map(),usedSemantic=new Set();let pinnedRoutes={};try{pinnedRoutes=JSON.parse(await readFile(join(root,'product-url-map.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
for(const x of activeProducts){const legacy=productPath(x);const normalized=String(x.name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');const suffix=createHash('sha256').update(String(x.id||legacy)).digest('hex').slice(0,8);const pinned=pinnedRoutes[legacy];let slug=pinned?String(pinned).replace(/^\/products\//,''):normalized||'material-'+suffix;if(pinned&&!/^[a-z0-9-]{1,80}$/.test(slug))throw Error('Invalid pinned product route');if(!pinned&&slug.length>78)slug=slug.slice(0,68).replace(/-$/,'')+'-'+suffix;if(usedSemantic.has(slug)&&!pinned)slug=slug+'-'+suffix;if(usedSemantic.has(slug))throw Error('Duplicate semantic product path');usedSemantic.add(slug);semanticByLegacy.set(legacy,'/products/'+slug);}
const semanticPath=x=>semanticByLegacy.get(productPath(x));
const industrySources={
  FDA:'https://www.fda.gov/news-events/newsroom/press-announcements',
  EMA:'https://www.ema.europa.eu/en/news-events/rss-feeds',
  NMPA:'https://english.nmpa.gov.cn/news.html',
  BioSpace:'https://www.biospace.com/all-news',
  MHRA:'https://www.gov.uk/government/organisations/medicines-and-healthcare-products-regulatory-agency',
  'PR Newswire':'https://www.prnewswire.com/news-releases/health-latest-news/'
};
let digestArchive=[];
try{digestArchive=JSON.parse(await readFile(join(root,'industry-news.json'),'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}
// One editorial record feeds the daily page, news indexes, home and discovery files.
const hengruiRoot='https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/jiangsu-hengrui-pharmaceuticals-co-ltd-679790-';
const linkedLetters=new Map([
  [hengruiRoot+'12152026',['2026-12-15','FDA closes the 2024 warning letter for Jiangsu Hengrui’s Lianyungang site','FDA 关闭江苏恒瑞连云港场地 2024 年警告信']],
  [hengruiRoot+'07112024',['2024-07-11','Jiangsu Hengrui · original FDA warning letter 320-24-51','江苏恒瑞 · 原警告信 320-24-51（2024 年）']]
]);
for(const edition of digestArchive){
  for(const story of edition.stories||[]){
    const letter=linkedLetters.get(story.url);
    if(!letter)continue;
    const [documentDate,title,titleZh]=letter;
    Object.assign(story,{title,titleZh,documentDate,collectedAt:edition.date});
  }
  const pair=(edition.stories||[]).filter(s=>linkedLetters.has(s.url));
  if(pair.length===2&&pair[0].url!==pair[1].url){
    edition.headline=linkedLetters.get(hengruiRoot+'12152026')[1];
    edition.intro='One FDA case, two documents · MARCS-CMS 679790, FEI 3007373503. The December 2026 closeout addresses the July 2024 warning letter. FDA evaluated the corrective actions and retains oversight. The finding is specific to this site and does not certify other facilities.';
  }
}
const digestItems=digestArchive.map(({date,stories,headline,intro,buyerNote,publishedAt,modifiedAt})=>{
  const sources=[...new Set(stories.map(item=>item.source))];
  const title=headline || stories[0]?.title || 'Daily pharma news';
  const count=stories.length+' '+(stories.length===1?'headline':'headlines');
  const summary=intro || `${count} from ${new Intl.ListFormat('en').format(sources)}. Each link opens the original publication.`;
  return {id:'industry-brief-'+date,date,stories,title,summary,intro,buyerNote,publishedAt,modifiedAt,category:'Daily pharma news'};
});
const newsDate=new Intl.DateTimeFormat('en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function newsTime(date){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date||'')||!Number.isFinite(Date.parse(date)))return '';
  return `<time datetime="${esc(date)}">${newsDate.format(new Date(date))}</time>`;
}
const digestMarkup=stories=>[...new Set(stories.map(item=>item.source))].map(name=>{
  const items=stories.filter(item=>item.source===name);
  return `<section class="digest-source" aria-label="${esc(name)}"><h2>${esc(name)}${['PR Newswire','GlobeNewswire'].includes(name)?' <small>Company announcements</small>':''}</h2><ul>${items.map(item=>
    `<li id="${storyId(item)}"><a class="source-date" href="#${storyId(item)}" aria-label="Link to ${esc(item.title)}">${item.documentDate?'Letter '+newsTime(item.documentDate)+' · Collected '+newsTime(item.collectedAt):item.eventDate?'Event '+newsTime(item.eventDate):item.publishedAtLabel?esc(item.publishedAtLabel):item.date?newsTime(item.date):(item.collectedAt?'Collected '+newsTime(item.collectedAt):'')}</a><div>
      <a href="${esc(url(item.url))}" rel="noopener noreferrer">${esc(item.title)}</a>
      ${item.summary ? `<p>${esc(item.summary)}</p>` : ''}${newsPicture(item)}
    </div></li>`
  ).join('')}</ul></section>`;
}).join('');
for(const n of digestItems){
  if(n.date==='2026-12-29'&&n.stories?.some(s=>s.url?.endsWith('/warning-letters/tramotabs-wwwtramotabscom-741633-12112026')))n.title='FDA warning letter to Tramotabs and other regulatory updates';
}
const newsItems=[...(content.news||[]),...digestItems].filter(x=>x.title).sort((a,b)=>(b.pinned==='yes')-(a.pinned==='yes')||String(b.date||'').localeCompare(String(a.date||'')));
const unsafeRetail=/dose4cure|vietnamus\.store|communitymedstore|usapainreliefstore|online pharmacy|illegal online|unapproved online|\bwww\.[^ ]+|\.store\b/i;
const relevantManufacturing=/\b(?:api|apis|cdmo|cmo|gmp|cgmp|dmf|cep|cmc|manufactur\w*|ferment\w*|purification|supply chain|supply-chain|quality control|quality assurance|site inspection|drug shortages?|drug substance|drug product|active pharmaceutical|regulatory guidance|framework|process validation|process development|containment|technology transfer|user fee amendments|formulation|molecular glue partnership|drug application|PDUFA|GDUFA|CHMP|CDER|pharmaceutical legislation|rare disease drug|antimicrobial|biopharma|biotechs|Phase 3|ADC trials|investment trends|rebounding markets)\b|原料药|制剂|发酵|生产|供应链|质量|药品监管/i;
const cleanHeadline=t=>String(t||'').replace(/\s+-\s+\d{5,8}\s+-\s+\d{1,2}\/\d{1,2}\/\d{4}\s*$/,'').replace(/https?:\/\/[^\s]+/g,'').replace(/\s{2,}/g,' ').trim();
const editorialNews=newsItems.map(n=>{
if(!n.stories)return unsafeRetail.test(n.title)?null:n;const stories=n.stories.filter(v=>!unsafeRetail.test(v.title)&&(relevantManufacturing.test([v.title,v.summary].filter(Boolean).join(' '))||v.url?.startsWith('https://www.fda.gov/inspections-compliance-enforcement-and-criminal-investigations/warning-letters/'))).map(v=>({...v,title:cleanHeadline(v.title)}));if(!stories.length)return null;return {...n,stories,title:stories.length===n.stories.length&&!unsafeRetail.test(n.title)?cleanHeadline(n.title):stories[0].title};}).filter(Boolean);
const sourcingIndex=activeProducts.map(x=>({name:String(x.name||''),cas:String(x.cas||''),alias:String(x.alias||''),formula:String(x.formula||x.molecularFormula||''),category:x.developmentStage==='R&D'?'Research':String(x.category||'Other'),path:semanticPath(x),inquiry:(x.developmentStage==='R&D'?'/contact?topic=CDMO+project&source=phase3-pipeline&cas='+encodeURIComponent(x.cas)+'&product=':'/contact?product=')+encodeURIComponent(x.name)+(x.tradeCode?'&trade_code='+encodeURIComponent(x.tradeCode):''),specification:!!String(x.specification||'').trim(),documentation:!!String(x.documentation||'').trim()}));
const sourcingJSON=JSON.stringify(sourcingIndex).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
const newsPath=x=>'news-'+String(x.id||createHash('sha256').update(x.title).digest('hex').slice(0,16)).replace(/[^a-z0-9-]/gi,'').toLowerCase()+'.html';
// Derive public material scope from the already-approved procurement page; never from private leads.
let procurementSource='';
try{procurementSource=await readFile(join(root,'procurement-demand.html'),'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
const scopeMatches=[...procurementSource.matchAll(/<article class="demand-card" id="(family-\d+)">([\s\S]*?)<\/article>/g)];
const scopeIndex=[];
for(const [,family,body] of scopeMatches){
  const label=body.match(/<h2>(.*?)<\/h2>/)?.[1]?.replaceAll('&amp;','&')||'Fermentation sourcing';
  for(const m of body.matchAll(/<li><a href="[^"]*product=([^"]+)">[^<]+<\/a><\/li>/g)){
    const name=decodeURIComponent(m[1]);if(!scopeIndex.some(x=>x.name===name))scopeIndex.push({name,category:label,family,path:'/procurement-demand?q='+encodeURIComponent(name)+'#'+family,inquiry:'/contact?source=procurement-demand&role=buy&product='+encodeURIComponent(name)});
  }
}
if(procurementSource){
 const existing=new Map(scopeIndex.map(r=>[r.name.toLowerCase(),r]));
 for(const r of expandedScope){const {name,zh,alias,cas,kind,category,path,zhPath,inquiry}=r;const item={name,zh,alias,kind,category,path,zhPath,inquiry,...(cas?{cas}:{})};const old=existing.get(name.toLowerCase());if(old){if(!old.zhPath)Object.assign(old,item);}else{scopeIndex.push(item);existing.set(name.toLowerCase(),item);}}
}
const focusProfiles=[...moreProfiles,
 ['Caspofungin acetate','caspofungin-acetate','Semi-synthetic echinocandin API','Confirm the acetate form, assay basis and intended regulatory market before comparing quotations.','Related fermentation precursor: Pneumocandin B0.',['Assay basis, related substances and impurity profile','Residual solvents, water and salt form','Documentation appropriate to the target market'],['Pneumocandin B0','Micafungin sodium']],
 ['Micafungin sodium','micafungin-sodium','Semi-synthetic echinocandin API','Define the sodium form, purity and requested regulatory support for supplier assessment.','Related fermentation precursor: FR901379.',['Assay and identity of the sodium form','Related substances and residual solvents','Storage, handling and regulatory documentation'],['FR901379','Caspofungin acetate']],
 ['Amphotericin B','amphotericin-b','Fermentation-derived polyene API','Amphotericin B (AmB) API sourcing: specify conventional or liposomal formulation use and the required quality grade before supplier evaluation.','Related fermentation-derived polyene: Nystatin.',['Assay or potency basis and impurity profile','Grade, target dosage form and applicable compendial requirements','Batch COA, traceability and storage conditions'],['Nystatin']],
 ['Nystatin','nystatin','Fermentation-derived polyene API','Nystatin API sourcing: clarify the exact compendial identity, potency units (IU/mg) and composition requirements. Do not treat a different component profile as interchangeable.','Different nystatin materials must be distinguished by identity and specification.',['Potency units and assay basis','Component profile and applicable monograph','Water, related substances and batch traceability'],['Amphotericin B']],
 ['Pneumocandin B0','pneumocandin-b0','Fermentation-derived intermediate','Identify the material as a precursor for caspofungin rather than finished API. Agree the required purity, test method and impurity profile.','Related semi-synthetic API: Caspofungin acetate.',['Chromatographic purity and identity','Related fermentation congeners and test method','Scale, packaging and batch traceability'],['Caspofungin acetate','FR901379']],
 ['FR901379','fr901379','Fermentation-derived intermediate','Identify the exact micafungin precursor and agree purity, identity and downstream process requirements.','Related semi-synthetic API: Micafungin sodium.',['Chromatographic purity and identity','Related substances and analytical method','Quantity, handling and technical support'],['Micafungin sodium','Pneumocandin B0']]
];
// Public identity references from PubChem, checked 2026-12-27. CAS is an
// identity lookup, not proof of pharmacopeial identity, grade or availability.
const focusIdentity={...moreIdentity,
 'caspofungin-acetate':['179463-17-3','6850808','C56H96N10O19','Caspofungin diacetate'],
 'micafungin-sodium':['208538-73-2','23666118','C56H70N9NaO23S','Micafungin sodium salt'],
 'amphotericin-b':['1397-89-3','5280965','C47H73NO17','Amphotericin B'],
 'nystatin':['1400-61-9','6433272','','Nystatin'],
 'pneumocandin-b0':['135575-42-7','16119739','C50H80N8O17','Pneumocandin B(0);L-688786'],
 'fr901379':['144371-88-0','9876882','C51H82N8O21S','FR-901379;FR 901379']
};
const focusMap=new Map(focusProfiles.map(p=>[p[0].toLowerCase(),p]));
for(const item of scopeIndex){const focus=focusMap.get(item.name.toLowerCase());if(focus){item.path='/material-'+focus[1];const [cas,cid,formula,alias]=focusIdentity[focus[1]];Object.assign(item,{cas,formula,alias:[alias,materialCN[focus[1]]?.[1]].filter(Boolean).join(';'),zhPath:cnPath(focus[1]),zh:materialCN[focus[1]]?.[0]||item.name,kind:/intermediate/i.test(focus[2])?'Intermediate':/API/i.test(focus[2])?'API':'Other'})}}
const publicFocus=focusProfiles.filter(p=>scopeIndex.some(x=>x.name.toLowerCase()===p[0].toLowerCase()));
const relatedNewsFor=(name,alias='')=>{
 const candidates=[name,...String(alias).split(/[;,，；]/)].map(x=>x.trim().toLowerCase()).filter(x=>x.length>=5);
 return newsItems.filter(n=>{const text=[n.title,n.related,n.keywords,...(n.stories||[]).map(st=>st.title)].filter(Boolean).join(' ').toLowerCase();
 return candidates.some(term=>text.includes(term));}).slice(0,4);
};
const insightsMarkup=items=>items.length?'<section class="material-insights"><h2>Related industry intelligence</h2>'+items.map(n=>'<a href="'+esc(newsPath(n))+'">'+esc(n.title)+'</a>').join('')+'</section>':'<section class="material-insights"><h2>Further information</h2><a href="news.html">View industry news and regulatory updates</a><a href="cdmo-guide.html">Explore manufacturing and qualification considerations</a></section>';
const searchableNews=editorialNews.slice(0,100).map(n=>({title:n.title,date:n.date||'',path:'/'+newsPath(n).replace(/\.html$/,''),terms:[n.related,n.keywords,...(n.stories||[]).map(st=>st.title)].filter(Boolean).join(' ')}));
const intentJSON=JSON.stringify({scope:scopeIndex,news:searchableNews,specialties:specialtyIndex}).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
for(const profile of publicFocus){
 const [name,slug,kind,lead,connection,checks,related]=profile;
 const [cas,cid,formula,alias]=focusIdentity[slug];
 const cn=materialCN[slug];
 if(!scopeIndex.some(x=>x.name.toLowerCase()===name.toLowerCase()))continue;
 const inquiry='/contact?source=procurement-demand&role=buy&product='+encodeURIComponent(name);
 const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)} | CAS ${esc(cas)} | ${esc(kind)} Sourcing &amp; COA | LentoTech</title><meta name="description" content="${esc((lead+' LentoTech coordinates sourcing, COA and technical support.').slice(0,230))}">${altLinks(slug)}<link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="design.css"><link rel="icon" href="favicon.svg"></head><body><header class="site-header"><a class="brand" href="index.html">LentoTech</a><nav aria-label="Primary navigation"><a href="products.html">Products</a><a href="services.html">Services</a><a href="news.html">News</a></nav></header><main id="main" class="material-topic"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="procurement-demand.html">Fermentation sourcing</a> / ${esc(name)}</nav><p class="material-kind">${esc(kind)}</p><h1>${esc(name)}</h1><p class="material-lead">${esc(lead)}</p>${structureMarkup(cas,name)}<p><a href="${cnPath(slug)}" hreflang="zh-CN" lang="zh-CN">${esc(cn[0])} · 中文产品资料 ↗</a></p><div class="material-identifiers"><span><strong>CAS</strong> ${esc(cas)}</span>${formula?'<span><strong>Formula</strong> '+esc(formula)+'</span>':''}<a href="https://pubchem.ncbi.nlm.nih.gov/compound/${esc(cid)}" rel="noopener noreferrer">Identity reference: PubChem CID ${esc(cid)}</a></div><div class="material-actions"><a href="${esc(inquiry)}" data-i18n="buyerQuote">Request a quote</a><a href="${esc(inquiry)}&amp;intent=documents" data-i18n="quickDocs">Request documents</a></div><div class="material-sections"><section><h2>Technical and quality requirements</h2><ul>${checks.map(c=>'<li>'+esc(c)+'</li>').join('')}</ul><h2>Supply chain context</h2><p>${esc(connection)}</p><p>For a comparable RFQ, provide a requested quantity, target market, intended use, project stage and timeline. Batch-specific CoA and regulatory evidence are reviewed privately; a CAS number alone does not establish specification.</p><p><a href="https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients">Reference: ICH Q7 API GMP</a></p></section><section class="material-related"><h2>Related materials</h2>${related.map(n=>{const f=focusMap.get(n.toLowerCase());return f?'<a href="/material-'+f[1]+'">'+esc(n)+'</a>':''}).join('')}<a href="/procurement-demand">Explore the complete sourcing scope</a><a href="/sourcing/cdmo/fermentation-cdmo/">Fermentation CDMO and scale-up</a><a href="/sourcing/cdmo/api-purification/">Purification and semi-synthesis CDMO</a></section></div>${insightsMarkup(relatedNewsFor(name,alias))}${specialtyRelatedLinks(name)}<p class="material-note">This page describes sourcing scope and points for technical evaluation. Availability, manufacturer, specifications, batch documentation and commercial terms are confirmed privately for each inquiry. No stock, approval or purchase commitment is implied.</p></main><footer><a class="brand" href="index.html">LentoTech</a><span>Business inquiries: <a href="mailto:info@lentotech.com">info@lentotech.com</a></span></footer></body></html>`;
 await writeFile(join(dist,'material-'+slug+'.html'),page);
}
const selectedFeatured=activeProducts.filter(x=>x.featured==='yes');
const featuredProducts=[...selectedFeatured,...activeProducts.filter(x=>x.featured!=='yes')].slice(0,6);
const priorityOrder=['Amphotericin B','Rifamycin O','7-ACA','Cefovecin sodium','Levofloxacin','Budesonide'];
const homeFeatured=procurementSource?priorityOrder.map(n=>{const match=scopeIndex.find(x=>x.name.toLowerCase()===n.toLowerCase());const managed=activeProducts.find(x=>x.name.toLowerCase()===n.toLowerCase());return match?{name:match.name,cas:match.cas,category:match.kind||'Intermediate',displayCategory:({ 'Amphotericin B':'Fermentation API','Rifamycin O':'Fermentation intermediate','7-ACA':'Cephalosporin intermediate','Cefovecin sodium':'Cephalosporin API','Levofloxacin':'Quinolone API','Budesonide':'Inhalation API'})[n],displayPath:match.path,displayInquiry:match.inquiry}:managed;}).filter(Boolean):featuredProducts;
const homeProductPath=x=>x.displayPath||productPath(x);
const featuredMarkup=featuredProducts.map(x=>`<a href="${esc(productPath(x))}"><span class="featured-label" data-medical-icon="tube">${esc(x.category||'Product')}</span><strong>${esc(x.name)}</strong><span>${x.cas?'CAS '+esc(x.cas):'Details on request'}</span><span class="featured-action">View product ↗</span></a>`).join('');
// Only verified publisher-designated covers, bound to this exact article.
const coverHosts={'FDA':['www.fda.gov'],'EMA':['www.ema.europa.eu'],'NMPA':['english.nmpa.gov.cn'],'MHRA':['assets.publishing.service.gov.uk'],'PR Newswire':['mma.prnewswire.com','mmx.prnewswire.com'],'GlobeNewswire':['ml.globenewswire.com','www.globenewswire.com'],'BioSpace':['static.biospace.com']};
const actualCover=story=>{try{const c=story?.cover;const bad=/logo|social[-_]?graphic|default[-_]?image|placeholder|favicon|generic[-_]?social|share[-_]?default|istock|getty|shutterstock|stock photo|adobe[-_ ]?stock|unsplash|untitled[-_ ]?design|EMA_building|StandardGuidanceGraphic|illustration|3d render|concept|watermark/i;if(c&&c.article===story.url&&typeof c.url==='string'&&c.url.length<=1800){const u=new URL(c.url);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&coverHosts[story.source]?.includes(u.hostname)&&!bad.test(decodeURIComponent(c.url)+' '+(c.alt||''))){if(story.source==='BioSpace'){if(!c.alt)return null;const nested=u.searchParams.getAll('url');if(nested.length!==1||new URL(nested[0]).origin!=='https://k1-prod-biospace.s3.us-east-2.amazonaws.com')return null}return c}}if(typeof story?.imageUrl==='string'&&story.imageUrl.length<=1800){const u=new URL(story.imageUrl);if(u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&!bad.test(decodeURIComponent(story.imageUrl)))return {url:story.imageUrl,alt:story.imageAlt||'',article:story.url,source:story.imageSource||story.source}}return null}catch{return null}};
const coverOf=edition=>actualCover(edition?.stories?.[0]||edition)?.url||'';
const storyId = story => 'story-' + createHash('sha256').update(story.url || story.title).digest('hex').slice(0,12);
const editionTitle = item => item.title;
const newsPicture=(story,lead=false,editionNote=false)=>{const c=actualCover(story);return c?`<span class="press-art source-cover"><img src="${esc(c.url)}" alt="${esc(c.alt||'Original source cover: '+story.title)}" width="1080" height="720" referrerpolicy="no-referrer" ${lead?'fetchpriority="high"':'loading="lazy" decoding="async"'}><span class="source-cover-credit">Original cover · ${esc(story.source)}${editionNote?' — '+esc(story.title):''}</span></span>`:''};
const kicker = item => `<span class="press-meta"><span>${esc(item.stories?.[0]?.source || item.category || 'News')}</span>${newsTime(item.date)?` <span class="press-sep" aria-hidden="true">·</span> ${newsTime(item.date)}`:''}</span>`;
const newsRow = item => {const primary=item.stories?.[0]||item;const coverStory=actualCover(primary)?primary:item.stories?.find(s=>actualCover(s));return `<a class="press-row" href="${newsPath(item)}">${coverStory?newsPicture(coverStory,false,coverStory!==primary):''}
  <span>${kicker(item.stories ? {category:item.category,date:item.date} : item)} <strong>${esc(editionTitle(item))}</strong></span>
  ${item.stories?` <span class="press-count">${item.stories.length} ${item.stories.length===1?'headline':'headlines'}</span>`:''}
</a>`;};
function renderNewsroom(){
  const [latest,...earlier] = editorialNews.filter(x=>x.stories?.length);
  const insights = editorialNews.filter(x=>!x.stories);
  const entries = editorialNews.flatMap(x => x.stories
    ? x.stories.map(s => [s.title,s.source,s.date,newsPath(x).replace(/\.html$/,'')+'#'+storyId(s),x.date])
    : [[x.title,x.category || 'LentoTech',x.date,newsPath(x).replace(/\.html$/,''),[x.keywords,x.summary].filter(Boolean).join(' ')]]);
  const head = latest?.stories[0];
  const count = latest?.stories.length;
  const highlights = latest?.stories.slice(1,4).map(s=>`<article><a class="press-tile" href="${newsPath(latest)}#${storyId(s)}">
      ${newsPicture(s)}<div>${kicker({category:s.source,date:s.date})}<h3>${esc(s.title)}</h3></div></a></article>`).join('') || '';
  const hero = head ? `<section id="industry-briefs" aria-label="Industry briefs">
    <article><a class="press-feature" href="${newsPath(latest)}">
      ${newsPicture(head,true)}
      <div class="press-copy"><p class="press-label">Latest industry brief</p>
        <h2 class="${head.title.length>64?'long-headline':''}">${esc(head.title)}</h2>
        <p class="press-byline"><span>${esc(head.source)}</span> <span class="press-sep" aria-hidden="true">·</span> Published ${newsTime(head.date)}</p>
        <span class="press-read">Edition: ${newsTime(latest.date) ? newsDate.format(new Date(latest.date)) : ''} brief</span> <span class="press-sep" aria-hidden="true">·</span> <span class="press-total">${count} ${count===1?'headline':'headlines'} · ${esc([...new Set(latest.stories.map(s=>s.source))].join(', '))}</span>
      </div></a></article>
    ${highlights?`<h2 class="press-section-title">More from this edition</h2><div class="press-tiles">${highlights}</div>`:''}
    ${latest.stories.length>4?`<div class="press-tail">${latest.stories.slice(4).map(s=>`<a class="press-row" href="${newsPath(latest)}#${storyId(s)}"><span>${kicker({category:s.source,date:s.date})}<strong>${esc(s.title)}</strong></span></a>`).join('')}</div>`:''}
    </section>` : '';
  const archive = earlier.length ? `<section id="previous-editions">
    <h2 class="press-section-title">Previous editions</h2>
    ${earlier.slice(0,5).map(newsRow).join('')}
    ${earlier.length>5?`<details class="press-older"><summary>More editions (${earlier.length-5})</summary>${earlier.slice(5).map(newsRow).join('')}</details>`:''}
    </section>`:'';
  const analysis = insights.length ? `<section id="insights">
    <h2 class="press-section-title">LentoTech insights</h2><div class="press-insights">
    ${insights.map(x=>`<article><a href="${newsPath(x)}">${kicker(x)}<h3>${esc(x.title)}</h3>
      ${x.summary?`<p>${esc(x.summary)}</p>`:''}</a>
      ${x.related?`<a class="press-read" href="products.html?q=${encodeURIComponent(x.related)}&amp;source=${encodeURIComponent(newsPath(x).replace(/\.html$/,''))}">Explore related products</a>`:''}
    </article>`).join('')}</div></section>`:'';
  return `<div class="press-index">
    <nav class="press-links" aria-label="News sections">
      ${head?'<a href="#industry-briefs">Industry briefs</a>':''}
      ${analysis?'<a href="#insights">LentoTech insights</a>':''}
      ${archive?'<a href="#previous-editions">Previous editions</a>':''}
      <a href="#news-sources">News sources</a>
    </nav>
    <div class="press-search" hidden role="search">
      <input type="search" aria-label="Search news by headline, source or date" placeholder="Search news" maxlength="160" autocomplete="off">
    </div>
    </div>
    <div class="press-results" hidden><p role="status"></p><button type="button">Clear search</button><div></div></div>
    <script type="application/json" id="press-index">${JSON.stringify(entries).replace(/</g,'\\u003c')}</script>
    <div class="press-feed">${hero}${analysis}${archive}
    <section id="news-sources"><h2 class="press-section-title">News sources</h2>
    <p class="press-policy">LentoTech groups regulatory notices, company announcements and industry reporting by publication. The edition date marks our roundup. Each headline carries its source date. Companies supply the announcements distributed by newswires.</p>
    <div class="press-sources">${Object.entries(industrySources).map(([name,href])=>
      `<a href="${href}" rel="noopener noreferrer"><strong>${name}</strong><span>${{FDA:'US drug regulation',EMA:'EU medicines regulation',NMPA:'China medicines regulation',BioSpace:'Biopharma industry news',MHRA:'UK medicines regulation','PR Newswire':'Company announcements'}[name]}</span></a>`
    ).join('')}</div></section></div>`;
}
function nextReading(item){
  const pool = newsItems.filter(other=>Boolean(other.stories)===Boolean(item.stories));
  const i = pool.indexOf(item);
  const next = [pool[i+1],pool[i-1]].filter(Boolean);
  return `<section class="press-next"><h2>Continue reading</h2>${next.map(newsRow).join('')}<a class="press-read" href="news.html">All news and insights</a></section>`;
}
function briefContext(item){
  if(!item.stories) return '';
  if(item.stories.some(s=>s.documentDate))return '<p class="source-guide">The letter dates and briefing collection date are displayed separately. <a href="/news">All briefings</a></p>';
  if(item.stories.some(s=>/anitocabtagene autoleucel/i.test(s.title)))return '<aside class="buyer-note"><h2>Cell therapy · Zenddmya</h2><p>The FDA approval concerns a BCMA-directed autologous CAR T-cell product. Review the biologics license, patient-specific chain of identity and custody, and site-specific handling requirements.</p><a href="https://www.fda.gov/vaccines-blood-biologics/zenddmya">FDA product record and approval letter ↗</a></aside>';
  const note=item.buyerNote ? `<aside class="buyer-note"><h2>For API sourcing teams</h2>
    <p>${esc(item.buyerNote)}</p>
    <a href="/api-second-source">API supplier assessment checklist</a></aside>` : '';
  const subjects=item.stories.map(s=>s.title).join(' ');
  let guide='';
  if(!note && /\b(?:API manufacturing|drug substance|GMP|manufacturing site|outsourcing facilit\w*|generic drug facilit\w*)\b/i.test(subjects)){
    guide='<p class="source-guide">Assessing a manufacturing site? <a href="/api-second-source">Review the API supplier qualification checklist</a>.</p>';
  }else if(!note && /\b(?:technology transfer|analytical method|process validation|stability considerations)\b/i.test(subjects)){
    guide='<p class="source-guide">Preparing a site transfer? <a href="/cdmo-guide">Review the manufacturing partner evaluation guide</a>.</p>';
  }
  return note+guide+`<p class="source-guide">Dates beside headlines refer to the original publications. Select a date to link to that story in this brief. <a href="/news#news-sources">How we list sources</a></p>`;
}
function briefByline(item){
  const stamp=item.modifiedAt;
  const updated=stamp?.includes('T') ? ` · Updated <time datetime="${esc(stamp)}">${esc(stamp.slice(11,16))} UTC+8</time>` :
    stamp && stamp!==item.date ? ' · Updated '+newsTime(stamp) : '';
  return `<a href="/about">LentoTech</a> · Daily pharma news · ${newsTime(item.date)}${updated}`;
}
for(const x of newsItems){const file=newsPath(x),source=x.url?url(x.url):'',ref=encodeURIComponent(file.replace(/\.html$/,'')),related=x.related?`<a class="button" href="products.html?q=${encodeURIComponent(x.related)}&amp;source=${ref}">Find ${esc(x.related)} in the catalog ↗</a>`:`<a class="button" href="products.html?source=${ref}">Search the product catalog ↗</a>`;const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(x.title)}${x.stories?' | '+newsDate.format(new Date(x.date)):''} | LentoTech</title><meta name="description" content="${esc(cleanText(x.summary||x.body||x.title).slice(0,200))}"><link rel="canonical" href="https://lentotech.com/${esc(file.replace(/\.html$/, ''))}"><link rel="stylesheet" href="styles.css"><link rel="stylesheet" href="design.css"><link rel="stylesheet" href="news-article.css"><link rel="stylesheet" href="site-refresh.css"><script defer src="journey.js"></script><link rel="icon" href="favicon.svg"></head><body><header class="catalog-header"><a class="brand" href="index.html"><span class="brand-mark">L</span><span>Lento<span class="brand-light">Tech</span></span></a><nav aria-label="Primary navigation"><a href="news.html">News &amp; insights</a><a href="products.html">Products</a><a href="services.html">CDMO services</a><a href="contact.html">Contact</a></nav></header><main id="main" class="news-article${x.stories?' digest-article':''}"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="news.html">News &amp; insights</a><span>/</span><span>Article</span></nav><div class="press-tools"><div class="story-meta">${x.stories?briefByline(x):esc(x.category||'News')+(x.date?` · <time datetime="${esc(x.date)}">${esc(x.date)}</time>`:'')}</div><button type="button" class="press-share" hidden>Copy link</button><span class="sr-only" role="status"></span></div><h1>${esc(x.title)}</h1>${x.summary?`<p class="article-lead">${esc(x.summary)}</p>`:''}${!x.stories && x.body ? newsPicture(x,true):''}<article class="article-body">${x.stories?digestMarkup(x.stories):NewsContent.render(x.body)}${termsMarkup(x.keywords)}</article>${briefContext(x)}${specialtyRelatedLinks([x.title,x.keywords,x.related,...(x.stories||[]).map(st=>st.title)].filter(Boolean).join(" "))}<div class="press-origin">${source?`<a href="${esc(source)}" rel="noopener noreferrer">Original source ↗</a>`:''}</div><div class="article-next">${related}<a href="contact.html?source=${ref}">Discuss sourcing or a CDMO project ↗</a></div>${nextReading(x)}</main><footer><a class="brand" href="index.html">LentoTech</a><span>Business inquiries: <a href="mailto:info@lentotech.com">info@lentotech.com</a></span></footer></body></html>`;await writeFile(join(dist,file),page)}

const products=activeProducts.map(x=>{const image=x.image?url(x.image):'';const detail=productPath(x);const id=/^product-\d+$/.test(x.id||'')?x.id:'';const search=[x.name,x.zh,x.alias,x.cas,x.formula,x.molecularFormula,moleculeIndex[x.cas]?.formula,x.description,x.category,x.specification,x.documentation,x.packaging,x.availability,x.keywords,x.therapeuticArea,x.developmentStage,x.search].join(' ').toLocaleLowerCase();return `<article class="catalog-card" ${id?`id="${esc(id)}"`:''} data-kind="${esc(x.category||'Other')}" data-area="${esc(x.therapeuticArea||'')}" data-stage="${esc(x.developmentStage||'')}" data-search="${esc(search)}">${structureMarkup(x.cas,x.name,false,false)|| (image?`<img src="${esc(image)}" alt="${esc(x.name)}" loading="lazy" style="width:100%;max-height:180px;object-fit:cover">`:structureMarkup(x.cas,x.name))}<span class="kind" data-medical-icon="tube">${esc(x.category||'Product')}</span><h2><a href="${esc(detail)}">${esc(englishName(x.name))}</a></h2>${x.alias?`<p class="other-name">${aliasMarkup(x.alias)}</p>`:''}${x.cas?`<p class="cas"><strong>CAS</strong> ${esc(x.cas)}</p>`:''}${x.specification?`<p>Specification / purity: ${esc(x.specification)}</p>`:''}${x.therapeuticArea?`<p>${esc(x.therapeuticArea)}</p>`:''}<p>${esc(x.description)}</p><div class="catalog-evidence">${x.specification?`<span class="evidence-tag listed" data-i18n="specListed">Specification listed</span>`:''}${x.documentation?`<span class="evidence-tag listed" data-i18n="docsListed">Documentation listed</span>`:''}<span class="evidence-tag" data-i18n="precisionRequestDocs">Request:</span><span class="evidence-tag">COA · GMP · DMF / CEP</span></div><div class="card-actions"><a class="inquire" href="${esc(inquiryHref(x))}" data-i18n="buyerQuote">Request a quote</a><a class="detail-action" href="${esc(detail)}">Product details</a></div></article>`}).join('');
// Stable product slugs and existing data are retained. The page presents verified fields and a clear inquiry path.
for(const x of activeProducts){
  const file=productPath(x),image=x.image?url(x.image):'',download=x.file?url(x.file):'';
  const description=x.description||[x.name,x.alias,x.cas?'CAS '+x.cas:'',x.category,'Request specifications, availability and documentation.'].filter(Boolean).join(' · ');
  const seoTitle=[x.name,x.cas?'CAS '+x.cas:'',x.category,'LentoTech'].filter(Boolean).join(' | ');
  const reference = item => String(item.description || '').match(/^Related API:\s*(.+)$/im)?.[1]?.trim().toLowerCase();
  const linked = activeProducts.filter(y => y !== x && (reference(y) === x.name.toLowerCase() || reference(x) === y.name.toLowerCase()));
  const related = linked.length ? linked : activeProducts.filter(y=>y!==x&&y.category===x.category).sort((a,b)=>Number(b.therapeuticArea&&b.therapeuticArea===x.therapeuticArea)-Number(a.therapeuticArea&&a.therapeuticArea===x.therapeuticArea)).slice(0,4);
  const facts=[['Product name',x.name],['CAS number',x.cas],['Synonyms',x.alias],['Product category',x.category||'Product'],['Specification / purity',x.specification],['Available documentation',x.documentation],['Packaging',x.packaging],['Supply availability',x.availability],['Therapeutic area',x.therapeuticArea],['Development stage',x.developmentStage]].filter(([,v])=>v);
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(seoTitle)}</title><meta name="description" content="${esc(cleanText(description).slice(0,220))}"><link rel="canonical" href="https://lentotech.com/${esc(file.replace(/\.html$/, ''))}"><link rel="stylesheet" href="services.css"><link rel="stylesheet" href="site-refresh.css"><script defer src="journey.js"></script><link rel="icon" href="favicon.svg"></head><body><header class="header"><a class="brand" href="index.html" aria-label="LentoTech home"><span class="brand-mark">L</span><span class="wordmark">LentoTech</span></a><nav aria-label="Primary navigation"><a href="products.html">Products</a><a href="services.html">Services</a><a href="news.html">News</a><a href="contact.html">Contact</a></nav></header><main id="main" class="wrap product-detail"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="products.html">All products</a><span>/</span><span>${esc(x.name)}</span></nav><section class="product-hero"><div class="detail-hero-copy"><p class="eyebrow">${esc(x.category||'Product')}</p><h1 data-medical-icon="tube">${esc(englishName(x.name))}</h1>${x.alias?`<p class="product-alias">${aliasMarkup(x.alias)}</p>`:''}${x.description ? `<p class="product-summary">${esc(x.description)}</p>` : ''}${x.cas?`<p class="product-cas"><strong>CAS number:</strong> ${esc(x.cas)}</p>`:''}<div class="product-hero-actions"><a class="button" href="${esc(inquiryHref(x))}" data-i18n="buyerQuote">Request a quote</a><a class="document-action" href="${esc(inquiryHref(x))}&amp;intent=documents" data-i18n="quickDocs">Request documents ›</a></div></div><div class="detail-hero-visual">${structureMarkup(x.cas,x.name,true)}</div></section><div class="product-detail-layout"><section class="detail-panel"><h2>Product information</h2>${image?`<img class="product-image" src="${esc(image)}" alt="${esc(x.name)}" decoding="async">`:''}<dl>${facts.map(([k,v])=>{const hide=k==='Synonyms'&&splitAlias(v).every(a=>/[\p{Script=Han}]/u.test(a));return `<dt${hide?' class="native-alias"':''}>${esc(k)}</dt><dd${hide?' class="native-alias"':''}>${k==='Synonyms'?aliasMarkup(v):esc(englishName(v))}</dd>`;}).join('')}</dl>${termsMarkup(x.keywords)}${/^\d{2,7}-\d{2}-\d$/.test(x.cas||'')?`<p><a href="https://pubchem.ncbi.nlm.nih.gov/#query=${encodeURIComponent(x.cas)}">Search PubChem by CAS</a></p>`:''}<p class="trust-note">Availability, specifications and documentation are subject to confirmation for your project. A catalog listing does not establish regulatory approval or inventory.</p>${download?`<p><a href="${esc(download)}" download>Download product information</a></p>`:''}</section><aside class="inquiry-panel"><p class="eyebrow">FOR YOUR PROJECT</p><h2>Request product information</h2><p>Tell us what you need so we can discuss the appropriate sourcing route.</p><ul><li>Required specification and quality documents</li><li>Quantity and target market</li><li>Project stage and delivery requirements</li></ul><a class="button" href="${esc(inquiryHref(x))}">Ask about this product</a><p class="inquiry-small">Information is for initial business discussions only.</p><p><a href="cdmo-guide.html">Read the manufacturing guide</a></p></aside></div>${insightsMarkup(relatedNewsFor(x.name,x.alias))}${specialtyRelatedLinks([x.name,x.alias,x.keywords].filter(Boolean).join(" "))}${related.length?`<section class="related-products"><h2>Explore related products</h2><div class="related-product-grid">${related.map(y=>`<a href="${esc(productPath(y))}">${esc(y.name)}<span>${y.cas?'CAS '+esc(y.cas):esc(y.category||'Product')}</span></a>`).join('')}</div></section>`:''}</main><footer><a class="brand" href="index.html">LentoTech</a><span>Business inquiries: <a href="mailto:info@lentotech.com">info@lentotech.com</a></span></footer></body></html>`;
  await writeFile(join(dist,file),html);
}
const moduleSection=(items,heading)=>{const entries=(Array.isArray(items)?items:[]).filter(x=>x.title&&x.description);if(!entries.length)return '';return `<section class="managed-modules"><div class="managed-inner"><p class="managed-eyebrow">LENTOTECH / SERVICES</p><h2>${esc(heading)}</h2><div class="managed-list">${entries.map(x=>{const image=x.image?url(x.image):'',link=x.link?url(x.link):'';return `<article>${image?`<img src="${esc(image)}" alt="" loading="lazy">`:''}<div><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p>${link?`<a href="${esc(link)}">Learn more ↗</a>`:''}</div></article>`}).join('')}</div></div></section>`};
for(const file of ['index.html','news.html','products.html','services.html']){
  let html=await readFile(join(dist,file),'utf8');
  html=html.replace('<script defer src="content.js"></script>','');
  if(file==='news.html')html=html.replace('<!-- newsroom-content -->',renderNewsroom);
  if(file==='services.html'){
    html=html.replace('<div data-business-modules></div>',moduleSection(content.business,'Business areas'));
    html=html.replace('<div data-capability-modules></div>',moduleSection(content.capabilities,'Our capabilities'));
  }
  if(file==='products.html'){
    html=html.replace('<div class="catalog-grid">','<div class="catalog-grid">'+products);
    html=html.replace('<div class="product-spotlight" data-featured-products></div>','<div class="product-spotlight" data-featured-products>'+featuredMarkup+'</div>');
  }
  if(file==='procurement-demand.html'&&publicFocus.length){
    html=html.replace(/<li><a href="([^"]*product=([^"]+))">([^<]+)<\/a><\/li>/g,(all,href,encoded,label)=>{const f=focusMap.get(decodeURIComponent(encoded).toLowerCase());return f?'<li><a href="/material-'+f[1]+'">'+label+'</a> <a class="material-quote-link" aria-label="Request quote for '+esc(f[0])+'" href="'+href+'">↗</a></li>':all});
  }
  if(file==='products.html'&&publicFocus.length){html=html.replace('<div class="catalog-controls">','<section class="catalog-scope-link fermentation-discovery" aria-label="API and intermediate sourcing scope"><details><summary>API and intermediate technical sourcing scope</summary><div class="home-focus-links">'+coverageLinks(false)+discoveryLinks(publicFocus)+'</div><a href="/sourcing/zh/">中文专业领域</a></details><div id="scope-search-results" hidden></div><script type="application/json" id="scope-search-index">'+JSON.stringify(scopeIndex).replace(/</g,'\\u003c')+'</script></section><div class="catalog-controls">');}
  if(file==='index.html'){
    html=html.replace('</head>','<script defer src="quote.js"></script></head>');
    const rows = (selectedFeatured.length?featuredProducts:homeFeatured).map(product => `
      <article class="featured-molecule">
        <div class="molecule-label">${esc(product.displayCategory||product.category||'Product')}</div>${structureMarkup(product.cas,product.name,true)}
        <h3><a href="${esc(homeProductPath(product))}">${esc(englishName(product.name))}</a></h3>
        <div class="molecule-bottom">
          ${product.cas?`<span class="cas-tag">CAS ${esc(product.cas)}</span>`:''}
          <a class="card-quote" href="${esc(product.displayInquiry||inquiryHref(product))}"><span data-i18n="buyerQuote">Request a quote</span></a>
        </div>
      </article>`).join('');
    const recent = [...editorialNews].sort((a,b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0,3);
    const headlines = recent.map((article,i) => `
      <article><a href="${esc(newsPath(article))}">
      <div class="news-text"><time datetime="${esc(article.date||'')}">${esc(article.date || '')}</time> <h3>${esc(article.stories?.[0] ? article.stories[0].source + ' · ' + article.stories[0].title : article.title)}</h3></div></a></article>`).join('');
    const withCas=activeProducts.filter(p=>String(p.cas||'').trim()).length;
    html = html.replace('data-product-count></span>', 'data-product-count>' + activeProducts.length + '</span>')
      .replace('data-entry-total></strong>', 'data-entry-total>'+activeProducts.length+'</strong>')
      .replace('data-cas-share></strong>', 'data-cas-share>'+(activeProducts.length?Math.floor(withCas*100/activeProducts.length):0)+'%</strong>')
      .replace('data-buyer-list></div>', () => 'data-buyer-list>' + rows + '</div>')
      .replace('data-buyer-news></div>', () => 'data-buyer-news>' + headlines + '</div>');
    const site=content.site||{},heroTitle=String(site.heroTitle||'').trim(),heroLead=String(site.heroLead||'').trim(),heroImage=site.heroImage?url(site.heroImage):'';
    if(heroTitle)html=html.replace(/(<span data-i18n="editorialTitle")>[^]*?<\/span>/,(_,open)=>open+' data-managed-english="'+esc(heroTitle)+'">'+esc(heroTitle)+'</span>');
    if(heroLead)html=html.replace(/(<p data-i18n="editorialLead")>[^]*?<\/p>/,(_,open)=>open+' data-managed-english="'+esc(heroLead)+'">'+esc(heroLead)+'</p>');
    if(heroImage)html=html.replace(/(<aside class="precision-capability"[\s\S]*?)<\/aside>/,(_,a)=>a+'<img data-hero-image src="'+esc(heroImage)+'" alt="" width="460" height="240" class="precision-managed-hero" loading="lazy"></aside>');
    html=html.replace('<script type="application/json" id="sourcing-index">[]</script>',()=>'<script type="application/json" id="sourcing-index">'+sourcingJSON+'</script>').replace('<script type="application/json" id="intent-index">[]</script>',()=>'<script type="application/json" id="intent-index">'+intentJSON+'</script>');
  }
  await writeFile(join(dist,file),html);
}
console.log('Built static site with searchable published content.');
const adminPath=join(dist,'manage.html');
const admin=await readFile(adminPath,'utf8');
await writeFile(adminPath,admin.replace('</head>',`<meta name="content-branch" content="${esc(process.env.CF_PAGES_BRANCH||'codex/unified-website')}"></head>`));
// Public metadata is derived only from the existing public catalog/content. No invented prices, ratings or approvals.
const origin='https://lentotech.com';
const isPublicPage=file=>file.endsWith('.html')&&file!=='404.html'&&file!=='supplier-partners.html'&&!file.startsWith('manage');
const canonical=file=>origin+(semanticByLegacy.get(file)||(file==='index.html'?'/':'/'+file.replace(/\.html$/,'')));
const org={'@type':'Organization',legalName:'LentoTech PharmTech Co., Ltd.',alternateName:'兰途科技',logo:origin+'/favicon.svg',address:{'@type':'PostalAddress',addressLocality:'Shanghai',addressCountry:'CN'},contactPoint:{'@type':'ContactPoint',contactType:'sales',email:'info@lentotech.com',telephone:'+1-213-290-5118',availableLanguage:['English','Chinese'],url:origin+'/contact'},'@id':origin+'/#organization',name:'LentoTech',url:origin+'/',email:'info@lentotech.com',description:'Pharmaceutical product sourcing, industry intelligence and CDMO opportunity matching.'};
const webSite={'@type':'WebSite','@id':origin+'/#website',name:'LentoTech',url:origin+'/',publisher:{'@id':org['@id']},inLanguage:'en'};
const productByFile=new Map(activeProducts.map(x=>[productPath(x),x]));
const newsByFile=new Map(newsItems.map(x=>[newsPath(x),x]));
const materialByFile=new Map(focusProfiles.filter(p=>scopeIndex.some(x=>x.name.toLowerCase()===p[0].toLowerCase())).map(p=>['material-'+p[1]+'.html',p]));
const publicPages={'index.html':'Home','products.html':'Products','news.html':'News & insights','services.html':'Services','cdmo-guide.html':'Manufacturing guide','api-second-source.html':'China API second-source assessment','procurement-demand.html':'Fermentation sourcing requirements','contact.html':'Contact','about.html':'About'};
const decodeMeta=v=>String(v||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const metaValue=(html,name)=>decodeMeta(html.match(new RegExp('<meta\\s+name="'+name+'"\\s+content="([^"]*)"','i'))?.[1]||'');
const jsonScript=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
const setMeta=(html,attr,name,value)=>{const tag=`<meta ${attr}="${name}" content="${esc(value)}">`,re=new RegExp('<meta\\s+'+attr+'="'+name+'"[^>]*>','i');return re.test(html)?html.replace(re,()=>tag):html.replace('</head>',()=>tag+'</head>')};
const asAbsolute=v=>{if (!v || !String(v).trim()) return '';const u=url(v);return u?new URL(u,origin+'/').href:''};
function enhancePublicPage(html,file){
  if(file==='about.html'){
    // Publication counts are derived from actual public data, not historic marketing claims.
    for(const [id,value] of [['catalog',activeProducts.length],['cas',activeProducts.filter(x=>String(x.cas||'').trim()).length],['insights',newsItems.length]])html=html.replace(new RegExp('(<strong class="network-number" data-metric="'+id+'">)[^<]*(</strong>)'),(_,open,close)=>open+String(value)+close);
    if(content.company?.description)html=html.replace(/<p data-managed-company>.*?<\/p>/,`<p data-managed-company>${esc(content.company.description)}</p>`);
    const link=content.company?.file?url(content.company.file):'';
    if(link){html=html.replace('<a class="button" data-managed-company-file hidden>','<a class="button" data-managed-company-file href="'+esc(link)+'" download>');html=html.replace('data-company-profile-request href=', 'data-company-profile-request hidden href=');}
  }
  const pageUrl=canonical(file),material=materialByFile.get(file),product=productByFile.get(file),article=newsByFile.get(file),title=decodeMeta(html.match(/<title>(.*?)<\/title>/s)?.[1]||'LentoTech');
  const originalDescription = metaValue(html,'description');
  const leadStory = article?.stories?.[0];
  const description = leadStory
    ? cleanText(article.intro ? article.intro :
      [article.date, article.title, article.stories.length+' source '+(article.stories.length===1?'link':'links')].join(' · '))
    : product ? [product.name, product.cas && 'CAS ' + product.cas, originalDescription]
      .filter((value,index) => value && (index === 2 || !originalDescription.includes(value))).join(' — ')
    : originalDescription;
  if (description !== originalDescription) html = setMeta(html,'name','description',description);
  html=html.replace(/<link\s+rel="canonical"[^>]*>/gi,'').replace('</head>',`<link rel="canonical" href="${esc(pageUrl)}"></head>`);
  const displayName=material?.[0]||product?.name||article?.title||publicPages[file]||title;
  const crumbs=[{name:'Home',item:origin+'/'}];
  if(material)crumbs.push({name:'Fermentation sourcing',item:origin+'/procurement-demand'});else if(product)crumbs.push({name:'Products',item:origin+'/products'});else if(article)crumbs.push({name:'News & insights',item:origin+'/news'});else if(file==='api-second-source.html')crumbs.push({name:'Sourcing & CDMO',item:origin+'/services'});
  if(file!=='index.html')crumbs.push({name:displayName,item:pageUrl});
  const collection=file==='products.html'||file==='news.html';
  const pageType=collection?'CollectionPage':file==='about.html'?'AboutPage':file==='contact.html'?'ContactPage':'WebPage';
  const page={'@type':pageType,'@id':pageUrl+'#page',url:pageUrl,name:title,description,isPartOf:{'@id':webSite['@id']},inLanguage:'en'};
  const entity=product?'product':article?'article':collection?'list':null;
  if(entity)page.mainEntity={'@id':pageUrl+'#'+entity};
  if(file==='index.html'||file==='about.html'||file==='contact.html'||file==='procurement-demand.html')page.about={'@id':org['@id']};
  if(crumbs.length>1)page.breadcrumb={'@id':pageUrl+'#breadcrumbs'};
  const graph=[org,webSite,page];
  if(material){page.dateModified='2026-12-28';page.about={'@id':origin+'/procurement-demand#service'};page.citation=['https://pubchem.ncbi.nlm.nih.gov/compound/'+focusIdentity[material[1]][1],'https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients'];page.mainEntity={'@id':pageUrl+'#service'};graph.push({'@type':'Service','@id':pageUrl+'#service',name:material[0]+' sourcing support',description,serviceType:'Pharmaceutical sourcing and quality documentation coordination',provider:{'@id':org['@id']},url:pageUrl});}
  if (file === 'index.html') {
    page.mainEntity = {'@id':org['@id']};
    page.hasPart = [...materialByFile.keys(),...featuredProducts.map(product => productPath(product)),
      ...newsItems.filter(article => html.includes('href="' + newsPath(article) + '"')).map(newsPath)]
      .map(path => ({'@id':canonical(path) + '#page'}));
  }
  if(file==='api-second-source.html')page.about={'@id':origin+'/services#service'};
  if(file==='procurement-demand.html'){page.mainEntity={'@id':pageUrl+'#service'};graph.push({'@type':'Service','@id':pageUrl+'#service',url:pageUrl,name:'Fermentation-derived API and intermediate sourcing',description,provider:{'@id':org['@id']},serviceType:'Pharmaceutical buyer sourcing and technical support'});}
  if (file === 'services.html') {
    page.mainEntity = {'@id':pageUrl + '#service'};
    graph.push({'@type':'Service', '@id':pageUrl + '#service', url:pageUrl,
      name:'Pharmaceutical sourcing and CDMO partner matching', description,
      provider:{'@id':org['@id']}, serviceType:['Pharmaceutical sourcing','CDMO partner matching']});
  }
  if (article?.publishedAt) page.datePublished=article.publishedAt;
  else if (article) page.datePublished = /^\d{4}-\d{2}-\d{2}$/.test(article.date || '') ? article.date : undefined;
  if(article?.modifiedAt) page.dateModified=article.modifiedAt;
  if (product || article) page.isPartOf = [page.isPartOf, {'@id':origin + (product ? '/products' : '/news') + '#page'}];
  html = setMeta(html,'name','robots','index, follow, max-image-preview:large');
  if(crumbs.length>1)graph.push({'@type':'BreadcrumbList','@id':pageUrl+'#breadcrumbs',itemListElement:crumbs.map((x,i)=>({'@type':'ListItem',position:i+1,...x}))});
  if(product){const p={'@type':'Product','@id':pageUrl+'#product',url:pageUrl,name:product.name,description:cleanText(product.description||description),category:product.category||'Product'};if(product.image&&asAbsolute(product.image))p.image=asAbsolute(product.image);if(product.alias)p.alternateName=product.alias;if(product.cas)p.additionalProperty=[{'@type':'PropertyValue',name:'CAS number',value:product.cas}];graph.push(p);}
  if(article){
    const a={'@type':'Article','@id':pageUrl+'#article',url:pageUrl,headline:article.title,
      image:origin+'/'+coverOf(article),description:leadStory ? description : cleanText(article.summary||article.title),
      mainEntityOfPage:{'@id':page['@id']},publisher:{'@id':org['@id']},inLanguage:'en',
      datePublished:page.datePublished,dateModified:page.dateModified};
    if(article.stories){
      a.author={'@id':org['@id']};
      a.articleSection=article.category;
      a.isPartOf={'@id':origin+'/news#page'};
      a.citation=article.stories.map(s=>({'@type':'CreativeWork',name:s.title,url:asAbsolute(s.url),
        publisher:{'@type':'Organization',name:s.source}}));
      a.hasPart=article.stories.map((s,i)=>({'@type':'WebPageElement','@id':pageUrl+'#'+storyId(s),
        url:pageUrl+'#'+storyId(s),name:s.title,text:s.summary,citation:a.citation[i].url}));
    }
    if(article.url&&asAbsolute(article.url))a.citation=asAbsolute(article.url);
    graph.push(a);
  }
  if(file==='products.html'||file==='news.html'){const items=file==='products.html'?activeProducts.map(x=>({name:x.name,url:canonical(productPath(x))})):editorialNews.map(x=>({'@type':'Article','@id':canonical(newsPath(x))+'#article',name:x.title,url:canonical(newsPath(x)),datePublished:x.publishedAt||x.date||undefined}));graph.push({'@type':'ItemList','@id':pageUrl+'#list',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,item}))});}
  html=html.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/gi,'').replace('</head>',()=>`<script type="application/ld+json">${jsonScript({'@context':'https://schema.org','@graph':graph})}</script></head>`);
  html=setMeta(html,'property','og:type',article?'article':'website');html=setMeta(html,'property','og:title',title);html=setMeta(html,'property','og:description',description);html=setMeta(html,'property','og:url',pageUrl);html=setMeta(html,'property','og:site_name','LentoTech');
  const heroImage=file==='index.html'?html.match(/<img data-hero-image src="([^"]+)"/)?.[1]:'';
  const pressImage = article ? coverOf(article) : file==='news.html' ? coverOf(editorialNews.find(x=>x.stories?.length)) : '';
  const socialImage = pressImage || (article||file==='news.html'?origin+'/brand-og.png':asAbsolute(decodeMeta(heroImage || product?.image || '')) || origin + '/brand-og.png');
  if(file==='news.html'||article?.stories||file==='index.html'){
    html=html.replace('</head>',`<link rel="alternate" type="application/rss+xml" title="LentoTech daily pharma news" href="${origin}/news.xml"></head>`);
  }
  if(article&&page.datePublished) html=setMeta(html,'property','article:published_time',page.datePublished);
  if(article?.modifiedAt?.includes('T')) html=setMeta(html,'property','article:modified_time',article.modifiedAt);
  html=setMeta(html,'name','twitter:title',title);
  html=setMeta(html,'name','twitter:description',description);
  html = setMeta(html,'name','twitter:image',socialImage);
  html=setMeta(html,'property','og:image',socialImage);
  html=setMeta(html,'property','og:image:alt',pressImage?'Original source cover':'LentoTech brand cover');
  html=setMeta(html,'name','twitter:card','summary_large_image');
  html=html.replace('</head>','<link rel="stylesheet" href="brand-2026.css"><link rel="stylesheet" href="sourcing-2026.css"><link rel="stylesheet" href="clinical-ui.css"><link rel="stylesheet" href="topic-layout.css"></head>');
  if (html.includes('src="quote.js"')) html = html.replace('</head>', '<link rel="stylesheet" href="quote.css"></head>');

  html = html.replace('</head>', '<link rel="stylesheet" href="buyer.css"></head>');
  if(file==='news.html'||article)html=html.replace('</head>','<link rel="stylesheet" href="newsroom.css"><script defer src="newsroom.js"></script></head>');
  const current=product||material||file==='procurement-demand.html'?'products.html':article?'news.html':file;
  const attribution = article ? '?source=' + encodeURIComponent(file.replace(/\.html$/,'')) : file==='news.html' ? '?source=news-room' : '';
  const navItems=[['products.html'+attribution,'navProducts','Products'],['services.html','navCapabilities','Sourcing &amp; CDMO'],['news.html','newsNav','News &amp; insights'],['about.html','aboutNav','About'],['supplier-partners.html','supplierNav','Supplier portal'],['contact.html'+attribution,'navQuote','Request a quote']];
  html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,header=>{
    const nav='<nav aria-label="Primary navigation" data-i18n-aria="navPrimaryLabel">'+navItems.map(([href,k,label])=>`<a href="${href}" data-i18n="${k}"${current===href.split('?')[0]?' aria-current="page"':''}>${label}</a>`).join('')+'</nav>';
    const brand = '<a class="brand" href="index.html" aria-label="LentoTech home"><span class="brand-mark">L</span><span>Lento<span class="brand-light">Tech</span></span></a>';
    let out=header.replace(/<a class="brand"[^>]*>.*?<\/a>/s, brand).replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/i,nav);
    if(!out.includes('id="language"'))out=out.replace('</header>','<div class="site-language"><label class="sr-only" for="language" data-i18n="languageLabel">Choose language</label><select id="language" aria-label="Choose language"><option value="en">English</option><option value="zh">简体中文</option><option value="ja">日本語</option><option value="es">Español</option><option value="pt">Português</option></select></div></header>');
    const menu = '<button class="site-menu" hidden type="button" aria-controls="primary-links" aria-expanded="false" data-i18n-aria="menuLabel" aria-label="Menu"><span></span></button>';
    return out.replace('<nav aria-label="Primary navigation"', menu + '<nav id="primary-links" aria-label="Primary navigation"');
  });
  if(!html.includes('src="app.js"'))html=html.replace('</head>','<script defer src="app.js"></script></head>');
  if(!html.includes('</footer>'))html=html.replace('</body>','<footer><a class="brand" href="index.html">LentoTech</a><span>Business inquiries: <a href="mailto:info@lentotech.com">info@lentotech.com</a></span></footer></body>');
  if(file!=='index.html'&&html.includes('</footer>'))html=html.replace('</footer>','<nav class="site-footer-links" aria-label="Footer navigation"><a href="products.html">Product catalog</a><a href="procurement-demand.html">Fermentation sourcing</a><a href="services.html">Sourcing &amp; CDMO</a><a href="news.html">Industry insights</a><a href="about.html" data-i18n="aboutNav">About</a><a href="contact.html">Business inquiries</a><a href="supplier-partners.html" data-i18n="supplierNav">Supplier procurement</a></nav></footer>');
  return html;
}
// Pages serves clean URLs and redirects *.html. Point links and canonical metadata
// at the final URLs so crawlers and visitors do not first encounter redirects.
for(const item of await readdir(dist,{withFileTypes:true})){
  if(!item.isFile()||!item.name.endsWith('.html'))continue;
  const file=join(dist,item.name);let html=await readFile(file,'utf8');
  const theme=content.site?.theme==='teal'?'teal':'navy';
  html=html.replace('<html lang="en">','<html lang="en" data-site-theme="'+theme+'">');
  if(!html.includes('site-refresh.css')&&isPublicPage(item.name))html=html.replace('</head>','<link rel="stylesheet" href="site-refresh.css"><script defer src="journey.js"></script></head>');
  if(isPublicPage(item.name))html=html.replace('</head>','<script defer src="action-icons.js"></script></head>');
  if(isPublicPage(item.name)){
    html=enhancePublicPage(html,item.name);
    html=html.replace('</head>','<link rel="stylesheet" href="lentotech.css"><link rel="stylesheet" href="intent-portal.css"><script defer src="lentotech.js"></script></head>');
  }
  if(isPublicPage(item.name)||item.name==='supplier-partners.html'){html=html.replace('</head>','<link rel="stylesheet" href="precision.css"><script defer src="precision-ui.js"></script></head>');if(item.name==='supplier-partners.html')html=html.replace('<link rel="stylesheet" href="precision.css">','<link rel="stylesheet" href="lentotech.css"><link rel="stylesheet" href="precision.css">');html=html.replace('</footer>','<nav class="precision-footer-links" aria-label="Legal information"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav></footer>');}
  for(const asset of new Set([...html.matchAll(/(?:href|src)="([a-z0-9-]+\.(?:css|js))"/g)].map(x=>x[1]))){
    const version=await readFile(join(root,asset)).then(bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,12)).catch(()=>null);
    if(version)html=html.replaceAll('="'+asset+'"','="'+asset+'?v='+version+'"');
  }
  html=html.replaceAll('https://www.lentotech.com/','https://lentotech.com/');
  html=html.replace(/(href|action)="index\.html(?=["#?])/g,'$1="/');
  html=html.replace(/(href|action)="([a-z0-9-]+)\.html(?=["#?])/g,'$1="/$2');
  html=html.replace(/(https:\/\/lentotech\.com\/[a-z0-9-]+)\.html(?=["?#])/g,'$1');
  await writeFile(file,html);
}
await buildSpecialties(dist, searchableNews.map(n=>({...n,text:n.title+' '+n.terms})));
const sitemapPath=join(dist,'sitemap.xml');
const publicFiles=(await readdir(dist,{withFileTypes:true})).filter(x=>x.isFile()&&(isPublicPage(x.name)||x.name==='supplier-partners.html')).map(x=>x.name);
await buildDiscovery(dist,publicFocus,focusIdentity);
async function enhanceNested(dir){for(const e of await readdir(dir,{withFileTypes:true})){const file=join(dir,e.name);if(e.isDirectory())await enhanceNested(file);else if(e.name==='index.html'){let html=await readFile(file,'utf8');html=html.replace('</head>','<link rel="stylesheet" href="/precision.css"></head>');const match=html.match(/CAS (\d{2,7}-\d{2}-\d)/);if(dir.includes('/materials/')&&match)html=html.replace('</h1>','</h1>'+structureMarkup(match[1]));html=html.replace('</footer>','<div class="sp-wrap precision-footer-links"><a href="/privacy">Privacy</a><a href="/terms">Terms</a></div></footer>');await writeFile(file,html)}}}
await enhanceNested(join(dist,'sourcing'));
const chineseMaterialUrls=publicFocus.map(p=>origin+cnPath(p[1]));
const sitemapUrls=[...new Set([...publicFiles.map(canonical),...specialtyUrls,...chineseMaterialUrls,...serviceUrls])].sort();
// Only recorded publication events belong in freshness metadata. An unrelated
// rebuild must not make past editions appear newly published.
const editions=editorialNews.filter(item=>item.stories?.length);
const changed=new Map();
for(const p of publicFocus){changed.set(origin+'/material-'+p[1],'2026-12-28');changed.set(origin+cnPath(p[1]),'2026-12-28');}
for(const loc of serviceUrls)changed.set(loc,'2026-12-28');
for(const issue of editions){
  const stamp=issue.modifiedAt || issue.publishedAt;
  if(stamp) changed.set(canonical(newsPath(issue)),stamp);
}
if(editions.some(x=>x.modifiedAt||x.publishedAt)) changed.set(origin+'/news',editions.map(x=>x.modifiedAt||x.publishedAt).filter(Boolean).sort().at(-1));
const sitemapRows=sitemapUrls.map(v=>`  <url><loc>${esc(v)}</loc>${changed.has(v)?'<lastmod>'+esc(changed.get(v))+'</lastmod>':''}</url>`);
await writeFile(sitemapPath,'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+sitemapRows.join('\n')+'\n</urlset>\n');

// Syndicate only public summaries and links. Never infer a publication time
// from a source article or the deployment clock.
const feedItems=editions.slice(0,30).map(item=>{
  const page=canonical(newsPath(item));
  const links=item.stories.map(s=>`<li><a href="${page}#${storyId(s)}">${esc(s.title)}</a> (${esc(s.source)}, ${esc(s.date)})</li>`);
  const description=`<p>${esc(item.summary)}</p><ul>${links.join('')}</ul>`;
  const published=item.publishedAt?`<pubDate>${new Date(item.publishedAt).toUTCString()}</pubDate>`:'';
  return `    <item>
      <title>${esc(item.title)} | ${esc(item.date)}</title>
      <link>${page}</link><guid isPermaLink="true">${page}</guid>
      <dc:date>${esc(item.publishedAt||item.date)}</dc:date>${published}
      <description>${esc(description)}</description>
    </item>`;
});
await writeFile(join(dist,'news.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>LentoTech daily pharma news</title>
    <link>${origin}/news</link>
    <atom:link href="${origin}/news.xml" rel="self" type="application/rss+xml"/>
    <description>Pharmaceutical regulation, manufacturing and industry news with dated source links.</description>
    <language>en</language>
${feedItems.join('\n')}
  </channel>
</rss>
`);
await writeFile(join(dist,'_redirects'),'/tech-transfer-workbench /procurement-demand 301\n/tech-transfer-workbench.html /procurement-demand 301\n/sourcing/fermentation/ /sourcing/fermentation-apis/ 301\n/sourcing/fermentation /sourcing/fermentation-apis/ 301\n'+[...semanticByLegacy].map(([old,target])=>'/'+old+' '+target+' 301\n/'+old.replace(/\.html$/,'')+' '+target+' 301').join('\n')+'\n');
const robotsPath=join(dist,'robots.txt');try{const robots=await readFile(robotsPath,'utf8');await writeFile(robotsPath,robots.replaceAll('https://www.lentotech.com/','https://lentotech.com/'))}catch(e){if(e.code!=='ENOENT')throw e}
// Supplemental GEO discovery index; search engines still rely on crawlable pages, links and sitemap.
let llms='';try{llms=await readFile(join(root,'llms.txt'),'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
const intro=llms.split('## Selected product profiles')[0].trim()||'# LentoTech\n\n> Pharmaceutical sourcing, CDMO and technical intelligence.\n\nOfficial website: https://lentotech.com/';
const mdText=v=>cleanText(v).replace(/[\[\]()]/g,' ').replace(/\s+/g,' ').trim();
const productIndex=activeProducts.map(x=>{
  const label=mdText(x.name), alias=mdText(x.alias||'');
  const facts=[mdText(x.category),x.cas?'CAS '+mdText(x.cas):'',alias&&alias!==label?'Also listed as '+alias:''].filter(Boolean);
  return `- [${label}](${canonical(productPath(x))})${facts.length?': '+facts.join(' · '):''}`;
}).join('\n');
const newsIndex=editorialNews.map(x=>`- [${mdText(x.title)}](${canonical(newsPath(x))}): ${mdText(x.date||'')} ${mdText(x.category||'')}`.trim()).join('\n');
const latestEdition=editions[0];
const latestIndex=latestEdition ? `## Latest daily pharma news

- [${mdText(latestEdition.title)}](${canonical(newsPath(latestEdition))}) · ${latestEdition.date}
- [RSS feed](${origin}/news.xml)
- [Source guide](${origin}/news#news-sources)

Dates below refer to the sources. Newswire announcements represent company statements.

${latestEdition.stories.map(s=>`- [${mdText(s.title)}](${canonical(newsPath(latestEdition))}#${storyId(s)}) · ${mdText(s.source)} · ${mdText(s.documentDate||s.date)}`).join('\n')}

` : '';
await writeFile(join(dist,'llms.txt'),intro+'\n\n## Pharmaceutical sourcing specialties\n\n- [Specialty overview]('+origin+'/sourcing/): Professional sourcing and CDMO categories. · [中文]('+origin+'/sourcing/zh/)\n'+specialtyGEO+'\n\n## Expanded material enquiry scope\n\n'+coverageGEO+'\n\n## Specialized CDMO services\n\n'+serviceGEO+'\n\n## Priority fermentation material profiles\n\n'+publicFocus.map(p=>'- ['+p[0]+']('+origin+'/material-'+p[1]+'): '+p[2]+' · CAS '+focusIdentity[p[1]][0]+'. '+p[3]+' · ['+materialCN[p[1]][0]+']('+origin+cnPath(p[1])+')').join('\n')+'\n\n'+latestIndex+'## Published product profiles\n\n'+productIndex+'\n\n## Published news and insights\n\n'+newsIndex+'\n\n## Discovery\n\n- [XML sitemap]('+origin+'/sitemap.xml): Current public canonical page URLs.\n');
const previewHeader=process.env.CF_PAGES_BRANCH&&!['codex/unified-website'].includes(process.env.CF_PAGES_BRANCH)?'/*\n  X-Robots-Tag: noindex, nofollow\n\n':'';
const downloadHeaders='/uploads/html/*\n  Content-Type: text/plain; charset=utf-8\n  Content-Disposition: attachment; filename="document.html"\n  X-Content-Type-Options: nosniff\n  Content-Security-Policy: sandbox; default-src \'none\'\n\n/uploads/markdown/*\n  Content-Type: text/plain; charset=utf-8\n  Content-Disposition: attachment; filename="document.md"\n  X-Content-Type-Options: nosniff\n';
const publicHeaders="/*\n  Strict-Transport-Security: max-age=31536000\n  X-Frame-Options: DENY\n  Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'\n\n";
await writeFile(join(dist,'_headers'),previewHeader+'/news.xml\n  Content-Type: application/rss+xml; charset=utf-8\n\n/manage*\n  X-Robots-Tag: noindex, nofollow\n\n'+downloadHeaders+'\n'+publicHeaders);

// One shared public chrome and versioned Spotlight assets for every page,
// including nested specialties, Chinese pages, supplier intake and the 404.
const navigation=[['/products','navProducts','Products','产品目录'],['/services','navCapabilities','Sourcing & CDMO','寻源与CDMO'],['/sourcing/','spHeading','Specialties','专业领域'],['/news','newsNav','News & insights','行业资讯'],['/about','aboutNav','About','关于'],['/supplier-partners','supplierNav','Supplier procurement','供应商采购合作']];
const searchIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
const commonBrand='<a class="editorial-brand brand" href="/" aria-label="LentoTech home"><img src="/favicon.svg" width="27" height="27" alt=""><span>Lento<span class="brand-light">Tech</span></span></a>';
function sharedHeader(html,route){
 const zh=/<html[^>]+lang="zh(?:-CN)?"/.test(html),isStatic=!/src="(?:\/)?app\.js\??/.test(html),t=(a,b)=>zh?b:a;
 const links=navigation.map(([u,key,en,cn])=>'<a href="'+u+(zh&&u!=='/sourcing/'?'?lang=zh':zh&&u==='/sourcing/'?'zh/':'')+'" '+(isStatic?'':'data-i18n="'+key+'" ')+((route===u||u==='/products'&&route.startsWith('/products/'))?'aria-current="page"':'')+'>'+t(en,cn)+'</a>').join('');
 const choice=isStatic?'<option value="en"'+(!zh?' selected':'')+'>English</option><option value="zh"'+(zh?' selected':'')+'>简体中文</option>':'<option value="en">English</option><option value="zh">简体中文</option><option value="ja">日本語</option><option value="es">Español</option><option value="pt">Português</option>';
 const quote=t('Request a quote','询单报价');
 return '<header class="editorial-header" data-shell-static="'+(isStatic?'yes':'no')+'"><div class="editorial-inner">'+commonBrand+'<nav id="primary-links" aria-label="'+t('Primary navigation','主要导航')+'">'+links+'<a class="editorial-mobile-quote" href="/contact'+(zh?'?lang=zh':'')+'" data-shell-word="9">'+quote+'</a></nav><div class="editorial-actions"><button class="editorial-search-trigger" type="button" aria-label="'+t('Search','检索')+'" data-spotlight-open>'+searchIcon+'</button><a class="editorial-quote" href="/contact'+(zh?'?lang=zh':'')+'" data-shell-word="9">'+quote+'</a><select id="language" aria-label="'+t('Choose language','选择语言')+'">'+choice+'</select><button class="site-menu" hidden type="button" aria-controls="primary-links" aria-expanded="false" aria-label="'+t('Menu','菜单')+'"><span></span></button></div></div></header>';
}
function sharedFooter(html){
 const zh=/<html[^>]+lang="zh(?:-CN)?"/.test(html),t=(a,b)=>zh?b:a;
 const links=navigation.map(([u,key,en,cn])=>'<a href="'+u+(zh&&u!=='/sourcing/'?'?lang=zh':zh&&u==='/sourcing/'?'zh/':'')+'" '+(zh?'':'data-i18n="'+key+'"')+'>'+t(en,cn)+'</a>').join('');
 return '<footer class="editorial-footer"><div class="editorial-footer-inner"><div class="editorial-footer-top"><div>'+commonBrand+'<p data-shell-brandcopy>'+t('Pharmaceutical sourcing, technical documentation and CDMO partner coordination.','医药原料药寻源、技术资料与CDMO项目协调。')+'</p></div><nav aria-label="'+t('Business navigation','商务导航')+'">'+links+'</nav><div><a href="mailto:info@lentotech.com">info@lentotech.com</a><p><a href="/contact'+(zh?'?lang=zh':'')+'" data-shell-word="9">'+t('Request a quote','询单报价')+'</a></p></div></div><div class="editorial-footer-bottom"><p data-shell-disclaimer>'+t('© 2026 LentoTech. Information is for business discussion only; listings do not establish stock, approval or qualification. Not regulatory or medical advice.','© 2026 LentoTech。信息仅用于商务讨论，不代表现货、注册批准或资质确认，亦不构成法规或医疗建议。')+'</p><div class="editorial-legal"><a data-shell-word="7" href="/privacy">'+t('Privacy','隐私')+'</a><a data-shell-word="8" href="/terms">'+t('Terms','使用说明')+'</a></div></div></div></footer>';
}
const spotlight='<dialog class="editorial-dialog" id="global-spotlight" aria-label="Global sourcing search"><form action="/products" method="get"><input id="spotlight-query" name="q" type="search" autocomplete="off" maxlength="180" aria-label="Search API, CAS number or CDMO" placeholder="Search API, CAS number or CDMO"><button data-spotlight-close type="button" aria-label="Close search">×</button></form><div data-spotlight-results aria-live="polite"></div></dialog>';
let edCSS='',edJS='';for(const [file,kind] of [['editorial.css','css'],['editorial-shell.js','js']]){const hash=await readFile(join(root,file)).then(x=>createHash('sha256').update(x).digest('hex').slice(0,12)).catch(()=>null);if(hash){if(kind==='css')edCSS='<link rel="stylesheet" href="/'+file+'?v='+hash+'">';else edJS='<script defer src="/'+file+'?v='+hash+'"></script>';}}
function rewriteProductLinks(html){
 for(const [old,target] of semanticByLegacy){
  const base='/'+old.replace(/\.html$/,'');
  const re=new RegExp(base.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:\\.html)?(?=["?#])','g');
  html=html.replace(re,target);
 }
 return html;
}
function applySharedShell(html,route){
 html=rewriteProductLinks(html);
 html=html.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i,()=>sharedHeader(html,route));
 if(!html.includes('class="editorial-header"'))html=html.replace(/<body[^>]*>/i,m=>m+sharedHeader(html,route));
 html=html.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i,()=>sharedFooter(html));
 if(!html.includes('class="editorial-footer"'))html=html.replace('</body>',sharedFooter(html)+'</body>');
 html=html.replace('</head>',edCSS+edJS+'</head>').replace('</body>',spotlight+'</body>');
 return html;
}
for(const f of await readdir(dist,{withFileTypes:true})){
 if(!f.isFile()||!f.name.endsWith('.html')||f.name.startsWith('manage'))continue;
 const path=join(dist,f.name),html=await readFile(path,'utf8'),route=semanticByLegacy.get(f.name)||(f.name==='index.html'?'/':'/'+f.name.replace(/\.html$/,''));
 const out=applySharedShell(html,route);await writeFile(path,out);
 if(semanticByLegacy.has(f.name)){
  // The original generated file is retained for rollback/diagnostics. Pages 301s
  // take precedence, and only semantic canonical URLs enter the sitemap.
  await mkdir(join(dist,'products'),{recursive:true});
  const absolute=out.replace(/(href|src|action)="(?![a-z][a-z0-9+.-]*:|\/|#)([^"]+)"/gi,'$1="/$2"');
  await writeFile(join(dist,route.slice(1)+'.html'),absolute);
 }
}
async function sharedSpecialties(dir){for(const e of await readdir(dir,{withFileTypes:true})){const path=join(dir,e.name);if(e.isDirectory())await sharedSpecialties(path);else if(e.name==='index.html'){const relative=path.slice(dist.length).replace(/index\.html$/,'');await writeFile(path,applySharedShell(await readFile(path,'utf8'),relative));}}}
await sharedSpecialties(join(dist,'sourcing'));
const spotlightRecords=[...sourcingIndex,...scopeIndex].map(x=>({name:x.name,cas:x.cas||'',formula:x.formula||'',alias:x.alias||'',zh:x.zh||'',category:x.category||'',path:x.path,zhPath:x.zhPath||''}));
const spotlightServices=[...specialtyIndex.map(x=>({name:x.name,zh:x.zh,cas:'',alias:x.slug.replace(/-/g,' '),category:'Specialty / 专业领域',path:x.path,zhPath:x.path.replace('/sourcing/','/sourcing/zh/')})),{name:'Manufacturing network & capacity',zh:'合作工厂、产能与CDMO',cas:'',alias:'CDMO project; production capacity; 100 t/mo; GMP; FDA; pharmaceutical manufacturing',category:'CDMO / 生产合作',path:'/sourcing/cdmo/manufacturing-network/',zhPath:'/sourcing/zh/cdmo/manufacturing-network/'}];
await writeFile(join(dist,'public-search.json'),JSON.stringify([...spotlightRecords,...spotlightServices]));

// Optional in isolated historical test fixtures; real production checkout always supplies this module.
try { await readFile(join(root,"swiss-upgrade.mjs")); const {upgrade}=await import("./swiss-upgrade.mjs"); await upgrade({root,dist,newsArchive:digestArchive,activeProducts,publicFocus,focusIdentity,materialCN,semanticPath,scopeIndex,sourcingIndex,esc}); } catch (e) { if(e.code!=="ENOENT"||!String(e.path||"").endsWith("swiss-upgrade.mjs"))throw e; }
