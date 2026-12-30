import {writeFile, mkdir} from 'node:fs/promises';
import {join, dirname} from 'node:path';

const HOST = 'https://lentotech.com';
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// Verified 2026-12-29 against PubChem PUG-REST/SDQ and ClinicalTrials.gov APIv2.
// All records describe R&D evaluation, analytical reference, intermediate synthesis and CDMO scoping only.
const references = [
  {
    id: 'product-73', slug: 'orforglipron', name: 'Orforglipron', zh: '奥氟格列隆',
    code: 'LY3502970', cas: '2212020-52-3', cid: 137319706,
    formula: 'C48H48F2N10O5', mw: '883.0',
    areaEn: 'Metabolic / Obesity & T2D', areaZh: '代谢 / 减重与 2 型糖尿病',
    modalityEn: 'Oral non-peptide GLP-1R agonist', modalityZh: '口服非肽类 GLP-1R 激动剂',
    summaryEn: 'Complex heterocyclic small-molecule GLP-1RA · Chiral & coupling route CDMO',
    summaryZh: '复杂杂环小分子 GLP-1 激动剂 · 手性与偶联路线 CDMO',
    nct: ['NCT06952530', 'NCT05872620'],
    alias: '奥氟格列隆; 奥格列隆; LY3502970; LY-3502970',
    search: 'orforglipron ly3502970 ly-3502970 2212020-52-3 奥氟格列隆 奥格列隆 glp-1 oral metabolic obesity diabetes cdmo'
  },
  {
    id: 'product-74', slug: 'retatrutide', name: 'Retatrutide', zh: '瑞他鲁肽',
    code: 'LY3437943', cas: '2381089-83-2', cid: 171934787,
    formula: 'C221H342N46O68', mw: '4731',
    areaEn: 'Metabolic / Obesity & T2D', areaZh: '代谢 / 减重与 2 型糖尿病',
    modalityEn: 'Triple GIP/GLP-1/GCGR agonist peptide', modalityZh: 'GIP/GLP-1/GCGR 三靶点多肽激动剂',
    summaryEn: '39-AA lipidated triple-agonist peptide · SPPS/LPPS & HPLC purification',
    summaryZh: '39 肽脂肪酸修饰三靶点激动剂 · 固/液相合成与纯化评估',
    nct: ['NCT06859268', 'NCT05929066'],
    alias: '瑞他鲁肽; LY3437943; LY-3437943',
    search: 'retatrutide ly3437943 ly-3437943 2381089-83-2 瑞他鲁肽 gip glp-1 glucagon triple agonist peptide 多肽 obesity metabolic cdmo'
  },
  {
    id: 'product-75', slug: 'survodutide', name: 'Survodutide', zh: '索弗度肽',
    code: 'BI 456906', cas: '2805997-46-8', cid: 171378821,
    formula: 'C192H289N47O61', mw: '4232',
    areaEn: 'Metabolic / MASH & T2D', areaZh: '代谢 / MASH 肝病与 2 型糖尿病',
    modalityEn: 'Dual GLP-1R/GCGR agonist peptide', modalityZh: 'GLP-1R/GCGR 双靶点多肽激动剂',
    summaryEn: '29-AA acylated dual-agonist peptide · Fragment coupling & impurity control',
    summaryZh: '29 肽酰化双靶点激动剂 · 片段偶联与杂质谱控制评估',
    nct: ['NCT06632444', 'NCT07754461'],
    alias: '索弗度肽; BI 456906; BI-456906',
    search: 'survodutide bi456906 bi-456906 2805997-46-8 索弗度肽 glp-1 glucagon gcgr dual agonist peptide 多肽 mash nash obesity diabetes cdmo'
  },
  {
    id: 'product-76', slug: 'cagrilintide', name: 'Cagrilintide', zh: '卡格列肽',
    code: 'AM833', cas: '1415456-99-3', cid: 171397054,
    formula: 'C194H312N54O59S2', mw: '4409',
    areaEn: 'Metabolic / Obesity & T2D', areaZh: '代谢 / 减重与 2 型糖尿病',
    modalityEn: 'Long-acting amylin analogue peptide', modalityZh: '长效胰淀素类似物多肽',
    summaryEn: '37-AA disulfide-bridged lipidated peptide · Oxidation & folding control',
    summaryZh: '37 肽二硫键脂化类似物 · 环化折叠与纯度控制评估',
    nct: ['NCT07253285', 'NCT06065540'],
    alias: '卡格列肽; 卡瑞林肽; AM833; NNC0174-0833',
    search: 'cagrilintide am833 nnc0174-0833 1415456-99-3 卡格列肽 卡瑞林肽 amylin cagrisema peptide 多肽 obesity diabetes cdmo'
  },
  {
    id: 'product-77', slug: 'aleniglipron', name: 'Aleniglipron', zh: '阿莱尼格利隆',
    code: 'GSBR-1290', cas: '2685823-26-9', cid: 164809721,
    formula: 'C49H55FN9O6P', mw: '916.0',
    areaEn: 'Metabolic / Obesity & T2D', areaZh: '代谢 / 减重与 2 型糖尿病',
    modalityEn: 'Oral non-peptide GLP-1R agonist', modalityZh: '口服非肽类 GLP-1R 激动剂',
    summaryEn: 'Phosphine-oxide heterocyclic GLP-1RA · Multi-step RSM & chiral synthesis',
    summaryZh: '含氧化膦杂环小分子 GLP-1 激动剂 · 关键砌块与手性合成',
    nct: ['NCT07654361', 'NCT07654374'],
    alias: '阿莱尼格利隆; GSBR-1290; GSBR1290',
    search: 'aleniglipron gsbr-1290 gsbr1290 2685823-26-9 阿莱尼格利隆 glp-1 oral metabolic obesity diabetes phosphine cdmo'
  },
  {
    id: 'product-78', slug: 'zasocitinib', name: 'Zasocitinib', zh: '泽索昔替尼',
    code: 'TAK-279', cas: '2272904-53-5', cid: 137441492,
    formula: 'C23H24N8O3', mw: '460.5',
    areaEn: 'Immunology / Dermatology', areaZh: '自免 / 银屑病与银屑病关节炎',
    modalityEn: 'Oral selective TYK2 inhibitor', modalityZh: '口服高选择性 TYK2 抑制剂',
    summaryEn: 'Pyrazolopyrimidine TYK2 inhibitor · Chiral cyclobutylamine intermediate fit',
    summaryZh: '吡唑并嘧啶 TYK2 抑制剂 · 手性环丁胺中间体与路线开发',
    nct: ['NCT07286058', 'NCT06973291'],
    alias: '泽索昔替尼; TAK-279; NDI-034858',
    search: 'zasocitinib tak-279 tak279 ndi-034858 2272904-53-5 泽索昔替尼 tyk2 psoriasis immunology autoimmune cdmo'
  },
  {
    id: 'product-79', slug: 'muvalaplin', name: 'Muvalaplin', zh: '莫伐倍林',
    code: 'LY3473329', cas: '2565656-70-2', cid: 155369486,
    formula: 'C42H54N4O6', mw: '710.9',
    areaEn: 'Cardiovascular / Elevated Lp(a)', areaZh: '心血管 / 脂蛋白(a) 升高',
    modalityEn: 'Oral small-molecule Lp(a) inhibitor', modalityZh: '口服小分子 Lp(a) 抑制剂',
    summaryEn: 'Trimeric chiral amino-acid core · Stereoisomer & zwitterion purification',
    summaryZh: '三臂手性氨基酸骨架 · 立体异构体控制与两性离子纯化',
    nct: ['NCT07157774'],
    alias: '莫伐倍林; LY3473329; LY-3473329',
    search: 'muvalaplin ly3473329 ly-3473329 2565656-70-2 莫伐倍林 lp(a) lipoprotein cardiovascular oral cdmo'
  },
  {
    id: 'product-80', slug: 'milvexian', name: 'Milvexian', zh: '密伐西班',
    code: 'BMS-986177', cas: '1802425-99-5', cid: 118277544,
    formula: 'C28H23Cl2F2N9O2', mw: '626.4',
    areaEn: 'Cardiovascular / Thrombosis', areaZh: '心脑血管 / 抗血栓（房颤）',
    modalityEn: 'Oral Factor XIa (FXIa) inhibitor', modalityZh: '口服凝血因子 XIa (FXIa) 抑制剂',
    summaryEn: 'Macrocyclic oral FXIa inhibitor · Ring-closure & chiral pyrazole intermediates',
    summaryZh: '大环口服 FXIa 抑制剂 · 闭环工艺与手性吡唑中间体',
    nct: ['NCT05757869'],
    alias: '密伐西班; 米尔韦生; BMS-986177; JNJ-70033093',
    search: 'milvexian bms-986177 jnj-70033093 1802425-99-5 密伐西班 米尔韦生 fxia factor xia cardiovascular thrombosis macrocycle cdmo'
  },
  {
    id: 'product-81', slug: 'olomorasib', name: 'Olomorasib', zh: '奥洛莫拉西',
    code: 'LY3537982', cas: '2771246-13-8', cid: 156472638,
    formula: 'C25H19ClF2N4O3S', mw: '529.0',
    areaEn: 'Oncology / KRAS G12C Solid Tumors', areaZh: '肿瘤 / KRAS G12C 实体瘤',
    modalityEn: 'Oral KRAS G12C covalent inhibitor', modalityZh: '口服 KRAS G12C 共价抑制剂',
    summaryEn: 'Atropisomeric benzothiophene KRAS G12C · High-potency containment & chiral route',
    summaryZh: '阻转异构苯并噻吩 KRAS G12C 抑制剂 · 高活隔离与手性路线',
    nct: ['NCT06119581', 'NCT06890598'],
    alias: '奥洛莫拉西; LY3537982; LY-3537982',
    search: 'olomorasib ly3537982 ly-3537982 2771246-13-8 2649788-46-3 奥洛莫拉西 kras g12c nsclc oncology covalent cdmo'
  },
  {
    id: 'product-82', slug: 'evenamide', name: 'Evenamide', zh: '依维那胺',
    code: 'NW-3509', cas: '1092977-61-1', cid: 25105689,
    formula: 'C16H26N2O2', mw: '278.39',
    areaEn: 'Central nervous system / Schizophrenia', areaZh: '中枢神经系统 / 难治性精神分裂症',
    modalityEn: 'Oral glutamate release modulator', modalityZh: '口服谷氨酸释放调节剂',
    summaryEn: 'Voltage-gated Na+ channel modulator · Scalable synthesis & salt/impurity control',
    summaryZh: '电压门控钠通道调节剂 · 可放大合成路线与盐型杂质控制',
    nct: ['NCT07184619'],
    alias: '依维那胺; NW-3509; NW3509',
    search: 'evenamide nw-3509 nw3509 1092977-61-1 依维那胺 glutamate cns schizophrenia trs cdmo'
  }
];

