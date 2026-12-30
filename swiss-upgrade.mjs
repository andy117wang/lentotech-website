import {enhance, priority, reviewed} from './discovery.mjs';
import {appleTrust,facts,newsCN} from './apple-trust.mjs';
import {renderNewsroomV2} from './newsroom-v2.mjs';
import {addGuides,guideRevision} from './flagship-guides.mjs';
import {addPhase3Hub, PHASE3_TARGETS, PHASE3_BY_SLUG} from './phase3-hub.mjs';
import {flagshipMarkup,flagshipProducts} from './flagship-v2.mjs';
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
// The same registry drives route pairing and static Chinese page metadata.
const chinesePages={
 '/':['中国原料药与中间体寻源及 CDMO 服务','按品名或 CAS 号查询原料药与中间体，联系上海团队核对样品、质量资料和 CDMO 项目。'],
 '/products':['原料药与医药中间体目录','按品名、CAS 号或分子式查询原料药与中间体，查看物料档案，索取报价和质量资料。'],
 '/services':['原料药寻源与 CDMO 项目协调','了解中国供应商筛选、第二供应商评估、工艺转移和 CDMO 合作流程，以及各阶段需要确认的质量文件。'],
 '/about':['关于兰途科技','了解兰途科技上海团队如何为国际医药采购方对接中国生产商，协调质量资料、样品与技术项目。'],
 '/contact':['原料药询价与 CDMO 项目咨询','填写品名或 CAS 号、目标市场、需求量和文件要求，向兰途科技提交采购询价或 CDMO 项目需求。'],
 '/news':['医药监管与供应链资讯','浏览医药监管、生产质量与供应链动态，按发布日期查阅新闻摘要和原始出处。'],
 '/privacy':['隐私政策','了解兰途科技如何收集和使用商务询单信息、哪些资料不宜在首次联系时提交，以及如何提出隐私相关请求。'],
 '/terms':['网站使用条款','了解产品目录、结构图和技术指南的使用范围，以及报价、供应、生产场地和质量文件的项目确认条件。'],
 '/procurement-demand':['发酵及半合成原料药采购需求','提交发酵原料药、半合成产品或中间体的品名、质量标准、数量和目标市场，申请供应商评估与报价。'],
 '/supplier-partners':['供应商合作与报价','面向医药生产商和供应商。查看重点采购方向，提交产品规格、生产资质、产能与报价，联系兰途科技采购团队。']
};

// Use the final rendered copy for social cards and page-level JSON-LD. Retain
// shared organization and WebSite identities, source articles and product IDs.
function localizeChineseMetadata(html,path,origin) {
 const url=origin+path, source=origin+path.slice(3);
 const title=html.match(/<title>([^<]+)<\/title>/)?.[1];
 const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
 if(!title||!description)throw new Error('Missing page metadata '+path);
 const decode=value=>value.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&');
 const name=decode(title),desc=decode(description);
 for(const [tag,value] of [['og:title',title],['og:description',description],['twitter:title',title],['twitter:description',description]]){
   const attr=tag.startsWith('og:')?'property':'name';
   const marker='<meta '+attr+'="'+tag+'"';
   const meta=marker+' content="'+value+'">';
   html=html.includes(marker)?html.replace(new RegExp(marker+'[^>]*>','g'),()=>meta):html.replace('</head>',()=>meta+'</head>');
 }
 return html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,raw)=>{
   const doc=JSON.parse(raw,(key,value)=>{
     if(key==='@id'&&typeof value==='string'&&value.startsWith(source+'#')&&
        ['page','service','breadcrumbs','list','faq'].includes(value.slice(source.length+1)))return url+value.slice(source.length);
     return value;
   });
   for(const item of doc['@graph']||[doc]){
     const type=item['@type'];
     if(['WebPage','CollectionPage','AboutPage','ContactPage'].includes(type)){
       Object.assign(item,{url,name,description:desc,inLanguage:'zh-CN'});
     }
     if(type==='Service'&&item.url===source)Object.assign(item,{url,name:name.split(' | ')[0],description:desc});
     if(type==='BreadcrumbList')for(const crumb of item.itemListElement||[]){
       if(crumb.item===origin+'/')Object.assign(crumb,{item:origin+'/zh/',name:'首页'});
       else if(crumb.item===source||crumb.item===url)Object.assign(crumb,{item:url,name:name.split(' | ')[0]});
       else if(crumb.item===origin+'/products')Object.assign(crumb,{item:origin+'/zh/products',name:'产品目录'});
     }
   }
   return '<script type="application/ld+json">'+JSON.stringify(doc).replaceAll('<','\\u003c')+'</script>';
 });
}

