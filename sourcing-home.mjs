// Build the front page from the same public product records and dated stories as the catalog.
import {PHASE3_TARGETS, PHASE3_HOME_SLUGS} from './phase3-hub.mjs';
const escape = value => String(value).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

export function home(html, zh, all, focus, molecules, cnName) {
  const t = (en, cn) => zh ? cn : en;
  const local = path => zh ? '/zh' + path : path;
  const link = (path, label, cls='') => `<a class="${cls}" href="${escape(local(path))}">${escape(label)}</a>`;
  const platform = [
    ['fermentation','fermentation-apis','Fermentation & semi-synthesis','发酵与半合成','Polyenes, echinocandins and rifamycins','多烯类、棘白菌素与利福霉素'],
    ['cephalosporins','cephalosporin-apis','Cephalosporins','头孢类原料药','Dedicated β-lactam lines, sterile APIs & 7-ACA','β-内酰胺专用隔离产线、无菌原料药与核心母核'],
    ['inhalation','inhalation-apis','Inhalation APIs','吸入用原料药','Micronized PSD (D10/D50/D90) & polymorph control','微粉化粒径分布（D10/D50/D90）与晶型控制'],
    ['quinolones','quinolone-apis','Quinolones','喹诺酮类','Chiral fluoroquinolone APIs & route intermediates','手性氟喹诺酮原料药与关键合成中间体']
  ];
  const illustrations = {
    fermentation: t('Bench bioreactor with a sparger','带曝气装置的实验室反应器'),
    cephalosporins: t('Sample powder and laboratory glassware','粉末样品与实验玻璃器皿'),
    inhalation: t('Powder sample in a metal dish','金属样品盘中的粉末'),
    quinolones: t('Laboratory columns and sample vials','实验室色谱柱与样品瓶')
  };
  const materials = [
    ['amphotericin-b',0,'Polyene antifungal API','多烯类抗真菌原料药'],
    ['asundexian',0,'Factor XIa inhibitor API · Cardiovascular','FXIa 抑制剂原料药 · 心脑血管'],
    ['caspofungin-acetate',0,'Echinocandin API · Acetate salt','棘白菌素原料药 · 醋酸盐'],
    ['micafungin-sodium',0,'Echinocandin API · FR901379 Lineage','棘白菌素原料药 · FR901379 体系'],
    ['anidulafungin',0,'Semi-synthetic Echinocandin API','半合成棘白菌素原料药'],
    ['nystatin',0,'Fermentation-derived polyene','发酵来源多烯类原料药'],
    ['7-aca',1,'Cephalosporin intermediate','头孢类中间体'],
    ['budesonide',2,'Inhalation Corticosteroid · Micronized','吸入糖皮质激素 · 微粉化控制'],
    ['levofloxacin',3,'Fluoroquinolone API','氟喹诺酮类原料药']
  ];
  const rows = materials.map(([slug, family, tagEn, tagZh]) => {
    const path = '/products/' + slug;
    const r = {...all.get(path), ...focus.get(path)};
    if (!r.name || !r.cas) throw Error('Check featured product identity: '+slug);
    const name = zh ? cnName(r) : r.name;
    const source = slug === '7-aca' ? 'cephalosporin-intermediates' : slug === 'asundexian' ? 'priority-apis' : platform[family][1];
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
  const briefLinks = chosenStories.map(({href, time, title}) => `<article><a href="${href}">${time} <h3>${title}</h3></a></article>`);
  const briefs = (briefLinks[0]||'') + (briefLinks.length>1 ? '<details><summary>'+t('Earlier briefings','往期简报')+'</summary>'+briefLinks.slice(1).join('')+'</details>' : '');
  const pdf = '/uploads/public-guides/lentotech-buyer-qualification-'+t('en','zh')+'.pdf';
  const cdmo = '/contact?topic=CDMO%20project&source=sourcing-cdmo';
  const slaSteps = zh ? [
    ['01', '明确需求', '核对物料、盐型、目标规格、批量与销售市场。'],
    ['02', '筛选场地', '向候选生产商核对生产范围、许可与设备适配性。'],
    ['03', '核对资料', '明确保密安排，确认原厂批次 COA、分析方法和可引用的注册资料。'],
    ['04', '安排样品', '根据评估结果，协调样品、审计、质量协议与商务条款。']
  ] : [
    ['01', 'Define the material', 'Confirm the chemical form, specification, batch size and destination market.'],
    ['02', 'Screen sites', 'Check the proposed site, licensed scope and equipment against the project brief.'],
    ['03', 'Review documents', 'Agree on confidentiality, then check which COAs, methods and regulatory files can be shared.'],
    ['04', 'Evaluate samples', 'Coordinate sample review, site audits, quality agreements and commercial terms.']
  ];
  const faqs = zh ? [
    ['目录中找不到需要的物料怎么办？', '请提供品名或 CAS 号、规格、数量及销售市场。上海团队会向国内生产商核查可行性。'],
    ['如何核实生产商和批次来源？', '先约定保密与披露范围，再由授权质量人员核对生产场地、批号及原厂批次检验报告。'],
    ['可以申请哪些质量与注册资料？', '可以申请批次 COA、分析方法、杂质谱或稳定性资料。GMP 文件范围和 DMF、CEP 等注册支持需要逐个品种、逐个场地确认。'],
    ['如何评估 CDMO 项目？', '请先提供非保密的项目阶段、剂型、目标批量和销售市场。具体设备、可接批量及交期由候选生产商确认。'],
    ['提交后多久能收到回复？', '上海团队的首次人工回复目标为 24 个工作小时。正式报价时间取决于规格、生产场地和资料核对进度。'],
    ['目录中的三期临床产品是否属于商业现货？', '不是。三期临床分子（如奥氟格列隆、瑞他鲁肽、泽索昔替尼、奥洛莫拉西等）仅用于合规研发评估、分析参比、起始物料/中间体定制合成与 CDMO 可行性探讨；立项前请核实目标市场专利与合规边界。']
  ] : [
    ['Can I request a material outside the catalog?', 'Yes. Send the name or CAS number, specification, quantity and market. Our Shanghai team will check feasibility with Chinese manufacturers.'],
    ['How can my QA team verify the source?', 'We agree on confidentiality and disclosure first. Authorized reviewers can then request site identification and match the batch number against the original manufacturer’s certificate of analysis.'],
    ['Which documents can I request?', 'Ask for a batch COA, analytical methods, impurity data or stability information. The scope of GMP records and DMF or CEP support depends on the product and manufacturing site.'],
    ['What should I include in a CDMO brief?', 'Start with the project stage, dosage form, target batch size and market. Leave confidential details out of the initial request. The proposed manufacturer confirms equipment fit, scale and timing.'],
    ['When will I hear back?', 'Our Shanghai team aims to respond within 24 business hours. A formal quotation follows review of the specification, site and document requirements.'],
    ['Are Phase 3 clinical candidates stocked as commercial APIs?', 'No. Phase 3 targets (including Orforglipron, Retatrutide, Zasocitinib and Olomorasib) are listed solely for lawful R&D evaluation, analytical reference, custom RSM/intermediate synthesis and CDMO feasibility review. Buyers verify target-market patent eligibility.']
  ];
  const phase3Spot = PHASE3_HOME_SLUGS.map(s => PHASE3_TARGETS.find(x => x.slug === s)).filter(Boolean).map(item => {
    const pUrl = local('/products/' + item.slug);
    const qUrl = local('/contact') + '?' + new URLSearchParams({product: item.name, cas: item.cas, topic: 'CDMO project', source: 'phase3-pipeline', role: 'buy'}).toString();
    return `<article class="phase3-card">
      <div class="phase3-head"><span class="phase3-badge">${t('Phase 3 · CDMO','三期临床 · CDMO')}</span><span class="phase3-code">${escape(item.code)}</span></div>
      <h3>${link('/products/' + item.slug, zh ? item.zh : item.name)}</h3>
      <p class="phase3-mod">${escape(zh ? item.modalityZh : item.modalityEn)}</p>
      <p class="phase3-meta"><span class="cas">CAS ${escape(item.cas)}</span> <a href="https://clinicaltrials.gov/study/${item.nct[0]}" target="_blank" rel="noopener noreferrer">${item.nct[0]}</a></p>
      <div class="phase3-foot">${link('/products/' + item.slug, t('View profile ›','查看档案 ›'), 'quiet-link')}<a class="card-quote" href="${escape(qUrl)}">${t('CDMO brief','CDMO 评估')}</a></div>
    </article>`;
  }).join('');
  const heroMols = [
    ['amphotericin-b', t('Amphotericin B', '两性霉素 B'), '1397-89-3', 'C47H73NO17', '924.1', '/molecules/5280965.svg', t('Fermentation Polyene API', '发酵多烯原料药')],
    ['caspofungin-acetate', t('Caspofungin acetate', '醋酸卡泊芬净'), '179463-17-3', 'C56H96N10O19', '1213.4', '/molecules/6850808.svg', t('Semi-synthetic Echinocandin', '半合成棘白菌素')],
    ['budesonide', t('Budesonide', '布地奈德'), '51333-22-3', 'C25H34O6', '430.5', '/molecules/5281004.svg', t('Inhalation API', '吸入用原料药')],
    ['7-aca', '7-ACA', '957-68-6', 'C10H12N2O5S', '272.28', '/molecules/441328.svg', t('Core β-Lactam Nucleus', '头孢核心母核')]
  ];
  // Fail closed if the hero's curated identity ever diverges from the public catalog.
  for(const [slug,,cas,formula,mw,svg] of heroMols){
    const record={...all.get('/products/'+slug),...focus.get('/products/'+slug)};
    const identity=molecules[cas];
    if(record.cas!==cas||!identity||identity.formula!==formula||String(identity.molecularWeight)!==mw||svg!=='/molecules/'+identity.cid+'.svg')throw Error('Hero molecule identity mismatch: '+slug);
  }
  const m0 = heroMols[0];
  const heroConsole = `<details open class="hero-console" data-hero-console aria-label="${t('Interactive molecular technical preview','交互式分子技术预览')}">
    <summary class="hc-top">
      <span class="hc-label">${t('Material reference','物料参考')}</span>
      <span class="hc-zone">${t('Structure & identity','结构与标识')}</span>
    </summary>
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
      <div><span>${t('FORMULA','分子式')}</span><strong data-hc-formula>${m0[3].replace(/(\d+)/g,'<sub>$1</sub>')}</strong></div>
      <div><span>${t('MOLAR MASS','摩尔质量')}</span><strong data-hc-mw>${m0[4]} g/mol</strong></div>
    </div>
    <div class="hc-foot">
      <a class="quiet-link" data-hc-view href="${escape(local('/products/'+m0[0]))}">${t('View material profile ›','查看物料档案 ›')}</a>
      <a class="hc-quote-pill" data-hc-quote href="${escape(local('/contact?product=Amphotericin+B&cas=1397-89-3&role=buy'))}">${t('Request quote','索取报价')}</a>
    </div>
  </div></details>`;
  const main = `<main id="main" class="sourcing-home">
    <section class="crystal" id="top" aria-labelledby="portal-title">
      <figure class="process-scene">
        <img class="crystal-art" src="/lab-process-1040.webp" srcset="/lab-process-640.webp 640w, /lab-process-1040.webp 1040w" sizes="(max-width: 960px) 100vw, 55vw" alt="${t('Illustration of a laboratory operator beside a bioreactor','实验人员与生物反应器示意图')}" width="1040" height="693" fetchpriority="high">
        <figcaption>${t('Illustrative laboratory scene','实验室场景示意')}</figcaption>
      </figure>
      <div class="wrap hero-stage-grid">
        <div class="hero-copy">

          <h1 id="portal-title">${t('Source APIs and <br>intermediates <span class="hero-muted">in China.</span>','中国原料药与<br><span class="hero-muted">中间体寻源</span>')}</h1>
          <p>${t('Find a manufacturer, request samples or discuss a CDMO project.','筛选生产商，索取样品，洽谈 CDMO 项目。')}</p>
          <div class="lookup" id="api-panel">
      <form class="hero-search-form" action="${local('/products')}" method="get" role="search">
        <label class="sr-only" for="catalog-query">${t('Product name, CAS number, formula or CDMO service','产品名称、CAS 号、分子式或 CDMO')}</label>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
        <input type="search" name="q" id="catalog-query" maxlength="160" autocomplete="off" placeholder="${t('Name, CAS or formula','品名、CAS 或分子式')}" aria-controls="sourcing-results">
        <button type="submit">${t('Search','搜索')}</button>
      </form>
            <div class="sourcing-results" id="sourcing-results" aria-live="polite"></div>
          </div>
          <div class="hero-routes">
            <a href="${local('/products')}">${t('<span class="route-verb">Browse</span>','浏览')} <span data-product-count>${all.size}</span> ${t('materials','项物料')} ›</a>
            ${link('/contact?topic=Supplier%20search',t('Get a quote ›','提交询价 ›'))}
            ${link('/services',t('CDMO ›','CDMO 服务 ›'))}
          </div>
        </div>
      </div>
    </section>
    <section class="wrap division">
      <div class="section-line"><h2>${t('Sourcing specialties','重点寻源领域')}</h2>${link('/sourcing/',t('All specialties ›','查看全部领域 ›'))}</div>
      <div class="disciplines">${platform.map(([file,path,en,cn,desc,detail]) => `<a class="discipline" href="${local('/sourcing/'+path+'/')}"><img src="/specialty-${file}.jpg" alt="${escape(illustrations[file]+t(' (illustration)','（示意）'))}" loading="lazy" decoding="async" width="960" height="720"><div><h3>${escape(t(en,cn))} <span aria-hidden="true">›</span></h3><p>${escape(t(desc,detail))}</p></div></a>`).join('')}</div>
      <div class="other-paths">${link('/sourcing/phase-3-pipeline/',t('Phase 3 CDMO pipeline ›','三期临床 CDMO 管线 ›'))}${link('/sourcing/cephalosporin-intermediates/',t('Cephalosporin intermediates ›','头孢中间体 ›'))}${link('/sourcing/pharmaceutical-intermediates/',t('Other key intermediates ›','其他关键中间体 ›'))}${link('/sourcing/cdmo/manufacturing-network/',t('China manufacturing network ›','中国合作制造网络 ›'))}</div>
    </section>
    <section class="wrap division">
      <div class="section-line"><h2>${t('Selected materials','精选物料')}</h2>${link('/products',t('Full catalog ›','完整产品目录 ›'))}</div>
      <div data-buyer-list class="selection-list">${rows}</div>
      ${heroConsole}
    </section>
    <section class="wrap division phase3-band">
      <div class="section-line"><h2>${t('Phase 3 & late-stage CDMO pipeline','三期临床与后期研发 CDMO 管线')}</h2>${link('/sourcing/phase-3-pipeline/',t('All 10 Phase 3 targets ›','查看全部 10 个三期靶点 ›'))}</div>
      <p class="phase3-intro">${t('Reference molecules for lawful R&D evaluation, custom intermediate/RSM synthesis and CDMO process-development discussion. Not commercial stock; verify target-market patent eligibility.','面向合规研发评估、关键中间体/起始物料定制合成与 CDMO 工艺可行性探讨；非商业现货，立项前请核实目标市场专利边界。')}</p>
      <div class="phase3-grid">${phase3Spot}</div>
    </section>
    <section class="obsidian-cdmo">
      <div class="wrap">
        <div class="obsidian-head">
          <div>

            <h2>${t('CDMO project review','CDMO 项目评估')}</h2>
            <p>${t('Share a non-confidential brief to start a site and document review.','提供非保密项目简介，开始核对候选场地与技术资料。')}</p>
          </div>
          <div class="lead-actions">${link(cdmo,t('Discuss a CDMO project','提交 CDMO 需求'),'lead-link')}${link('/sourcing/cdmo/manufacturing-network/',t('Manufacturing network ›','合作制造网络 ›'),'obsidian-link')}${link('/supplier-partners',t('Manufacturer intake ›','工厂入网合作 ›'),'obsidian-link')}</div>
        </div>
        <details><summary>${t('Review steps','查看评估步骤')}</summary><ol class="sla-grid">${slaSteps.map(([num,title,body]) => `<li><span class="sla-num">${num}</span><h3>${escape(title)}</h3><p>${escape(body)}</p></li>`).join('')}</ol></details>
      </div>
    </section>
    <section class="qualification"><div class="wrap">
      <div>
        <p class="hero-kicker">${t('LT-QA-01','LT-QA-01')}</p>
        <h2>${t('Supplier qualification checklist','供应商资质核查清单')}</h2>
        <p>${t('Check the manufacturing site, original batch COA and DMF or CEP status.','核对生产地址、原厂批次 COA 和 DMF 或 CEP 状态。')}</p>
        <div class="lead-actions"><a class="lead-link" href="${pdf}">${t('Open checklist (PDF)','下载核查清单（PDF）')}</a>${link('/quality/',t('Quality governance ›','查看质量与追溯体系 ›'))}</div>
      </div>
      <a class="paper" href="${pdf}"><img src="/qa-${t('en','zh')}.png" alt="${t('Preview of the buyer qualification checklist','采购方资质核查清单预览')}" width="636" height="900" decoding="async"></a>
    </div></section>
    <section class="wrap division reports">
      <div class="section-line"><h2>${t('Guides & news','采购指南与行业动态')}</h2>${link('/news',t('All intelligence ›','全部行业情报 ›'))}</div>
      <div class="briefs"><div class="reading"><p>${t('Original procurement guides','兰途原创采购与合规指南')}</p>
        <h3>${link('/insights/second-source-api-qualification/',t('How to assess a second source for an API from China','如何系统评估中国原料药第二供应商'))}</h3>
        <div class="guide-sublinks">${link('/insights/fermentation-api-supply-chain/',t('Fermentation API qualification ›','发酵类原料药评估 ›'))}${link('/insights/inhalation-api-micronization/',t('Inhalation micronization ›','吸入 API 微粉化 ›'))}${link('/insights/cephalosporin-sterile-api-supply-chain/',t('Cephalosporin sterile supply ›','头孢无菌供应链 ›'))}</div>
        ${link('/insights/',t('All technical guides ›','查看全部技术指南 ›'))}</div>
        <div data-buyer-news>${briefs}</div></div>
    </section>
    <section class="wrap division home-faq">
      <div class="section-line"><h2>${t('Sourcing & compliance FAQ','采购常见问题')}</h2>${link('/contact',t('Contact our team ›','联系上海团队 ›'))}</div>
      <div class="faq-list">${faqs.map(([q,a]) => `<details class="lt-faq"><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join('')}</div>
    </section>
    </main>`;
  const title = escape(t('API & Intermediate Sourcing in China | LentoTech','中国原料药与中间体寻源及 CDMO 服务 | 兰途科技'));
  const desc = escape(t('Search pharmaceutical APIs and intermediates by CAS or name. Our Shanghai team coordinates manufacturer screening, samples, quality documents and CDMO projects.','按 CAS 号或品名查询原料药与中间体。兰途科技在上海协调中国生产商筛选、样品评估、质量资料及 CDMO 项目。'));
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
