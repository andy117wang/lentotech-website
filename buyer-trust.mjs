/* Buyer qualification and responsibility: public information only. No invented audits, stock, approvals or project history. */
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(zh,a,b)=>zh?b:a;
const p=(zh,url)=>zh?(url==='/'?'/zh/':'/zh'+url):url;
const a=(href,label,cls='')=>'<a href="'+e(href)+'"'+(cls?' class="'+cls+'"':'')+'>'+e(label)+'</a>';
const contact=(zh,query='')=>p(zh,'/contact')+query;
const q7='https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients';
const qa='https://www.fda.gov/regulatory-information/search-fda-guidance-documents/contract-manufacturing-arrangements-drugs-quality-agreements-guidance-industry';
const dmfs='https://www.fda.gov/drugs/forms-submission-requirements/drug-master-files-dmfs';
const cep='https://faq.edqm.eu/pages/viewpage.action?pageId=1377020';
const guidePDF=zh=>'/uploads/public-guides/lentotech-buyer-qualification-'+(zh?'zh':'en')+'.pdf';
const companyPDF=zh=>'/uploads/public-guides/lentotech-company-quality-overview-'+(zh?'zh':'en')+'.pdf';
const companyLink=zh=>a(companyPDF(zh),t(zh,'Company & quality overview (PDF)','下载企业及质量能力概要（PDF）'),'button secondary-profile');
const pdfLink=zh=>a(guidePDF(zh),t(zh,'Buyer qualification checklist (PDF)','下载买方资质核查清单（PDF）'),'button secondary-profile qualification-download');
const evidence=zh=>zh?[
 ['真实生产来源','确认实际生产企业、具体场地、工序及主体责任；按项目向获授权买方质量团队提供核验资料。'],
 ['原厂批次资料','协调原始批次 COA、分析方法及与物料对应的质量文件，核对批号、来源及追溯。'],
 ['样品与技术适配','比较质量等级、杂质谱、分析方法和下游工艺适配性；由买方质量及技术团队决定接受标准。'],
 ['商务与供应连续性','协调书面报价、数量、包装储运、交期和变更通知，确认获批准物料及制造场地后再推进商业供货。']
]:[
 ['Manufacturer and site','Identify the actual manufacturer, physical site and process scope; make evidence available to authorized buyer quality teams as appropriate.'],
 ['Original batch documentation','Coordinate original manufacturer COAs, analytical methods and applicable quality records, with batch identifiers and traceability.'],
 ['Sample and technical fit','Compare grade, impurity profile, analytical methods and downstream requirements; the buyer’s quality and technical teams establish acceptance criteria.'],
 ['Commercial and supply continuity','Coordinate written quote, quantity, packaging, logistics, lead time and change notification against the approved material and manufacturer.']
];
const responsibilities=zh=>zh?[
 ['兰途科技','协调场地筛选、文件、样品和交付。生产商负责放行，买方负责批准。'],
 ['实际制造商','执行 GMP 生产与检验放行，提供真实批次记录、厂址信息与变更通知。'],
 ['买方 QA / RA / CMC','审定质量标准与质量协议，批准供应商及物料，完成注册与商业放行评估。']
]:[
 ['LentoTech','We coordinate site reviews, documents, samples and delivery. Release and approval stay with the manufacturer and buyer.'],
 ['Actual manufacturer','Executes GMP production and batch release, providing authentic COAs, site identity and change control.'],
 ['Buyer QA / RA / CMC','Approves manufacturer, acceptance criteria, quality agreement and regulatory path prior to commercial use.']
];
function evidenceBox(zh,small=false){return '<section class="buyer-evidence '+(small?'buyer-evidence-small':'')+'"><div class="buyer-evidence-head"><h2>'+t(zh,'Evidence before commitment','先核验证据，再进入商务承诺')+'</h2><p>'+t(zh,'Traceable manufacturer and batch records aligned before commercial commitment.','在商务承诺前对齐可追溯的生产来源与原厂批次证据。')+'</p></div><div class="evidence-grid">'+evidence(zh).map(([h,b])=>'<article><h3>'+e(h)+'</h3><p>'+e(b)+'</p></article>').join('')+'</div><div class="evidence-action">'+a(p(zh,'/quality/'),t(zh,'See our qualification workflow','查看质量资质评估流程'),'button')+' '+a(guidePDF(zh),t(zh,'LT-QA-01 checklist (PDF) ›','下载 LT-QA-01 清单（PDF）›'),'quiet-link')+'</div></section>'}
function partnerIntro(zh,cdmo){
 const copy=(en,cn)=>t(zh,en,cn);
 const title=cdmo?copy('CDMO services','CDMO 服务'):copy('Supplier qualification','供应商质量评估');
 const lead=cdmo
  ?copy('We help you choose a site in China for process development, scale-up and technology transfer.','我们根据工艺要求和批量，筛选适合工艺开发、放大和技术转移的国内生产场地。')
  :copy('We check who makes your material, where it is made and which batch records are available for review.','核实生产商、实际生产地址和可供审阅的原厂批次记录。');
 const primary=cdmo
  ?a(contact(zh,'?topic=CDMO%20project'),copy('Discuss a project','洽谈项目'),'button')
  :a(contact(zh,'?topic=Supplier%20search'),copy('Request a review','申请评估'),'button');
 const photo=cdmo
  ?'<img src="/platform-fermentation.webp" width="724" height="543" alt="'+copy('A view through a fermentation vessel sight glass','透过发酵罐视镜观察罐内液体')+'">'
  :'<img src="/sourcing-vials-960.webp" width="960" height="640" alt="'+copy('Glass vials with powder samples','装有粉末样品的玻璃瓶')+'">';
 return `<section class="about-intro">
   <div>
     <h1>${title}</h1>
     <p>${lead}</p>
     <div class="lead-actions">${primary}
       ${a(guidePDF(zh),copy('Buyer checklist (PDF) ↓','核查清单（PDF）↓'),'quiet-link')}
     </div>
   </div>
   <figure class="about-view">${photo}<figcaption>${cdmo?copy('Fermentation vessel · Illustration','发酵罐视镜示意图'):copy('Sample vials · Illustration','样品瓶示意图')}</figcaption></figure>
 </section>`;
}

