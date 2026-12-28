// Build the front page from the same public product records and dated stories as the catalog.
const escape = value => String(value).replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));

export function home(html, zh, all, focus, molecules, cnName) {
  const t = (en, cn) => zh ? cn : en;
  const local = path => zh ? '/zh' + path : path;
  const link = (path, label, cls='') => `<a class="${cls}" href="${escape(local(path))}">${escape(label)}</a>`;
  const platform = [
    ['fermentation','fermentation-apis','Fermentation & semi-synthesis','发酵与半合成','Amphotericin B, Nystatin, Caspofungin acetate','两性霉素 B、制霉菌素、醋酸卡泊芬净'],
    ['cephalosporins','cephalosporin-apis','Cephalosporins','头孢类原料药','API grades and manufacturing sites','原料药规格与生产场地'],
    ['inhalation','inhalation-apis','Inhalation APIs','吸入用原料药','Particle size distribution and solid form','粒径分布与晶型要求'],
    ['quinolones','quinolone-apis','Quinolones','喹诺酮类','APIs and key intermediates','原料药与关键中间体']
  ];
  const materials = [
    ['amphotericin-b',0],['caspofungin-acetate',0],['micafungin-sodium',0],['anidulafungin',0],
    ['nystatin',0],['7-aca',1],['budesonide',2],['levofloxacin',3]
  ];
  const rows = materials.map(([slug, family]) => {
    const path = '/products/' + slug;
    const r = {...all.get(path), ...focus.get(path)};
    if (!r.name || !r.cas) throw Error('Check featured product identity: '+slug);
    const name = zh ? cnName(r) : r.name;
    const source = slug === '7-aca' ? 'cephalosporin-intermediates' : platform[family][1];
    const params = new URLSearchParams({product:r.name, cas:r.cas, role:'buy', source:'sourcing-'+source});
    return `<article class="featured-molecule">
      <h3>${link(path,name)}</h3><span class="cas">CAS ${escape(r.cas)}</span>
      <div class="molecule-bottom">${link('/contact?'+params,t('Request quote','询价'),'card-quote')}</div>
    </article>`;
  }).join('');
  const stories = (html.split('data-buyer-news>')[1] || '').split('</section>')[0];
  const briefs = (stories.match(/<article\b[^>]*>[\s\S]*?<\/article>/g) || []).slice(0,3).map(story => {
    const href = story.match(/<a [^>]*href="([^"]+)"/)?.[1];
    const time = story.match(/<time\b[^>]*>.*?<\/time>/)?.[0];
    const title = story.match(/<h3\b[^>]*>([\s\S]+?)<\/h3>/)?.[1];
    if (!title || !time || !href) return '';
    return `<article><a href="${href}">${time}<h3>${title}</h3></a></article>`;
  }).join('');
  const pdf = '/uploads/public-guides/lentotech-buyer-qualification-'+t('en','zh')+'.pdf';
  const cdmo = '/contact?topic=CDMO%20project&source=sourcing-cdmo';
  const main = `<main id="main" class="sourcing-home">
    <section class="crystal" id="top" aria-labelledby="portal-title">
      <img class="crystal-art" src="/specialty-crystals.webp" srcset="/specialty-crystals-960.webp 960w, /specialty-crystals.webp 1650w" sizes="100vw" alt="" width="1650" height="717" fetchpriority="high">
      <div class="wrap">
        <h1 id="portal-title">${t('Source APIs and<br>intermediates<br>from China.','中国原料药与<br>中间体寻源')}</h1>
        <p>${t('Our Shanghai team connects pharmaceutical buyers with Chinese manufacturers and coordinates samples, quality documents and CDMO projects.','兰途科技立足上海，为制药企业对接中国生产商，协调样品、质量文件与 CDMO 项目。')}</p>
        <div class="lead-actions">${link('/products',t('Explore products','浏览产品'),'lead-link')}${link('/services',t('CDMO services ›','CDMO 服务 ›'))}</div>
      </div>
    </section>
    <section class="wrap lookup" id="api-panel">
      <div><h2>${t('Find a material','查找物料')}</h2>
        <p><span data-product-count>${all.size}</span> ${t('catalog entries','项物料')} · ${link('/contact?topic=Supplier%20search',t('Request an unlisted product','委托目录外寻源'))}</p>
      </div>
      <form class="hero-search-form" action="${local('/products')}" method="get" role="search">
        <label class="sr-only" for="catalog-query">${t('Product name, CAS number or CDMO service','产品名称、CAS 号或 CDMO 服务')}</label>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
        <input type="search" name="q" id="catalog-query" maxlength="160" autocomplete="off" placeholder="${t('Name, CAS number or CDMO service','名称、CAS 号或 CDMO 服务')}" aria-controls="sourcing-results">
        <button type="submit">${t('Search','搜索')}</button>
      </form>
      <div class="sourcing-results" id="sourcing-results" aria-live="polite"></div>
    </section>
    <section class="wrap division">
      <div class="section-line"><h2>${t('Specialty sourcing','重点寻源领域')}</h2>${link('/sourcing/',t('All specialties ›','全部领域 ›'))}</div>
      <div class="disciplines">${platform.map(([file,path,en,cn,desc,detail]) => `<a class="discipline" href="${local('/sourcing/'+path+'/')}"><img src="/platform-${file}.webp" alt="" loading="lazy" width="724" height="543"><div><h3>${escape(t(en,cn))} <span aria-hidden="true">›</span></h3><p>${escape(t(desc,detail))}</p></div></a>`).join('')}</div>
      <div class="other-paths">${link('/sourcing/cephalosporin-intermediates/',t('Cephalosporin intermediates ›','头孢中间体 ›'))}${link('/sourcing/pharmaceutical-intermediates/',t('Other intermediates ›','其他中间体 ›'))}</div>
    </section>
    <section class="wrap division">
      <div class="section-line"><h2>${t('Selected materials','精选物料')}</h2>${link('/products',t('Full catalog ›','完整目录 ›'))}</div>
      <div data-buyer-list class="selection-list">${rows}</div>
    </section>
    <section class="qualification"><div class="wrap">
      <div><h2>${t('Before you qualify a supplier.','供应商评估，从核对资料开始。')}</h2>
        <p>${t('Use our checklist to compare the proposed manufacturing site, batch records and available regulatory documents against your market requirements.','使用采购方核查清单，对照目标市场要求，逐项核实拟供货生产场地、批次记录和可提供的注册文件。')}</p>
        <div class="lead-actions"><a class="lead-link" href="${pdf}">${t('Open checklist (PDF)','查看核查清单（PDF）')}</a>${link('/quality/',t('Quality & traceability ›','质量与追溯 ›'))}</div>
      </div>
      <a class="paper" href="${pdf}"><img src="/qa-${t('en','zh')}.png" alt="${t('Preview of the buyer qualification checklist','采购方资质核查清单预览')}" width="636" height="900" loading="lazy"></a>
    </div></section>
    <section class="wrap division project">
      <h2>${t('Planning a technology transfer?','准备启动技术转移？')}</h2>
      <div><p>${t('Tell us the dosage form, development stage, target batch size and destination market. We’ll use this brief to identify potential CDMO partners in China.','提供剂型、研发阶段、目标批量与销售市场，我们据此筛选国内 CDMO 合作方。')}</p>
      <div class="lead-actions">${link(cdmo,t('Discuss a CDMO project','提交 CDMO 需求'),'lead-link')}${link('/sourcing/cdmo/manufacturing-network/',t('Manufacturing network ›','合作生产网络 ›'))}</div></div>
    </section>
    <section class="wrap division reports">
      <div class="section-line"><h2>${t('Industry intelligence','行业情报')}</h2>${link('/news',t('All news ›','全部新闻 ›'))}</div>
      <div class="briefs"><div class="reading"><p>${t('Procurement guide','采购指南')}</p>
        <h3>${link('/insights/second-source-api-qualification/',t('How to assess a second source for an API','如何评估原料药第二供应商'))}</h3>
        ${link('/insights/',t('All technical guides ›','全部技术指南 ›'))}</div>
        <div data-buyer-news>${briefs}</div></div>
    </section></main>`;
  const title = escape(t('API & Intermediate Sourcing in China | LentoTech','中国原料药与中间体寻源及 CDMO 服务 | 兰途科技'));
  const desc = escape(t('Search APIs and intermediates by name or CAS number. LentoTech coordinates Chinese manufacturers, samples, quality documents and CDMO projects from Shanghai.','按名称或 CAS 号检索发酵、头孢、吸入用原料药及中间体。兰途科技在上海对接中国生产商，协调样品、质量文件与 CDMO 项目。'));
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
  html=html.replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(list).replace(/</g,'\\u003c')+'</script></head>');
  return html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>main)
    .replace(/<title>[^<]+<\/title>/,()=>'<title>'+title+'</title>')
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?(title|description)" content=")[^"]*/g,(_,prefix,key)=>prefix+(key==='title'?title:desc));
}