// Market decisions refer to the named drug product and indication only.
const decisions = {
  orforglipron: {
    en:'US · FDA approved Foundayo for weight management in eligible adults (Apr 1, 2026) and glycemic control in adults with type 2 diabetes (Dec 11, 2026).',
    zh:'美国 · FDA 批准 Foundayo 用于符合条件的成人体重管理（2026-04-01）及成人 2 型糖尿病血糖控制（2026-12-11）。',
    sources:[
      ['FDA · 2026-04-01','https://www.fda.gov/news-events/press-announcements/fda-approves-first-new-molecular-entity-under-national-priority-voucher-program'],
      ['FDA · 2026-12-11','https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-new-oral-glp-1-treatment-type-2-diabetes-mellitus']
    ]
  },
  cagrilintide: {
    en:'US · FDA approved Glemway, the fixed combination of semaglutide and cagrilintide, for weight management in eligible adults (Dec 17, 2026). This decision does not cover cagrilintide monotherapy.',
    zh:'美国 · FDA 于 2026-12-17 批准司美格鲁肽与 cagrilintide 固定复方 Glemway 用于符合条件的成人体重管理。该决定不涵盖 cagrilintide 单药。',
    sources:[['FDA · 2026-12-17','https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-new-fixed-dose-combination-therapy-weight-reduction-and-long-term-maintenance']]
  },
  zasocitinib: {
    en:'US · Takeda reports FDA acceptance and priority review of the NDA for moderate-to-severe plaque psoriasis. This is a review milestone, not marketing approval.',
    zh:'美国 · 据武田披露，FDA 已受理中重度斑块状银屑病适应证的新药申请并给予优先审评。受理不等于获批。',
    sources:[['Takeda','https://www.takeda.com/newsroom/newsreleases/2026/fda-priority-review-zasocitinib-psoriasis/']]
  }
};
export const reviewDate='2026-12-30';
export const PHASE3_TARGETS=references.map(x=>{
  const decision=decisions[x.slug];
  const peptide=['retatrutide','survodutide','cagrilintide'].includes(x.slug);
  return {...x, peptide, decision,
    kindEn:peptide?'Peptide · R&D':'Small molecule · R&D',
    kindZh:peptide?'多肽 · 研发':'小分子 · 研发',
    noteEn:decision?.en||x.areaEn+' · Study references only. Check individual records for recruitment and location. No marketing status inferred.',
    noteZh:decision?.zh||x.areaZh+' · 仅列研究记录，招募状态及开展地区以各试验登记为准，不据此判断上市状态。'
  };
});
export function evidence(item,zh){
  const links=[...(item.decision?.sources||[]),...item.nct.map(id=>[id,'https://clinicaltrials.gov/study/'+id])];
  return '<p>'+E(zh?item.noteZh:item.noteEn)+'</p><p class="identity-source">'+(zh?'资料截至 ':'As of ')+reviewDate+' · '+links.map(([label,url])=>'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+E(label)+' ↗</a>').join(' · ')+'</p>';
}

export const PHASE3_BY_SLUG = new Map(PHASE3_TARGETS.map(x => [x.slug, x]));
export const PHASE3_SLUGS = new Set(PHASE3_TARGETS.map(x => x.slug));
export const PHASE3_HOME_SLUGS = ['orforglipron', 'retatrutide', 'zasocitinib', 'olomorasib'];

export async function addPhase3Hub({dist, langRoute}) {
  const put = async (f, s) => { await mkdir(dirname(join(dist, f)), {recursive: true}); await writeFile(join(dist, f), s); };
  const date = reviewDate;
  const cards = [
    ['Oral non-peptide GLP-1 & metabolic small molecules', '口服非肽类 GLP-1 与代谢小分子', 'Multi-step heterocyclic assembly, chiral cyclopropyl and phosphine-oxide building blocks, heavy-metal purging and amorphous/salt-form development.', '聚焦多步杂环构建、手性环丙基与氧化膦关键砌块、金属残留清除以及晶型/成盐工艺开发。'],
    ['Synthetic & lipidated peptides (SPPS / LPPS)', '合成与脂肪酸修饰多肽（SPPS / LPPS）', '29–39 AA fragment assembly, C18/C20-diacid conjugation, disulfide cyclization selectivity, Asp/Glu isomer suppression and preparative RP-HPLC.', '聚焦 29–39 肽片段拼接、C18/C20 二酸侧链偶联、二硫键环化、异构体抑制与制备级 HPLC 纯化。'],
    ['Atropisomeric, macrocyclic & covalent oncology APIs', '阻转异构、大环与共价抗肿瘤分子', 'Chiral resolution, macrocyclization throughput, acrylamide warhead stability, palladium removal and OEB containment alignment with vetted Chinese sites.', '聚焦阻转异构拆分、大环闭环收率、共价弹头稳定性、钯残留控制与高活（OEB）分级产线适配。'],
    ['R&D, analytical & Bolar compliance scoping', '研发、分析与专利合规边界', 'All R&D profiles are listed solely for lawful R&D evaluation, analytical reference, starting-material/intermediate synthesis and CDMO feasibility. No commercial stock is implied.', '所有研发分子仅面向合规研发评估、分析参比、起始物料/中间体定制合成及 CDMO 可行性探讨，不构成商业现货承诺。']
  ];
  const faqs = [
    ['Are these R&D molecules stocked as commercial APIs?', 'No. They are research references listed for lawful R&D evaluation, custom intermediate/RSM synthesis, analytical reference and CDMO process-development discussions.', '这些研发品种是否有商业化现货？', '没有。本栏目仅列示后期临床参考靶点，用于合规研发评估、起始物料/中间体定制合成、分析参比与 CDMO 工艺开发讨论。'],
    ['Can LentoTech coordinate custom synthesis of intermediates or regulatory starting materials (RSMs)?', 'Yes. Share the non-confidential structure, CAS number, target route stage, quantity band and market. Our Shanghai technical team screens qualified Chinese R&D and pilot/commercial CDMO partners.', '能否协调三期分子的关键中间体或起始物料（RSM）定制合成？', '可以。提交非保密结构、CAS 号、路线阶段、数量区间与目标市场后，上海技术团队会筛选具备相应设备与质量体系的中国研发及 CDMO 合作方。'],
    ['How are patents and Bolar exemptions handled?', 'Buyers are responsible for confirming patent status and lawful research exemptions in the destination market. LentoTech reviews project scope and NDA boundaries before exchanging confidential technical packages.', '如何处理专利保护与 Bolar 例外合规要求？', '采购方须自行核实目标市场的专利状态与研发豁免边界。兰途科技在交换保密技术资料前，会先确认项目用途、合规边界及 NDA 安排。'],
    ['Which technical documents can be requested during feasibility review?', 'Depending on partner scope, request route proposals, analytical method plans, representative lab-batch COAs, impurity profiles and stability/scale-up timelines under an NDA.', '可行性评估阶段可以申请哪些技术资料？', '视合作方能力而定，可在签署保密协议后申请合成路线建议、分析方法方案、代表性研发批次 COA、杂质谱及放大周期评估。']
  ];

  for (const zh of [false, true]) {
    const t = (en, cn) => zh ? cn : en;
    const p = zh ? '/zh/sourcing/phase-3-pipeline/' : '/sourcing/phase-3-pipeline/';
    const other = zh ? '/sourcing/phase-3-pipeline/' : '/zh/sourcing/phase-3-pipeline/';
    langRoute.set(p, other);
    const title = t('Small molecules, Peptides & CDMO Pipeline | LentoTech', '小分子、多肽与 CDMO 定制合成管线 | 兰途科技 LentoTech');
    const desc = t('Small molecules and peptides for R&D and CDMO evaluation. Compare CAS numbers, clinical records and indication-specific regulatory decisions.', '小分子与多肽研发及 CDMO 项目评估。按 CAS 号核对物料身份、临床研究记录和具体适应证的监管决定。');
    const rowsHtml = PHASE3_TARGETS.map(item => {
      const prodUrl = (zh ? '/zh/products/' : '/products/') + item.slug;
      const rfqUrl = (zh ? '/zh/contact?' : '/contact?') + new URLSearchParams({product: item.name, cas: item.cas, topic: 'CDMO project', source: 'phase3-pipeline', role: 'buy'}).toString();
      return `<tr>
        <td><a href="${E(prodUrl)}"><strong>${E(item.name)}</strong></a><br><small>${E(zh ? item.kindZh : item.kindEn)}</small></td>
        <td class="mono">${E(item.code)}</td>
        <td class="mono"><a href="https://pubchem.ncbi.nlm.nih.gov/compound/${item.cid}" target="_blank" rel="noopener noreferrer">${E(item.cas)}</a></td>
        <td>${E(zh ? item.modalityZh : item.modalityEn)}<br><small>${E(zh ? item.areaZh : item.areaEn)}</small></td>
        <td class="mono">${E(item.formula)}<br><small>${E(item.mw)} g/mol</small></td>
        <td>${evidence(item,zh)}</td>
        <td><a class="quiet-link" href="${E(rfqUrl)}">${t('Feasibility ›', '讨论项目 ›')}</a></td>
      </tr>`;
    }).join('');
    const listSchema = {
      '@type': 'ItemList',
      '@id': HOST + p + '#list',
      name: t('R&D Clinical CDMO Reference Pipeline', '研发 CDMO 参考管线'),
      numberOfItems: PHASE3_TARGETS.length,
      itemListElement: PHASE3_TARGETS.map((item, idx) => ({
        '@type': 'ListItem', position: idx + 1,
        url: HOST + (zh ? '/zh/products/' : '/products/') + item.slug,
        name: item.name
      }))
    };
    const faqSchema = {
      '@type': 'FAQPage',
      '@id': HOST + p + '#faq',
      mainEntity: faqs.map(row => ({'@type': 'Question', name: zh ? row[2] : row[0], acceptedAnswer: {'@type': 'Answer', text: zh ? row[3] : row[1]}}))
    };
    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {'@type': 'CollectionPage', '@id': HOST + p + '#page', url: HOST + p, name: title.split(' | ')[0], description: desc, inLanguage: zh ? 'zh-CN' : 'en', dateModified: date, mainEntity: {'@id': HOST + p + '#list'}},
        listSchema,
        faqSchema,
        {'@type': 'BreadcrumbList', '@id': HOST + p + '#breadcrumbs', itemListElement: [
          {'@type': 'ListItem', position: 1, name: t('Home', '首页'), item: HOST + (zh ? '/zh/' : '/')},
          {'@type': 'ListItem', position: 2, name: t('Sourcing specialties', '寻源领域'), item: HOST + (zh ? '/zh/sourcing/' : '/sourcing/')},
          {'@type': 'ListItem', position: 3, name: t('R&D pipeline', '研发管线'), item: HOST + p}
        ]}
      ]
    };
    const main = `<main id="main" class="wrap quality-page phase3-hub">
      <nav class="crumbs" aria-label="${t('Breadcrumb', '面包屑导航')}"><a href="${zh ? '/zh/' : '/'}">${t('Home', '首页')}</a> / <a href="${zh ? '/zh/sourcing/' : '/sourcing/'}">${t('Specialties', '寻源领域')}</a> / ${t('R&D pipeline', '研发管线')}</nav>
      <p class="eyebrow">${t('RESEARCH & CDMO', '小分子与多肽 CDMO 管线')}</p>
      <h1>${t('Small molecules, peptides & CDMO synthesis pipeline', '小分子、多肽与 CDMO 定制合成管线')}</h1>
      <p>${t('Check identity, market decisions and study records before discussing a project. Listings do not establish stock, supply authorization or patent clearance.','核对分子身份、市场监管决定与研究记录，再讨论项目。收录不代表有现货、具备供货授权或已完成专利自由实施评估。')}</p>
      <div class="lead-actions">
        <a class="lead-link" href="${zh ? '/zh/contact?topic=CDMO+project&source=phase3-pipeline' : '/contact?topic=CDMO+project&source=phase3-pipeline'}">${t('Start a CDMO feasibility brief', '提交 CDMO 可行性评估')}</a>
        <a class="quiet-link" href="${zh ? '/zh/products?vertical=Research' : '/products?vertical=Research'}">${t('Filter in full catalog ›', '在产品目录中筛选 ›')}</a>
      </div>
      <section>
        <h2>${t('Compare 10 research profiles', '10 项研发参考档案')}</h2>
        <p>${t('Identifiers cross-checked against PubChem and ClinicalTrials.gov (Dec 29, 2026). Confirm salt/polymorph state and target-market patent eligibility before project initiation.', '分子标识与临床试验号已于 2026 年 12 月 29 日对照 PubChem 与 ClinicalTrials.gov 核验。立项前请确认具体盐型/晶型及目标市场专利合规状态。')}</p>
        <div class="table-wrap phase3-table-wrap"><table class="phase3-table"><colgroup><col style="width:13%"><col style="width:10%"><col style="width:12%"><col style="width:15%"><col style="width:12%"><col style="width:28%"><col style="width:10%"></colgroup>
          <thead><tr>
            <th>${t('Molecule', '分子名称')}</th>
            <th>${t('Code', '研发代号')}</th>
            <th>${t('CAS (PubChem)', 'CAS 号（PubChem）')}</th>
            <th>${t('Modality & Area', '药物类型与领域')}</th>
            <th>${t('Formula / MW', '分子式 / 分子量')}</th>
            <th>${t('Market decisions & studies', '研发参考')}</th>
            <th>${t('Inquiry', '咨询')}</th>
          </tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table></div>
      </section>
      <section>
        <h2>${t('CDMO process & qualification capabilities', 'CDMO 工艺与质量评估重点')}</h2>
        <div class="service-evidence-grid">${cards.map(c => `<article><h3>${E(zh ? c[1] : c[0])}</h3><p>${E(zh ? c[3] : c[2])}</p></article>`).join('')}</div>
      </section>
      <section>
        <h2>${t('R&D sourcing & CDMO FAQ', '研发定制与 CDMO 常见问题')}</h2>
        <div class="faq-list">${faqs.map(row => `<details class="lt-faq"><summary>${E(zh ? row[2] : row[0])}</summary><p>${E(zh ? row[3] : row[1])}</p></details>`).join('')}</div>
      </section>
      <p class="identity-source">${t('Data references: PubChem (NCBI) and ClinicalTrials.gov APIv2 (checked Dec 29, 2026). Listings do not imply commercial stock, patent licensing, GMP certification or supply rights.', '数据参考：PubChem（NCBI）与 ClinicalTrials.gov APIv2（2026 年 12 月 29 日核验）。本页不代表商业现货、专利授权、GMP 认证或独占供货权。')}</p>
    </main>`;
    const html = `<!doctype html><html lang="${zh ? 'zh-CN' : 'en'}" data-static-locale="${zh ? 'zh' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(title)}</title><meta name="description" content="${E(desc)}"><link rel="canonical" href="${HOST + p}"><meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:url" content="${HOST + p}"><meta property="og:image" content="${HOST}/brand-og.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${E(title)}"><meta name="twitter:description" content="${E(desc)}"><meta name="twitter:image" content="${HOST}/brand-og.png"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head><body><header class="editorial-header"></header>${main}<footer class="editorial-footer"></footer><dialog class="editorial-dialog" id="global-spotlight" aria-label="Search"><form action="${zh ? '/zh/products' : '/products'}"><input id="spotlight-query" name="q" type="search" autocomplete="off"><button type="button" data-spotlight-close aria-label="Close">×</button></form><div data-spotlight-results aria-live="polite"></div></dialog><script defer src="/editorial-shell.js"></script></body></html>`;
    await put(p.slice(1) + 'index.html', html);
  }
  return ['/sourcing/phase-3-pipeline/', '/zh/sourcing/phase-3-pipeline/'];
}
