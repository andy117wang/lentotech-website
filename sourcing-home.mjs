// Build the front page from the same public product records and dated stories as the catalog.
const escape = value => String(value).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

export function home(html, zh, all, focus, molecules, cnName) {
  const t = (en, cn) => zh ? cn : en;
  const local = path => zh ? '/zh' + path : path;
  const link = (path, label, cls='') => `<a class="${cls}" href="${escape(local(path))}">${escape(label)}</a>`;
  const platform = [
    ['fermentation','fermentation-apis','Fermentation & semi-synthesis','发酵与半合成','Polyenes, echinocandins & rifamycins · 100 MT/mo ref.','多烯类、棘白菌素与利福霉素 · 月均 100 吨参考产能'],
    ['cephalosporins','cephalosporin-apis','Cephalosporins','头孢类原料药','Dedicated β-lactam lines, sterile APIs & 7-ACA','β-内酰胺专用隔离产线、无菌原料药与核心母核'],
    ['inhalation','inhalation-apis','Inhalation APIs','吸入用原料药','Micronized PSD (D10/D50/D90) & polymorph control','微粉化粒径分布（D10/D50/D90）与晶型控制'],
    ['quinolones','quinolone-apis','Quinolones','喹诺酮类','Chiral fluoroquinolone APIs & route intermediates','手性氟喹诺酮原料药与关键合成中间体']
  ];
  const materials = [
    ['amphotericin-b',0,'Polyene API · Liposomal & Conventional','多烯类原料药 · 常规/脂质体级'],
    ['caspofungin-acetate',0,'Echinocandin API · Sterile Grade','棘白菌素原料药 · 冻干注射级'],
    ['micafungin-sodium',0,'Echinocandin API · FR901379 Lineage','棘白菌素原料药 · FR901379 体系'],
    ['anidulafungin',0,'Semi-Synthetic Echinocandin API','半合成棘白菌素原料药'],
    ['nystatin',0,'Fermentation Polyene · USP / EP','发酵多烯类 · 药典效价对齐'],
    ['7-aca',1,'Core β-Lactam Nucleus · Commercial MT','头孢核心母核 · 吨级商业供应'],
    ['budesonide',2,'Inhalation Corticosteroid · Micronized','吸入糖皮质激素 · 微粉化控制'],
    ['levofloxacin',3,'Fluoroquinolone API · Oral / Injectable','氟喹诺酮原料药 · 口服/注射级']
  ];
  const rows = materials.map(([slug, family, tagEn, tagZh]) => {
    const path = '/products/' + slug;
    const r = {...all.get(path), ...focus.get(path)};
    if (!r.name || !r.cas) throw Error('Check featured product identity: '+slug);
    const name = zh ? cnName(r) : r.name;
    const source = slug === '7-aca' ? 'cephalosporin-intermediates' : platform[family][1];
    const params = new URLSearchParams({product:r.name, cas:r.cas, role:'buy', source:'sourcing-'+source});
    return `<article class="featured-molecule">
      <div class="mol-title"><h3>${link(path,name)}</h3><span class="mol-sub">${escape(t(tagEn,tagZh))}</span></div>
      <span class="cas">CAS ${escape(r.cas)}</span>
      <div class="molecule-bottom">${link('/contact?'+params,t('Request quote','索取报价'),'card-quote')}</div>
    </article>`;
  }).join('');
  const stories = (html.split('data-buyer-news>')[1] || '').split('</section>')[0];
  const rawStories = (stories.match(/<article\b[^>]*>[\s\S]*?<\/article>/g) || []).map(story => {
    const href = story.match(/<a [^>]*href="([^"]+)"/)?.[1];
    const time = story.match(/<time\b[^>]*>.*?<\/time>/)?.[0];
    const title = story.match(/<h3\b[^>]*>([\s\S]+?)<\/h3>/)?.[1];
    return href && time && title ? {href, time, title} : null;
  }).filter(Boolean);
  const relevant = rawStories.filter(s => /\b(?:FDA|EMA|NMPA|GMP|API|CDMO|manufacturing|inspection|quality|supply|generic|cephalosporin|fermentation|inhalation|drug|pharma)\b/i.test(s.title) && !/\b(?:M&amp;A|M&A|biotechs closed|laid off|laying off|controversy|bispecific|ADC)\b/i.test(s.title));
  const chosenStories = [...relevant, ...rawStories.filter(s => !relevant.includes(s))].slice(0, 3);
  const briefs = chosenStories.map(({href, time, title}) => `<article><a href="${href}">${time}<h3>${title}</h3></a></article>`).join('');
  const pdf = '/uploads/public-guides/lentotech-buyer-qualification-'+t('en','zh')+'.pdf';
  const cdmo = '/contact?topic=CDMO%20project&source=sourcing-cdmo';
  const quickChips = [
    ['/products/amphotericin-b', t('Amphotericin B', '两性霉素 B')],
    ['/products/caspofungin-acetate', t('Caspofungin', '醋酸卡泊芬净')],
    ['/products/7-aca', '7-ACA'],
    ['/products/budesonide', t('Budesonide', '布地奈德')],
    ['/products/levofloxacin', t('Levofloxacin', '左氧氟沙星')],
    ['/contact?topic=Supplier%20search', t('Unlisted CAS Sourcing ›', '目录外 CAS 定制寻源 ›')]
  ];
  const slaSteps = zh ? [
    ['01', '技术界定', '核对化学形态、盐型晶型、药典标准与目标法规市场。'],
    ['02', 'GMP 产线筛查', '在浙、苏、鲁蒙及川渝合规工厂中匹配产能与许可范围。'],
    ['03', 'NDA 与批次档案', '签署双向 NDA 后披露实体厂址，对接原厂 COA、MOA 与 DMF/CEP。'],
    ['04', '样品与持续供货', '协调评估批次、现场审计、质量协议与商业化连续交付。']
  ] : [
    ['01', 'Technical Scope', 'Confirm chemical form, pharmacopoeia, batch scale and target market.'],
    ['02', 'GMP Site Screening', 'Match qualified lines across Zhejiang, Jiangsu, Shandong/Inner Mongolia and Sichuan.'],
    ['03', 'NDA & Batch Dossiers', 'Disclose physical site under NDA with original COA, MOA and DMF/CEP scope.'],
    ['04', 'Samples & Supply', 'Coordinate evaluation lots, audits, quality agreements and commercial continuity.']
  ];
  const faqs = zh ? [
    ['目录外的原料药或中间体可以委托寻源吗？', '可以。公开的 95 项为核心寻源品种；凭准确 CAS 号、等级、数量与目标市场，即可依托中国 GMP 制造网络启动定向寻源。'],
    ['如何保障原厂可追溯性与商业保密？', '遵循 ICH Q7 追溯原则。初筛阶段隔离买卖双方隐私；签署双向 NDA 后向授权 QA 团队完整披露实体厂址与原厂批次 COA。'],
    ['可以协调哪些质量与注册文件？', '按具体产品与厂址范围，协调原厂批次 COA、分析方法（MOA）、杂质谱、稳定性数据及 US DMF、EDQM CEP 或 NMPA CDE 引用支持。'],
    ['支持哪些采购规模与 CDMO 阶段？', '覆盖克级/公斤级研发样品、中试批次、二供验证直至吨级商业化连续供货，以及原料药与制剂技术转移。'],
    ['提交需求后多久响应？', '上海技术专席目标在 24 个工作小时内给出人工技术回复，并推进候选产线与文件清单核对。']
  ] : [
    ['Can LentoTech source APIs or intermediates outside the 95-entry catalog?', 'Yes. Beyond our 95 published specialties, we run targeted custom sourcing across China’s GMP network for any verified CAS, grade, scale and destination market.'],
    ['How are manufacturer traceability and confidentiality handled?', 'Aligned with ICH Q7: initial briefs keep identities private, and authorized QA teams receive direct manufacturer identity and original batch COAs under mutual NDA.'],
    ['Which quality and regulatory documents are available?', 'Per site and product scope: original batch COAs, analytical methods (MOA), impurity profiles, stability data, GMP records and applicable US DMF, EDQM CEP or NMPA CDE access.'],
    ['What batch scales and CDMO stages do you support?', 'Gram-to-kilogram evaluation samples, pilot lots, second-source qualification, multi-metric-ton commercial supply and API/dosage-form technology transfer.'],
    ['What is the response time after submitting an inquiry?', 'Our Shanghai technical desk targets a human response within 24 business hours, followed by candidate-site and dossier screening.']
  ];
  const heroMols = [
    ['amphotericin-b', t('Amphotericin B', '两性霉素 B'), '1397-89-3', 'C47H73NO17', '924.1', '/molecules/5280965.svg', t('Fermentation Polyene API', '发酵多烯原料药')],
    ['caspofungin-acetate', t('Caspofungin acetate', '醋酸卡泊芬净'), '179463-17-3', 'C56H96N10O19', '1213.4', '/molecules/6850808.svg', t('Semi-Synthetic Echinocandin', '半合成棘白菌素')],
    ['budesonide', t('Budesonide', '布地奈德'), '51333-22-3', 'C25H34O6', '430.5', '/molecules/5281004.svg', t('Micronized Inhalation API', '微粉化吸入原料药')],
    ['7-aca', '7-ACA', '957-68-6', 'C10H12N2O5S', '272.28', '/molecules/441328.svg', t('Core β-Lactam Nucleus', '头孢核心母核')]
  ];
  // Fail closed if the hero's curated identity ever diverges from the public catalog.
  for(const [slug,,cas,formula,mw,svg] of heroMols){
    const record={...all.get('/products/'+slug),...focus.get('/products/'+slug)};
    const identity=molecules[cas];
    if(record.cas!==cas||!identity||identity.formula!==formula||String(identity.molecularWeight)!==mw||svg!=='/molecules/'+identity.cid+'.svg')throw Error('Hero molecule identity mismatch: '+slug);
  }
  const m0 = heroMols[0];
  const heroConsole = `<aside class="hero-console" data-hero-console aria-label="${t('Interactive molecular technical preview','交互式分子技术预览')}">
    <div class="hc-top">
      <span class="hc-dot" aria-hidden="true"></span>
      <span class="hc-label">${t('INTERACTIVE MOLECULAR VIEW','交互式分子技术视窗')}</span>
      <span class="hc-zone">SHANGHAI · GMT+8</span>
    </div>
    <div class="hc-tabs" role="tablist" aria-label="${t('Select molecule','切换核心分子')}">${heroMols.map(([slug, label, cas, formula, mw, svg, badge], idx) => {
      const pUrl = local('/products/' + slug);
      const product = {...all.get('/products/'+slug),...focus.get('/products/'+slug)};
      const qUrl = local('/contact') + '?' + new URLSearchParams({product: product.name, cas, role: 'buy'}).toString();
      return `<button type="button" role="tab" id="hc-tab-${slug}" aria-controls="hc-panel" aria-label="${escape(label)}" tabindex="${idx===0?0:-1}" aria-selected="${idx===0?'true':'false'}" data-hero-mol="${slug}" data-name="${escape(label)}" data-cas="${cas}" data-formula="${formula}" data-mw="${mw}" data-svg="${svg}" data-badge="${escape(badge)}" data-href="${escape(pUrl)}" data-quote="${escape(qUrl)}">${escape(slug==='caspofungin-acetate'?t('Caspofungin','卡泊芬净'):label)}</button>`;
    }).join('')}</div>
    <div id="hc-panel" role="tabpanel" aria-labelledby="hc-tab-${m0[0]}"><div class="hc-visual">
      <div class="hc-visual-head"><span class="hc-badge" data-hc-badge>${escape(m0[6])}</span><span class="hc-pill">${t('Documentation on request','按项目核对文件')}</span></div>
      <div class="hc-mol-frame"><img data-hc-img src="${m0[5]}" alt="${escape(m0[1])}" width="320" height="190" decoding="async"><span data-hc-fallback role="status" hidden></span></div>
      <div class="hc-title-row"><strong data-hc-title>${escape(m0[1])}</strong><button type="button" class="hc-cas-btn" data-hc-cas data-copy-val="${m0[2]}" title="${t('Click to copy CAS','点击复制 CAS')}">CAS ${m0[2]}</button></div>
    </div>
    <div class="hc-specs">
      <div><span>${t('FORMULA','分子式')}</span><strong data-hc-formula>${m0[3]}</strong></div>
      <div><span>${t('MOL. WEIGHT','分子量')}</span><strong data-hc-mw>${m0[4]} g/mol</strong></div>
      <div class="hc-spec-dark"><span>${t('ENQUIRY SCALE','询单规模')}</span><strong>g → kg → MT</strong></div>
    </div>
    <div class="hc-foot">
      <a class="quiet-link" data-hc-view href="${escape(local('/products/'+m0[0]))}">${t('View material profile ›','查看物料档案 ›')}</a>
      <a class="hc-quote-pill" data-hc-quote href="${escape(local('/contact?product=Amphotericin+B&cas=1397-89-3&role=buy'))}">${t('Request quote','索取报价')}</a>
    </div>
  </div></aside>`;
  const main = `<main id="main" class="sourcing-home">
    <section class="crystal" id="top" aria-labelledby="portal-title">
      <img class="crystal-art" src="/hero-precision-stage.svg" alt="${t('Ambient precision studio backdrop','极简科研视觉背景')}" width="1650" height="760" fetchpriority="high">
      <div class="wrap hero-stage-grid">
        <div class="hero-copy">
          <p class="hero-kicker">${t('Shanghai · China GMP Supply Chain','中国上海 · 医药供应链与 CDMO 协同')}</p>
          <h1 id="portal-title">${t('China Pharma Sourcing.<br><span class="hero-muted">Traceable to the Source.</span>','中国医药供应链。<br><span class="hero-muted">原厂寻源，质量可溯。</span>')}</h1>
          <p>${t('Connect with Chinese API, intermediate and CDMO manufacturers through a documented qualification path, from original batch records to commercial coordination.','立足上海，协调中国原料药、中间体与 CDMO 工厂，按项目核验生产资质与原厂质量文件，推进样品验证及商业交付。')}</p>
          <div class="lead-actions">${link('/products',t('Explore API catalog','浏览原料药目录'),'lead-link')}${link('/contact?topic=Supplier%20search',t('Custom CAS sourcing ›','目录外定制寻源 ›'))}${link('/services',t('CDMO transfer ›','CDMO 技术转移 ›'))}</div>
        </div>
        ${heroConsole}
      </div>
    </section>
    <section class="trust-ribbon" aria-label="${t('Core supply-chain capabilities','核心供应链指标')}">
      <div class="wrap trust-ribbon-grid">
        <div><strong>${all.size}+</strong><span>${t('Published materials · Unlisted CAS sourcing¹','公开核心品种 · 支持目录外寻源¹')}</span></div>
        <div><strong>04</strong><span>${t('China manufacturing clusters','中国四大核心医药制造产业带')}</span></div>
        <div><strong>ICH Q7</strong><span>${t('Original-site traceability · DMF / CEP²','原厂批次可溯 · 主流药政文件对齐²')}</span></div>
        <div><strong>24h</strong><span>${t('Shanghai response target · business hours','上海技术专席人工响应目标（工作小时）')}</span></div>
      </div>
    </section>
    <section class="wrap lookup" id="api-panel">
      <div><h2>${t('Find a material','极速查找物料')}</h2>
        <p><span data-product-count>${all.size}</span> ${t('catalog entries','项核心目录物料')} · ${link('/contact?topic=Supplier%20search',t('Request any unlisted CAS from China','委托中国全产业链定制寻源'))}</p>
      </div>
      <form class="hero-search-form" action="${local('/products')}" method="get" role="search">
        <label class="sr-only" for="catalog-query">${t('Product name, CAS number or CDMO service','产品名称、CAS 号或 CDMO')}</label>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
        <input type="search" name="q" id="catalog-query" maxlength="160" autocomplete="off" placeholder="${t('Search API name, CAS number, formula or CDMO','输入品名、CAS 号、分子式或 CDMO 需求')}" aria-controls="sourcing-results">
        <button type="submit">${t('Search','搜索')}</button>
      </form>
      <div class="quick-chips" aria-label="${t('Popular searches','高频检索入口')}"><span>${t('Quick access:','热门直达：')}</span>${quickChips.map(([p, label]) => link(p, label, 'quick-chip')).join('')}</div>
      <div class="sourcing-results" id="sourcing-results" aria-live="polite"></div>
    </section>
    <section class="wrap division">
      <div class="section-line"><h2>${t('Specialty sourcing clusters','四大深耕制造领域')}</h2>${link('/sourcing/',t('All specialties ›','查看全部领域 ›'))}</div>
      <div class="disciplines">${platform.map(([file,path,en,cn,desc,detail]) => `<a class="discipline" href="${local('/sourcing/'+path+'/')}"><img src="/platform-${file}-v2.svg" alt="${escape(t(en+' technical schematic',cn+' 技术工艺示意'))}" decoding="async" width="724" height="543"><div><h3>${escape(t(en,cn))} <span aria-hidden="true">›</span></h3><p>${escape(t(desc,detail))}</p></div></a>`).join('')}</div>
      <div class="other-paths">${link('/sourcing/cephalosporin-intermediates/',t('Cephalosporin intermediates ›','头孢中间体 ›'))}${link('/sourcing/pharmaceutical-intermediates/',t('Other key intermediates ›','其他关键中间体 ›'))}${link('/sourcing/cdmo/manufacturing-network/',t('China manufacturing network ›','中国合作制造网络 ›'))}</div>
    </section>
    <section class="wrap division">
      <div class="section-line"><h2>${t('Selected high-demand materials','精选高频核心物料')}</h2>${link('/products',t('Full 95-product catalog ›','浏览全部 95 项产品目录 ›'))}</div>
      <div data-buyer-list class="selection-list">${rows}</div>
    </section>
    <section class="obsidian-cdmo">
      <div class="wrap">
        <div class="obsidian-head">
          <div>
            <p class="obsidian-kicker">${t('Execution Workflow','项目落地流程')}</p>
            <h2>${t('From technical brief to commercial batch.','从技术简报到商业化批次交付。')}</h2>
            <p>${t('Share material, grade, scale and target market. Manufacturing identity and batch records follow mutual NDA.','提交物料、等级、规模与目标市场；签署双向 NDA 后披露实体厂址与原厂批次档案。')}</p>
          </div>
          <div class="lead-actions">${link(cdmo,t('Discuss a CDMO project','提交 CDMO 需求'),'lead-link')}${link('/sourcing/cdmo/manufacturing-network/',t('Manufacturing network ›','合作制造网络 ›'),'obsidian-link')}${link('/supplier-partners',t('Manufacturer intake ›','工厂入网合作 ›'),'obsidian-link')}</div>
        </div>
        <ol class="sla-grid">${slaSteps.map(([num,title,body]) => `<li><span class="sla-num">${num}</span><h3>${escape(title)}</h3><p>${escape(body)}</p></li>`).join('')}</ol>
      </div>
    </section>
    <section class="qualification"><div class="wrap">
      <div>
        <p class="hero-kicker">${t('LT-QA-01 Protocol','LT-QA-01 核查标准')}</p>
        <h2>${t('Evidence before commitment.','先核验证据，再进入商务承诺。')}</h2>
        <p>${t('A practical checklist for QA, CMC and procurement teams to verify manufacturer origin, original batch COAs and DMF/CEP readiness.','供 QA、CMC 与采购团队在商务承诺前核对原厂身份、批次 COA 与 DMF/CEP 支持范围的实用清单。')}</p>
        <div class="lead-actions"><a class="lead-link" href="${pdf}">${t('Open checklist (PDF)','下载核查清单（PDF）')}</a>${link('/quality/',t('Quality governance ›','查看质量与追溯体系 ›'))}</div>
      </div>
      <a class="paper" href="${pdf}"><img src="/qa-${t('en','zh')}.png" alt="${t('Preview of the buyer qualification checklist','采购方资质核查清单预览')}" width="636" height="900" decoding="async"></a>
    </div></section>
    <section class="wrap division reports">
      <div class="section-line"><h2>${t('Technical guides & supply intelligence','技术采购指南与供应链情报')}</h2>${link('/news',t('All intelligence ›','全部行业情报 ›'))}</div>
      <div class="briefs"><div class="reading"><p>${t('Original procurement guides','兰途原创采购与合规指南')}</p>
        <h3>${link('/insights/second-source-api-qualification/',t('How to assess a second source for an API from China','如何系统评估中国原料药第二供应商'))}</h3>
        <div class="guide-sublinks">${link('/insights/fermentation-api-supply-chain/',t('Fermentation API qualification ›','发酵类原料药评估 ›'))}${link('/insights/inhalation-api-micronization/',t('Inhalation micronization ›','吸入 API 微粉化 ›'))}${link('/insights/cephalosporin-sterile-api-supply-chain/',t('Cephalosporin sterile supply ›','头孢无菌供应链 ›'))}</div>
        ${link('/insights/',t('All technical guides ›','查看全部技术指南 ›'))}</div>
        <div data-buyer-news>${briefs}</div></div>
    </section>
    <section class="wrap division home-faq">
      <div class="section-line"><h2>${t('Sourcing & compliance FAQ','跨国采购与合规常见问题')}</h2>${link('/contact',t('Ask our Shanghai desk ›','咨询上海技术专席 ›'))}</div>
      <div class="faq-list">${faqs.map(([q,a],i) => `<details class="lt-faq"${i===0?' open':''}><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}</div>
    </section>
    <section class="wrap apple-footnotes" aria-label="${t('Qualification notes','合规与项目核验注释')}">
      <ol>
        <li>${t('Catalog entries reflect core specialties; unlisted APIs, intermediates and CDMO routes are sourced across China upon technical brief.', '公开目录为核心寻源范围；目录外原料药、中间体与 CDMO 工艺凭技术简报定向寻源。')}</li>
        <li>${t('Physical site identity, GMP scope, batch COA, DMF/CEP authorization and commercial terms are confirmed per project.', '实际厂址、GMP 范围、批次 COA、DMF/CEP 引用授权及商业条款均按具体项目核验确认。')}</li>
      </ol>
    </section></main>`;
  const title = escape(t('China API & Intermediate Sourcing & CDMO Hub | LentoTech','中国原料药与中间体供应链及 CDMO 枢纽 | 兰途科技 LentoTech'));
  const desc = escape(t('Headquartered in Shanghai, LentoTech integrates China’s GMP manufacturing clusters for 95+ core APIs, unlisted custom sourcing, regulatory dossiers (CoA/DMF/CEP) and CDMO transfer.','立足上海，整合中国核心 GMP 原料药与 CDMO 制造集群。覆盖 95+ 核心目录分子与全产业链定制寻源，协同样品评估、CoA/DMF/CEP 质量文件与商业化稳定交付。'));
  // Include specialty profiles in exact-match search, even if the lazy intent file is offline.
  html = html.replace(/(<script type="application\/json" id="sourcing-index">)([\s\S]*?)(<\/script>)/,(_,open,raw,close)=>{
    const entries = new Map(JSON.parse(raw).map(x => [x.path,x]));
    const index = [...all].map(([path,record]) => {
      const r = {...record,...focus.get(path)};
      const old = entries.get(path) || {};
      const name = r.name;
      return {...old, path, name, cas:r.cas||'', zh:cnName(r),
        alias:[old.alias,record.alias,r.zh,record.name].filter(Boolean).join(';'),
        formula:r.formula||molecules[r.cas]?.formula||old.formula||'',
        category:old.category||r.kind||r.category||''};
    });
    return open+JSON.stringify(index).replace(/</g,'\\u003c')+close;
  });
  const list = {'@type':'ItemList','@id':'https://lentotech.com'+local('/')+'#materials',
    name:t('Selected materials','精选物料'),itemListElement:materials.map(([slug],i)=>{
      const path='/products/'+slug;
      const r={...all.get(path),...focus.get(path)};
      return {'@type':'ListItem',position:i+1,url:'https://lentotech.com'+local(path),name:zh?cnName(r):r.name};
    })};
  const faqSchema = {'@type':'FAQPage','@id':'https://lentotech.com'+local('/')+'#faq',
    mainEntity:faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
  const serviceSchema = {'@type':'Service','@id':'https://lentotech.com'+local('/')+'#service',
    name:t('China Pharmaceutical API Sourcing & CDMO Coordination','中国医药原料药寻源与 CDMO 协调服务'),
    provider:{'@id':'https://lentotech.com/#organization'},
    areaServed:'Worldwide',
    serviceType:['API sourcing','Custom pharmaceutical intermediate sourcing','Second-source API qualification','CDMO partner matching and technology transfer','Regulatory dossier coordination (CoA, MOA, US DMF, CEP, NMPA CDE)']};
  html=html.replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[list,faqSchema,serviceSchema]}).replace(/</g,'\\u003c')+'</script></head>');
  return html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>main)
    .replace(/<title>[^<]+<\/title>/,()=>'<title>'+title+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?(title|description)" content=")[^"]*/g,(_,prefix,key)=>prefix+(key==='title'?title:desc));
}
