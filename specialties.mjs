import {coverageSection,capacityCopy} from "./material-coverage.mjs";
import {mkdir,writeFile} from "node:fs/promises";
import {join} from "node:path";
import {moreMaterials,cnPath,enPath,servicePath} from "./fermentation-discovery.mjs";
// Curated non-confidential sourcing examples and guidance, adapted from the Codex specialty prototype.
const products=[
  [
    "Caspofungin acetate",
    "醋酸卡泊芬净",
    "179463-17-3",
    "API",
    "caspofungin|卡泊芬净"
  ],
  [
    "Micafungin sodium",
    "米卡芬净钠",
    "208538-73-2",
    "API",
    "micafungin|米卡芬净"
  ],
  [
    "Pneumocandin B0",
    "Pneumocandin B0",
    "135575-42-7",
    "INT",
    "pneumocandin"
  ],
  [
    "FR901379",
    "FR901379",
    "144371-88-0",
    "INT",
    "fr-901379"
  ],
  [
    "Amphotericin B",
    "两性霉素 B",
    "1397-89-3",
    "API",
    "amphotericin|两性霉素"
  ],
  [
    "Nystatin",
    "制霉菌素",
    "1400-61-9",
    "API",
    "制霉菌素"
  ],
  [
    "Budesonide",
    "布地奈德",
    "51333-22-3",
    "API",
    ""
  ],
  [
    "Fluticasone propionate",
    "丙酸氟替卡松",
    "80474-14-2",
    "API",
    ""
  ],
  [
    "Formoterol fumarate dihydrate",
    "富马酸福莫特罗二水合物",
    "183814-30-4",
    "API",
    "formoterol|福莫特罗"
  ],
  [
    "Tiotropium bromide monohydrate",
    "一水合噻托溴铵",
    "411207-31-3",
    "API",
    "tiotropium|噻托溴铵"
  ],
  [
    "Ceftriaxone sodium",
    "头孢曲松钠",
    "74578-69-1",
    "API",
    "ceftriaxone|头孢曲松"
  ],
  [
    "Cefotaxime sodium",
    "头孢噻肟钠",
    "64485-93-4",
    "API",
    "cefotaxime|头孢噻肟"
  ],
  [
    "Cefixime",
    "头孢克肟",
    "79350-37-1",
    "API",
    ""
  ],
  [
    "Cefovecin sodium",
    "头孢维星钠",
    "141195-77-9",
    "API",
    "cefovecin|头孢维星"
  ],
  [
    "7-ACA",
    "7-ACA",
    "957-68-6",
    "INT",
    "7-aminocephalosporanic acid|7-氨基头孢烷酸"
  ],
  [
    "7-ADCA",
    "7-ADCA",
    "22252-43-3",
    "INT",
    ""
  ],
  [
    "6-APA",
    "6-APA",
    "551-16-6",
    "INT",
    ""
  ],
  [
    "Echinocandin B nucleus",
    "棘白菌素 B 母核",
    "",
    "INT",
    ""
  ]
];
for(const p of products){const match=moreMaterials.find(x=>x[0]===p[0]);if(match&&!p[2])p[2]=match[2]}
const extraStart=products.length;
products.push(...moreMaterials.map(([name,slug,cas,cid,formula,cn,aliases,kind])=>[name,cn,cas,/intermediate|material \/ intermediate/i.test(kind)?"INT":"API",aliases]));
const extraSlugs=new Map(moreMaterials.map((p,i)=>[extraStart+i,p[1]]));
const topics=[
  [
    "cdmo",
    "Pharmaceutical CDMO",
    "医药 CDMO",
    "API CDMO & technology transfer",
    "原料药 CDMO 与技术转移",
    "LentoTech helps project teams shortlist manufacturing partners for API development, scale-up and technology transfer. Start with a non-confidential brief.",
    "LentoTech 协助项目团队筛选原料药开发、放大和技术转移合作方。首次评估只需提供非保密信息。",
    "What should a CDMO brief include?",
    "如何准备 CDMO 需求？",
    [
      [
        "Development scope",
        "开发范围",
        "Specify the material, current stage and next deliverable. A route assessment, an engineering batch and a commercial supply proposal need different estimates.",
        "说明物料、当前阶段和下一项交付目标。路线评估、工程批与商业供货需要分别估价。"
      ],
      [
        "Transfer package",
        "转移资料",
        "List the specifications, methods and reference materials available for transfer. Share confidential process documents only through an agreed channel.",
        "列明可转移的标准、方法及对照品。保密工艺资料仅通过双方约定的渠道交换。"
      ],
      [
        "Quality responsibilities",
        "质量职责",
        "Identify who owns testing, changes and deviation review. Define quality responsibilities separately from pricing and scheduling.",
        "确定检验、变更与偏差审核的责任方。质量职责与报价、排期分别确认。"
      ]
    ],
    [],
    [
      "FDA · Quality agreements",
      "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/contract-manufacturing-arrangements-drugs-quality-agreements-guidance-industry"
    ],
    [
      1,
      4
    ]
  ],
  [
    "fermentation-apis",
    "Fermentation APIs",
    "发酵原料药",
    "Fermentation & semi-synthetic API and intermediate sourcing",
    "发酵与半合成原料药及中间体寻源",
    "Compare fermentation-derived APIs and intermediates by material identity, assay basis and target market. LentoTech coordinates sourcing and document requests.",
    "按物料身份、含量或效价依据及目标市场比较发酵与半合成产品。LentoTech 负责协调寻源及资料申请。",
    "How do you compare fermentation API quotes?",
    "如何比较发酵产品的报价？",
    [
      [
        "Salt or active moiety",
        "盐型与折算",
        "For caspofungin acetate, confirm whether the requested mass refers to the salt as supplied or an equivalent amount of the active moiety.",
        "询购醋酸卡泊芬净时，先确认数量按盐的实物重量还是按活性部分折算。"
      ],
      [
        "Assay and potency",
        "含量与效价",
        "For a potency-based purchase such as nystatin, specify the agreed units and method. Ask for the assay basis on the example CoA before comparing unit prices.",
        "制霉菌素等按效价采购的品种，应约定单位与方法，比较价格前先从示例 CoA 核对报告依据。"
      ],
      [
        "API or precursor",
        "原料药与前体",
        "State whether you need micafungin sodium or the related intermediate FR901379. Request separate specifications and quotations for each material.",
        "米卡芬净钠与关联中间体 FR901379 分别确认规格、数量与报价，不合并询价口径。"
      ]
    ],
    [
      0,
      1,
      2,
      3,
      4,
      5
    ],
    [
      "FDA · ICH Q7",
      "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients"
    ],
    [
      4,
      0
    ]
  ],
  [
    "inhalation-apis",
    "Inhalation APIs",
    "吸入用原料药",
    "Inhalation API and intermediate sourcing",
    "吸入用原料药与中间体寻源",
    "Request a source assessment for an inhalation API. Identify the dosage form, particle requirements and target market before asking for a comparable quotation.",
    "评估吸入用原料药来源时，先确认目标剂型、粒度要求和市场，再取得可比报价。",
    "What distinguishes an inhalation API request?",
    "吸入用原料药询价需要哪些信息？",
    [
      [
        "Dosage form",
        "剂型与用途",
        "Indicate dry powder inhaler, metered-dose inhaler or nebuliser. For a nebuliser, distinguish a solution from a suspension.",
        "说明是干粉吸入剂、定量吸入气雾剂还是雾化制剂。雾化制剂需区分溶液与混悬液。"
      ],
      [
        "Particle size data",
        "粒度数据",
        "Where relevant, share particle size limits, test method and dispersion conditions. API particle size alone does not establish finished-product aerosol performance.",
        "适用时提供粒度限度、测定方法及分散条件。仅凭原料药粒度无法判定制剂的气溶胶性能。"
      ],
      [
        "Material form",
        "物料形态",
        "Confirm salt, hydration state and any micronisation requirement. A catalogue listing alone does not establish suitability for inhalation use.",
        "核对盐型、水合状态及是否要求微粉化。产品列入目录不能证明其适用于吸入制剂。"
      ]
    ],
    [
      6,
      7,
      8,
      9
    ],
    [
      "EMA · Inhalation and nasal products, Revision 1",
      "https://www.ema.europa.eu/en/scientific-guidelines/pharmaceutical-quality-inhalation-nasal-products"
    ],
    [
      0,
      4
    ]
  ],
  [
    "cephalosporin-apis",
    "Cephalosporin APIs",
    "头孢原料药",
    "Cephalosporin API sourcing",
    "头孢菌素原料药寻源",
    "Discuss cephalosporin APIs for human or veterinary projects. LentoTech coordinates enquiries by salt form, intended use and manufacturing site.",
    "针对人用或兽用头孢项目，LentoTech 按盐型、预期用途和生产场地协调询价。",
    "Which details should an RFQ specify?",
    "询价时需要确认哪些条件？",
    [
      [
        "Intended application",
        "预期用途",
        "Specify human or veterinary use, destination market and intended dosage form. Keep veterinary projects such as cefovecin sodium separate from human product requests.",
        "注明人用或兽用、目标市场与制剂类型。头孢维星钠等兽用项目与人用项目分开评估。"
      ],
      [
        "Material requirements",
        "物料要求",
        "State salt and hydration form, assay basis, pharmacopoeial edition and whether sterile material is required. Confirm these for the specific site.",
        "说明盐型、水合形式、含量依据、药典版本及无菌要求，按实际生产场地核实。"
      ],
      [
        "Site assessment",
        "场地评估",
        "Ask about beta-lactam segregation, cross-contamination controls and evidence covering the proposed manufacturing site. Confirm scope before qualification.",
        "询问 β-内酰胺类生产隔离、交叉污染控制及对应场地证明，准入前核实范围。"
      ]
    ],
    [
      10,
      11,
      12,
      13
    ],
    [
      "FDA · Non-penicillin beta-lactams (draft guidance)",
      "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/non-penicillin-beta-lactam-drugs-cgmp-framework-preventing-cross-contamination-0"
    ],
    [
      4,
      0
    ]
  ],
  [
    "pharmaceutical-intermediates",
    "Intermediates",
    "医药中间体",
    "Pharmaceutical intermediates",
    "医药中间体寻源",
    "Source cephalosporin intermediates such as 7-ACA and 7-ADCA alongside fermentation precursors. Match the exact material to your downstream specification.",
    "围绕 7-ACA、7-ADCA 等头孢中间体及发酵前体开展寻源，根据下游用途核对准确物料与规格。",
    "How do you qualify an intermediate enquiry?",
    "怎样核对中间体需求？",
    [
      [
        "Identity first",
        "物料身份",
        "7-ACA and 7-ADCA are distinct materials. Confirm the exact name or identifier, requested form and agreed release specification before comparing offers.",
        "7-ACA 与 7-ADCA 是不同物料。比价前需核对名称或标识、交付形态与约定放行标准。"
      ],
      [
        "Quality expectations",
        "质量要求",
        "Specify relevant impurities, analytical methods and reporting basis. Confirm the manufacturing stage and quality expectations for the proposed application.",
        "列明关注杂质、分析方法和报告依据，结合用途确认生产阶段及质量要求。"
      ],
      [
        "Sample to supply",
        "样品与供货",
        "Separate the initial sample size from forecast demand. Ask whether samples and future commercial material come from the same proposed site.",
        "区分样品量与后续预计用量，并核实样品和商业批是否来自同一拟供场地。"
      ]
    ],
    [
      14,
      15,
      16,
      2,
      3,
      17
    ],
    [
      "FDA · ICH Q7",
      "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients"
    ],
    [
      3,
      1
    ]
  ]
];
topics.push(...[["cephalosporin-intermediates", "Cephalosporin intermediates", "头孢类药物中间体", "Cephalosporin intermediates sourcing | 7-ACA, GCLE, 7-ADCA & side chains", "头孢类药物中间体寻源 | 母核、GCLE、侧链与高级中间体", "Cephalosporin nuclei, protected cephems, side chains, active esters and advanced intermediates. Request COA and technical specifications.", "覆盖头孢母核、保护型头孢烯、侧链、活性酯及高级中间体，支持质量资料及技术询单。", "Specify the exact intermediate", "明确中间体技术要求", [["Route identity", "路线身份", "Match structure, stereochemistry and protection groups to the proposed route.", "按拟定工艺确认结构、立体化学及保护基。"], ["Qualification", "质量确认", "Confirm impurity limits, assay and beta-lactam manufacturing controls.", "确认杂质限度、含量及β-内酰胺生产控制。"]], [], ["FDA · Beta-lactam cross-contamination", "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/non-penicillin-beta-lactam-drugs-cgmp-framework-preventing-cross-contamination"], [3, 4]], ["quinolone-apis", "Quinolone APIs & intermediates", "喹诺酮类原料药与中间体", "Quinolone API and intermediate sourcing | Ciprofloxacin, Levofloxacin, Moxifloxacin", "喹诺酮原料药及中间体寻源 | 环丙沙星、左氧氟沙星、莫西沙星", "Quinolone and fluoroquinolone APIs, acid nuclei, substituted aromatic starting materials and side chains.", "覆盖喹诺酮及氟喹诺酮原料药、酸母核、取代芳香起始物及侧链。", "Qualify the correct material", "核对物料与质量要求", [["Identity and salt form", "身份与盐型", "Distinguish free acid/base, salt, hydrate and stereochemical form.", "区分游离酸碱、盐型、水合物及立体构型。"], ["Quality comparability", "质量可比性", "Specify assay, isomeric impurities and residual solvents as appropriate.", "明确含量、异构体杂质和残留溶剂。"]], [], ["FDA · ICH Q7", "https://www.fda.gov/regulatory-information/search-fda-guidance-documents/q7a-good-manufacturing-practice-guidance-active-pharmaceutical-ingredients"], [4, 3]], ["priority-apis", "Additional priority APIs", "其他重点原料药及中间体", "Priority pharmaceutical API & intermediate sourcing | Generic and essential medicines", "重点原料药与中间体寻源 | 常用仿制药及基本药物", "Curated procurement watchlist across anti-infectives, cardiovascular, metabolic and other medicines.", "覆盖抗感染、心血管、代谢等常用品种的重点采购清单。", "Build a comparable procurement brief", "建立可比较的采购需求", [["Scope", "范围", "Curated procurement priorities, not a measured search-volume ranking or live stock list.", "重点采购品种范围，不代表搜索量排名或现货。"], ["Quality requirements", "质量要求", "Specify grade, form, target market, documentation and batch requirements.", "明确级别、形态、目标市场及文件要求。"]], [], ["WHO · Model List of Essential Medicines (2025)", "https://www.who.int/publications/i/item/B09474"], [4, 1]]]);
topics[1][10].push(...moreMaterials.map((_,i)=>extraStart+i).filter(i=>!['7-aca','6-apa','cefovecin-sodium'].includes(extraSlugs.get(i))));
const HOST='https://lentotech.com';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json=s=>JSON.stringify(s).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
export const specialtyPath=(slug='',zh=false)=>'/sourcing/'+(zh?'zh/':'')+(slug?slug+'/':'');
const terms=[
 'cdmo|technology transfer|contract manufacturing|process development|manufacturing capacity|production capacity|contract manufacturing|finished dosage forms?|manufacturing partner|manufacturing network|API factory|formulation factory|产能|制剂工厂|原料药工厂|合作工厂|药物工厂|制剂委托|委托加工|技术转移|委托生产|工艺开发|受託製造',
 'ferment(?:ation|ed)|echinocandins?|caspofungin|nystatin|micafungin|amphotericin|rifamycin|rifampicin|rifaximin|anidulafungin|natamycin|pimecrolimus|ascomycin|tacrolimus|dalbavancin|daptomycin|利福霉素|利福平|利福昔明|阿尼芬净|纳他霉素|吡美莫司|子囊霉素|他克莫司|达巴万星|达托霉素|semi[- ]synthetic|发酵|半合成|卡泊芬净|米卡芬净|两性霉素|制霉菌素',
 'inhalation|inhalers?|nebulis(?:er|ation)|nebuliz(?:er|ation)|budesonide|tiotropium|fluticasone|formoterol|吸入|雾化制剂|布地奈德|氟替卡松|噻托溴铵',
 'cephalosporins?|ceftriaxone|cefotaxime|cefixime|cefovecin|7-ACA|7-ADCA|头孢',
 'pharmaceutical intermediates?|API intermediates?|7-ACA|7-ADCA|6-APA|pneumocandin|FR901379|rifamycin [obsv]+|利福霉素|医药中间体|头孢中间体|原料药中间体|发酵前体',
 'cephalosporin intermediates?|cephalosporin nuclei|GCLE|GVNE|7-ACCA|7-AVCA|MAEM|头孢类药物中间体|头孢母核|头孢侧链',
 'quinolones?|fluoroquinolones?|ciprofloxacin|levofloxacin|moxifloxacin|ofloxacin|norfloxacin|喹诺酮|环丙沙星|左氧氟沙星|莫西沙星|氧氟沙星|诺氟沙星',
 'metformin|paracetamol|atorvastatin|omeprazole|amlodipine|losartan|valsartan|二甲双胍|对乙酰氨基酚|阿托伐他汀|奥美拉唑|氨氯地平|缬沙坦'
];
export const specialtyIndex=topics.map((t,i)=>({slug:t[0],name:t[1],zh:t[2],path:specialtyPath(t[0]),pattern:terms[i]}));
export const matchingSpecialties=text=>specialtyIndex.map(x=>({...x,score:[...String(text||'').matchAll(new RegExp(x.pattern,'gi'))].length})).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,2);
export function specialtyRelatedLinks(text,zh=false){
 const matches=matchingSpecialties(text);
 return matches.length?'<aside class="material-insights specialty-related" aria-label="'+(zh?'相关寻源领域':'Related sourcing specialties')+'"><h2>'+(zh?'相关寻源领域':'Related sourcing specialties')+'</h2>'+matches.map(s=>'<a href="'+specialtyPath(s.slug,zh)+'">'+esc(zh?s.zh:s.name)+' ↗</a>').join('')+'</aside>':'';
}
export const specialtyUrls=[false,true].flatMap(zh=>['',...topics.map(t=>t[0])].map(slug=>HOST+specialtyPath(slug,zh)));
export const specialtyGEO=topics.map(t=>'- ['+t[1]+']('+HOST+specialtyPath(t[0])+'): '+t[5]+' · [中文]('+HOST+specialtyPath(t[0],true)+')').join('\n');
const subtitles=[['Development & transfer','研发与技术转移'],['Echinocandins & polyenes','棘白菌素与多烯类'],['DPI, MDI & nebulisers','干粉、气雾与雾化制剂'],['Human & veterinary use','人用与兽用'],['7-ACA, 7-ADCA & precursors','7-ACA、7-ADCA 与前体'],['Nuclei & side chains','母核与侧链'],['APIs & route intermediates','原料药与路线中间体'],['Curated procurement scope','重点采购品种']];
const ctaURL=(slug,zh,kind='quote',product='')=>{
 const q=new URLSearchParams({source:'sourcing-'+(slug||'overview')});
 if(zh)q.set('lang','zh');
 if(product)q.set('product',product);
 if(kind==='docs')q.set('intent','documents');
 if(kind==='cdmo')q.set('topic','CDMO project');
 return '/contact?'+q.toString();
};
const focusSlugs=['caspofungin-acetate','micafungin-sodium','pneumocandin-b0','fr901379','amphotericin-b','nystatin'];
function renderSpecialty(slug,zh,news){
 const t=(en,cn)=>zh?cn:en, lang=zh?'zh-CN':'en',i=zh?1:0,topic=topics.find(x=>x[0]===slug),page=HOST+specialtyPath(slug,zh),title=topic?topic[3+i]:t('API sourcing and pharmaceutical CDMO specialties','原料药及医药中间体寻源与 CDMO');
 const desc=topic?topic[5+i]:t('Explore fermentation, inhalation, cephalosporin and quinolone APIs and intermediates, pharmaceutical CDMO and priority procurement materials.','探索发酵、吸入用、头孢与喹诺酮原料药及中间体、重点采购品种与 CDMO 合作。');
 const primary=t(slug==='cdmo'?'Discuss a CDMO project':'Request a quote',slug==='cdmo'?'发起 CDMO 项目':'产品询价');
 const C=(label,kind='quote',product='',cls='')=>'<a class="'+cls+'" href="'+esc(ctaURL(slug,zh,kind,product))+'">'+esc(label)+'</a>';
 const nav='<header class="sp-header"><div class="sp-wrap sp-header-inner"><a class="sp-logo" href="/" aria-label="LentoTech"><img width="31" height="31" src="/favicon.svg" alt="">Lento<span>Tech</span></a><nav aria-label="'+t('Main navigation','主要导航')+'"><a href="'+specialtyPath('',zh)+'">'+t('Specialties','专业领域')+'</a><a href="/products'+(zh?'?lang=zh':'')+'">'+t('Products','产品目录')+'</a><a href="/news">'+t('Insights','行业资讯')+'</a><a href="/about">'+t('About','关于我们')+'</a><a href="/contact">'+t('Contact','联系')+'</a></nav><div class="sp-header-right"><a href="'+specialtyPath(slug,!zh)+'" hreflang="'+(zh?'en':'zh-CN')+'">'+t('中文','EN')+'</a><a href="/supplier-partners'+(zh?'?lang=zh':'')+'">'+t('For suppliers','供应商入口')+' ↗</a></div></div></header>';
 const grid='<section class="sp-wrap sp-section"><h2>'+t('Explore by specialty','按专业领域探索')+'</h2><div class="sp-sector-grid">'+topics.map((x,n)=>'<a href="'+specialtyPath(x[0],zh)+'"'+(x[0]===slug?' aria-current="page"':'')+'><span class="sp-number">0'+(n+1)+'</span><strong>'+esc(x[1+i])+'</strong><small>'+esc(subtitles[n][i])+'</small><span aria-hidden="true">→</span></a>').join('')+'</div></section>';
 const guides=topic?'<section class="sp-wrap sp-section"><h2>'+esc(topic[7+i])+'</h2><div class="sp-guide-grid">'+topic[9].map(w=>'<article><h3>'+esc(w[i])+'</h3><p>'+esc(w[2+i])+'</p></article>').join('')+'</div><p class="sp-source"><a href="'+esc(topic[11][1])+'">'+t('Reference','参考依据')+' · '+esc(topic[11][0])+' ↗</a></p></section>':'';
 const ids=topic?topic[10]:[0,1,2,3,4,5,6,10,14];
 const materials=ids.length?'<section class="sp-pale"><div class="sp-wrap sp-section"><h2>'+t('Materials to explore','可咨询物料')+'</h2><p class="sp-note">'+t('Selected sourcing examples. Confirm the exact material, grade, availability and supporting documentation for each inquiry.','重点寻源示例。具体物料、级别、供货与资料支持按询单核实。')+'</p><div class="sp-rows">'+ids.map(n=>{const p=products[n],name=p[i],canonical=p[0];const materialSlug=n<6?focusSlugs[n]:extraSlugs.get(n)||moreMaterials.find(x=>x[0]===canonical)?.[1];const href=materialSlug?(zh?cnPath(materialSlug):enPath(materialSlug)):ctaURL(slug,zh,'quote',canonical);return '<article><a class="sp-material" href="'+esc(href)+'"><strong>'+esc(name)+'</strong><small>'+esc(p[2]?'CAS '+p[2]:t('Confirm exact form','核对具体形态'))+'</small></a><span>'+t(p[3]==='INT'?'Intermediate':'API',p[3]==='INT'?'中间体':'原料药')+'</span>'+C(t('Quote','询价'),'quote',canonical,'sp-mini')+C(t('COA / docs','质量资料'),'docs',canonical,'sp-mini')+'</article>'}).join('')+'</div><div class="sp-actions"><a href="/products'+(zh?'?lang=zh':'')+'">'+t('Full product catalogue','全部产品目录')+' ↗</a><a href="/procurement-demand'+(zh?'?lang=zh':'')+'">'+t('Complete sourcing scope','完整寻源范围')+' ↗</a>'+C(t('Request an unlisted material','咨询其他物料'))+'</div></div></section>':'';
 const relevant=topic?news.filter(n=>matchingSpecialties(n.text).some(s=>s.slug===slug)).slice(0,4):[];
 const related=topic?'<section class="sp-wrap sp-section"><h2>'+t('Related industry intelligence','相关产业情报')+'</h2>'+(relevant.length?'<div class="sp-news">'+relevant.map(n=>'<a href="'+esc(n.path)+'"><small>'+esc(n.date)+'</small><strong>'+esc(n.title)+'</strong> ↗</a>').join('')+'</div>':'<p>'+t('Explore published industry news and regulatory updates.','浏览已发布的行业新闻及监管动态。')+'</p>')+'<a href="/news">'+t('All news and insights','全部行业资讯')+' ↗</a></section>':'';
 const deepServices=topic&&['cdmo','fermentation-apis'].includes(slug)?'<section class="sp-wrap sp-section"><h2>'+t('Specialized technical services','专业技术服务')+'</h2><div class="sp-actions"><a href="'+servicePath('manufacturing-network',zh)+'">'+t('Five manufacturing partner profiles & capacity','五类合作工厂与产能对接')+' ↗</a><a href="'+servicePath('fermentation-cdmo',zh)+'">'+t('Fermentation CDMO and scale-up','发酵CDMO与中试放大')+' ↗</a><a href="'+servicePath('api-purification',zh)+'">'+t('API purification and semi-synthesis','原料药精制与半合成')+' ↗</a></div></section>':'';
 // Keep the full search title in metadata, and use the existing specialty name on screen.
 const heading=topic?topic[1+i]:t('Sourcing specialties','寻源领域');
 const hero='<section class="sp-hero'+(!topic?' sp-hero-art':'')+'"><div class="sp-wrap"><a class="sp-crumb" href="'+(topic?specialtyPath('',zh):'/')+'">'+t(topic?'All specialties':'LentoTech home',topic?'全部领域':'LentoTech 首页')+' ↗</a><h1>'+esc(heading)+'</h1><p>'+esc(desc)+'</p><div class="sp-actions">'+C(primary,slug==='cdmo'?'cdmo':'quote','','sp-primary')+C(t('Request documents','申请资料'),'docs','','sp-secondary')+(!topic?'<a href="/#api-panel">'+t('Search all products','搜索全部产品')+' ↗</a>':'')+'</div></div></section>';
 const footer='<footer class="sp-footer"><div class="sp-wrap"><a href="/">LentoTech</a><span>'+t('Enquiries are coordinated by LentoTech.','所有询单由 LentoTech 统一协调。')+'</span><a href="/contact">'+t('Contact','联系我们')+'</a><a href="/supplier-partners">'+t('Supplier portal','供应商入口')+'</a></div></footer>';
 const graph=[{'@type':'WebPage','@id':page+'#page',url:page,name:title,description:desc,inLanguage:lang,isPartOf:{'@type':'WebSite',url:HOST+'/',name:'LentoTech'}},{'@type':'BreadcrumbList',itemListElement:[{name:'LentoTech',item:HOST+'/'},{name:t('Sourcing specialties','寻源领域'),item:HOST+specialtyPath('',zh)},...(topic?[{name:title,item:page}]:[])].map((v,n)=>({'@type':'ListItem',position:n+1,...v}))}];
 if(topic)graph.push({'@type':'Service',serviceType:title,url:page,description:desc,provider:{'@type':'Organization',name:'LentoTech',url:HOST+'/'}});
 const links=[['en',false],['zh-CN',true],['x-default',false]].map(([l,c])=>'<link rel="alternate" hreflang="'+l+'" href="'+HOST+specialtyPath(slug,c)+'">').join('');
 return '<!doctype html><html lang="'+lang+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+' | LentoTech</title><meta name="description" content="'+esc(desc)+'"><link rel="canonical" href="'+page+'">'+links+'<link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/specialty-pages.css"><meta property="og:title" content="'+esc(title)+' | LentoTech"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:url" content="'+page+'"><meta property="og:image" content="'+HOST+'/specialty-crystals.webp"><script type="application/ld+json">'+json({'@context':'https://schema.org','@graph':graph})+'</script></head><body><a class="sp-skip" href="#main">'+t('Skip to content','跳转正文')+'</a>'+nav+'<main id="main">'+hero+(topic?guides+deepServices+materials+coverageSection(slug,zh)+(slug==="cdmo"?'<section class="sp-wrap sp-section"><p class="sp-note">'+esc(t(capacityCopy.en,capacityCopy.zh))+'</p></section>':'')+related+grid:grid+materials)+ '<section class="sp-wrap sp-section sp-end"><h2>'+t('Tell us what your project needs','告诉我们您的项目需求')+'</h2><p>'+t('One private point of contact for a sourcing brief, quality documents or manufacturing project.','采购需求、质量资料及生产项目均通过 LentoTech 私下协调。')+'</p>'+C(primary,slug==='cdmo'?'cdmo':'quote','','sp-primary')+'</section></main>'+footer+'</body></html>';
}
export async function buildSpecialties(dist,news){
 for(const zh of [false,true])for(const slug of ['',...topics.map(t=>t[0])]){
  const dir=join(dist,specialtyPath(slug,zh).slice(1));await mkdir(dir,{recursive:true});await writeFile(join(dir,'index.html'),renderSpecialty(slug,zh,news));
 }
}