// A final publishing pass keeps the managed source records and compatibility routes intact.
export async function upgrade({root,dist,newsArchive=[],activeProducts,publicFocus,focusIdentity,materialCN,semanticPath,scopeIndex,sourcingIndex,esc}){
 const molecules=JSON.parse(await readFile(join(root,'molecule-index.json'),'utf8'));
 const logoBytes=await readFile(join(root,'brand-lockup-520.webp'));
 const logoLightBytes=await readFile(join(root,'brand-lockup-light-520.webp'));
 const ogBytes=await readFile(join(root,'brand-share.png'));
 const logoHash=createHash('sha256').update(logoBytes).digest('hex').slice(0,10);
 const logoLightHash=createHash('sha256').update(logoLightBytes).digest('hex').slice(0,10);
 const ogHash=createHash('sha256').update(ogBytes).digest('hex').slice(0,10);
 const logoFile='assets/img/brand-lockup-'+logoHash+'.webp';
 const logoLightFile='assets/img/brand-lockup-light-'+logoLightHash+'.webp';
 const ogFile='assets/img/brand-og-'+ogHash+'.png';
 const origin='https://lentotech.com',read=f=>readFile(join(dist,f),'utf8'),put=async(f,v)=>{await mkdir(dirname(join(dist,f)),{recursive:true});await writeFile(join(dist,f),v)};
 const plain=s=>String(s||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 const absolute=h=>h.replace(/(href|src|action)="(?![a-z][a-z0-9+.-]*:|\/|#)([^"]+)"/gi,'$1="/$2"');
 const langRoute=new Map(),redirect=new Map(),routes=new Map(),focus=new Map(),identity=new Map();
 const canonical=(h,path,alternate,zh)=>{h=h.replace(/<link\s+rel="(?:canonical|alternate)"[^>]*(?:hreflang|canonical)[^>]*>/gi,'').replace(/<link\s+rel="canonical"[^>]*>/gi,'');h=h.replace(/<html\b[^>]*>/i,'<html lang="'+(zh?'zh-CN':'en')+'" data-static-locale="'+(zh?'zh':'en')+'" data-site-theme="navy">');const en=zh?alternate:path,cn=zh?path:alternate;return h.replace('</head>','<link rel="canonical" href="'+origin+path+'">'+(alternate?'<link rel="alternate" hreflang="en" href="'+origin+en+'"><link rel="alternate" hreflang="zh-CN" href="'+origin+cn+'"><link rel="alternate" hreflang="x-default" href="'+origin+en+'">':'')+'</head>')};
 const routeFile=p=>p.endsWith('/')?p.slice(1)+'index.html':p.slice(1)+'.html';
 const alias=(old,path)=>{if(old!==path)redirect.set(old,path)};
 const pair=(en,zh)=>{langRoute.set(en,zh);langRoute.set(zh,en)};
 for(const x of activeProducts){const p=semanticPath(x);routes.set(p,x);identity.set(x.cas,p);pair(p,'/zh'+p)}
 for(const p of publicFocus){const [name,slug,kind,lead,connection,checks,related]=p;const [cas,cid,formula]=focusIdentity[slug];const path=identity.get(cas)||'/products/'+slug;focus.set(path,{name,slug,kind,lead,connection,checks,related,cas,cid,formula,zh:materialCN[slug]?.[0]||name});alias('/material-'+slug,path);alias('/material-'+slug+'.html',path);alias('/sourcing/zh/materials/'+slug+'/','/zh'+path);alias('/sourcing/zh/materials/'+slug,'/zh'+path);pair(path,'/zh'+path)}
 for(const p of Object.keys(chinesePages))pair(p,p==='/'?'/zh/':'/zh'+p);
 const walk=async(d)=>{const result=[];for(const e of await readdir(join(dist,d),{withFileTypes:true})){const f=d+'/'+e.name;if(e.isDirectory())result.push(...await walk(f));else if(e.name==='index.html')result.push(f)}return result};
 for(const f of await walk('sourcing/zh')){const old='/'+f.replace(/index\.html$/,'');if(old.includes('/materials/'))continue;const en=old.replace('/sourcing/zh/','/sourcing/'),zh=old.replace('/sourcing/zh/','/zh/sourcing/');pair(en,zh);alias(old,zh);alias(old.slice(0,-1),zh);await put(routeFile(zh),await read(f))}
 function newLink(path){return redirect.get(path)||path}
 const replaceLinks=h=>h.replaceAll('/sourcing/quinolone-apis/#material-levofloxacin','/products/levofloxacin').replaceAll('/sourcing/inhalation-apis/#material-budesonide','/products/budesonide').replaceAll('/zh/sourcing/quinolone-apis/#material-levofloxacin','/zh/products/levofloxacin').replaceAll('/zh/sourcing/inhalation-apis/#material-budesonide','/zh/products/budesonide').replace(/(?:https:\/\/lentotech\.com)?(\/material-[a-z0-9-]+(?:\.html)?|\/sourcing\/zh\/[a-z0-9\/-]*)(?=["?#<)\s])/g,(all,p)=>{const target=newLink(p);return all.startsWith('https:')?origin+target:target});
 const contact='LentoTech PharmTech Co., Ltd.',phone='+1 (213) 290-5118';
 const company=zh=>'<div class="swiss-entity"><strong>'+contact+'</strong><p>'+(zh?'中国 · 上海<br>周一至周五 09:00–18:00（GMT+8）<br>技术及采购回复目标：24个工作小时内':'Shanghai, China<br>Mon–Fri, 09:00–18:00 (GMT+8)<br>Technical & sourcing response target: within 24 business hours')+'</p><a href="mailto:info@lentotech.com">info@lentotech.com</a><br><a href="tel:+12132905118">'+phone+'</a></div>';
 function shell(h,path){
  const zh=path.startsWith('/zh/');const alternate=langRoute.get(path);const t=(en,cn)=>zh?cn:en;
  const nav=[['/products','Products','产品目录'],['/services','CDMO','CDMO'],['/quality/','Quality','质量与资质'],['/news','Intelligence','产业情报'],['/about','About','关于我们']];
  const loc=p=>zh?(langRoute.get(p)||p):p;
  const isActive=p=>path===loc(p)||(p==='/products'&&/^\/(?:zh\/)?products/.test(path))||(p==='/news'&&/^\/(?:zh\/)?news/.test(path))||(p==='/services'&&/^\/(?:zh\/)?sourcing\/cdmo/.test(path));
  const links=nav.map(([p,en,cn])=>'<a href="'+loc(p)+'"'+(isActive(p)?' aria-current="page"':'')+'>'+t(en,cn)+'</a>').join('');
  const enOnlyAlt={'/cdmo-guide':'/zh/services','/api-second-source':'/zh/insights/second-source-api-qualification/'};
  const toggle=alternate?'<div class="swiss-language"><a data-static-lang="en" lang="en" href="'+(zh?alternate:path)+'"'+(!zh?' aria-current="page"':'')+'>EN</a><span aria-hidden="true">|</span><a data-static-lang="zh" lang="zh-CN" href="'+(zh?path:alternate)+'"'+(zh?' aria-current="page"':'')+'>中文</a></div>':(enOnlyAlt[path]?'<div class="swiss-language"><a lang="en" href="'+path+'" aria-current="page">EN</a><span aria-hidden="true">|</span><a lang="zh-CN" href="'+enOnlyAlt[path]+'">中文</a></div>':'<div class="swiss-language"><a href="/">EN</a><span>|</span><a href="/zh/">中文</a></div>');
  const logoTag='<img class="brand-lockup" src="/'+logoFile+'" alt="LentoTech" width="197" height="36">';
  const footLogo='<img class="footer-lockup" src="/'+logoLightFile+'" alt="LentoTech" width="208" height="38">';
  h=h.replace(/<header class="editorial-header"[^>]*>[\s\S]*?<\/header>/, '<header class="editorial-header" data-shell-static="yes"><div class="swiss-top"><span>'+t('China GMP pharmaceutical sourcing & CDMO partner · Shanghai','中国医药供应链与CDMO合作伙伴 · 上海')+'</span><span><a href="mailto:info@lentotech.com">info@lentotech.com</a> · <a href="tel:+12132905118">'+phone+'</a></span></div><div class="editorial-inner"><a class="editorial-brand brand" href="'+loc('/')+'" aria-label="LentoTech PharmTech">'+logoTag+'</a><nav id="primary-links" aria-label="'+t('Primary navigation','主导航')+'">'+links+'<a class="editorial-mobile-quote" href="'+loc('/contact')+'">'+t('Request quote','提交询价')+'</a></nav><div class="editorial-actions"><button type="button" data-spotlight-open class="editorial-search-trigger" aria-label="'+t('Search','搜索')+'"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8.5" cy="8.5" r="6"/><path d="m13 13 5 5"/></svg></button>'+toggle+'<a class="editorial-quote" href="'+loc('/contact')+'">'+t('Request quote','提交询价')+'</a><button class="site-menu" hidden type="button" aria-controls="primary-links" aria-expanded="false" aria-label="'+t('Menu','菜单')+'"><span></span></button></div></div></header>');
  const legacyLocalePicker='';
  const footLink=(p,en,cn)=>'<a href="'+loc(p)+'">'+t(en,cn)+'</a>';
  h=h.replace(/<footer class="editorial-footer">[\s\S]*?<\/footer>/,'<footer class="editorial-footer"><div class="editorial-footer-inner"><div class="editorial-footer-top"><div>'+footLogo+company(zh)+'</div><nav aria-label="'+t('Sourcing','产品寻源')+'"><strong>'+t('Sourcing & catalog','产品寻源与目录')+'</strong>'+footLink('/products','API & intermediate catalog','原料药及中间体目录')+footLink('/sourcing/phase-3-pipeline/','Research & CDMO','研发与 CDMO')+footLink('/sourcing/fermentation-apis/','Fermentation','发酵与半合成')+footLink('/sourcing/cephalosporin-apis/','Cephalosporins','头孢类')+footLink('/sourcing/quinolone-apis/','Quinolones','喹诺酮类')+footLink('/sourcing/inhalation-apis/','Inhalation APIs','吸入原料药')+footLink('/procurement-demand','Custom sourcing request','定制采购需求')+'</nav><nav aria-label="'+t('Manufacturing','制造与质量')+'"><strong>'+t('Manufacturing & quality','制造与质量')+'</strong>'+footLink('/services','CDMO & technology transfer','CDMO 与技术转移')+footLink('/quality/','Quality & qualification','质量与资质评估')+footLink('/sourcing/cdmo/manufacturing-network/','Manufacturing network','合作制造网络')+footLink('/supplier-partners','Supplier qualification','供应商资质与合作')+footLink('/insights/','Technical guides','技术指南')+footLink('/news','Supply intelligence','供应链情报')+'</nav><div><strong>'+t('Company & support','企业与支持')+'</strong><p>'+footLink('/about','About LentoTech','关于兰途科技')+'</p><p>'+footLink('/contact','Start technical inquiry','提交询价')+'</p><div id="chat-widget" data-chat-enabled="true"></div></div></div><div class="editorial-footer-bottom"><p>'+t('© 2026 '+contact+' All rights reserved. Manufacturing origin, GMP status and dossier scope are verified per project.','© 2026 兰途科技 · 根据项目核验生产来源、GMP 状态及质量注册资料。')+'</p><div class="editorial-legal">'+footLink('/privacy','Privacy policy','隐私政策')+footLink('/terms','Terms of use','使用条款')+'<a href="/sitemap.xml">'+t('Sitemap','网站地图')+'</a></div></div></div></footer>');
  h=h.replace(/<div class="swiss-top">[\s\S]*?<\/div>/,'').replace(/<a class="editorial-mobile-quote"[^>]*>[\s\S]*?<\/a>/,'').replace(/<a\b[^>]*>\s*<\/a>/g,'');
  h=h.replace(/<div class="utility-bar">[\s\S]*?<\/div>/g,'');
  return h;
 }
 const dossier=(x,zh=false)=>{
  const f=focus.get(x.path),name=x.name,chemical=molecules[x.cas]||molecules['name:'+String(name).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'')],cat=f?.kind||x.category||'API',cn=x.zh||String(x.alias||'').split(/[;；\n]/).map(s=>s.trim()).find(a=>/[\p{Script=Han}]/u.test(a))||name;
  const fermentation=/ferment|echinocandin|polyene/i.test(cat),intermediate=/intermediate/i.test(cat);
  const qa=zh?[
   [intermediate?'如何确认该中间体的技术要求？':'如何核对该原料药的质量标准？',intermediate?'明确下游反应用途、鉴别方法、色谱纯度及有关物质。':'明确盐型、含量计算基准、杂质谱、目标市场及适用药典。'],
   ['如何评估第二供应商？','以生产场地、批次COA、分析方法及目标市场注册支持范围进行评估，先完成样品和技术确认。'],
   ['如何获得报价和交期？','提交产品名称、CAS、数量、质量要求、市场及项目阶段；由技术团队协调具体批次和商业条件。']
  ]:[
   [intermediate?'How should '+name+' be qualified as an intermediate?':'Which specifications matter for '+name+'?',intermediate?'Define downstream use, identity method, chromatographic purity and related substances.':fermentation?'Review potency or assay basis, fermentation-related impurities, identity, grade and target-market requirements.':'Specify the exact chemical or salt form, assay basis, impurity profile and intended regulatory market.'],
   ['How is a second source for '+name+' assessed?','Review the manufacturing site, batch COA, analytical methods, impurity comparability and applicable registration documentation with the quality team.'],
   ['How can I request a quote or lead time?','Provide the quantity, grade, target market and project stage. The technical team coordinates sample and commercial batch options.']
  ];
  const title=zh?'技术与采购常见问题':'Technical and procurement FAQ';
  return '<section class="swiss-dossier"><h2>'+(zh?'技术档案与供应协调':'Technical dossier & supply coordination')+'</h2><dl><dt>'+(zh?'化学品类别':'Material class')+'</dt><dd>'+esc(cat)+'</dd>'+(chemical?.formula?'<dt>'+(zh?'参考分子式':'Reference molecular formula')+'</dt><dd class="mono">'+esc(chemical.formula)+'</dd><dt>'+(zh?'参考分子量':'Reference molecular weight')+'</dt><dd class="mono">'+esc(chemical.molecularWeight)+' g/mol · <a href="'+chemical.source+'">PubChem CID '+chemical.cid+'</a></dd>':'')+(f?'<dt>'+(zh?'技术核验重点':'Qualification priorities')+'</dt><dd>'+esc(zh?'核对产品鉴别、杂质谱、质量标准、批次可追溯与目标市场。':f.checks.join('; '))+'</dd>':'')+'<dt>'+(zh?'质量与法规资料':'Quality & regulatory documentation')+'</dt><dd>'+(zh?'生产商COA、分析方法、杂质与稳定性资料协调；根据项目审查GMP、DMF及CEP。':'Manufacturer COA and analytical-method coordination; impurity and stability review; GMP, DMF and CEP alignment by project.')+'</dd></dl><h2>'+title+'</h2>'+qa.map(([q,a])=>'<details class="swiss-faq" open><summary>'+esc(q)+'</summary><p>'+esc(a)+'</p></details>').join('')+'</section><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',mainEntity:qa.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}).replace(/</g,'\\u003c')+'</script>';
 };
 // Static canonical product pages, preserving old managed URLs and original records. The
 // 22 core profiles use a single URL per verified CAS; no unverified chemistry is synthesized.
 let productsXML=[];
 for(const [path,f] of focus){if(!routes.has(path))await put(routeFile(path),absolute(await read('material-'+f.slug+'.html')))}
 const all=new Map([...routes,...[...focus].filter(([p])=>!routes.has(p))]);
 const productNames=new Map();
 for(const [path,record] of all){const f=focus.get(path),x={...record,...(f||{}),path};const h=await read(routeFile(path));const isInter=/intermediate/i.test(x.kind||x.category||'');const p3=PHASE3_BY_SLUG.get(path.split('/').pop());const title=p3?esc(x.name)+' ('+esc(p3.code)+', CAS '+esc(x.cas)+') Research &amp; CDMO | LentoTech':esc(x.name)+(x.cas?' (CAS '+esc(x.cas)+')':'')+' '+(isInter?'Intermediate Sourcing':'API Sourcing')+' &amp; Quality Dossier | LentoTech';let en=h.replace(/<title>[^]*?<\/title>/,'<title>'+title+'</title>').replace(/<p class="(?:material-note|trust-note|inquiry-small)">[^]*?<\/p>/g,'');en=en.replace('</main>',dossier(x,false)+'</main>');if(p3){en=en.replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(p3.name+' ('+p3.code+', CAS '+p3.cas+'): '+p3.modalityEn+'. '+p3.noteEn)+'">');}en=canonical(en,path,'/zh'+path,false);await put(routeFile(path),en);
  const ref=f?.cid?'https://pubchem.ncbi.nlm.nih.gov/compound/'+f.cid:x.cas?'https://pubchem.ncbi.nlm.nih.gov/#query='+encodeURIComponent(x.cas):'https://pubchem.ncbi.nlm.nih.gov/';
  const zhName=(f?.zh||record.zh||String(x.alias||'').split(/[;；\n]/).map(s=>s.trim()).find(a=>/[\p{Script=Han}]/u.test(a))||x.name).trim();
  productNames.set('/zh'+path,zhName);
  const kind=x.kind||x.category||'';
  const materialType=/\bintermediate\b/i.test(kind)?'中间体':/\bAPI\b/i.test(kind)?'原料药':'物料';
  const cnTitle=p3?[p3.name+' '+p3.code,'CAS '+p3.cas,'研发与 CDMO 项目评估','兰途科技 LentoTech'].join(' | '):[zhName,x.cas?'CAS '+x.cas:'',materialType+'寻源','兰途科技 LentoTech'].filter(Boolean).join(' | ');
  const cnDescription=p3?(p3.name+'（'+p3.code+'，CAS '+p3.cas+'）'+p3.modalityZh+'。'+p3.noteZh):(zhName+(x.cas?'（CAS '+x.cas+'）':'')+'。查看'+materialType+'档案，按目标市场、质量标准和需求量咨询供应商筛选、质量文件与报价。');
  const picture=en.match(/<div class="molecule-structure"[^>]*>[\s\S]*?<\/div>/)?.[0]||'<div class="identity-placeholder"><strong>'+esc(x.cas||x.name)+'</strong></div>';
  const raw='<main id="main" class="wrap product-detail"><nav class="crumbs"><a href="/zh/">首页</a> / <a href="/zh/products">原料药目录</a></nav><section class="product-hero"><div class="detail-hero-copy"><p class="eyebrow">医药原料与中间体</p><h1>'+esc(zhName)+'</h1><p>'+esc(x.name)+'</p>'+(x.cas?'<p class="product-cas">CAS '+esc(x.cas)+'</p>':'')+'<p>面向药企研发、注册、第二供应商开发及商业采购的技术和质量资料协调。</p><a class="button" href="/zh/contact?product='+encodeURIComponent(x.name)+'">索取COA与报价</a><p><a href="'+ref+'">PubChem 化学身份参考</a></p></div><div class="detail-hero-visual">'+picture+'</div></section>'+dossier(x,true)+'</main>';
  let cn=en.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,raw).replace(/<title>[^]*?<\/title>/,'<title>'+esc(cnTitle)+'</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+esc(cnDescription)+'">').replace(/<script type="application\/ld\+json">[^]*?<\/script>/g,(m)=>m.includes('"FAQPage"')?m:'');
  cn=canonical(cn,'/zh'+path,path,true);await put(routeFile('/zh'+path),cn);productsXML.push(path,'/zh'+path);
 }
 // Reuse the published, human-curated Chinese UI dictionary as build-time text, rather than a runtime five-language selector.
 const app=await readFile(join(root,'app.js'),'utf8');let dict={};try{const prefix=app.split('const languageSelect=')[0];const tail=app.split('\n').filter(v=>/^(const (intentCopy|editorialWords|precisionCopy|specialtyCopy)|for\(const \[lang,copy\] of Object.entries\((intentCopy|specialtyCopy)\))/.test(v)).join('\n');dict=vm.runInNewContext(prefix+'\n'+tail+'\nmessages.zh',{},{timeout:1000})}catch{}
 const staticTranslate=(h)=>h.replace(/(<([a-z][\w-]*)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/gi,(m,a,b,k,v,c)=>dict[k]&&typeof dict[k]==='string'&&!dict[k].includes('<')?a+esc(dict[k])+c:m).replace(/(<[^>]+data-i18n-placeholder="([^"]+)"[^>]*>)/g,(m,a,k)=>dict[k]?m.replace(/placeholder="[^"]*"/,'placeholder="'+esc(dict[k])+'"'):m);
 const hero='<aside class="swiss-capability"><p class="eyebrow">Manufacturing & quality coordination</p><dl><dt>Core technologies</dt><dd>Fermentation · Cephalosporins · Quinolones · Inhalation</dd><dt>Quality documentation</dt><dd>COA / MOA · DMF / CEP screening · GMP</dd><dt>Project scale</dt><dd>R&D samples → pilot → commercial production</dd><dt>Execution</dt><dd>Technical partner matching · Cross-border coordination</dd></dl><a href="/sourcing/cdmo/manufacturing-network/">Explore manufacturing network →</a></aside>';
 const priorities=['amphotericin-b','caspofungin-acetate','micafungin-sodium','nystatin','rifamycin-o','7-aca','cefovecin-sodium','levofloxacin','budesonide'];
 const sortedFocus=[...focus].sort((a,b)=>{const rank=f=>priorities.indexOf(f.slug)<0?99:priorities.indexOf(f.slug);return rank(a[1])-rank(b[1])});
 const coreCards=sortedFocus.filter(([p])=>!routes.has(p)).map(([path,f])=>'<article class="catalog-card swiss-core-card" data-kind="'+(/intermediate/i.test(f.kind)?'Intermediate':'API')+'" data-area="" data-stage="" data-vertical="'+esc(/ceph|7-aca|7-adca|7-acca|6-apa/i.test(f.name+' '+f.kind)?'Cephalosporins':/quinolone|floxacin/i.test(f.name+' '+f.kind)?'Quinolones':/inhalation|budesonide|fluticasone/i.test(f.name+' '+f.kind)?'Inhalation APIs':/ferment|rifamycin|echinocandin|polyene/i.test(f.kind)?'Fermentation APIs':/intermediate/i.test(f.kind)?'Key Intermediates':'Extended Catalog')+'" data-search="'+esc([f.name,f.cas,f.zh,f.formula,f.kind,molecules[f.cas]?.formula].join(' ').toLowerCase())+'">'+(molecules[f.cas]?.cid?'<div class="molecule-structure"><img src="/molecules/'+molecules[f.cas].cid+'.svg" alt="'+esc(f.name)+' reference structure" width="280" height="160" loading="lazy"></div>':'<div class="identity-placeholder"><strong class="identity-data">'+esc(f.cas)+'</strong></div>')+'<span class="kind">Core specialty</span><h2><a href="'+path+'">'+esc(f.name)+'</a></h2><p class="cas">CAS '+esc(f.cas)+'</p><p>'+esc(f.kind)+'</p><div class="card-actions"><a href="'+path+'">Technical dossier</a><a class="inquire" href="/contact?product='+encodeURIComponent(f.name)+'">Request quote</a></div></article>').join('');
 for(const path of Object.keys(chinesePages)){
  const file=routeFile(path),zhPath=langRoute.get(path);let h=await read(file);
  if(path==='/'){h=h.replace('</div></div>\n    </section>', '</div>'+hero+'</div>\n    </section>');h=h.replace(/<div class="precision-flow">[\s\S]*?<\/div><div class="precision-data">/, '<div class="precision-data">')}
  if(path==='/products'){h=h.replace('<div class="catalog-grid">','<div class="catalog-grid">'+coreCards);h=h.replace(/(<div class="catalog-grid"><article class="catalog-card[\s\S]*?<\/article>)([\s\S]*?)(<article class="catalog-card[^>]*id="product-48"[\s\S]*?<\/article>)/,'$1$3$2');h=h.replace('<div class="catalog-controls">','<div class="catalog-controls"><label>Specialty <select id="core-vertical"><option value="">All specialties</option>'+['Research','Fermentation APIs','Cephalosporins','Quinolones','Inhalation APIs','Key Intermediates','Extended Catalog'].map(v=>v==='Inhalation APIs'?'<option value="Inhalation APIs">Inhalation materials</option>':'<option>'+v+'</option>').join('')+'</select></label>');}
  if(path==='/about'||path==='/contact')h=h.replace('</main>','<section class="swiss-company">'+company(false)+'</section></main>');
  if(path==='/news')h=h.replace(/<img\b[^>]*(?:illustrative|sourcing-vials|editorial-vials|news-capsule|news-cell|news-architecture)[^>]*>/gi,'');
  h=canonical(h,path,zhPath,false);await put(file,h);
  let cn=staticTranslate(absolute(h));
  if(path==='/products'){
    cn=cn.replace(/(<div id="no-results"[^>]*><p>)[^<]*(<a [^>]*>)[^<]*<\/a>[^<]*<\/p>/,
      '$1没有匹配的物料。请尝试其他品名、CAS 号或分子式，也可以$2提交寻源需求</a>。</p>')
      .replace(/(<p [^>]*id="lento-trade-sourcing"[^>]*>)[^<]*(<a [^>]*>)[^<]*<\/a>/,
      '$1没有找到所需物料？$2提交规格和目标市场，申请目录外寻源 ↗</a>');
  }
  // These pages get independent, genuinely Chinese introductions and navigation; records keep INN names.
  const summaries={
   '/services':'<h1>中国医药供应链与CDMO服务</h1><p>针对发酵、半合成、头孢、喹诺酮与吸入原料药，提供供应商筛选、技术转移、质量资料协调和国际交付服务。</p><ul><li>原料药与中间体寻源：质量标准、批次COA与第二供应商开发。</li><li>CDMO项目：工艺与场地适配、放大和技术转移协调。</li><li>法规与跨境交付：根据目标市场核对GMP、DMF、CEP及单证。</li></ul><p><a href="/zh/sourcing/cdmo/manufacturing-network/">合作制造网络与产能</a> · <a href="/zh/contact">提交技术需求</a></p>',
   '/about':'<h1>关于 LentoTech</h1><p>兰途科技立足中国医药制造网络，为国际药企提供技术型供应链整合与CDMO项目协调。以制造来源透明、质量文件优先及统一责任对接为运营原则。</p>'+company(true)+'<p><a href="/zh/services">查看服务能力</a></p>',
   '/news':'<h1>医药监管与供应链洞察</h1><p>关注原料药、生产制造、GMP质量与全球法规进展。原始新闻标题和来源保留英文，便于核验。</p>'
  };
  if(path==='/services'||path==='/about')cn=cn.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,'<main class="wrap swiss-chinese" id="main">'+summaries[path]+'</main>');
  if(path==='/news')cn=cn.replace(/<main\b[^>]*>/,'$&<section class="swiss-chinese">'+summaries[path]+'</section>');
  if(path==='/')cn=cn.replace(hero,'<aside class="swiss-capability"><h2>制造与质量协同</h2><dl><dt>核心技术</dt><dd>发酵 · 头孢 · 喹诺酮 · 吸入原料药</dd><dt>质量资料</dt><dd>COA / MOA · DMF / CEP · GMP</dd><dt>项目规模</dt><dd>研发样品、工艺中试、商业化生产</dd><dt>交付</dt><dd>技术合作方匹配及跨境协调</dd></dl><a href="/zh/sourcing/cdmo/manufacturing-network/">合作制造网络</a></aside>');
  if(path==='/contact'){
    cn=cn.replace('Checking online submission availability…','正在检查在线提交服务…');
  }
  const [title,description]=chinesePages[path];
  cn=cn.replace(/<title>[^]*?<\/title>/,'<title>'+title+' | 兰途科技 LentoTech</title>')
    .replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+description+'">');
  cn=canonical(cn,zhPath,path,true);await put(routeFile(zhPath),cn);
 }
 pair('/quality/','/zh/quality/');
 for(const zh of [false,true]){const route=zh?'/zh/quality/':'/quality/',other=zh?'/quality/':'/zh/quality/';let h=await read(zh?'zh/about.html':'about.html');h=h.replace(/<title>[^<]*<\/title>/,'<title>'+(zh?'质量体系与供应商资质评估 | 兰途科技 LentoTech':'Quality & supplier qualification | LentoTech')+'</title>').replace(/<meta name="description"[^>]*>/,'<meta name="description" content="'+(zh?'真实生产来源、原始批次COA、NDA后线下或视频核验及买方资质审核流程。':'Manufacturer traceability, authentic batch COAs, post-NDA on-site or video verification, and buyer qualification workflow.')+'">').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,'');h=canonical(h,route,other,zh);await put(routeFile(route),h);}
 const guideIndex=await addGuides({dist,langRoute,all,focus});
 const phase3Routes=await addPhase3Hub({dist,langRoute});
 // Consolidate public style links in their original cascade order, then apply one maintained Swiss design system.
 const fontCss=await readFile(join(root,'fonts/google-fonts.css'),'utf8').catch(()=> '');
 let flagshipCss=(await readFile(join(root,'lentotech-v2.css'),'utf8')).replaceAll('swiss-','lt-').replaceAll('#0055ff','#0071e3')+'\n'+await readFile(join(root,'apple-trust.css'),'utf8');
 // Shorten repeated CSS variable references without touching the public tokens.
 const tokens=['ink-secondary','ink-primary','border-strong','border-subtle','accent-link','font-mono','font-sans','bg-subtle','container-max','accent-primary','radius-md','radius-lg','header-height','ink-tertiary','rule','radius-sm'];
 let aliases='';
 tokens.forEach((token,i)=>{
   const short='--z'+i;
   const ref='var(--'+token+')';
   if(flagshipCss.split(ref).length<6)return;
   aliases+=short+':'+ref+';';
   flagshipCss=flagshipCss.replaceAll(ref,'var('+short+')');
 });
 flagshipCss+=':root{'+aliases+'}';
 if(Buffer.byteLength(flagshipCss)>78000)throw Error('Public stylesheet exceeds 78KB excluding font declarations');
 await put(logoFile,logoBytes);
 await put(logoLightFile,logoLightBytes);
 await put(ogFile,ogBytes);
 const versionScript=async(name)=>{try{const bytes=await readFile(join(root,name+'.js'));const file='assets/js/'+name+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,12)+'.js';await put(file,bytes);return '/'+file}catch{return ''}};
 const uxSrc=await versionScript('apple-ux'),quoteSrc=await versionScript('quote'),newsSrc=await versionScript('newsroom');
 const uxTag=uxSrc?'<script defer src="'+uxSrc+'"></script>':'';
 const quoteTag=quoteSrc?'<script defer src="'+quoteSrc+'"></script>':'';
 const dynamicScripts=new Map();
 for(const key of ['catalog','inquiry','sourcing']){
   const src=await versionScript(key);
   if(!src)throw Error('Missing public script: '+key);
   dynamicScripts.set(key,src);
 }
 const rewriteVersionedScripts=html=>{
   html=html.replace(/(src=")\/?(catalog|inquiry|sourcing)\.js(?:\?[^"]*)?"/g,(_,prefix,key)=>prefix+dynamicScripts.get(key)+'"');
   if(quoteSrc)html=html.replace(/<script\b([^>]*?)\bsrc="(?:\/)?quote\.js(?:\?[^"]*)?"([^>]*)><\/script>/gi,'<script$1src="'+quoteSrc+'"$2></script>');
   if(uxSrc)html=html.replace(/<script\b([^>]*?)\bsrc="(?:\/)?apple-ux\.js(?:\?[^"]*)?"([^>]*)><\/script>/gi,'<script$1src="'+uxSrc+'"$2></script>');
   if(newsSrc)html=html.replace(/<script\b([^>]*?)\bsrc="(?:\/)?newsroom\.js(?:\?[^"]*)?"([^>]*)><\/script>/gi,'<script$1src="'+newsSrc+'"$2></script>');
   return html;
 };
 let contentNews=[];try{contentNews=JSON.parse(await readFile(join(root,'content.json'),'utf8')).news||[]}catch{}
 let chatTag='<script defer src="/assistant/chat-widget.js"></script>';try{const chatBytes=await readFile(join(root,'assistant','chat-widget.js'));const chatFile='assets/js/chat-widget-'+createHash('sha256').update(chatBytes).digest('hex').slice(0,12)+'.js';await put(chatFile,chatBytes);chatTag='<script defer src="/'+chatFile+'"></script>';}catch{}
 // Match the stylesheet URL to its bytes so returning buyers cannot mix two deployments.
 const styles=fontCss+'\n'+flagshipCss;
 const cssRevision=createHash('sha256').update(styles).digest('hex').slice(0,12);
 const cssName='assets/css/lentotech-v2-'+cssRevision+'.css';
 await put(cssName,styles);
 await put('assets/css/lentotech-v2.css',styles); // Existing HTML and bookmarks.
 const bundle=async html=>html.replace(/<link\s+rel="stylesheet"[^>]*>/gi,'').replace('</head>','<link rel="stylesheet" href="/'+cssName+'"></head>');
 // Process canonical and legacy static pages uniformly. Do not touch the private admin app.
 // Localize the 404 body before the shared shell adds navigation and footer.
 const missing=(await read('404.html')).replace('lang="en"','lang="zh-CN"').replace('data-static-locale="en"','data-static-locale="zh"')
    .replace(/(href|action)="\/(products|sourcing\/|contact|)"/g,'$1="/zh/$2"')
    .replace('Page not found','未找到页面').replace('Find the right material.','查找产品或提交需求')
    .replace('This page is no longer at this address. Search our API and intermediate catalog or tell us what you need.','这个地址没有对应页面。可按产品名或 CAS 号搜索，也可以直接联系上海团队。')
    .replaceAll('Product name or CAS','产品名称或 CAS 号').replaceAll('Product or CAS','产品或 CAS 号').replace('Search products','搜索产品')
    .replace('Homepage','返回首页').replace('Explore specialties','浏览寻源领域').replace('Contact us','联系我们');
 await put('zh/404.html',missing);
 const topics = new Map();
 for (const filename of await readdir(join(root,'social'))) {
   if(!/^[a-z0-9-]+\.jpg$/.test(filename))continue;
   const data=await readFile(join(root,'social',filename));
   const key=filename.slice(0,-4);
   const path=priority.find(p=>p.split('/').filter(Boolean).at(-1)===key)||'/insights/'+key+'/';
   const url='assets/img/'+key+'-'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.jpg';
   await put(url,data);topics.set(path,'/'+url);
 }
 const files=[];async function allHtml(d=''){for(const e of await readdir(join(dist,d),{withFileTypes:true})){const f=d?d+'/'+e.name:e.name;if(e.isDirectory()){if(!['uploads','molecules','assets'].includes(e.name))await allHtml(f)}else if(e.name.endsWith('.html')&&!e.name.startsWith('manage'))files.push(f)}}await allHtml();
 for(const file of files){let h=await read(file);let path='/'+file.replace(/index\.html$/,'').replace(/\.html$/,'');if(file==='index.html')path='/';if(path.startsWith('/sourcing/zh/'))path=newLink(path);h=replaceLinks(h);if(langRoute.has(path))h=canonical(h,path,langRoute.get(path),path.startsWith('/zh/'));h=h.replace(/Engineered for clarity\.|Structure reference pending|To be confirmed for your project|Discuss requirements with our team/g,'').replace(/<img\b[^>]*(?:lab-illustrative|vials-illustrative|sourcing-vials|editorial-vials)[^>]*>/gi,'');h=h.replace(/<span class="press-art">\s*<\/span>/g,'');if(!/^\/(?:zh\/)?news(?:[-/]|$)/.test(path))h=h.replace(/<meta (?:property="og:image"|name="twitter:image") content="[^"]*">/g,m=>m.replace(/content="[^"]*"/,'content="'+origin+'/'+ogFile+'"'));if(path.startsWith('/zh/')){h=absolute(h);h=h.replace(/(href|action)="(\/[^"?#]*)([?#][^"]*)?"/g,(m,attr,target,suffix='')=>{const localized=langRoute.get(target);return localized?.startsWith('/zh/')?attr+'="'+localized+suffix+'"':m});}
  h=flagshipMarkup(h,path,all);if(path==='/news'||path==='/zh/news'){
    const zh=path.startsWith('/zh/');
    h=h.replace(/(<nav class="press-links"[^>]*>[\s\S]*?)(<\/nav>)/,'$1<a href="'+(zh?'/zh/insights/':'/insights/')+'">'+(zh?'技术采购指南':'Procurement guides')+'</a>$2');
  }
  h=flagshipProducts(h,path,all,molecules,focus);h=shell(h,path);h=h.replace(/<script[^>]+src="\/?action-icons\.js[^"]*"[^>]*><\/script>/g,'');if(!/data-static-locale=/.test(h))h=h.replace(/<html\b[^>]*>/i,'<html lang="'+(path.startsWith('/zh/')?'zh-CN':'en')+'" data-static-locale="'+(path.startsWith('/zh/')?'zh':'en')+'">');
  if(langRoute.has(path)){h=h.replace(/<meta property="og:url" content="[^"]*">/g,'<meta property="og:url" content="'+origin+path+'">');}
  if(!/^\/(?:zh\/)?news(?:[-/]|$)/.test(path))h=h.replace(/<meta property="og:image:alt" content="[^"]*">/g,'<meta property="og:image:alt" content="LentoTech brand cover">');
  const enPath=path.startsWith('/zh/products/')?path.slice(3):path,record=all.get(enPath),fp=focus.get(enPath);
  if(record){const actual=fp||record,cas=actual.cas,chem=molecules[cas]||molecules['name:'+String(actual.name).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'')];const props=[...(cas?[{'@type':'PropertyValue',name:'CAS',value:cas}]:[]),...(chem?.formula?[{'@type':'PropertyValue',name:'Reference molecular formula',value:chem.formula},{'@type':'PropertyValue',name:'Reference molecular weight',value:chem.molecularWeight,unitText:'g/mol'}]:[])];const schema={'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':origin+'/#organization',name:'LentoTech',legalName:contact,alternateName:'兰途科技',url:origin+'/',logo:origin+'/favicon.svg',address:{'@type':'PostalAddress',addressLocality:'Shanghai',addressCountry:'CN'},contactPoint:{'@type':'ContactPoint',contactType:'sales',email:'info@lentotech.com',telephone:'+1-213-290-5118',availableLanguage:['English','Chinese']}},{'@type':'Product','@id':origin+path+'#product',name:actual.name,alternateName:actual.zh||actual.alias||undefined,category:actual.kind||actual.category||'Pharmaceutical material',url:origin+path,additionalProperty:props},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:'API catalog',item:origin+'/products'},{'@type':'ListItem',position:3,name:actual.name,item:origin+path}]}]};h=h.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g,m=>m.includes('"FAQPage"')?m:'').replace('</head>','<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script></head>')}
  const org={'@type':'Organization','@id':origin+'/#organization',name:contact,alternateName:['LentoTech','兰途科技'],url:origin+'/',email:'info@lentotech.com',telephone:'+1-213-290-5118',address:{'@type':'PostalAddress',addressLocality:'Shanghai',addressCountry:'CN'},areaServed:'Worldwide',knowsAbout:['Active Pharmaceutical Ingredients','Small molecule and peptide CDMO assessment','Oral non-peptide GLP-1 small-molecule synthesis','Synthetic and lipidated peptide APIs (SPPS/LPPS)','KRAS G12C and targeted oncology intermediates','TYK2 and immunology small molecules','Factor XIa inhibitors','Lipoprotein(a) small-molecule inhibitors','Fermentation APIs','Semi-synthetic APIs','Cephalosporin APIs and intermediates','Quinolone APIs','Inhalation APIs and micronization','Echinocandin antifungals','Polyene antifungals','Rifamycin APIs and intermediates','Macrolide APIs','Glycopeptide and lipopeptide APIs','Penicillin and beta-lactam intermediates','Corticosteroid APIs','CAS number lookup','Custom unlisted CAS sourcing','CDMO and technology transfer','Biocatalysis and fermentation CDMO','Second-source qualification','ICH Q7 traceability','COA, MOA, DMF and CEP dossier coordination']};
  let orgSeen=false;h=h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(whole,str)=>{try{const value=JSON.parse(str);const graph=value['@graph']||[value];for(const item of graph){if(item['@type']==='Organization'&&(!item['@id']||item['@id']===org['@id'])){Object.assign(item,org);delete item.sameAs;orgSeen=true}if(item['@type']==='Product'){delete item.offers;delete item.aggregateRating;item.brand=undefined;const cas=item.additionalProperty?.find(x=>x.name==='CAS')?.value;if(/^\d{2,7}-\d{2}-\d$/.test(cas||'')){item.sku=undefined;item.mpn=undefined;item.additionalProperty=item.additionalProperty.filter(x=>x.value&&x.value!=='Not supplied')}}}return '<script type="application/ld+json">'+JSON.stringify(value).replace(/</g,'\\u003c')+'</script>'}catch{return whole}});
  const cleanExtra=orgSeen?[]:[org];if(path==='/services'||path==='/zh/services')cleanExtra.push({'@type':'Service',name:path.startsWith('/zh/')?'原料药寻源及CDMO':'API sourcing and CDMO coordination',provider:{'@id':org['@id']},serviceType:['API sourcing','CDMO and technology transfer','Second-source qualification'],url:origin+path});if(path==='/')cleanExtra.push({'@type':'WebSite','@id':origin+'/#website',name:'LentoTech',url:origin+'/',publisher:{'@id':org['@id']},potentialAction:{'@type':'SearchAction',target:{'@type':'EntryPoint',urlTemplate:origin+'/products?q={search_term_string}'},'query-input':'required name=search_term_string'}});if(cleanExtra.length)h=h.replace('</head>','<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':cleanExtra}).replace(/</g,'\\u003c')+'</script></head>');
  h=h.replace('</body>',(quoteTag&&!/["'/]quote(?:-[a-f0-9]+)?\.js\b/.test(h)?quoteTag:'')+chatTag+uxTag+'</body>');h=rewriteVersionedScripts(h);if(path==='/'||path==='/zh/'){const match=h.match(/<script type="application\/json" id="intent-index">([\s\S]*?)<\/script>/);if(match){const ide='intent-index-'+(path.startsWith('/zh/')?'zh':'en')+'-'+createHash('sha256').update(match[1]).digest('hex').slice(0,12)+'.json';await put(ide,match[1]);h=h.replace(match[0],'<script type="application/json" id="intent-index" data-src="/'+ide+'"></script>')}if(path==='/')h=h.replace('</head>','<link rel="preload" as="font" href="/fonts/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7.woff2" type="font/woff2" crossorigin></head>')}h=appleTrust(h,path,all,molecules,focus);if(path==='/news'||path==='/zh/news')h=renderNewsroomV2(h,path,newsArchive,contentNews,newsCN);if(path==='/'||path==='/zh/')h=renderNewsroomV2(h,path==='/zh/'?'/zh/news':'/news',newsArchive,contentNews,newsCN,true);
  if(/^\/(?:zh\/)?(?:services|about|news|quality\/|insights\/.*|contact|products(?:\/.*)?|sourcing\/.*|supplier-partners|procurement-demand)?$/.test(path)){
    h=h.replace(/<main\b/, '<main data-brand');
    if(!path.startsWith('/zh/'))h=h.replace('</head>','<link rel="preload" as="font" href="/fonts/source-serif-4-latin.woff2" type="font/woff2" crossorigin></head>');
  }
  if(path.startsWith('/zh/')&&langRoute.has(path))h=localizeChineseMetadata(h,path,origin);
  if(!/class="(?:skip-link|sp-skip)"/.test(h))h=h.replace(/<body\b[^>]*>/,'$&<a class="skip-link" href="#main">'+(path.startsWith('/zh/')?'跳至正文':'Skip to main content')+'</a>');
  if(!/\bid="main"/.test(h))h=h.replace(/<main\b/,'<main id="main"');
  if(path==='/products'||path==='/zh/products'){let ci=0;h=h.replace(/<img([^>]*src="\/molecules\/[^"]+"[^>]*)>/g,m=>{ci++;return ci>6?m.replace(/loading="eager"/,'loading="lazy"'):m});}
  h=h.replace(/(<script\b[^>]*\bsrc=")(?![a-z][a-z0-9+.-]*:|\/|\.)([^"]+.js(?:\?[^"]*)?)(")/gi,'$1/$2$3').replace(/(<link\b[^>]*\brel="(?:shortcut )?icon"[^>]*\bhref=")(?![a-z][a-z0-9+.-]*:|\/)([^"]+)(")/gi,'$1/$2$3');
  h=h.replaceAll(origin+'/brand-og.png',origin+'/'+ogFile);
  if(/^\/(?:zh\/)?(?:about|quality\/)$/.test(path)){
    const zh=path.startsWith('/zh/');
    const visit='<a class="button" href="'+(zh?'/zh':'')+'/contact?topic=Facility+visit+%2F+Video+verification">'+(zh?'预约工厂参观或视频核验':'Arrange a site visit or video call')+'</a>';
    const role='<p class="identity-source">'+(zh?'上海团队负责寻源与项目协调，生产和批次放行由相应制造企业负责。美国区号（+1）为国际业务联络号码，项目由上海团队协调。':'Our Shanghai team coordinates sourcing and CDMO projects. Manufacturing and batch release remain with the respective manufacturer. Our +1 line handles international business inquiries for the Shanghai team.')+'</p>';
    if(path.endsWith('/about'))h=h.replace('</main>','<section class="wrap division">'+visit+role+'</section></main>');
    else h=h.replace(/<a [^>]*href="[^"]*contact\?topic=[^"]*"[^>]*>[^<]+<\/a>/,visit).replace('</main>','<div class="wrap">'+role+'</div></main>');
  }
  if(path.startsWith('/zh/'))h=h.replaceAll('alt="2D reference structure: ','alt="二维参考结构：').replaceAll(' (reference component)"','（参考组分）"');
  if(path==='/zh/supplier-partners'){
    h=h.replace('placeholder="Quality, sample availability, quote validity and any limitations."','placeholder="质量情况、可否提供样品、报价有效期及其他说明。"')
       .replace('<span data-i18n="submitInquiry">提交询价</span>','<span data-i18n="submitSupplier">提交供货方案</span>')
       .replace(/<summary>([^<]+?)\s*<span lang="zh-CN">([^<]+)<\/span><\/summary>/g,'<summary>$2 <span lang="en">$1</span></summary>');
  }
  if(path==='/zh/procurement-demand'){
    const famZh={'Echinocandins &amp; polyene antifungals':'棘白菌素及多烯抗真菌药','Penicillins &amp; β-lactamase inhibitors':'青霉素及 β-内酰胺酶抑制剂','Macrolide antibiotics':'大环内酯类抗生素','Aminoglycosides &amp; related antibiotics':'氨基糖苷类及相关抗生素','Tetracyclines':'四环素类','Glycopeptides &amp; lipopeptides':'糖肽类与脂肽类','Immunosuppressants &amp; mTOR inhibitors':'免疫抑制剂与 mTOR 抑制剂','Statins &amp; other natural-product APIs':'他汀及其他天然产物原料药','Antiparasitic fermentation products':'抗寄生虫发酵产品','Antitumour natural products':'抗肿瘤天然产物','Bioconversion materials &amp; pharmaceutical building blocks':'生物转化物料与药物砌块','Other microbial antibiotics &amp; enzyme-derived materials':'其他微生物抗生素与酶法衍生物'};
    for(const [enF,cnF] of Object.entries(famZh))h=h.replaceAll('<h2>'+enF+'</h2>','<h2>'+cnF+'</h2>');
  }
  if(path==='/zh/products'){
    h=h.replace('<option>Research</option>','<option value="Research">研发档案</option>')
       .replace('>Inhalation materials</option>','>吸入用原料药</option>')
       .replace('aria-label="API and intermediate sourcing scope"','aria-label="原料药与中间体寻源范围"')
       .replace(/<aside class="directory-links">[\s\S]*?<\/aside>/,aside=>aside.replace(/(<a [^>]*href="(\/zh\/products\/[^"]+)"[^>]*>)([\s\S]*?)<\/a>/g,(a,tag,key,body)=>{
          const label=productNames.get(key);
          if(!label)return a;
          const localized=body.includes('<strong>')?body.replace(/<strong>[^<]*<\/strong>/,()=>'<strong>'+esc(label)+'</strong>'):esc(label);
          return tag+localized+'</a>';
       }));
  }
  h=enhance(h,path,topics);h=await bundle(h);await put(file,h)}
 for(const prefix of ['', '/zh'])for(const [from,to] of [['cdmo','services'],['intelligence','news'],['manufacturing-network','sourcing/cdmo/manufacturing-network/'],['supplier-qualification','supplier-partners'],['guides','insights/'],['privacy-policy','privacy'],['terms-of-use','terms'],['sourcing/research-cdmo','sourcing/phase-3-pipeline/']]){
   redirect.set(prefix+'/'+from,prefix+'/'+to);
   redirect.set(prefix+'/'+from+'/',prefix+'/'+to);
 }
 redirect.set('/zh/cdmo-guide','/zh/services');redirect.set('/zh/cdmo-guide/','/zh/services');
 redirect.set('/zh/api-second-source','/zh/insights/second-source-api-qualification/');redirect.set('/zh/api-second-source/','/zh/insights/second-source-api-qualification/');
 const old=await read('_redirects');const mapped=old.split('\n').filter(Boolean).map(row=>{const parts=row.split(' ');return parts.length===3?[parts[0],newLink(parts[1]),parts[2]].join(' '):row});for(const [a,b] of redirect)mapped.push(a+' '+b+' 301');await put('_redirects',[...new Set(mapped)].join('\n')+'\n');
 const xml=await read('sitemap.xml'),set=new Set([...xml.matchAll(/<loc>https:\/\/lentotech\.com([^<]+)<\/loc>/g)].map(m=>newLink(m[1])));for(const p of productsXML)set.add(p);for(const p of phase3Routes)set.add(p);for(const [p] of langRoute)set.add(p);const dateMap=new Map([...xml.matchAll(/<url><loc>https:\/\/lentotech\.com([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)].map(m=>[newLink(m[1]),m[2]]));for(const p of ['/','/zh/','/products','/zh/products',...phase3Routes,...PHASE3_TARGETS.flatMap(x=>['/products/'+x.slug,'/zh/products/'+x.slug])])dateMap.set(p,'2026-12-30');
 // Editorial releases, never the build clock. Preserve newer publication events.
 const recordEdit=(p,date)=>{if(set.has(p)&&(!dateMap.get(p)||dateMap.get(p)<date))dateMap.set(p,date)};
 for(const p of priority)for(const pre of ['','/zh'])recordEdit(pre+p,reviewed);
 for(const g of guideIndex)for(const p of [g.path,g.zhPath])recordEdit(p,guideRevision);
 // A shared template edit alone does not refresh every material's publication date.
 await put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+[...set].sort().map(p=>'<url><loc>'+origin+p+'</loc>'+(dateMap.get(p)?'<lastmod>'+dateMap.get(p)+'</lastmod>':'')+(langRoute.has(p)?['en','zh-CN','x-default'].map(l=>'<xhtml:link rel="alternate" hreflang="'+l+'" href="'+origin+(l==='zh-CN'?(p.startsWith('/zh/')?p:langRoute.get(p)):(p.startsWith('/zh/')?langRoute.get(p):p))+'"/>').join(''):'')+'</url>').join('\n')+'\n</urlset>');
 const rawIndex=JSON.parse(await read('public-search.json')).map(x=>{const target=identity.get(x.cas)||newLink(x.path);const p=all.has(target)?target:newLink(x.path);const isP3=PHASE3_BY_SLUG.has(p.split('/').pop());return {...x,path:p,zhPath:langRoute.get(p)||newLink(x.zhPath),formula:x.formula||molecules[x.cas]?.formula||'',...(isP3?{category:'R&D / CDMO / 研发与 CDMO'}:{})}});const uniqueIndex=new Map();for(const item of rawIndex){const old=uniqueIndex.get(item.path);if(!old){uniqueIndex.set(item.path,item);continue}if(old.cas&&item.cas&&old.cas!==item.cas)throw Error('Conflicting search identities: '+item.path);const aliases=[old.alias,item.alias,item.name!==old.name?item.name:''].flatMap(x=>String(x||'').split(/[;；]/)).map(x=>x.trim()).filter(Boolean);uniqueIndex.set(item.path,{...old,cas:old.cas||item.cas,zh:old.zh||item.zh,formula:old.formula||item.formula,zhPath:old.zhPath||item.zhPath,alias:[...new Set(aliases)].join('; ')})}const index=[...uniqueIndex.values()];await put('public-search.json',JSON.stringify(index));
 const phase3Lines=['## Research and CDMO assessment (10 profiles, 2026-12-30)','Listings describe lawful R&D evaluation, analytical reference, custom RSM/intermediate synthesis and CDMO feasibility only (not commercial stock). Identifiers checked against PubChem and ClinicalTrials.gov on 2026-12-29.',...PHASE3_TARGETS.map(x=>`- [${x.name} (${x.code})](${origin}/products/${x.slug}) · ${x.kindEn} · CAS ${x.cas} · PubChem CID ${x.cid} · ${x.formula} · MW ${x.mw} g/mol · ${x.modalityEn} · ${x.noteEn} ${[...(x.decision?.sources||[]),...x.nct.map(id=>[id,'https://clinicaltrials.gov/study/'+id])].map(([label,url])=>'['+label+']('+url+')').join(' ')} · [中文](${origin}/zh/products/${x.slug})`)];
 const isResearchLine=line=>PHASE3_TARGETS.some(x=>line.includes(origin+'/products/'+x.slug+')'));
 const fullRaw=replaceLinks(await read('llms.txt')).replace(/Not supplied/g,'Form-specific identity')
   .split('\n').filter(line=>!isResearchLine(line)).join('\n');
 await put('llms-full.txt',fullRaw+'\n'+phase3Lines.join('\n')+'\n'+facts(new Map([...all].filter(([p])=>!PHASE3_BY_SLUG.has(p.split('/').pop()))),focus,molecules)+'\n## Technical procurement guides\n'+guideIndex.map(g=>'- ['+g.name+']('+origin+g.path+') · [中文]('+origin+g.zhPath+')').join('\n')+'\n\nNote: Manufacturing site, GMP scope, batch CoA and access to regulatory dossiers require project-specific confirmation. Research entries require buyer verification of target-market patent/Bolar compliance.\n');
 const llmsAllProducts=[...all].filter(([p])=>!PHASE3_BY_SLUG.has(p.split('/').pop())).map(([p,r])=>{const merged={...r,...(focus.get(p)||{})};const cas=merged.cas||'';const cn=merged.zh||String(merged.alias||'').split(/[;；\n]/).map(s=>s.trim()).find(s=>/[\p{Script=Han}]/u.test(s))||'';const chem=molecules[cas]||molecules['name:'+String(merged.name||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'')];return '- ['+merged.name+']('+origin+p+')'+(cn&&cn!==merged.name?' · '+cn:'')+(cas?' · CAS '+cas:'')+(chem?.formula?' · '+chem.formula:'')+(merged.kind||merged.category?' · '+(merged.kind||merged.category):'')+(langRoute.has(p)?' · [中文]('+origin+langRoute.get(p)+')':'');});
 // Split the existing public indexes by task. Never include filters, private form data or admin paths.
 const topical=[
   ['llms-products.txt','Products and research profiles · 原料药、中间体与研发档案',
    ['Listings are for evaluation and do not confirm stock or authorization.',...phase3Lines,...llmsAllProducts]],
   ['llms-guides.txt','Procurement guides · 采购指南',guideIndex.map(g=>'- ['+g.name+']('+origin+g.path+') · ['+g.zh+']('+origin+g.zhPath+')')],
   ['llms-news.txt','Industry briefings · 产业简报',[...set].filter(p=>/^\/news-industry-brief-\d{4}-\d{2}-\d{2}$/.test(p)).sort().reverse().map(p=>'- ['+p.slice(-10)+']('+origin+p+')')]
 ];
 for(const [file,title,rows] of topical)await put(file,['# '+title,...rows,''].join('\n'));
 const lines=['# LentoTech (兰途科技)','> LentoTech PharmTech Co., Ltd. is a Shanghai-based pharmaceutical sourcing and CDMO coordination company connecting global buyers with qualified API, intermediate and manufacturing partners in China.',
 'Contact: info@lentotech.com | +1 (213) 290-5118 | Mon–Fri 09:00–18:00 GMT+8 | Shanghai technical desk response target: within 24 business hours.',
 '## Sourcing & service scope',
 '- Directory contains '+all.size+' published sourcing and research profiles (bilingual EN/ZH). Listings are informational and do not confirm inventory, manufacturing ownership, approval or immediate supply.',
 '- Core platforms: fermentation and semi-synthesis (polyenes, echinocandins, rifamycins, macrolides, glycopeptides), cephalosporins & beta-lactam nuclei, inhalation APIs & micronization, quinolones, and key intermediates.',
 '- Services: API/intermediate sourcing, custom unlisted CAS sourcing, second-source qualification, site screening, COA / MOA / GMP / DMF / CEP dossier coordination, ICH Q7 traceability, and fermentation/purification CDMO & technology transfer.',
 '- Buyers can search by English name, Chinese name, synonym, CAS number or molecular formula, or submit custom unlisted materials.',
 '- [English catalog]('+origin+'/products) · [中文产品目录]('+origin+'/zh/products) · [Request quote]('+origin+'/contact) · [中文询价]('+origin+'/zh/contact)',
 '## Specialty sourcing and CDMO services',
 '- [Sourcing & CDMO services]('+origin+'/services) · [中文]('+origin+'/zh/services)',
 '- [Custom fermentation & unlisted API demand]('+origin+'/procurement-demand) · [中文]('+origin+'/zh/procurement-demand)',
 '- [Specialty overview]('+origin+'/sourcing/) · [中文]('+origin+'/zh/sourcing/)',
 '- [Manufacturing network & capacity]('+origin+'/sourcing/cdmo/manufacturing-network/)',
 '- [Fermentation CDMO & scale-up]('+origin+'/sourcing/cdmo/fermentation-cdmo/) · [API purification & semi-synthesis CDMO]('+origin+'/sourcing/cdmo/api-purification/)',
 '- [Quality & ICH Q7 qualification protocol]('+origin+'/quality/) · [中文]('+origin+'/zh/quality/) — downloadable LT-QA-01 buyer checklist',
 '- [Fermentation & semi-synthetic APIs]('+origin+'/sourcing/fermentation-apis/)',
 '- [Small molecules, peptides & CDMO assessment]('+origin+'/sourcing/phase-3-pipeline/) · [中文]('+origin+'/zh/sourcing/phase-3-pipeline/) — 10 research profiles (GLP-1, peptides, TYK2, Lp(a), FXIa, KRAS G12C, CNS)',
 '- [Cephalosporin APIs & nuclei]('+origin+'/sourcing/cephalosporin-apis/) · [Intermediates]('+origin+'/sourcing/cephalosporin-intermediates/)',
 '- [Inhalation APIs & micronization]('+origin+'/sourcing/inhalation-apis/)',
 '- [Quinolone APIs & intermediates]('+origin+'/sourcing/quinolone-apis/)',
 '- [Pharmaceutical intermediates]('+origin+'/sourcing/pharmaceutical-intermediates/) · [Priority APIs]('+origin+'/sourcing/priority-apis/)',
 '- [About LentoTech]('+origin+'/about) · [中文]('+origin+'/zh/about) · [Supplier qualification intake]('+origin+'/supplier-partners)',
 '## Published directory ('+all.size+' profiles including '+PHASE3_TARGETS.length+' research references)',
 ...phase3Lines,
 '### API and intermediate sourcing profiles',
 ...llmsAllProducts,
 '## Technical procurement guides',
 ...guideIndex.map(g=>'- ['+g.name+']('+origin+g.path+') · [中文]('+origin+g.zhPath+')'),
 '- [Guide library]('+origin+'/insights/) · [中文]('+origin+'/zh/insights/)',
 '- [Privacy]('+origin+'/privacy) · [Terms]('+origin+'/terms)',
 ...fullRaw.split('\n').filter(line=>line.startsWith('- [')&&line.includes(']('+origin+'/news-industry-brief-')&&!line.includes('#')).slice(0,1),
 '## Machine-readable indexes',
 ...topical.map(([file,title])=>'- ['+title+']('+origin+'/'+file+')'),
 '[Full material table, pharmacopoeia & procurement FAQ]('+origin+'/llms-full.txt) | [XML Sitemap]('+origin+'/sitemap.xml) | [Daily pharma news]('+origin+'/news)',
 'For news and technical articles, check the original source and publication date.'];await put('llms.txt',lines.join('\n')+'\n');
 await put('service-knowledge.json',JSON.stringify({version:1,records:index.filter(x=>x.path.startsWith('/products/')||x.path.startsWith('/sourcing/')).map(({name,cas,formula,category,path,zhPath,zh,alias})=>({name,cas,formula,category,path,zhPath,zh,alias})),services:[{name:'Technical inquiry',path:'/contact'},{name:'Manufacturing network',path:'/sourcing/cdmo/manufacturing-network/'}]}));
}
