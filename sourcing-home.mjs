// Build the front page from the same public product records and dated stories as the catalog.
const escape = value => String(value).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

export function home(html, zh, all, focus, molecules, cnName) {
  const t = (en, cn) => zh ? cn : en;
  const local = path => zh ? '/zh' + path : path;
  const link = (path, label, cls='') => `<a class="${cls}" href="${escape(local(path))}">${escape(label)}</a>`;
  const platform = [
    ['fermentation','fermentation-apis','Fermentation & semi-synthesis','发酵与半合成','Polyenes, echinocandins and rifamycins — 100 MT/mo network reference','多烯类、棘白菌素与利福霉素系列 · 月均 100 吨合作发酵参考产能'],
    ['cephalosporins','cephalosporin-apis','Cephalosporins','头孢类原料药','Dedicated β-lactam sites, sterile & oral APIs and core nuclei','β-内酰胺专用产线、无菌及口服原料药与核心母核'],
    ['inhalation','inhalation-apis','Inhalation APIs','吸入用原料药','Micronized PSD (D10/D50/D90), solid form and moisture control','微粉化粒径分布（D10/D50/D90）、晶型与水分控制'],
    ['quinolones','quinolone-apis','Quinolones','喹诺酮类','Chiral fluoroquinolone APIs and key route intermediates','手性氟喹诺酮原料药与关键合成中间体']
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
    ['01', '24 小时技术初评', '上海技术团队核对分子结构、盐型/晶型、目标药典与法规市场要求。'],
    ['02', '中国 GMP 集群筛查', '对接浙江、江苏、山东/内蒙及四川核心合规产线，横向比对产能与文件范围。'],
    ['03', 'NDA 披露与文件对接', '签署双向 NDA 后透明披露原厂主体，协调代表性 CoA、MOA、杂质谱与 DMF/CEP 路径。'],
    ['04', '样品、审计与稳定交付', '全流程协调评估样品、质量协议、现场/远程审计以及商业化持续供应。']
  ] : [
    ['01', '24h Technical Triage', 'Our Shanghai technical desk aligns chemical form, grade, pharmacopoeia and target regulatory market.'],
    ['02', 'China GMP Cluster Screening', 'Screen qualified manufacturing lines across Zhejiang, Jiangsu, Shandong/Inner Mongolia and Sichuan.'],
    ['03', 'NDA Disclosure & Dossiers', 'Transparent manufacturer disclosure under NDA with representative CoA, MOA, impurities and DMF/CEP path.'],
    ['04', 'Samples, Audit & Continuity', 'Coordinate evaluation samples, quality agreements, audit support and multi-ton commercial continuity.']
  ];
  const faqs = zh ? [
    ['目录里没有的原料药或中间体，兰途科技能寻源落地吗？', '可以。网站展示 95+ 个核心精选品种作为能力示范；依托中国完整的 GMP 原料药与中间体制造集群，只要您提供真实 CAS 号、目标等级、数量与目标市场，我们的上海技术团队即可启动全产业链定向寻源。'],
    ['兰途科技如何保障原厂可追溯性与合规安全？', '我们严格对标 ICH Q7 供应链追溯原则。初筛阶段严格保护买卖双方商业隐私；进入正式资质评估并签署 NDA 后，向获授权的买方 QA 团队透明披露实际生产企业、场地资质及原厂批次 CoA。'],
    ['可以协调哪些质量与注册支持文件？', '按具体项目与生产方范围，可协调代表性批次 CoA、分析方法（MOA）、杂质谱、稳定性概要、GMP 证明以及适用的 US DMF、EDQM CEP、NMPA CDE 或 WC 登记对接支持。'],
    ['支持从研发样品到吨级商业供货的哪些阶段？', '覆盖克级/公斤级研发评估样品、中试放大批次、二供验证批次直至吨级商业化连续供应，并可承接 CDMO 工艺开发与技术转移协调。'],
    ['提交询价后多久能收到回复？', '上海技术寻源专席目标在 24 个工作小时内给出人工技术响应，并根据需求复杂度在数个工作日内输出候选制造方案与文件评估清单。']
  ] : [
    ['Can LentoTech source APIs or intermediates not listed in the 95-entry catalog?', 'Yes. The 95 published profiles highlight our core specialties. Backed by China’s full-spectrum GMP pharmaceutical manufacturing network, our Shanghai team executes targeted custom sourcing for any verified CAS, grade, scale and destination market.'],
    ['How does LentoTech ensure manufacturer traceability and confidentiality?', 'We operate under ICH Q7 traceability principles. Initial briefs keep buyer and supplier identities private; upon NDA and technical qualification, authorized QA teams receive direct manufacturer identity, site credentials and original batch CoAs.'],
    ['Which quality and regulatory documents can be coordinated?', 'Depending on the product and manufacturing site, we coordinate representative batch CoAs, analytical methods (MOA), impurity profiles, stability summaries, GMP certificates and applicable US DMF, EDQM CEP or NMPA CDE reference pathways.'],
    ['What project scales and CDMO stages do you support?', 'From gram- and kilogram-scale R&D evaluation samples to pilot validation lots, second-source qualification and multi-metric-ton commercial supply, plus API and finished dosage form CDMO technology transfer.'],
    ['How quickly does the Shanghai technical desk respond?', 'Our Shanghai technical and sourcing team targets a human technical response within 24 business hours, followed by structured candidate-site screening and documentation alignment.']
  ];
  const heroMols = [
    ['amphotericin-b', t('Amphotericin B', '两性霉素 B'), '1397-89-3', 'C47H73NO17', '924.1', '/molecules/5280965.svg', t('Fermentation Polyene API', '发酵多烯原料药')],
    ['caspofungin-acetate', t('Caspofungin', '卡泊芬净'), '179463-17-3', 'C56H96N10O19', '1213.4', '/molecules/6850808.svg', t('Semi-Synthetic Echinocandin', '半合成棘白菌素')],
    ['budesonide', t('Budesonide', '布地奈德'), '51333-22-3', 'C25H34O6', '430.5', '/molecules/5281004.svg', t('Micronized Inhalation API', '微粉化吸入原料药')],
    ['7-aca', '7-ACA', '957-68-6', 'C10H12N2O5S', '272.28', '/molecules/441328.svg', t('Core β-Lactam Nucleus', '头孢核心母核')]
  ];
  const m0 = heroMols[0];
  const heroConsole = `<aside class="hero-console" data-hero-console aria-label="${t('Interactive molecular technical preview','交互式分子技术预览')}">
    <div class="hc-top">
      <span class="hc-dot" aria-hidden="true"></span>
      <span class="hc-label">${t('INTERACTIVE MOLECULAR VIEW','交互式分子技术视窗')}</span>
      <span class="hc-zone">SHANGHAI · GMT+8</span>
    </div>
    <div class="hc-tabs" role="tablist" aria-label="${t('Select molecule','切换核心分子')}">${heroMols.map(([slug, label, cas, formula, mw, svg, badge], idx) => {
      const pUrl = local('/products/' + slug);
      const qUrl = local('/contact') + '?' + new URLSearchParams({product: label, cas, role: 'buy'}).toString();
      return `<button type="button" role="tab" aria-selected="${idx===0?'true':'false'}" data-hero-mol="${slug}" data-name="${escape(label)}" data-cas="${cas}" data-formula="${formula}" data-mw="${mw}" data-svg="${svg}" data-badge="${escape(badge)}" data-href="${escape(pUrl)}" data-quote="${escape(qUrl)}">${escape(label)}</button>`;
    }).join('')}</div>
    <div class="hc-visual">
      <div class="hc-visual-head"><span class="hc-badge" data-hc-badge>${escape(m0[6])}</span><span class="hc-pill">${t('ICH Q7 · DMF / CEP','ICH Q7 · DMF / CEP')}</span></div>
      <div class="hc-mol-frame"><img data-hc-img src="${m0[5]}" alt="${escape(m0[1])}" width="320" height="190" decoding="async"></div>
      <div class="hc-title-row"><strong data-hc-title>${escape(m0[1])}</strong><button type="button" class="hc-cas-btn" data-hc-cas data-copy-val="${m0[2]}" title="${t('Click to copy CAS','点击复制 CAS')}">CAS ${m0[2]}</button></div>
    </div>
    <div class="hc-specs">
      <div><span>${t('FORMULA','分子式')}</span><strong data-hc-formula>${m0[3]}</strong></div>
      <div><span>${t('MOL. WEIGHT','分子量')}</span><strong data-hc-mw>${m0[4]} g/mol</strong></div>
      <div class="hc-spec-dark"><span>${t('SCALE','供货规模')}</span><strong>g → kg → MT</strong></div>
    </div>
    <div class="hc-foot">
      <a class="quiet-link" data-hc-view href="${escape(local('/products/'+m0[0]))}">${t('View technical dossier ›','查看完整技术档案 ›')}</a>
      <a class="hc-quote-pill" data-hc-quote href="${escape(local('/contact?product=Amphotericin+B&cas=1397-89-3&role=buy'))}">${t('Request quote','索取报价')}</a>
    </div>
  </aside>`;
  const main = `<main id="main" class="sourcing-home">
    <section class="crystal" id="top" aria-labelledby="portal-title">
      <img class="crystal-art" src="/hero-precision-stage.svg" alt="${t('Ambient precision studio backdrop','极简科研视觉背景')}" width="1650" height="760" fetchpriority="high">
      <div class="wrap hero-stage-grid">
        <div class="hero-copy">
          <p class="hero-kicker">${t('SHANGHAI OPERATIONS HUB · CHINA PHARMA SUPPLY CHAIN','上海运营中心 · 中国医药供应链枢纽')}</p>
          <h1 id="portal-title">${t('China’s Pharma Supply Chain.<br><span class="hero-muted">Engineered for Global Compliance.</span>','中国医药供应链枢纽。<br><span class="hero-muted">直连全球合规交付。</span>')}</h1>
          <p>${t('Headquartered in Shanghai, LentoTech integrates China’s premier GMP manufacturing clusters — delivering verified APIs, custom unlisted sourcing, regulatory dossiers and CDMO technology transfer from gram-scale evaluation to multi-ton commercial supply.','立足上海，深度整合中国核心 GMP 原料药与 CDMO 制造集群。覆盖 95+ 精选核心品种与全产业链定制寻源，为您提供从克级样品评估、DMF/CEP 文件对接到吨级商业化稳定供货的一站式履约。')}</p>
          <div class="lead-actions">${link('/products',t('Explore API catalog','浏览原料药目录'),'lead-link')}${link('/contact?topic=Supplier%20search',t('Custom China sourcing ›','目录外定制寻源 ›'))}${link('/services',t('CDMO services ›','CDMO 技术转移 ›'))}</div>
        </div>
        ${heroConsole}
      </div>
    </section>
    <section class="trust-ribbon" aria-label="${t('Core supply-chain capabilities','核心供应链指标')}">
      <div class="wrap trust-ribbon-grid">
        <div><strong>${all.size}+</strong><span>${t('Core catalog APIs · Full China custom sourcing¹','核心目录分子 · 支持全产业链定制寻源¹')}</span></div>
        <div><strong>04</strong><span>${t('GMP manufacturing clusters across China','深耕中国四大核心医药制造产业带')}</span></div>
        <div><strong>ICH Q7</strong><span>${t('Traceable origin · US DMF / CEP / CDE alignment²','原厂可追溯 · 全球主流药政文件对齐²')}</span></div>
        <div><strong>&lt;24h</strong><span>${t('Direct Shanghai technical sourcing desk','上海技术寻源专席 24 小时人工响应')}</span></div>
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
            <p class="obsidian-kicker">${t('EXECUTION & CDMO TRANSFER','供应链落地与 CDMO 技术转移')}</p>
            <h2>${t('From verified brief to qualified commercial supply.','从真实需求出发，直达合规商业化交付。')}</h2>
            <p>${t('Share your dosage form, target grade, scale and destination market. Our Shanghai hub coordinates vetted Chinese manufacturing partners under strict NDA — from R&D transfer to multi-ton commercial continuity.','提供您的剂型、质量等级、目标批量与目标法规市场。兰途上海枢纽在严格 NDA 框架下匹配中国合规 GMP 产线，贯通研发转移至吨级商业化连续供货。')}</p>
          </div>
          <div class="lead-actions">${link(cdmo,t('Discuss a CDMO project','提交 CDMO 需求'),'lead-link')}${link('/sourcing/cdmo/manufacturing-network/',t('Manufacturing network ›','合作生产网络 ›'),'obsidian-link')}${link('/supplier-partners',t('For verified manufacturers ›','中国优质工厂入网合作 ›'),'obsidian-link')}</div>
        </div>
        <ol class="sla-grid">${slaSteps.map(([num,title,body]) => `<li><span class="sla-num">${num}</span><h3>${escape(title)}</h3><p>${escape(body)}</p></li>`).join('')}</ol>
      </div>
    </section>
    <section class="qualification"><div class="wrap">
      <div>
        <p class="hero-kicker">${t('QUALITY & TRACEABILITY PROTOCOL','质量与原厂追溯协议')}</p>
        <h2>${t('Auditable supplier qualification, built for QA & CMC teams.','面向 QA 与 CMC 团队的可审计资质核查体系。')}</h2>
        <p>${t('Use our structured LT-QA-01 evidence protocol to benchmark candidate manufacturing sites, original batch records, impurity comparability and DMF/CEP regulatory scope against your market requirements.','使用兰途标准 LT-QA-01 证据核查协议，对照目标法规市场要求，系统核验候选生产场地、原厂批次记录、杂质可比性与 DMF/CEP 注册支持范围。')}</p>
        <div class="lead-actions"><a class="lead-link" href="${pdf}">${t('Open qualification checklist (PDF)','下载资质核查清单（PDF）')}</a>${link('/quality/',t('Quality & traceability ›','查看质量与追溯体系 ›'))}</div>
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
        <li>${t('Published catalog profiles represent high-frequency specialties; additional APIs, advanced intermediates and CDMO routes are sourced across China’s GMP network upon technical brief.', '公开目录为高频核心品种精选；其他原料药、高级中间体及 CDMO 工艺可凭真实技术需求依托中国 GMP 制造网络定制寻源。')}</li>
        <li>${t('Actual manufacturing site identity, GMP inspection scope, batch-specific CoA, DMF/CEP reference authorization, lead times and commercial terms are verified and contracted per project.', '实际生产场地、GMP 检查范围、批次 CoA、DMF/CEP 引用授权、交期及商业条款均按具体项目与生产方核验确认。')}</li>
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
