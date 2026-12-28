import {home} from './sourcing-home.mjs';
import {buyerTrustMarkup} from './buyer-trust.mjs';
/* Public presentation and evidence normalization; no private API or data changes. */
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=(zh,p)=>zh?(p==='/'?'/zh/':'/zh'+p):p;
const tr=(zh,en,cn)=>zh?cn:en;
const A=(p,t,c='')=>'<a class="'+c+'" href="'+E(p)+'">'+E(t)+'</a>';
const O='https://lentotech.com';
const han=/\p{Script=Han}/u;
const cleanEnglish=s=>String(s||'').replace(/[\p{Script=Han}]+/gu,'').replace(/\s+/g,' ').trim();
const cnName=(r)=>r.zh||String(r.alias||'').split(/[;,，；]/).find(x=>han.test(x))?.match(/[\p{Script=Han}][\p{Script=Han}\dA-Za-z（）()· -]*/u)?.[0]?.trim()||r.name;
const proper=r=>r.cas==='717133-25-0'?'Citadiol hydrochloride':cleanEnglish(r.name);
const focusType=r=>{const t=[r.name,r.kind,r.category,r.description].join(' ').toLowerCase();const inter=/intermediate/i.test(r.kind||r.category||'');if(/ceph|cef[a-z]|7-aca|7-adca|7-acca|6-apa|gcle/.test(t))return ['Cephalosporins','头孢类',inter?'Key intermediate':'β-lactam API',inter?'关键中间体':'β-内酰胺原料药','Identity, related substances and dedicated β-lactam controls','鉴别、有关物质及β-内酰胺专用设施'];if(/inhalation|budesonide|fluticasone|formoterol|tiotropium|glycopyrr|ensifentrine|salbutamol|salmeterol/.test(t))return ['Inhalation APIs','吸入原料药','Inhalation API','吸入原料药','PSD, solid form and moisture','粒径分布、晶型及水分'];if(/quinolone|floxacin/.test(t))return ['Quinolones','喹诺酮类',inter?'Key intermediate':'Quinolone API',inter?'关键中间体':'喹诺酮原料药','Chiral purity, solid form and impurities','手性纯度、晶型及杂质'];if(/ferment|polyene|echinocandin|rifamycin|nystatin|amphotericin|caspofungin|micafungin|anidulafungin|dalbavancin|vancomycin|pneumocandin|fr901379|daptomycin|tacrolimus|pimecrolimus/.test(t))return ['Fermentation APIs','发酵与半合成',inter?'Fermentation intermediate':'Fermentation API',inter?'发酵中间体':'发酵原料药','Potency / assay, congener and impurity profile','效价或含量、组分和杂质谱'];return [inter?'Key Intermediates':'Extended Catalog',inter?'重点中间体':'其他原料药',inter?'Key intermediate':'API',inter?'关键中间体':'原料药',inter?'Downstream suitability and specified impurities':'Chemical form, assay and related substances',inter?'下游工艺适配与指定杂质':'化学形态、含量和有关物质']};
function chem(r,m){return m[r.cas]||m['name:'+String(r.name).normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'')]}
const svgIcon=k=>'<svg class="trust-icon" viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+({vial:'<rect x="11" y="4" width="10" height="5" rx="1"/><path d="M12 9v4l-4 5v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8l-4-5V9M8 21h16"/>',notebook:'<rect x="7" y="4" width="19" height="24" rx="2"/><path d="M12 10h9M12 15h9M12 20h6M4 9h5M4 16h5M4 23h5"/>',transfer:'<rect x="3" y="8" width="9" height="16" rx="2"/><rect x="20" y="8" width="9" height="16" rx="2"/><path d="M12 12h8m-3-3 3 3-3 3M20 20h-8m3-3-3 3 3 3"/>',tube:'<path d="M11 4h10M13 4v15a5 5 0 0 0 10 0V4M13 14h10"/>'}[k]||'<circle cx="16" cy="16" r="10"/><path d="m11 16 3 3 7-7"/>')+'</svg>';
const cap=(zh,p,alt,cls='')=>'<figure class="trust-image '+cls+'"><img src="/'+p+'" alt="'+E(alt)+'" width="1400" height="933" loading="lazy" decoding="async"><figcaption>'+tr(zh,'Editorial illustration · not a photograph of a LentoTech facility','工艺示意图，非兰途科技自有工厂实拍')+'</figcaption></figure>';
function card(old,zh,all,focus,m,home){const target=old.match(/href="(\/(?:zh\/)?products\/[a-z0-9-]+)"/)?.[1]?.replace(/^\/zh/,'');if(!target||!all.has(target))return old;const r={...all.get(target),...(focus.get(target)||{})},ty=focusType(r),c=chem(r,m),name=proper(r),cn=cnName(r),n=zh&&cn!==name?cn:name,cas=/^\d{2,7}-\d{2}-\d$/.test(r.cas||'')?r.cas:'';
 const opening=old.match(/^<article[^>]*>/)[0].replace(/swiss-core-card/g,'').replace(/data-vertical="[^"]*"/g,'').replace(/>$/,' data-vertical="'+E(ty[0])+'">');
 const image=old.match(/<img[^>]+src="\/molecules\/[^"]+"[^>]*>/)?.[0];const visual=image?'<div class="molecule-structure">'+(home?image.replace(/loading="lazy"/,'loading="eager"'):image.replace(/loading="eager"/,'loading="lazy"'))+'</div>':'<div class="identity-visual"><span>'+tr(zh,'Identity & specification','物料身份与规格')+'</span><strong>'+E(cas||tr(zh,'Form-specific','按具体形态'))+'</strong>'+(c?.formula?'<small>'+E(c.formula)+'</small>':'')+'<small>'+tr(zh,'Confirm exact composition with batch documentation','依据批次资料核对具体组分')+'</small></div>';
 const params=new URLSearchParams((old.match(/href="[^"]*\/contact\?([^"]+)"/)?.[1]||'').replace(/&(?:amp;)+/g,'&'));
 params.set('product',name);
 if(cas)params.set('cas',cas);
 const quote=L(zh,'/contact')+'?'+params;
 return opening+'<div class="material-meta"><span class="kind">'+E(ty[zh?3:2])+'</span><span class="cas" style="font-variant-numeric:tabular-nums">'+(cas?'CAS '+E(cas):tr(zh,'Form-specific','形态待核'))+'</span></div>'+visual+'<div class="material-copy"><'+(home?'h3':'h2')+'>'+A(L(zh,target),n)+'</'+(home?'h3':'h2')+'>'+(zh&&n!==name?'<p class="material-inn">'+E(name)+'</p>':'')+'<p>'+E(ty[zh?5:4])+'</p><span class="doc-label">'+tr(zh,'COA & technical dossier on request','申请 COA 与技术档案')+'</span></div><div class="'+(home?'molecule-bottom':'card-actions')+'">'+A(quote,tr(zh,'Request quote','索取报价'),home?'card-quote':'inquire')+'</div></article>';
}
const fiveGates=zh=>zh?[
['需求与用途','确认 CAS 或盐型、目标市场、项目规模、质量标准和所需文件。明确该物料是原料药、起始原料还是中间体。'],['工艺和现场匹配','根据工艺、隔离要求、批量、设备及交期筛选生产场地，核对实际制造主体、许可与项目适用范围。'],['质量与文件','取得代表性批次 COA、分析方法、杂质谱与稳定性资料；按产品、场地及市场核对 GMP、DMF 或 CEP。'],['样品和放行','协调样品、检测及必要的分析比对；技术确认、审计和质量协议由买方与制造主体按项目完成。'],['商务执行与持续供应','确认合同、批量与交付计划、包装运输、变更通知和批次追溯；评估备选来源。']
]:[
['Requirement definition','Establish the exact material, chemical form, intended use, specification, destination market, scale and document needs. Distinguish an API from a starting material or intermediate before selecting a manufacturing route.'],['Process and site matching','Screen candidate manufacturing sites against process chemistry, containment, equipment, batch size and lead time. Verify the actual manufacturing entity, applicable licenses, and the proposed facility scope.'],['Quality and dossier review','Coordinate a representative batch COA, analytical methods, impurity profile and stability evidence. Verify GMP status, DMF or CEP scope against the particular material, site and destination market.'],['Sample and technical approval','Coordinate evaluation samples and analytical comparability. The buyer and manufacturer establish acceptance criteria, complete required audits and approve the applicable quality agreement before commercial release.'],['Commercial execution and continuity','Agree terms, batch size, packaging, transport, change notification and traceability. Assess alternative sources and procurement continuity; qualification or a commercial commitment is never inferred from a catalog listing.']];
function about(h,zh,n){const p=tr(zh,'About LentoTech','关于兰途科技');const text=zh?'兰途科技立足上海，为国内外制药企业提供原料药、中间体寻源与 CDMO 协同。我们的工作围绕买方真实技术需求展开：以物料身份和应用场景为起点，协调制造场地、质量资料、样品、工艺转移、商务条件及跨境交付。我们不是生产场地的所有者，也不会把合作网络的潜在能力等同于已获批的制造范围。':'LentoTech PharmTech Co., Ltd. is based in Shanghai and coordinates active pharmaceutical ingredient and intermediate sourcing, second-source evaluations and CDMO collaboration with Chinese manufacturers. Our role is to connect a specific buyer requirement with a suitable manufacturing process, site, quality dossier and commercial pathway. We provide a single point of communication across parties; the actual manufacturer, site scope, quality responsibility and contractual terms are established for each project. Our public materials are designed for pharmaceutical procurement, quality assurance, CMC, regulatory affairs and development teams.';
 const scenarios=zh?[['多烯抗真菌原料药','对常规与脂质体用两性霉素 B 的需求进行分流：先确认效价与有关组分、适用药典及制剂工艺，再比较样品和批次文件。'],['吸入制剂原料药','明确目标粒径分布、测量方法、晶型及水分控制；以一致的方法评价微粉化样品，并核对制剂相容性。'],['头孢母核与关键侧链','识别质量等级、下游反应和有关杂质，筛选适用β-内酰胺设施；评估平行来源与交付条件。']]:[['Polyene API second-source evaluation','For conventional or liposomal amphotericin B projects, first establish the dosage-form route, potency basis, relevant congener and impurity requirements. Compare representative analytical results and manufacturer-specific records before choosing a candidate.'],['Micronized inhalation API','Define particle-size distribution, measurement method, solid form and moisture control. Evaluate samples using aligned analytical methods and assess manufacturing reproducibility and formulation compatibility.'],['Cephalosporin nucleus or side-chain continuity','Establish the intermediate identity, downstream transformation and impurity requirements. Screen dedicated β-lactam controls and compare potential parallel sources and commercial delivery conditions.']];
 const main='<main id="main" class="wrap trust-about"><div class="about-intro"><div><h1>'+p+'</h1><p>'+text+'</p>'+A(L(zh,'/contact')+'?topic=Company%20profile',tr(zh,'Request company capability information','申请企业能力资料'),'button')+'</div>'+cap(zh,'lab-illustrative.jpg',tr(zh,'Editorial image of pharmaceutical process equipment','制药工艺设备示意'))+'</div><section><h2>'+tr(zh,'Five gates of technical qualification','五道技术与质量评估关口')+'</h2><ol class="gate-list">'+fiveGates(zh).map(([a,b])=>'<li><h3>'+E(a)+'</h3><p>'+E(b)+'</p></li>').join('')+'</ol></section><section><h2>'+tr(zh,'Representative project pathways','典型项目评估路径')+'</h2><p>'+tr(zh,'These are example evaluation workflows, not completed customer case studies or delivery promises.','以下为典型评估流程，不代表已完成客户案例或交付承诺。')+'</p><div class="scenario-grid">'+scenarios.map(([a,b])=>'<article><h3>'+E(a)+'</h3><p>'+E(b)+'</p></article>').join('')+'</div></section><section><h2>'+tr(zh,'Manufacturing and quality coordination','制造与质量协同')+'</h2><p>'+tr(zh,'Four core technical platforms and '+n+' published material profiles support product identification and early-stage screening. The manufacturing network page describes five partner capability categories and an indicative 100 metric tons per month fermentation capacity reference. Allocation depends on the specific site, material, quality requirements, and confirmed capacity. Regulatory documents are verified independently of production scale.','四大核心技术平台及 '+n+' 个公开物料档案用于产品识别与初步技术筛选。制造网络页展示五类合作制造能力，以及每月 100 吨发酵产能参考值；实际分配取决于具体场地、品种、质量要求及确认产能。注册文件与产能规模分别核对。')+'</p>'+A(L(zh,'/sourcing/cdmo/manufacturing-network/'),tr(zh,'Explore manufacturing network','查看制造网络'))+' · '+A(L(zh,'/products'),tr(zh,'Browse the catalog','浏览物料目录'))+'</section><section><h2>'+tr(zh,'Business contacts','商务联络')+'</h2><div class="scenario-grid"><article><h3>'+tr(zh,'Shanghai operations','上海运营')+'</h3><p>'+tr(zh,'China supply coordination · Mon–Fri 09:00–18:00 (GMT+8)','中国制造协调 · 周一至周五 09:00–18:00（北京时间）')+'</p></article><article><h3>'+tr(zh,'International direct contact','国际直拨联络')+'</h3><p><a href="tel:+12132905118">+1 (213) 290-5118</a><br><a href="mailto:info@lentotech.com">info@lentotech.com</a><br>'+tr(zh,'Technical response target: within 24 business hours.','技术回复目标：24 个工作小时内。')+'</p></article></div><p>'+tr(zh,'For confidential process files, arrange an appropriate disclosure channel and NDA before sending.','如需交换保密工艺资料，请先确定 NDA 及适当的文件传输通道。')+'</p>'+A(L(zh,'/contact'),tr(zh,'Discuss your project','提交项目需求'),'button')+'</section></main>';
 return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,main);
}
function legal(h,zh,path){const privacy=path.endsWith('privacy');const sections=privacy?(zh?[
['收集与用途','网站业务询单会收集您主动提供的姓名、工作邮箱、公司、产品或项目、质量和交付需求。用于技术评估、询价及项目合规沟通。请勿在首次询单或公开查询工具中提交患者信息、敏感个人资料或保密工艺文件。'],['保密与处理范围','询单采用独立的非公开处理通道，并使用安全校验。经人工审核，仅公开产品信息与非识别性需求类别可用于获准的初步调研；客户联系方式、报价、保密项目原文和技术质量文件不进入该任务通道。报价、披露与商务承诺均由人工确认。'],['服务、跨境与第三方','网站托管、安全验证和邮件服务可能按其适用条款处理信息。跨境项目可能需要在合法和必要的范围内传递信息；保密文件应先确定 NDA 和经批准的传输方式。外部链接适用其自身政策。'],['查询、更正与删除','如需查询、更正、限制处理或请求删除已提交信息，请联系 info@lentotech.com。根据适用法律及必要业务记录要求处理。公开查询工具仅查找网站产品资料，不是保密沟通渠道。']
]:[
['Information we collect and why','Business inquiry forms collect the contact and project information you choose to provide, including name, work email, organization, material and specifications. We use it for technical assessment, quotation follow-up and compliance-related project communications. Do not submit patient data, sensitive personal information or confidential manufacturing files in an initial inquiry.'],['Confidentiality and processing boundaries','Inquiries use a non-public intake workflow with submission verification. Following human review, public product identities and broad non-identifying requirement categories may be released for preliminary research. Direct contact information, private project descriptions, quotations and quality documents are excluded from that workflow. Disclosure, quotations and purchasing commitments remain human-controlled.'],['Service providers and cross-border projects','Hosting, security verification and email services may process information under their applicable terms. Cross-border projects may require limited, lawful information exchange. Agree an NDA and suitable transfer channel before sharing confidential documents. Linked external websites have their own practices.'],['Access, correction and deletion','Contact info@lentotech.com to ask about, correct, restrict or request deletion of submitted information, subject to applicable law and necessary business record requirements. The public product navigator searches public website information and is not a confidential communication channel.']
]):(zh?[
['信息适用范围','公开目录、结构图及技术指南仅用于专业商务和技术评估，不构成正式报价、库存、采购承诺、批准资质或医疗建议。'],['项目确认','以实际生产商、生产场地、具体批次、代表性 COA、适用注册资料及最终质量协议和商业合同为准。交付条件、产能和交期须针对项目确认。'],['资料及知识产权','尊重原创内容、来源及相关权利。外部资料适用其来源条款。请勿未经授权披露第三方资料或保密技术。保密项目先约定 NDA。'],['适用规则与联络','具体交易由各方签署合同及适用法律确定。网站条款不替代采购、质量或技术协议。问题请联系 info@lentotech.com。']
]:[
['Scope of information','The public catalog, chemical references and technical guidance support professional business and technical evaluation. They do not constitute a firm quotation, stock confirmation, purchase commitment, regulatory approval or medical advice.'],['Project confirmation','The actual manufacturer, manufacturing site, batch-specific COA, applicable regulatory documentation, quality agreement and commercial contract establish the final scope. Capacity, pricing and delivery must be confirmed for each project.'],['Information and intellectual property','Respect original content, attribution and applicable rights. External materials are subject to their sources’ terms. Do not disclose third-party or confidential technical information without authorization; agree an NDA before confidential exchanges.'],['Applicable obligations and contact','Specific transactions are governed by the parties’ executed agreements and applicable law. These website terms do not replace a quality, purchase or technical agreement. Contact info@lentotech.com with questions.']]);
 return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,'<main id="main" class="wrap trust-legal"><h1>'+tr(zh,privacy?'Privacy policy':'Terms of use',privacy?'隐私政策':'使用条款')+'</h1><p>LentoTech PharmTech Co., Ltd. · '+tr(zh,'Shanghai, China · Updated Dec 28, 2026','中国上海 · 更新于 2026 年 12 月 28 日')+'</p>'+sections.map(([a,b])=>'<section><h2>'+E(a)+'</h2><p>'+E(b)+'</p></section>').join('')+'<p><a href="mailto:info@lentotech.com">info@lentotech.com</a></p></main>');
}
function graph(h,path,record,m,zh){const nodes=[];h=h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(whole,s)=>{try{const v=JSON.parse(s);nodes.push(...(v['@graph']||[v]));return ''}catch{return whole}});if(!nodes.length)return h;
 const unique=new Map();for(const item of nodes){delete item['@context'];const kind=item['@type'];if(kind==='Organization'&&(!item['@id']||item['@id'].endsWith('#organization'))){item.logo={'@type':'ImageObject',url:O+'/brand-logo.svg',width:512,height:512};item.contactPoint={'@type':'ContactPoint',contactType:'technical and sourcing inquiries',email:'info@lentotech.com',telephone:'+1-213-290-5118',availableLanguage:['English','Chinese']};}
 if(kind==='WebPage'&&(path==='/'||path==='/zh/')){
   item.name=h.match(/<title>(.*?)<\/title>/)?.[1].replaceAll('&amp;','&');
   item.description=h.match(/<meta name="description" content="([^"]+)"/)?.[1].replaceAll('&amp;','&');
   item.inLanguage=zh?'zh-CN':'en';
   item.mainEntity={'@id':O+path+'#materials'};
 }
 if(kind==='Article'||kind==='NewsArticle'){if(!item.image||item.image===O+'/'||item.image===O)item.image=O+'/brand-og.png';item.author={'@type':'Organization',name:'LentoTech Regulatory & Supply Intelligence Desk'};item.mainEntityOfPage={'@type':'WebPage','@id':O+path};}
 if(kind==='Product'&&record){item.name=proper(record);if(zh)item.alternateName=cnName(record);else delete item.alternateName;const c=chem(record,m);const cas=record.cas;if(cas&&/^\d{2,7}-\d{2}-\d$/.test(cas)){const entity={'@type':'MolecularEntity','@id':O+path+'#chemical',name:proper(record),identifier:{'@type':'PropertyValue',propertyID:'CAS',value:cas},...(c?.formula?{molecularFormula:c.formula}:{}),...(c?.molecularWeight?{molecularWeight:{'@type':'QuantitativeValue',value:c.molecularWeight,unitText:'g/mol'}}:{}),...(c?.cid?{sameAs:'https://pubchem.ncbi.nlm.nih.gov/compound/'+c.cid}:{})};if(c?.cid){unique.set(entity['@id'],entity);item.additionalProperty=[...(item.additionalProperty||[]),{'@type':'PropertyValue',name:'PubChem CID',value:c.cid}];unique.set(O+path+'#page',{'@type':'WebPage','@id':O+path+'#page',url:O+path,mainEntity:{'@id':item['@id']},about:[{'@id':item['@id']},{'@id':entity['@id']}]})}}}
 const key=item['@id']||(kind==='WebSite'?O+'/#website':String(kind)+':'+(item.url||item.name||''));if(!unique.has(key))unique.set(key,item);else if(kind==='WebSite')unique.set(key,{...unique.get(key),...item,'@id':O+'/#website'});}
 if(path==='/'||path==='/zh/'){for(const [k,v] of unique)if(v['@type']==='WebSite')unique.delete(k);unique.set(O+'/#website',{'@type':'WebSite','@id':O+'/#website',name:'LentoTech',url:O+'/',publisher:{'@id':O+'/#organization'},potentialAction:{'@type':'SearchAction',target:{'@type':'EntryPoint',urlTemplate:O+'/products?q={search_term_string}'},'query-input':'required name=search_term_string'}})}
 return h.replace('</head>','<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[...unique.values()]}).replace(/</g,'\\u003c')+'</script></head>');
}
const headlines={'FDA · Prescription Drug User Fee Amendments':'FDA：处方药用户付费法案相关动态','BioSpace · FDA rejects Camurus, Hansa approval filings over manufacturing issues':'BioSpace：FDA 因制造问题拒绝 Camurus、Hansa 的审批申请','PR Newswire · Asymchem reports pre-approval inspection at Tianjin 3 API plant':'PR Newswire：凯莱英报告天津第三原料药工厂获批前检查动态'};
const newsCN={
 'Innovent Announces NMPA Acceptance of a New Drug Application for Efdamrofusp Alfa (VEGFR/CR1), a First-in-class Bispecific Antibody for nAMD':'信达生物宣布 NMPA 受理 Efdamrofusp Alfa（VEGFR/CR1）用于 nAMD 的新药申请',
 'PR Newswire · Innovent Announces NMPA Acceptance of a New Drug Application for Efdamrofusp Alfa (VEGFR/CR1), a First-in-class Bispecific Antibody for nAMD':'PR Newswire：信达生物宣布 NMPA 受理 Efdamrofusp Alfa（VEGFR/CR1）用于 nAMD 的新药申请',
 'CDER Small Business and Industry Assistance (SBIA) Learn':'FDA CDER 中小企业与产业援助学习资源',
 'Formal Meetings under PDUFA VII and Best Practices for Communication - 12/03/2026':'PDUFA VII 正式会议与沟通实践（2026 年 12 月 3 日）',
 '19 biotechs closed up shop in 2026 despite industry rebound':'BioSpace：尽管行业回暖，2026 年仍有 19 家生物技术企业关停',
 'GSK halts enrollment for 5 ADC trials amid safety review':'GSK 在安全性审查期间暂停 5 项 ADC 试验入组',
 'Most impactful biopharma M&A deals of 2026':'2026 年重要生物医药并购交易回顾',
 'Most impactful biopharma M&amp;A deals of 2026':'2026 年重要生物医药并购交易回顾',
 'BioSpace · Most impactful biopharma M&amp;A deals of 2026':'BioSpace：2026 年重要生物医药并购交易回顾',
 '5 top biopharma investment trends of 2026':'2026 年五大生物医药投资趋势',
 '2026: Rebounding markets, revolutionary treatments and rare disease controversy':'2026 年生物医药回顾：市场复苏、创新疗法与罕见病议题',
 'BioSpace · 2026: Rebounding markets, revolutionary treatments and rare disease controversy':'BioSpace：2026 年生物医药市场及罕见病议题回顾',
 'AstraZeneca scraps volrustomig—once billed as a $5B opportunity—after Phase 3 setbacks':'阿斯利康在 III 期受挫后终止 volrustomig 项目',
 'Prescription Drug User Fee Amendments':'处方药用户付费法案相关动态',
 'Pfizer crafts $250M molecular glue partnership with China’s HitGen':'辉瑞与成都先导达成分子胶合作，潜在交易额 2.5 亿美元',
 'FDA rejects Camurus, Hansa approval filings over manufacturing issues':'FDA 因制造问题拒绝 Camurus、Hansa 的审批申请',
 'Asymchem reports pre-approval inspection at Tianjin 3 API plant':'凯莱英报告天津第三原料药工厂获批前检查动态',
 'Novo continues cuts at Indiana manufacturing site, laying off 31':'诺和诺德继续调整印第安纳州制造基地，裁员 31 人',
 'FDA Rare Disease Framework Initiative Public Meeting - 10/28/2026':'FDA 罕见病框架倡议公开会议（2026 年 10 月 28 日）',
 'Generic Drug User Fee Amendments':'仿制药用户付费法案相关动态',
 'Rare Disease Framework':'罕见病框架',
 'Sunharbo and the Factor XIa Opportunity: A New Category in Stroke Prevention, Not Simply Another Blood Thinner':'Sunharbo 与凝血因子 XIa：卒中预防的新方向',
 'FDA lists a once-weekly insulin approval for pediatric type 2 diabetes':'FDA 公布每周一次胰岛素用于儿童 2 型糖尿病的批准信息',
 'EMA committee recommends six medicines for approval':'EMA 委员会建议批准六种药品',
 'A practical starting point for API manufacturing and CDMO selection':'原料药制造及 CDMO 合作方的评估要点',
 'The FDA approval of asundexian opens a defined add-on role in secondary stroke prevention. This analysis examines the evidence, safety boundaries and commercial questions.':'本文分析 asundexian 在卒中二级预防中的监管证据、安全边界及商业问题。',
 'The FDA&#39;s notable approvals list records its decision for Awiqli on October 23.':'FDA 重要批准名单记录了 10 月 23 日对 Awiqli 的决定。',
 'The October CHMP meeting included positive opinions for medicines across several therapeutic areas. Recommendations are subject to a European Commission decision.':'10 月 CHMP 会议对多个治疗领域药物给出积极意见，最终批准取决于欧盟委员会决定。',
 'Questions to use when discussing process knowledge, quality systems and technology transfer with potential partners.':'与潜在合作伙伴讨论工艺知识、质量体系及技术转移的关键问题。',
 'Quinolone APIs &amp; intermediates':'喹诺酮原料药及中间体',
 'Inhalation APIs &amp; intermediates':'吸入用原料药及中间体',
 'Expanded API &amp; intermediate sourcing':'原料药与中间体扩展寻源',
 'Explore the bilingual technical inquiry scope.':'查看技术询单范围。',
 'Priority APIs':'重点原料药',
 'Regulatory &amp; commercial insight':'法规与商业洞察'
};
function polishLocalized(h,path,zh){
 if(zh){for(const [a,b] of Object.entries(newsCN).sort((x,y)=>y[0].length-x[0].length))h=h.split('>'+a+'<').join('>'+b+'<');h=h.replace(/>(\d+) headlines · /g,'>$1 条新闻 · ').replace(/>关注原料药、生产制造、GMP质量与全球法规进展。原始新闻标题和来源保留英文，便于核验。</g,'>关注原料药、生产制造、GMP 质量与全球法规进展；保留原始信源以便核验。<');}
 else {h=h.replace(/<a[^>]*>中文专业领域<\/a>/g,'');if(path==='/supplier-partners'||path==='/procurement-demand')h=h.replace(/<(span|small|p) class="[^"]*"[^>]*>[\p{Script=Han}\p{L}\sβ-]+<\/\1>/gu,m=>/[\p{Script=Han}]/u.test(m)?'':m);}
 if(path==='/news')h=h.replace(/<h1>Daily pharma news<\/h1>/,'<h1>Regulatory & Pharmaceutical Supply Intelligence</h1><p class="news-intro">Regulatory updates, original publisher briefings and technical purchasing guidance.</p>');
 if(path==='/zh/news')h=h.replace(/<h1>医药监管与供应链洞察<\/h1>/,'<h1>医药监管与供应链情报</h1>');
 if(path==='/products'||path==='/zh/products')h=h.replace('Explore the product catalog.','API & intermediate catalog').replace('探索产品目录。','原料药与中间体目录').replaceAll('Select up to five products','Select up to 10 products').replaceAll('最多五个产品','最多 10 个产品');
 return h;
}

const materialNotes={
 'amphotericin-b':['Compare intended conventional or liposomal drug-product route, potency basis, related polyenes and relevant microbiological requirements. The same CAS does not establish interchangeability between grades.','区分常规与脂质体制剂用途，核对效价基准、相关多烯杂质及适用微生物指标。同一 CAS 不代表不同等级可互换。'],
 'nystatin':['Confirm component profile, potency in IU/mg, water basis and applicable pharmacopoeial grade. A single molecular drawing cannot represent every component of the material.','核对组分谱、IU/mg 效价、水分计算基准和适用药典等级；单一结构式不能代表所有组分。'],
 'caspofungin-acetate':['Confirm acetate form, peptide-related impurity profile, residual solvents, degradation controls and comparability with the downstream sterile product specification.','核对醋酸盐形态、肽类有关杂质、残留溶剂、降解控制及与下游无菌制剂质量标准的可比性。'],
 'micafungin-sodium':['Evaluate sodium form, fermentation-derived impurities, process-related degradants, moisture and stability under the intended handling conditions.','评估钠盐形态、发酵相关杂质、工艺降解物、水分及实际储运条件下的稳定性。'],
 'pneumocandin-b0':['Treat this as a fermentation precursor, not caspofungin API. Evaluate B0 identity, homolog profile, chromatographic purity and downstream conversion suitability.','按发酵前体而非卡泊芬净成品 API 评估，核对 B0 身份、同系物谱、色谱纯度及后续转化适配性。'],
 'fr901379':['Confirm precursor identity, component profile and impurity transfer to subsequent deacylation and semi-synthesis. Define the agreed form and analytical method.','确认母核前体身份、组分谱及对后续脱酰基和半合成的杂质传递；明确约定物料形态及方法。'],
 'rifamycin-o':['Verify the exact rifamycin intermediate, oxidation state, related congeners and downstream reaction requirements; do not substitute an adjacent rifamycin based on family name.','核对具体利福霉素中间体、氧化状态、同系物及下游反应要求，不能依据类别名称互换相邻化合物。'],
 '7-aca':['Determine exact nucleus material, assay and named impurities relevant to the downstream side-chain coupling. Verify actual dedicated β-lactam manufacturing controls.','核对母核身份、含量及影响侧链偶联的指定杂质；核验实际 β-内酰胺专用生产控制。'],
 'cefovecin-sodium':['Verify sodium form, water and assay basis, related substances, storage conditions and the relevant veterinary drug-product market specification.','核对钠盐形态、水分及含量基准、有关物质、储存条件及兽药目标市场适用标准。'],
 'levofloxacin':['Specify anhydrous form or other defined form, optical purity, related substances, assay basis and residual solvents. Confirm equivalence before switching grade.','明确无水形态或其他具体形态、光学纯度、有关物质、含量基准与残留溶剂；切换等级前进行适配性确认。'],
 'budesonide':['Define epimer ratio, solid-state form and measurement method for PSD (D10/D50/D90); evaluate micronization, moisture and intended inhalation formulation performance.','明确差向异构体比例、固态形态及粒径 D10/D50/D90 测定方法；评估微粉化、水分及目标吸入制剂性能。']
};
const procurementQA=[
['Is a CAS number enough to specify a material?','No. Confirm form, grade, intended application and analytical specification.'],
['Does a catalog listing establish stock?','No. Confirm a specific supplier, available batch and delivery terms in a technical inquiry.'],
['Can LentoTech provide a COA?','Request representative manufacturer-specific batch documents through the technical desk.'],
['Does a DMF number prove FDA approval?','No. Verify the holder, scope and applicable authorized reference path.'],
['Does a CEP replace a batch COA?','No. CEP, GMP and batch evidence serve distinct purposes.'],
['How do buyers qualify a second source?','Review site, grade, methods, impurity comparability and regulatory requirements before approval.'],
['How is fermentation output assessed?','Evaluate campaign schedule, recoverable yield, downstream throughput and quality release rather than nominal tank volume.'],
['What matters for inhalation APIs?','Particle-size distribution, measurement method, solid form, moisture and intended drug-product performance.'],
['How are cephalosporin materials qualified?','Confirm exact nucleus or API identity, applicable dedicated manufacturing controls and downstream requirements.'],
['How should a precursor be specified?','Define the downstream reaction, chemical form, grade, impurities and method.'],
['What can be included in a CDMO request?','Process stage, scale, desired deliverables, target market and non-confidential technical constraints.'],
['How are confidential files handled?','Arrange an approved transfer channel and NDA before disclosure.'],
['Are commercial lead times guaranteed?','No. Establish a specific batch, site, quality scope and agreed delivery schedule.'],
['Can suppliers submit a proposal?','Yes, through the separate supplier qualification intake. Buyer and supplier submissions are not public.'],
['What is the public product navigator?','A public catalog and technical route lookup, not a quotation or confidential advice system.']
];

export function appleTrust(h,path,all,m,focus){const zh=path.startsWith('/zh/'),en=zh?path.slice(3):path,t=(a,b)=>tr(zh,a,b),rec=all.get(en),r=rec?{...rec,...(focus.get(en)||{})}:null;
 if(path==='/'||path==='/zh/')h=home(h,zh,all,focus,m,cnName);
 if(en==='/products'){
  h=h.replace(/<article class="(?:catalog-card|featured-molecule)[^"]*"[^>]*>[\s\S]*?<\/article>/g,x=>card(x,zh,all,focus,m,path==='/'||path==='/zh/'));
  if(en==='/products')h=h.replace('<div class="catalog-grid">','<div class="catalog-view-toggle"><button type="button" data-catalog-view="grid" aria-pressed="false">'+t('Grid','卡片')+'</button><button type="button" data-catalog-view="table" aria-pressed="true">'+t('List','列表')+'</button></div><div class="catalog-grid compact-view">');
 }
 if(en==='/products'){
  const secondary=[];
  h=h.replace(/<div class="specialties-crosslink">[\s\S]*?<\/div><p class="eyebrow">[^<]*<\/p>/,'')
     .replace(/<p class="catalog-scope-(?:note|link)">[\s\S]*?<\/p>|<details class="topic-featured"[\s\S]*?<\/details>|<section class="catalog-scope-link fermentation-discovery"[^>]*>(<details>[\s\S]*?<\/details>)/g,(whole,links)=>{
       secondary.push(links||whole);return links?whole.replace(links,''):'';
     })
     .replace(/(<p id="product-count"[^>]*>[^<]*<\/p>)\s*(<div class="catalog-view-toggle">)/,'$2$1')
     .replace('</main>',()=>'<aside class="directory-links">'+secondary.join('')+'</aside></main>');
 }
 if(en==='/about')h=about(h,zh,all.size);
 if(en==='/privacy'||en==='/terms')h=legal(h,zh,en);
 if(en==='/contact'){h=h.replace(/<label class="consent" for="privacy-consent">[\s\S]*?<\/label>/,'<label class="consent" for="privacy-consent"><input id="privacy-consent" type="checkbox" required><span>'+t('I agree to the ','我已阅读并同意 ')+A(L(zh,'/privacy'),t('Privacy policy','隐私政策'))+t(' and authorize contact regarding this inquiry.','，并授权就本次需求与我联系。')+'</span></label>');h=h.replace(/(<textarea id="requirement"[^>]*><\/textarea>)/,'$1<p class="file-note">'+t('Need to share a specification sheet (PDF, XLSX, CSV or DOCX)? Request an agreed secure transfer channel; do not upload confidential files here.','如需提供 PDF、XLSX、CSV 或 DOCX 规格清单，请先联系技术团队确认传输通道；此处不上传保密文件。')+'</p>')}
 if(r){const note=materialNotes[en.split('/').pop()];if(note)h=h.replace('</main>','<section class="impact-note"><h2>'+t('Material-specific evaluation priorities','品种专项技术评估')+'</h2><p>'+E(note[zh?1:0])+'</p></section></main>');if(!zh)h=h.replace(/<p class="product-alias">[^<]*<\/p>/g,'');h=h.replace(/<a class="structure-reference"[^>]*>[\s\S]*?<\/a>/g,'');const c=chem(r,m);if(c?.cid)h=h.replace('</main>','<p class="identity-source">'+t('Reference chemical identifier: ','参考化学标识：')+A('https://pubchem.ncbi.nlm.nih.gov/compound/'+c.cid,'PubChem CID '+c.cid)+'</p></main>');if(r.cas==='717133-25-0')h=h.replaceAll('4-(4-(Dimethylamino)-1-(4-Fluorophenyl)-1-Hydroxybutyl)-3-(Hydroxymethyl)Benzonitrile Hydrochloride Or','Citadiol hydrochloride');}
 if(en==='/services')h=h.replace(/>五类合作工厂与产能对接</g,'>Manufacturing network & capacity<').replace(/>中文 CDMO 服务</g,'>CDMO services in Chinese<');
 if(/^\/news-/.test(en))h=h.replace(/(<h1>[\s\S]*?<\/h1>)/,'$1<p class="editorial-byline">Compiled by LentoTech · Industry intelligence</p>');
 if(zh&&(path==='/zh/'||path==='/zh/news'))for(const [a,b] of Object.entries(headlines))h=h.replaceAll(a,b);
 h=h.replace(/<time datetime="(\d{4}-\d{2}-\d{2})"([^>]*)>[^<]*<\/time>/g,(_m,d,a)=>'<time datetime="'+d+'"'+a+'>'+new Intl.DateTimeFormat(zh?'zh-CN':'en-US',{year:'numeric',month:zh?'long':'short',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'))+'</time>');
 h=h.replace(/<div data-medical-icon="([^"]+)">\s*<\/div>/g,(_m,k)=>'<div class="trust-icon-wrap">'+svgIcon(k)+'</div>').replace(/<h2\b[^>]*>\s*<\/h2>/gi,'').replace(/<kbd[^>]*>⌘K<\/kbd>/g,'').replaceAll('Co., Ltd..','Co., Ltd.').replaceAll('Co., Ltd.。','Co., Ltd. ·').replace(/技术客服技术客服/g,'技术客服');
 h=h.replace(/<meta name="theme-color"[^>]*>/g,'').replace('</head>','<meta name="theme-color" content="#fbfbfd"></head>');
 h=h.replace(/\b(catalogue|enquiries|enquiry|nebulisers|tonnes|licence|programmes)\b/g,x=>({catalogue:'catalog',enquiries:'inquiries',enquiry:'inquiry',nebulisers:'nebulizers',tonnes:'metric tons',licence:'license',programmes:'programs'}[x]));
 h=polishLocalized(h,path,zh);h=buyerTrustMarkup(h,path,all);
 if(r){
   // Do not print identifiers twice when they are already present beside the structure.
   const hero=h.match(/<dl class="spec-table">[\s\S]*?<\/dl>/)?.[0]||'';
   h=h.replace(/(<section class="(?:swiss|lt)-dossier"><h2>[^<]+<\/h2><dl>)([\s\S]*?)(<\/dl>)/,(_,start,rows,end)=>
     start+rows.replace(/<dt>[^<]*<\/dt><dd>([^<]*)<\/dd>/g,(row,value)=>value&&hero.includes('<dd>'+value+'</dd>')?'':row)+end);
 }
 if(!zh)h=h.replace(/(<a data-static-lang="zh"[^>]*>)中文(<\/a>)/g,'$1ZH$2');h=h.replace(/(<nav id="primary-links"[^>]*>[\s\S]*?)(<\/nav>)/,'$1'+A(L(zh,'/contact'),t('Request quote','提交询单'),'mobile-inquiry-link')+'$2');return graph(h,path,r,m,zh).replace(/\bswiss-([a-z-]+)/g,'lt-$1');
}
export function facts(all,focus,m){const rows=[...all].map(([p,r])=>{r={...r,...(focus.get(p)||{})};const ty=focusType(r);return '| '+[proper(r),r.cas||'Form-specific',ty[0],ty[4],'COA and applicable dossier scope reviewed per project',O+p].map(x=>String(x).replaceAll('|','/')).join(' | ')+' |'});return '\n## Material identity and qualification facts\n| Material | CAS | Platform | Technical evaluation focus | Dossier coordination | Canonical URL |\n|---|---|---|---|---|---|\n'+rows.join('\n')+'\n\n## Procurement questions\n'+procurementQA.map(([a,b])=>'### '+a+'\n'+b).join('\n\n')+'\n'}
