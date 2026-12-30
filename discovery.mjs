import {definition} from './buyer-copy.mjs';
// Buyer questions concern the material and the original manufacturer's evidence.
// The review date refers to this copy, never to stock, a plant or a batch.
export const reviewed='2026-12-30';
const profiles={
 'amphotericin-b':[
  'Amphotericin B API sourcing in China, CAS 1397-89-3. Compare potency, impurity data and batch evidence for conventional or liposomal projects.',
  'For a liposomal project, tell the supplier which attributes your formulation team needs to compare. Ask for the potency basis, impurity results and storage history of the proposed lot. An API assay alone cannot establish how the finished liposome will perform.',
  '用于脂质体项目时，请列明制剂团队需要比对的原料属性，并索取拟供批次的效价计算基准、杂质结果及储存记录。仅凭原料含量无法判断成品脂质体的表现。',
  'nystatin','USPNF_M4340_02_01'],
 nystatin:[
  'Nystatin API sourcing in China, CAS 1400-61-9. Compare potency in IU/mg, moisture basis and component profiles before requesting a batch COA.',
  'If two offers use different potency units, request the assay method and reference standard before comparing price per unit of activity. Check whether the result is on a dried or as-is basis. Ask for the component profile of the same batch as the evaluation sample.',
  '报价采用不同效价单位时，先核对方法与对照品，再比较单位效价成本。确认结果以干燥品还是原样计，并索取与评价样品同批的组分谱。',
  'amphotericin-b','USPNF_M58060_02_01'],
 'rifamycin-o':['Rifamycin O intermediate sourcing in China. Confirm CAS 14487-05-9, identity, related substances and sample traceability before comparing suppliers.',
  'Name Rifamycin O explicitly in the specification. A report for Rifamycin S or SV does not establish the identity of this intermediate. Match the sample label, batch number and impurity report before assessing a second source.',
  '在质量标准中明确利福霉素 O。利福霉素 S 或 SV 的报告无法证明目标中间体身份。评估二供时，应先核对样品标签、批号与杂质报告。','rifamycin-s'],
 'pneumocandin-b0':['Pneumocandin B0 sourcing, CAS 135575-42-7. Review precursor identity, homolog data and representative lot records for a caspofungin project.',
  'For a precursor inquiry, specify how B0 is identified and which related components must be reported separately. Compare representative chromatograms with the written limits. A finished caspofungin specification cannot replace this material review.',
  '询价时注明 B0 鉴别要求及需要单列的相关组分。将代表批次的色谱图与书面限度逐项比较。卡泊芬净成品标准不能替代前体物料评估。','caspofungin-acetate'],
 fr901379:['FR901379 sourcing, CAS 144371-88-0. Check intermediate identity, component profile and original batch records for micafungin projects.',
  'Specify FR901379 and its expected material form on the request. Check the manufacturer and lot on the sample label against the certificate. Ask how related components are reported before substituting a source.',
  '请明确 FR901379 的物料形态，比对样品标签和检验报告中的制造商与批号。变更来源前，核对相关组分的报告方式及方法差异。','micafungin-sodium'],
 'caspofungin-acetate':['Caspofungin acetate API sourcing, CAS 179463-17-3. Review salt form, water content, assay basis and batch-specific impurity evidence.',
  'Confirm whether the quoted quantity refers to the acetate salt or the active component. Request the calculation basis, water result and related-substance data from the same batch. Separate API requests from precursor inquiries.',
  '确认报价数量以醋酸盐还是活性组分计。索取同一批次的含量折算依据、水分结果与有关物质数据。原料药与前体应分开询价。','pneumocandin-b0'],
 'micafungin-sodium':['Micafungin sodium API sourcing, CAS 208538-73-2. Compare assay reporting, related substances, storage evidence and manufacturer traceability.',
  'Confirm the basis for reporting sodium salt content and the required material form. Check that sample storage conditions match the proposed shipment and request an explanation of differences in impurity reporting between sites.',
  '核实钠盐含量的报告基准和物料形态。确认样品储运条件能否代表拟供批次，并要求解释不同场地之间的杂质报告差异。','fr901379'],
 '7-aca':['7-ACA intermediate sourcing in China, CAS 957-68-6. Confirm cephalosporin nucleus identity, named impurities and traceability to the proposed site.',
  'State 7-ACA on the request and confirm the identity against the manufacturer’s certificate. Keep 7-ADCA inquiries separate. Ask which named impurities are controlled and how site changes are notified.',
  '询价时明确 7-ACA，并对照生产商检验报告核实身份。7-ADCA 应单独询价。确认指定杂质的控制范围及场地变更通知机制。','/sourcing/cephalosporin-intermediates/'],
 levofloxacin:['Levofloxacin API sourcing, CAS 100986-85-4. Clarify the required hydrate form, assay calculation and optical purity before comparing offers.',
  'Ask the supplier to state the hydrate form and calculation basis on the quotation and COA. Confirm that the identity, water result and optical purity relate to the same lot. Record the destination specification used for comparison.',
  '请供应商在报价与 COA 中注明水合形态及含量计算基准。确认鉴别、水分和光学纯度结果来自同一批次，并记录用于比较的目标市场标准。','/sourcing/quinolone-apis/'],
 budesonide:['Budesonide API sourcing for inhalation projects, CAS 51333-22-3. Review particle size methods, epimer ratio and solid form with the proposed site.',
  'Identify the intended inhalation presentation. A D90 result without its measurement method is insufficient for comparing two lots. Ask for the full size distribution, test conditions and epimer ratio before selecting evaluation material.',
  '请明确吸入剂型。仅凭 D90 数值难以比较两批物料，需同时核对检测方法、完整粒径分布、测试条件与差向异构体比例。','/insights/inhalation-api-micronization/']
};
const areas=['/sourcing/fermentation-apis/','/sourcing/cdmo/fermentation-cdmo/','/sourcing/cephalosporin-intermediates/','/sourcing/inhalation-apis/','/insights/inhalation-api-micronization/'];
export const priority=[...Object.keys(profiles).map(x=>'/products/'+x),...areas];
const labels={
 '/about':['About LentoTech | Pharmaceutical sourcing in Shanghai','关于兰途科技 | 上海医药寻源与项目协调'],
 '/quality/':['Supplier qualification and batch documentation | LentoTech','供应商质量评估与批次资料核验 | 兰途科技'],
 '/services':['CDMO project assessment and partner selection | LentoTech','CDMO 项目评估与合作方筛选 | 兰途科技'],
 '/sourcing/cdmo/':['CDMO capabilities in China | Manufacturing network and services','中国 CDMO 技术方向与合作制造网络 | 兰途科技'],
 '/insights/':['Technical procurement guides for pharmaceutical buyers | LentoTech','原料药采购技术指南 | 兰途科技']
};
const escape=s=>s.replace(/&(?!(?:amp|quot|#39|lt|gt);)/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');

const categories=[
 ['fermentation-apis','Fermentation &amp; semi-synthetic API','发酵与半合成原料药'],
 ['pharmaceutical-intermediates','Pharmaceutical intermediate','医药中间体'],
 ['cephalosporin-apis','Cephalosporin API','头孢类原料药'],
 ['quinolone-apis','Quinolone API','喹诺酮类原料药'],
 ['inhalation-apis','Inhalation API','吸入用原料药']
];
function fermentation(h,zh){
 // Keep every deep link, including the legacy material IDs in the search index.
 const boundary=h.indexOf('id="expanded-scope"');
 if(boundary<0)return h;
 let extended=h.slice(boundary);
 const featured=h.slice(0,boundary).replace(/<article>(?=<a class="sp-material" href="(?:\/zh)?\/products\/([^"]+)">)/g,(tag,slug)=>{
   const id='material-'+(slug==='ascomycin'?'ascomycin-fk520':slug);
   const start=extended.indexOf('<article id="'+id+'">');
   if(start===-1)return tag;
   const end=extended.indexOf('</article>',start);
   if(end===-1)throw Error('Invalid material '+slug);
   extended=extended.slice(0,start)+extended.slice(end+10);
   return '<article id="'+id+'">';
 });
 const note=zh?'上方列出有独立档案的重点品种。下方为可另行评估的寻源方向，不计入目录档案总数，也不代表现货。询价时请提供准确的物料名称、CAS 号或结构。':'The profiles above link to the main catalog. The additional requests below are assessed individually and do not count as catalog profiles or confirmed inventory. Include the material name, CAS number or structure in your inquiry.';
 return featured+extended.replace(/(<h2>[^<]+<\/h2><p class="sp-note">)[^<]+/,(_,prefix)=>prefix+note);
}

const briefings={
 '2026-12-30':[
  'Which supplier record should change?',
  'Match the FEI on both FDA letters to the facility in your approved supplier file. Check whether that site performs the step covered by your quality agreement. If the proposed manufacturer names another address, request its own inspection history. File the original observations and the closeout together so a later review can distinguish the finding from its resolution.',
  '恒瑞连云港场地的 FDA 警告信已结案',
  'FDA 于 2026 年 12 月 15 日就 2024 年 7 月 11 日的警告信出具结案函。两份文件涉及同一场地（FEI 3007373503），12 月 30 日是简报收录日。采购复核时，应先比对供应商档案中的地址和场地编号，再核实拟采购产品涉及的生产步骤。其他场地仍需单独审查。'
 ],
 '2026-12-29':[
  'What belongs in a cell therapy supplier review?',
  'For Zenddmya, distinguish the product license from the qualifications of any individual service provider. Before requesting a quote, identify who maintains the patient-specific record at each handoff and who investigates a discrepancy. A conventional bulk API certificate cannot answer those questions. Record the two company announcements separately from FDA decisions.',
  '细胞治疗项目应如何核查供应商？',
  '本期 FDA 动态涉及自体细胞治疗产品 Zenddmya。采购评估应把品种许可与服务商资质分开审查，逐环节确认患者身份追溯、交接记录与偏差调查的责任方。下列两条企业公告仅反映企业披露的项目进度，不能据此判断产品已获批。'
 ]
};
export function enhance(h,path,images){
 const zh=path.startsWith('/zh/'),p=zh?path.slice(3):path,slug=p.split('/').filter(Boolean).at(-1);
 const pick=(en,cn)=>zh?cn:en;
 const entry=p.startsWith('/products/')&&profiles[slug];
 if(!h.includes('rel="canonical"')||!h.includes('<title>'))return h;
 const headline=h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g,'').trim()||'';
 let title=labels[p]?.[+zh]||h.match(/<title>(.*?)<\/title>/)?.[1];
 let desc=h.match(/<meta name="description" content="([^"]*)"/)?.[1]||'';
 if(p.startsWith('/products/'))h=h.replace(/(<div class="detail-hero-visual">)<div class="molecule-structure">(<img [^>]*src="(\/molecules\/\d+\.svg)"[^>]*>)<\/div>/,(_,prefix,img,src)=>prefix+'<a class="molecule-structure" href="'+src+'" target="_blank" rel="noopener" aria-label="'+pick('Enlarge chemical structure in a new tab','在新标签页放大化学结构')+'">'+img+'</a>');
 if(p==='/sourcing/fermentation-apis/')h=fermentation(h,zh);
 const prefix=zh?'/zh':'';
 if(p.startsWith('/products/')){
   h=h.replace(/<nav class="crumbs"[^>]*>.*?<\/nav>/,nav=>{
     for(const [path,en,cn] of categories){
       const name=pick(en,cn);
       nav=nav.replace(' / '+name+' / ',' / <a href="'+prefix+'/sourcing/'+path+'/">'+name+'</a> / ');
     }
     return nav.replace(' / Pharmaceutical API / ',' / <a href="/products">Pharmaceutical API</a> / ').replace(' / 化学原料药 / ',' / <a href="/zh/products">化学原料药</a> / ');
   });
   if(!zh&&title.length>94)title=title.replace(' Sourcing &amp; Quality Dossier','');
 }
 if(p==='/products'){
   // Every card is a static link. The 25-row window is only a JS display preference.
   const topics=[['pharmaceutical-intermediates','Intermediates','医药中间体'],['phase-3-pipeline','R&D projects','研发项目']];
   h=h.replace('<div class="home-focus-links">',tag=>tag+topics.map(([slug,en,cn])=>'<a href="'+prefix+'/sourcing/'+slug+'/">'+pick(en,cn)+'</a>').join(''));
 }
 if(p==='/services'){
   const faq='<section><h2>'+pick('Selecting a manufacturing partner','合作场地常见问题')+'</h2><details><summary>'+pick('What can we share before an NDA?','签署保密协议前可以提供什么？')+'</summary><p>'+pick('Send the project stage, target market, approximate batch size and equipment constraints. Reserve process records and proprietary structures for a confidential review.','请先提供项目阶段、目标市场、预期批量和设备限制。专有结构、批记录和详细工艺可在签署保密协议后再交换。')+'</p></details><details><summary>'+pick('How do we assess a proposed site?','如何核实拟合作场地？')+'</summary><p>'+pick('Start with the ','先查看')+'<a href="'+prefix+'/sourcing/cdmo/manufacturing-network/">'+pick('manufacturing network','制造网络')+'</a>'+pick('. Check the exact site, scope and supporting documents against your ', '了解工艺方向，再逐项核对场地、许可范围与原始文件。参见')+'<a href="'+prefix+'/quality/">'+pick('quality requirements','质量核查要点')+'</a>'+pick('.','。')+'</p></details></section>';
   h=h.replace('<section class="quality-end">',faq+'<section class="quality-end">');
 }
 if(entry){
   const [summary,en,cn,other,usp]=entry;
   if(!zh)desc=summary;
   else {
     const cas=h.match(/class="product-cas">CAS ([\d-]+)/)?.[1];
     desc=definition(slug)+(cas?' CAS '+cas+'。':'')+'可申请原厂检验报告（COA）与样品评估。';
   }
   const href=(zh?'/zh':'')+(other.startsWith('/')?other:'/products/'+other);
   const names={'caspofungin-acetate':'醋酸卡泊芬净','micafungin-sodium':'米卡芬净钠','fr901379':'FR901379（米卡芬净前体）','pneumocandin-b0':'Pneumocandin B0（卡泊芬净前体）','amphotericin-b':'两性霉素B','nystatin':'制霉菌素','rifamycin-s':'利福霉素S'};
   const related=zh&&names[other]?names[other]:other.startsWith('/')?pick('Related sourcing guide','相关采购指南'):({'caspofungin-acetate':'Caspofungin acetate','micafungin-sodium':'Micafungin sodium','fr901379':'FR901379','pneumocandin-b0':'Pneumocandin B0','amphotericin-b':'Amphotericin B','nystatin':'Nystatin','rifamycin-s':'Rifamycin S'})[other];
   const source=usp?'<a href="https://doi.org/10.31003/'+usp+'">USP–NF · '+slug.replaceAll('-',' ').replace(/^./,v=>v.toUpperCase()).replace(' b',' B')+' ↗</a>':'<a href="https://www.fda.gov/files/drugs/published/Q7-Good-Manufacturing-Practice-Guidance-for-Active-Pharmaceutical-Ingredients-Guidance-for-Industry.pdf#page=45">ICH Q7 §17 ↗</a>';
   const block='<section class="lt-dossier buyer-review"><h2>'+pick('Before comparing offers','报价前的核对要点')+'</h2><p>'+pick(en,cn)+'</p><p>'+source+' · <a href="'+href+'">'+related+'</a></p><small>'+pick('Procurement note updated 30 Dec 2026. Confirm specifications and availability with the manufacturer.','采购要点更新于 2026 年 12 月 30 日。实际规格和供应条件须向生产商核实。')+'</small></section>';
   h=h.replace(/(<section class="product-hero tds-hero">[\s\S]*?<\/section>)/,m=>m+block);
 }
 const daily=p.match(/^\/news-industry-brief-(\d{4}-\d{2}-\d{2})$/)?.[1];
 if(briefings[daily]){
   const [heading,body,headingZh,bodyZh]=briefings[daily];
   h=h.replace('<article class="article-body">',tag=>tag+'<section id="zh-brief" lang="zh-CN"><h2>'+headingZh+'</h2><p>'+bodyZh+'</p></section><section><h2>'+heading+'</h2><p>'+body+'</p></section>');
 }
 if(zh&&(p==='/'||p==='/news'))h=h.replace(/href="(\/news-industry-brief-2026-12-(?:29|30))#story-[^"]+"/g,'href="$1#zh-brief"');
 const concise={
   '/api-second-source':'Qualify a second API source. Compare site records, specifications and representative batches before planning a change with your quality team.',
   '/insights/':'Practical pharmaceutical sourcing guides on second sources, fermentation, inhalation APIs and sterile cephalosporin supply.',
   '/insights/inhalation-api-micronization/':'Review inhalation API micronization, particle size distribution, analytical methods and supplier qualification before requesting a sample.',
   '/sourcing/cdmo/manufacturing-network/':'Explore CDMO project options in China. Match process requirements, batch size and target market with a site for individual assessment.'
 };
 if(!zh&&concise[p])desc=concise[p];
 if(daily&&title.length>94){
   const subject=headline.split(/(?:\s[|·–—]\s|, |: |; )/)[0];
   title=(subject.length>=12&&subject.length<70?subject:'Pharmaceutical industry briefing')+' | '+daily+' | LentoTech';
 }
 if(!zh&&desc.length>160){
   const first=desc.match(/^.{75,155}?[.!?](?=\s|$)/)?.[0];
   const scope=headline.length<72?headline:'Pharmaceutical industry briefing';
   if(daily)desc=first||('Pharma briefing for '+daily+'. Review source dates, regulatory developments and implications for pharmaceutical sourcing teams.');
   else if(first)desc=first;
   else if(p.startsWith('/products/'))desc=scope.length<72&&headline.length<72?scope+' sourcing. Review identity, batch records and quality requirements with LentoTech before requesting a quote.':desc;
 }
 if(daily&&desc.startsWith('Pharma briefing for '))desc=desc.replace('Pharma briefing',headline.length<46?headline:'Pharma briefing');
 const article=/^\/news-/.test(p)||/^\/insights\/.+\/$/.test(p);
 const image=images.get(p);
 const origin='https://lentotech.com';
 const img=image?origin+image:h.match(/property="og:image" content="([^"]+)"/)?.[1];
 const brand=img?.includes('/assets/img/brand-og-');
 const meta=(name,value)=>{
   if(!value)return;
   const attr=name==='description'||name.startsWith('twitter:')?'name':'property';
   const re=new RegExp('<meta '+attr+'="'+name+'"[^>]*>','g');
   const tag='<meta '+attr+'="'+name+'" content="'+escape(value)+'">';
   if(re.test(h))h=h.replace(re,()=>tag);else h=h.replace('</head>',()=>tag+'</head>');
 };
 h=h.replace(/<title>.*?<\/title>/,()=>'<title>'+escape(title)+'</title>');
 meta('og:locale',zh?'zh_CN':'en_US');
 if(h.includes('hreflang="zh-CN"'))meta('og:locale:alternate',zh?'en_US':'zh_CN');
 meta('description',desc);meta('og:type',article?'article':'website');
 for(const k of ['og','twitter']){meta(k+':title',title);meta(k+':description',desc);meta(k+':image',img)}
 if(brand||image){
   meta('og:image:width','1200');meta('og:image:height','630');
   const alt=image?'LentoTech · '+headline:'LentoTech';
   meta('og:image:alt',alt);meta('twitter:image:alt',alt);
 }
 if(article){
   meta('article:author',origin+'/about');
   if(!h.includes('property="article:published_time"'))meta('article:published_time',h.match(/"datePublished":"([^"]+)"/)?.[1]);
 }
 return h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(raw,body)=>{
   const obj=JSON.parse(body);
   for(const n of obj['@graph']||[obj]){
     if(['Article','NewsArticle','TechArticle'].includes(n['@type'])&&article){
       if(image||!n.image)n.image=img;
       n.publisher||={'@type':'Organization',name:'LentoTech',url:origin};
       n.author||={'@type':'Organization',name:'LentoTech',url:origin+'/about'};
     }
     if(n['@type']==='Product'&&entry){n.description=desc;
       if(zh&&headline!==n.name){
         n.alternateName=[...new Set([n.name,...[n.alternateName||[]].flat()])].filter(x=>x&&x!==headline);
         n.name=headline;
       }
       if(image&&!n.image)n.image=img}
     if(n['@type']==='WebPage'&&entry)n.dateModified=reviewed;
   }
   return '<script type="application/ld+json">'+JSON.stringify(obj).replace(/</g,'\\u003c')+'</script>';
 });
}