function qualityPage(h,zh){const stages=zh?[
 ['01','需求界定','明确 CAS、盐型等级、用途、目标市场与规模。'],
 ['02','场地与档案','核对生产主体、GMP 范围、原厂 COA 与杂质谱。'],
 ['03','样品比对','约定关键质量属性、评估样品批次与接收检测。'],
 ['04','注册与协议','核验 DMF/CEP/CDE 引用权限，落实 NDA、审计与质量协议。'],
 ['05','商业交付','技术范围锁定后推进报价、排产、储运与放行责任。']
]:[
 ['01','Scope','Confirm CAS, chemical form, grade, market and batch scale.'],
 ['02','Site & Dossier','Verify legal manufacturer, GMP scope, original COA and impurities.'],
 ['03','Samples','Align critical quality attributes, sample lots and comparability tests.'],
 ['04','Regulatory & QA','Check DMF / CEP / CDE access; complete NDA, audit and quality agreement.'],
 ['05','Commercial','Lock quote, lead time, packaging, logistics and release duties.']
];
const docs=zh?[
 ['制造场地','实际生产商、厂址、生产许可与适用 GMP 检查范围','是否匹配目标品种、工序与市场'],
 ['COA 与标准','原厂批次 COA、批号、含量/效价与有关物质','批次可追溯，方法与标准一致'],
 ['分析与稳定','分析方法（MOA）、杂质谱、代表批次与稳定性数据','满足下游工艺与买方接收标准'],
 ['注册与审计','适用 DMF / CEP / CDE / WC 持有人、引用授权与审计安排','具备明确注册与质量批准路径'],
 ['商务与连续性','工厂确认的数量、交期、MOQ、储运与变更通知机制','书面报价有效，交付计划可执行']
]:[
 ['Manufacturing site','Legal manufacturer, physical address, license and GMP scope','Matches material, process steps and target market'],
 ['COA & specification','Original batch COA, lot ID, assay/potency and related substances','Traceable lot with aligned analytical basis'],
 ['Analytical & stability','MOA, impurity profile, representative lots and stability data','Meets downstream process and buyer specification'],
 ['Regulatory & audit','DMF / CEP / CDE / WC holder, letter of access and audit window','Defined regulatory and quality approval path'],
 ['Supply continuity','Site-confirmed quantity, lead time, MOQ and change control','Executable schedule and written commercial terms']
];
return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,'<main id="main" class="wrap quality-page">'+partnerIntro(zh,false)+'<section class="quality-responsibility"><h2>'+t(zh,'Who is responsible?','各方质量职责')+'</h2><div class="evidence-grid roles">'+responsibilities(zh).map(([x,y])=>'<article><h3>'+e(x)+'</h3><p>'+e(y)+'</p></article>').join('')+'</div></section><section class="quality-sources"><h2>'+t(zh,'Original manufacturer traceability','真实生产来源与批次追溯')+'</h2><p>'+t(zh,'Aligned with ICH Q7 §17: initial screening protects commercial privacy, while authorized buyer QA teams receive full physical site identity, original COAs and traceability records under mutual NDA.','遵循 ICH Q7 第 17 章追溯原则：初筛阶段隔离商业隐私，签署双向 NDA 后向买方授权 QA 团队完整披露实体厂址与原厂批次 COA。')+'</p><p class="ref-links">'+a(q7,'ICH Q7 Chapter 17 ›','quiet-link')+' · '+a(qa,t(zh,'FDA Quality Agreements ›','FDA 质量协议指南 ›'),'quiet-link')+'</p></section><section class="quality-matrix"><h2>'+t(zh,'Documents to review','需要核查哪些文件')+'</h2><div class="table-wrap"><table><thead><tr><th>'+t(zh,'Area','核查领域')+'</th><th>'+t(zh,'Evidence coordinated','核验资料')+'</th><th>'+t(zh,'Acceptance check','放行要点')+'</th></tr></thead><tbody>'+docs.map(row=>'<tr>'+row.map(x=>'<td>'+e(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="matrix-note">'+t(zh,'DMF / CEP status is verified per site, holder and target market.','DMF / CEP 状态均按具体厂址、持有人与目标市场核对。')+' '+a(dmfs,'FDA DMF ›','quiet-link')+' · '+a(cep,'EDQM CEP ›','quiet-link')+'</p></section><section><h2>'+t(zh,'Qualification steps','评估步骤')+'</h2><ol class="quality-gates">'+stages.map(([num,x,y])=>'<li><span class="gate-num">'+e(num)+'</span><h3>'+e(x)+'</h3><p>'+e(y)+'</p></li>').join('')+'</ol></section><section class="quality-end"><h2>'+t(zh,'Request project-specific documentation','按具体项目申请核验文件')+'</h2><p>'+t(zh,'Share your material, grade and destination market to initiate site screening.','提供物料名称、等级与目标法规市场，即可启动场地筛查与原厂文件对接。')+'</p><div class="evidence-action">'+a(p(zh,'/services'),t(zh,'CDMO services ›','CDMO 服务 ›'),'quiet-link')+a(companyPDF(zh),t(zh,'Company & quality overview (PDF) ›','企业及质量概要（PDF）›'),'quiet-link')+a(contact(zh,'?topic=Company%20profile'),t(zh,'Request project documents','申请项目资料'),'button')+a(p(zh,'/sourcing/cdmo/manufacturing-network/'),t(zh,'Manufacturing network ›','合作制造网络 ›'),'quiet-link')+a(p(zh,'/about'),t(zh,'About LentoTech ›','关于兰途科技 ›'),'quiet-link')+'</div></section></main>')}
function servicePage(h,zh){const modules=zh?[
 ['化学合成与关键中间体','路线评估、起始原料与杂质传递控制','核对合成路线风险、反应设备适配及分析方法技术包差距。','/sourcing/pharmaceutical-intermediates/','交付重点'],
 ['发酵与半合成','菌种效价、同系物组分与下游纯化','评估发酵效价与精制放大能力，对接原厂菌种及批次组分数据。','/sourcing/cdmo/fermentation-cdmo/','交付重点'],
 ['工艺开发与技术转移','小试、中试放大与跨厂方法转移','界定技术包清单、设备隔离匹配、方法转移协议与里程碑。','/sourcing/cdmo/','交付重点'],
 ['制剂与成品药协同','口服固体制剂、无菌注射与吸入剂型','匹配合规制剂产线，按项目协调处方适配、稳定性样品与注册资料。','/sourcing/cdmo/manufacturing-network/','交付重点']
]:[
 ['Chemical synthesis & intermediates','Route selection, starting materials and impurity control','Assess route risks, reactor compatibility and analytical package readiness.','/sourcing/pharmaceutical-intermediates/','Deliverables'],
 ['Fermentation & semi-synthesis','Titer, congener profile and downstream purification','Evaluate fermentation yield, DSP separation and semi-synthetic scale-up fit.','/sourcing/cdmo/fermentation-cdmo/','Deliverables'],
 ['Process development & transfer','Lab-to-pilot scale-up and analytical transfer','Define tech-transfer package, equipment fit, method validation and milestones.','/sourcing/cdmo/','Deliverables'],
 ['Finished dosage coordination','Oral solid, sterile injectable and inhalation lines','Match dosage-form lines and coordinate pilot batches, validation and filing data.','/sourcing/cdmo/manufacturing-network/','Deliverables']
];
const phase=zh?[
 ['01','可行性初评','核对工艺路线、批量与候选场地匹配度，明确报价假设。'],
 ['02','转移准备','签署双向 NDA 后移交技术包，对齐分析方法、设备与 EHS。'],
 ['03','中试与确认','推进中试批次、样品比对与杂质控制，输出阶段评估报告。'],
 ['04','商业化放行','实际制造商执行获批工艺放行，买方完成验证与注册准入。']
]:[
 ['01','Feasibility','Match route, scale and candidate sites from a non-confidential brief.'],
 ['02','Transfer Prep','Under mutual NDA, align technical package, methods, equipment and EHS.'],
 ['03','Pilot & Lots','Run pilot batches, analytical comparability and impurity verification.'],
 ['04','Commercial','Manufacturer executes GMP release; buyer completes regulatory filing.']
];
return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,'<main id="main" class="wrap quality-page">'+partnerIntro(zh,true)+'<section><h2>'+t(zh,'Project types','项目类型')+'</h2><p>'+t(zh,'Start with a non-confidential brief. Share process files only after a mutual NDA is in place.','请先提供非保密项目简介，双方签署保密协议后再交换工艺文件。')+'</p><div class="service-evidence-grid">'+modules.map(([n,sub,d,url,label])=>'<article><h3>'+e(n)+'</h3><p class="service-sub">'+e(sub)+'</p><details><summary>'+e(label)+'</summary><p>'+e(d)+'</p></details>'+a(p(zh,url),t(zh,'Explore scope ›','查看技术范围 ›'),'quiet-link')+'</article>').join('')+'</div></section><section><h2>'+t(zh,'Delivery stages','四步交付阶段')+'</h2><ol class="quality-gates">'+phase.map(([num,n,d])=>'<li><span class="gate-num">'+e(num)+'</span><h3>'+e(n)+'</h3><p>'+e(d)+'</p></li>').join('')+'</ol></section><section><h2>'+t(zh,'Who is responsible?','各方职责')+'</h2><div class="evidence-grid roles">'+responsibilities(zh).map(([n,d])=>'<article><h3>'+e(n)+'</h3><p>'+e(d)+'</p></article>').join('')+'</div><p class="matrix-note">'+t(zh,'Dedicated containment and HPAPI capabilities are screened per project brief.','特殊隔离、高活性（HPAPI）及定制单元操作均按具体项目实单核验。')+' '+a(p(zh,'/sourcing/cdmo/manufacturing-network/'),t(zh,'Partner manufacturing network ›','查看合作制造网络 ›'),'quiet-link')+'</p></section><section class="quality-end"><h2>'+t(zh,'Scope a CDMO project','沟通 CDMO 项目需求')+'</h2><p>'+t(zh,'Share stage, target scale, chemistry and destination market for an initial feasibility screen.','提供当前阶段、目标规模、反应类型与目标市场，即可获取初步可行性与场地匹配反馈。')+'</p><div class="evidence-action">'+a(contact(zh,'?topic=CDMO%20project'),t(zh,'Start CDMO inquiry','提交 CDMO 询单'),'button')+a(p(zh,'/quality/'),t(zh,'Supplier qualification ›','供应商评估 ›'),'quiet-link')+a(p(zh,'/insights/'),t(zh,'Technical evaluation guides ›','浏览技术评估指南 ›'),'quiet-link')+'</div></section></main>');
}
const productMatrix={
'pneumocandin-b0':[['Precursor identity and exact form','Confirm B0 identity, homolog composition and agreed intermediate grade; not caspofungin API.','前体身份与形态','确认 B0 身份、同系物组分与中间体等级；非卡泊芬净成品 API。'],['Purity and related components','Chromatographic purity, named congeners, method, representative batch COA and assay basis.','纯度及相关组分','色谱纯度、指定同系物、方法、代表批次 COA 与含量基准。'],['Downstream suitability','Assess peptide modification compatibility, impurity transfer, storage and stability with the receiving process.','下游工艺适配','评价后续肽修饰适配、杂质传递、储运与稳定性。']],
'fr901379':[['Precursor identity and composition','Confirm FR901379 identity, congener profile and agreed intermediate form; not micafungin sodium API.','前体身份及组分','确认 FR901379 身份、同系物谱与约定中间体形态；非米卡芬净钠成品 API。'],['Assay and chromatographic purity','Representative original manufacturer COA, method, chromatograms and named impurities.','含量与色谱纯度','原厂代表批次 COA、分析方法、色谱图及指定杂质。'],['Technical conversion assessment','Assess downstream deacylation and semi-synthesis suitability, impurity carryover and storage conditions.','后续转化评价','评价后续脱酰基及半合成适配、杂质传递与储存条件。']],
'amphotericin-b':[['Conventional vs liposomal use','End-product route and required grade; material identity and lot-specific potency/assay basis','常规或脂质体用途','制剂路线与质量等级；物料身份和批次效价/含量基准'],['Polyene impurity profile','Related polyenes, analytical method and representative chromatograms where available','多烯杂质谱','相关多烯组分、分析方法及适用的代表性色谱数据'],['Handling and microbiology','Storage/light protection, water, applicable microbiological/endotoxin controls driven by intended process','储运与微生物控制','避光与储存、水分、按目标工艺评估微生物及内毒素控制']],
'nystatin':[['Composition and grade','Confirm mixture/constituent profile and applicable pharmacopoeial identity','组分与等级','确认混合物组分谱、适用药典及鉴别'],['Potency basis','IU/mg and dry/as-is basis; method comparison and lot data','效价计算基准','IU/mg、干基或实际基准、方法比对及批次数据'],['Stability and handling','Water, characteristic related components, light and storage conditions','稳定性与储运','水分、相关组分、避光及储存要求']],
'7-aca':[['Nucleus identity','7-ACA identity, assay and downstream coupling route','母核鉴别','7-ACA 身份、含量与下游偶联路线'],['Impurities and conversion','Named impurity profile, analytical method and evidence relevant to downstream processing','杂质与转化','指定杂质、分析方法及下游处理相关证据'],['Site segregation','Actual β-lactam dedicated facility scope and applicable contamination controls','场地隔离','实际 β-内酰胺专用设施及污染控制']],
'rifamycin-o':[['Intermediate identity','Confirm exact compound, oxidation state and applicable grade','中间体身份','明确具体化合物、氧化状态与约定等级'],['Congener and purity','Related rifamycin profile, chromatographic purity, method comparability','同系物与纯度','利福霉素有关组分、色谱纯度及分析方法'],['Downstream compatibility','Reaction route, impurity propagation, storage and handling constraints','下游适配性','后续反应、杂质传递、储运约束']],
'budesonide':[['Solid form and stereochemistry','Defined epimer ratio, solid form and water; material for inhalation or other dosage form','晶型与立体化学','明确差向异构体比例、固态形态及水分；区分吸入或其他剂型'],['Particle size','D10/D50/D90 and PSD measurement method; compare micronization conditions','粒径分布','D10/D50/D90 及测定方法；比较微粉化条件'],['Performance and handling','Residual solvents, moisture and intended formulation compatibility; compare representative lots','性能与储运','残留溶剂、水分及目标制剂适配性，比较代表批次']],
'caspofungin-acetate':[['Exact material form','Acetate form, identity and intended sterile drug-product route','物料形态','醋酸盐形态、身份及无菌制剂路线'],['Peptide purity and degradation','Related peptides, degradants, residual solvents and comparative analytical evidence','肽类纯度与降解','相关肽、降解物、残留溶剂及分析比对证据'],['Batch and stability','Representative COA, handling, retest period, stability and registration scope','批次与稳定性','代表批次 COA、储运、复验期、稳定性及注册范围']],
'micafungin-sodium':[['Exact sodium form','Identity, sodium form and assay basis for intended formulation','钠盐形态','鉴别、钠盐状态及目标制剂含量基准'],['Fermentation/process impurities','Congener/degradant profile and comparative method results','发酵及工艺杂质','组分和降解物谱及方法比对结果'],['Stability and documentation','Water, handling conditions, representative batch COA and applicable registration scope','稳定性与资料','水分、储运条件、代表批次 COA 及适用注册范围']]
};
function productEvidence(h,zh,slug){const rs=productMatrix[slug];if(!rs)return h;const box='<section class="buyer-product-matrix"><h2>'+t(zh,'Product-specific technical evaluation','品种专项技术与质量评估')+'</h2><p>'+t(zh,'Key quality attributes and original-manufacturer documentation aligned by our Shanghai technical desk during supplier screening and second-source qualification.','上海技术团队在供应商筛查与二供认证阶段重点核对的核心质量属性与原厂证据清单。')+'</p><div class="table-wrap"><table><thead><tr><th>'+t(zh,'Quality attribute','质量属性')+'</th><th>'+t(zh,'Evidence coordinated','可协调核验资料')+'</th></tr></thead><tbody>'+rs.map(r=>'<tr><td>'+e(r[zh?2:0])+'</td><td>'+e(r[zh?3:1])+'</td></tr>').join('')+'</tbody></table></div><p class="matrix-note">'+t(zh,'Final acceptance criteria are governed by the buyer’s specification and original manufacturer batch documentation.','最终验收标准以买方适用质量规格及实际制造商原厂批次文件为准。')+' '+a(p(zh,'/quality/'),t(zh,'Qualification & traceability ›','质量与追溯规则 ›'),'quiet-link')+' · '+a(guidePDF(zh),t(zh,'RFQ evidence checklist (PDF) ›','下载询单证据清单（PDF）›'),'quiet-link')+'</p></section>';
return h.replace(/(<section class="(?:swiss|lt)-dossier">)/,box+'$1')}
function network(h,zh){h=h.replaceAll('100 metric metric tons','100 metric tons').replace(/Illustrative inquiry size bands[^<]*\./g,'').replace(/Enquiry scale:([^<]*)/g,'Requested project scale: $1').replace(/\bmulti-tonne\b/g,'multi-metric-ton').replace(/\btonne demand\b/g,'metric-ton demand');
 const section='<section class="sp-wrap quality-network-evidence"><h2>'+t(zh,'Evidence status by manufacturing project','制造项目证据核查状态')+'</h2><p>'+t(zh,'The five profiles are cooperating manufacturing categories. The 100 metric tons/month fermentation figure is a partner-reported network reference, not reserved, validated or released product output. Site credentials, specific product scope, usable campaign capacity, batch release and commercial terms are confirmed per project.','五类为合作制造能力方向。每月 100 吨发酵为合作网络报告的参考产能，不代表预留、验证或已放行的产品产出。场地资质、品种范围、实际排产能力、质量放行及商业条件均按项目核验。')+'</p>'+a(p(zh,'/quality/'),t(zh,'View evidence protocol and buyer checklist','查看资质证据规则及买方清单'),'button')+'</section>';
 h=h.replace('</main>',section+'</main>');return h}
function contactBuyer(h,zh){h=h.replace(/<h1>Start a technical inquiry\.?<\/h1>/,'<h1>Request a quote</h1>').replace(/<h1>提交技术询单。?<\/h1>/,'<h1>提交询价</h1>');
 h=h.replace(/<form id="inquiry-form">[\s\S]*?<\/form>/,form=>{
   const reqMark=' <span class="req" aria-hidden="true">*</span>';
   const rawConsent=form.match(/<label class="consent"[\s\S]*?<\/label>/)?.[0]||'<label class="consent" for="privacy-consent"><input id="privacy-consent" name="consent" value="accepted-v2026-12-29" type="checkbox" required><span data-i18n="consent">'+t(zh,'I agree to contact LentoTech about this request.','我同意就本次需求与兰途科技联系。')+'</span></label>';
   const consentWithName=rawConsent.includes('name="')?rawConsent:rawConsent.replace('type="checkbox"','name="consent" value="accepted-v2026-12-29" type="checkbox"');
   const consent=consentWithName.includes('class="req"')?consentWithName:consentWithName.replace('</label>',' <span class="req" aria-hidden="true">*</span></label>');
   const fileNote=form.match(/<p class="file-note"[\s\S]*?<\/p>/)?.[0]||'';
   const note=form.match(/<p id="lt-intake-pending"[\s\S]*?<\/p>/)?.[0]||'<p id="lt-intake-pending" class="lt-intake-pending" role="status" hidden><span aria-hidden="true"></span> '+t(zh,'Checking online submission availability…','正在检查在线提交服务…')+'</p>';
   const fNote=form.match(/<p class="form-note"[\s\S]*?<\/p>/)?.[0]||'<p class="form-note" id="form-note" role="status"></p>';
   const rawSubmit=form.match(/<button class="button" type="submit">[\s\S]*?<\/button>/)?.[0]||'<button class="button" type="submit"><span>'+t(zh,'Send inquiry','提交询价')+'</span><span>↗</span></button>';
   const submitBtn=rawSubmit.includes('disabled')?rawSubmit:rawSubmit.replace('type="submit"','type="submit" disabled');
   const opt=(v,en,cn)=>'<option value="'+v+'">'+t(zh,en,cn)+'</option>';
   return '<form id="inquiry-form" method="post" action="/api/feedback">'
     +'<fieldset class="rfq-group"><legend>'+t(zh,'01. Material & quality scope','01. 物料与质量文件范围')+'</legend>'
     +'<div class="form-row"><div><label for="inquiry-type" data-i18n="typeLabel">'+t(zh,'Inquiry type','咨询类型')+reqMark+'</label><select id="inquiry-type" name="type" required>'+opt('Product sourcing','Product sourcing','产品采购')+opt('CDMO project','CDMO project','CDMO 项目')+opt('Supplier search','Second-source qualification / supplier search','二供及供应商评估')+opt('Facility visit / Video verification','Schedule factory visit / video verification','预约工厂参观 / 视频核验')+opt('Other','Other','其他')+'</select></div>'
     +'<div><label for="brief-product" data-i18n="briefProduct">'+t(zh,'Product name or CAS (optional)','产品名称或 CAS 号（选填）')+'</label><input id="brief-product" name="product" maxlength="180" autocomplete="off" placeholder="'+t(zh,'e.g. Amphotericin B · 1397-89-3','例如 两性霉素 B · 1397-89-3')+'"></div></div>'
     +'<div class="form-row"><div><label for="brief-quantity" data-i18n="briefQuantity">'+t(zh,'Quantity / unit (optional)','需求数量 / 单位（选填）')+'</label><input id="brief-quantity" name="quantity" maxlength="80" placeholder="'+t(zh,'e.g. 5 kg, 200 kg/yr','例如 5 kg / 年需求 200 kg')+'"></div>'
     +'<div><label for="brief-specification" data-i18n="briefSpec">'+t(zh,'Grade / pharmacopoeia (optional)','质量等级 / 药典标准（选填）')+'</label><input id="brief-specification" name="specification" maxlength="160" placeholder="'+t(zh,'e.g. USP / EP, micronized','例如 USP / EP、微粉化')+'"></div></div>'
     +'<label for="brief-documents" data-i18n="briefDocs">'+t(zh,'Requested quality / regulatory documents (optional)','所需质量与注册文件（选填）')+'</label>'
     +'<input id="brief-documents" name="documents" maxlength="160" placeholder="'+t(zh,'Select below or specify (e.g. COA, GMP, DMF, CEP)','点选下方标签或输入（如 COA、GMP、DMF、CEP）')+'">'
     +'</fieldset>'
     +'<fieldset class="rfq-group"><legend>'+t(zh,'02. Project background & requirements','02. 项目背景与技术要求')+'</legend>'
     +'<div class="form-row"><div><label for="project-stage" data-i18n="briefStage">'+t(zh,'Project stage (optional)','项目阶段（选填）')+'</label><select id="project-stage" name="stage"><option value="">'+t(zh,'Select if applicable','按需选择')+'</option>'+opt('Preclinical','Preclinical','临床前')+opt('Clinical (Phase I–III)','Clinical (Phase I–III)','临床阶段（I–III 期）')+opt('Commercial','Commercial','商业化')+opt('Other / not sure','Other / not sure','其他 / 暂不确定')+'</select></div>'
     +'<div><label for="target-market" data-i18n="briefMarket">'+t(zh,'Target markets (optional)','目标市场（选填）')+'</label><input id="target-market" name="market" maxlength="120" placeholder="'+t(zh,'e.g. US, EU, China','例如 美国、欧盟、中国')+'"></div></div>'
     +'<label for="requirement" data-i18n="detailsLabel">'+t(zh,'Technical notes & timeline','技术说明与时间要求')+reqMark+'</label>'
     +'<textarea id="requirement" name="requirement" rows="4" required maxlength="3000" placeholder="'+t(zh,'Share scale, containment, specifications or timeline. Do not submit confidential material.','请说明批量、隔离级别、质量要求或计划时间。请勿提交保密工艺文件。')+'"></textarea>'+fileNote
     +'</fieldset>'
     +'<fieldset class="rfq-group"><legend>'+t(zh,'03. Contact & compliance','03. 联系人与合规授权')+'</legend>'
     +'<div class="form-row"><div><label for="name" data-i18n="nameLabel">'+t(zh,'Name','姓名')+reqMark+'</label><input id="name" name="name" required maxlength="120" autocomplete="name" placeholder="'+t(zh,'Your name','您的姓名')+'"></div>'
     +'<div><label for="email" data-i18n="emailLabel">'+t(zh,'Work email','工作邮箱')+reqMark+'</label><input id="email" name="email" type="email" required maxlength="254" autocomplete="email" placeholder="name@company.com"></div></div>'
     +'<label for="brief-company" data-i18n="briefCompany">'+t(zh,'Company / organization (optional)','公司 / 机构名称（选填）')+'</label><input id="brief-company" name="company" maxlength="100" autocomplete="organization" placeholder="'+t(zh,'Corporate domain recommended for regulatory access','建议使用企业邮箱以便优先推进资料核验')+'">'
     +consent
     +'</fieldset>'
     +submitBtn+note+fNote+'<noscript><p class="form-note">'+t(zh,'JavaScript is disabled. Please email info@lentotech.com or call +1 (213) 290-5118 (international line).','当前浏览器未启用脚本，请直接发邮件至 info@lentotech.com 或致电国际联络线 +1 (213) 290-5118。')+'</p></noscript></form>';
 });
 h=h.replace(/(<div class="inquiry-copy"><h1>[^<]+<\/h1><p>)[^<]+/, '$1'+t(zh,'Tell us the material, quantity and target market.','请填写所需物料、数量和目标市场。'));
 const next=zh?['提交非保密技术需求：物料、等级、阶段及目标市场','技术窗口核对生产场地、产品范围与可提供的资料','如涉及保密资料，先确定 NDA 与安全交换通道','按项目协调原厂批次文件、样品、技术评估及书面报价']:['Submit a non-confidential brief: material, grade, stage and destination market','Technical desk reviews potential manufacturing site and documentation scope','Arrange NDA and secure document exchange for confidential information','Coordinate original manufacturer documents, evaluation samples and a project-specific written quote'];
 const flow='<section class="wrap what-next"><h2>'+t(zh,'What happens after you submit','提交后如何推进')+'</h2><ol>'+next.map(x=>'<li>'+e(x)+'</li>').join('')+'</ol><p>'+t(zh,'LentoTech is your single business contact. Initial inquiries do not expose buyer or supplier business details publicly; actual manufacturing source and quality evidence are provided to authorized quality teams during qualification.','兰途科技是统一商务对接窗口，初始询单不会公开买卖双方商务信息；在资质审核过程中向获授权的质量团队提供实际制造来源与质量证据。')+'</p>'+a(p(zh,'/quality/'),t(zh,'Qualification and responsibility','资质评估与责任边界'))+'</section>';
 return h.replace(/<section class="collaboration-process[^"]*"[^>]*>[\s\S]*?<\/section>/,flow)}
export function buyerTrustMarkup(h,path,all){const zh=path.startsWith('/zh/'),en=zh?path.slice(3):path;
 if(en==='/quality/'){h=qualityPage(h,zh);const title=t(zh,'Quality & supplier qualification | LentoTech','质量与供应商资质评估 | LentoTech'),desc=t(zh,'Actual manufacturer and batch traceability, quality responsibilities and a buyer qualification checklist.','真实制造商与批次追溯、质量责任及买方资质审核清单。');h=h.replace(/<meta (?:property="og:title"|name="twitter:title") content="[^"]*">/g,m=>m.replace(/content="[^"]*"/,'content="'+e(title)+'"')).replace(/<meta (?:property="og:description"|name="twitter:description") content="[^"]*">/g,m=>m.replace(/content="[^"]*"/,'content="'+e(desc)+'"'));h=h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(m,raw)=>{try{const data=JSON.parse(raw);data['@graph']=(data['@graph']||[data]).filter(x=>x['@type']!=='WebPage');data['@graph'].push({'@type':'WebPage','@id':'https://lentotech.com'+path+'#page',url:'https://lentotech.com'+path,name:title,description:desc,about:{'@id':'https://lentotech.com/#organization'}});return '<script type="application/ld+json">'+JSON.stringify(data).replace(/</g,'\\u003c')+'</script>'}catch{return m}});}
 if(en==='/services')h=servicePage(h,zh);
 if(en==='/contact')h=contactBuyer(h,zh);
 if(en==='/sourcing/cdmo/manufacturing-network/')h=network(h,zh);
 if(en==='/products'){h=h.replace(/<article class="catalog-card[^"]*"[^>]*>[\s\S]*?<\/article>/g,card=>card.includes('/products/dl-vortioxetine-lactate')?card.replace(/<span class="kind">[^<]*<\/span>/,'<span class="kind">'+t(zh,'Form-specific candidate material','特定形态候选物料')+'</span>'):card);h=h.replace(/<option value="(?:Finished Dosage Form|Excipient|Equipment|CDMO Services|Other)">[^<]*<\/option>/g,'');h=h.replace(/(<aside class="directory-links">)/,'$1<p class="catalog-scope-note">'+t(zh,'For formulations, custom synthesis or CDMO projects, ','如需制剂、定制合成或 CDMO 项目，')+a(p(zh,'/services'),t(zh,'explore technical services','查看技术服务'))+t(zh,'.','。')+'</p>');h=h.replace(/(<article class="catalog-card[^>]*data-search="[^"]*cefovecin sodium[^"]*"[^>]*>[\s\S]*?<span class="kind">)[^<]*(<\/span>)/i,'$1'+t(zh,'Veterinary cephalosporin API','兽用头孢原料药')+'$2');}
 if(en==='/products/dl-vortioxetine-lactate')h=h.replace(/(<p class="eyebrow">)[^<]*(<\/p>)/,'$1'+t(zh,'Form-specific candidate material','特定形态候选物料')+'$2');if(en==='/products/cefovecin-sodium')h=h.replace(/(<p class="eyebrow">)[^<]*(<\/p>)/,'$1'+t(zh,'Veterinary cephalosporin API','兽用头孢原料药')+'$2'); if(en==='/products/pneumocandin-b0'||en==='/products/fr901379')h=h.replace(/Request representative batch COA\/MOA, impurity profile, stability and applicable GMP\/DMF\/CEP support\./g,'Request original manufacturer batch COA, agreed intermediate specification, analytical methods, impurity profile and downstream process suitability. Regulatory documentation is assessed per project.');
 if(en.startsWith('/products/')){h=productEvidence(h,zh,en.split('/').pop());h=h.replace(/>Request COA &amp; quote</g,'>Request COA & technical dossier<').replace(/>索取 COA 与报价</g,'>申请 COA 与技术资料<').replace(/>Technical inquiry<(?=\/a>)/g,'>Request commercial quote<').replace(/>提交技术询单<(?=\/a>)/g,'>索取商务报价<')}
 if(en==='/supplier-partners'){h=h.replace(/<form id="inquiry-form">/,'<form id="inquiry-form" method="post" action="/api/feedback">').replace(/(<button\b(?=[^>]*type="submit")(?![^>]*disabled)[^>]*)>/,'$1 disabled>').replace(/<\/form>/,'<noscript><p class="form-note">'+t(zh,'JavaScript is disabled. Please email info@lentotech.com.','当前浏览器未启用脚本，请发邮件至 info@lentotech.com。')+'</p></noscript></form>').replace(/<label class="consent"[^>]*>[\s\S]*?<\/label>/,'<label class="consent" for="privacy-consent"><input id="privacy-consent" name="consent" value="accepted-v2026-12-29" type="checkbox" required><span>'+t(zh,'I agree to the ','我同意 ')+a(p(zh,'/privacy'),t(zh,'Privacy policy','隐私政策'))+t(zh,' and authorize contact regarding my supplier proposal.','，并授权就本次供货方案与我联系。')+' <span class="req" aria-hidden="true">*</span></span></label>')}
 return h.replaceAll('metric metric tons','metric tons').replaceAll('一次可合并询价五个产品','一次可合并询价 10 个产品').replaceAll('最多选择五个产品','最多选择 10 个产品').replaceAll('最多五个产品','最多 10 个产品').replaceAll('up to five products','up to 10 products');
}
