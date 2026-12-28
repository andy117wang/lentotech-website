import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,copyFile,writeFile,readFile,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
test('build exposes content in HTML and escapes unsafe text',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-build-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','about.html','manage.html','sitemap.xml'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  await writeFile(join(dir,'content.json'),JSON.stringify({company:{description:'Company',file:'/uploads/profile.pdf'},business:[{title:'Supply <verified>',description:'Example service',link:'javascript:alert(1)'}],capabilities:[{title:'Analytical review',description:'Scope subject to confirmation'}],news:[{title:'News <script>alert(1)</script>',summary:'Summary'}],products:[{name:'Example molecule',cas:'123-45-6',formula:'C15H17NO2',category:'API',image:'/uploads/example.png'}]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const news=await readFile(join(dir,'dist/news.html'),'utf8'),products=await readFile(join(dir,'dist/products.html'),'utf8');
  assert.match(news,/News &lt;script&gt;alert\(1\)&lt;\/script&gt;/);assert.match(products,/Example molecule/);assert.match(products,/123-45-6/);assert.match(products,/data-search="[^"]*c15h17no2/);assert.doesNotMatch(news,/<script defer src="content.js">/);
  assert.match(products,/<link rel="canonical" href="https:\/\/lentotech\.com\/products">/);
  assert.match(products,/src="\/uploads\/example\.png"/);const services=await readFile(join(dir,'dist/services.html'),'utf8'),home=await readFile(join(dir,'dist/index.html'),'utf8');assert.match(services,/Supply &lt;verified&gt;/);assert.doesNotMatch(services,/javascript:alert/);assert.match(services,/Analytical review/);assert.doesNotMatch(home,/Analytical review/);const about=await readFile(join(dir,'dist/about.html'),'utf8');assert.match(about,/data-managed-company-file href="\/uploads\/profile\.pdf"/);
});
test('publishes product detail and removes offline legacy products from catalog and sitemap',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-visibility-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml','product-agomelatine.html'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  await writeFile(join(dir,'content.json'),JSON.stringify({products:[{id:'item-123',name:'Sample & Co',specification:'Grade A',file:'/uploads/example.pdf'},{id:'product-1',name:'Agomelatine',detail:'product-agomelatine.html',publication:'offline'}],news:[]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const catalog=await readFile(join(dir,'dist/products.html'),'utf8'),detail=await readFile(join(dir,'dist/catalog-item-123.html'),'utf8'),home=await readFile(join(dir,'dist/index.html'),'utf8'),sitemap=await readFile(join(dir,'dist/sitemap.xml'),'utf8');
  assert.match(catalog,/Sample &amp; Co/);assert.doesNotMatch(catalog,/Agomelatine/);assert.match(detail,/Grade A/);assert.match(detail,/contact\?product=Sample%20%26%20Co/);assert.doesNotMatch(home,/href="\/product-agomelatine"/);assert.doesNotMatch(sitemap,/product-agomelatine/);await assert.rejects(access(join(dir,'dist/product-agomelatine.html')));
});
test('legacy product address uses current managed data and unified inquiry',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-legacy-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml','product-agomelatine.html'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  await writeFile(join(dir,'content.json'),JSON.stringify({products:[{id:'product-1',name:'Updated product',cas:'123-45-6',alias:'Updated alias',detail:'product-agomelatine.html',specification:'Verified grade'}],news:[]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const detail=await readFile(join(dir,'dist/product-agomelatine.html'),'utf8'),home=await readFile(join(dir,'dist/index.html'),'utf8');
  assert.match(detail,/Updated product/);assert.match(detail,/Updated alias/);assert.match(detail,/Verified grade/);assert.match(detail,/contact\?product=Updated%20product/);assert.match(home,/Updated product/);
});

test('news article pages are searchable and escape unsafe content',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-news-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  await writeFile(join(dir,'content.json'),JSON.stringify({news:[{id:'item-123',title:'A & B',summary:'Summary',body:'## Details\\n\\n<script>alert(1)</script>\\n\\n[bad](javascript:alert(1))',related:'123'}],products:[]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const page=await readFile(join(dir,'dist/news-item-123.html'),'utf8'),list=await readFile(join(dir,'dist/news.html'),'utf8'),map=await readFile(join(dir,'dist/sitemap.xml'),'utf8');
  assert.match(page,/A &amp; B/);assert.match(page,/&lt;script&gt;/);assert.doesNotMatch(page,/<script>alert/);assert.doesNotMatch(page,/href="javascript:/);assert.match(list,/href="\/news-item-123"/);assert.match(map,/lentotech.com\/news-item-123/);
});
test('published summary news is discoverable and directs visitors to products and inquiry',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-journey-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','about.html','manage.html','sitemap.xml'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  await writeFile(join(dir,'content.json'),JSON.stringify({site:{theme:'teal',heroTitle:'Your <API> $& partner',heroLead:'Inquiry $1 is welcome',heroImage:'/uploads/hero.png',metricApi:'200+',metricCdmo:'<50>'},news:[{id:'alpha',title:'Source story',summary:'Summary',url:'https://example.com',related:'A&B'}],products:[]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const page=await readFile(join(dir,'dist/news-alpha.html'),'utf8'),home=await readFile(join(dir,'dist/index.html'),'utf8'),map=await readFile(join(dir,'dist/sitemap.xml'),'utf8');
  const about=await readFile(join(dir,'dist/about.html'),'utf8');
  assert.match(page,/products\?q=A%26B&amp;source=news-alpha/);assert.match(page,/contact\?source=news-alpha/);assert.doesNotMatch(page,/noindex/);assert.match(map,/news-alpha/);assert.match(home,/src="\/uploads\/hero.png" alt=""/);assert.match(home,/name="q"/);assert.match(about,/100 t\/mo/);assert.match(about,/Manufacturing partner profiles/);assert.doesNotMatch(about,/data-metric="cas"/);assert.doesNotMatch(about,/data-metric="api"|data-metric="cdmo"|200\+|&lt;50&gt;/);assert.match(home,/data-site-theme="teal"/);assert.match(home,/data-managed-english="Your &lt;API&gt; \$&amp; partner"/);assert.match(home,/data-managed-english="Inquiry \$1 is welcome"/);
});
test('featured products and product details use managed data without inventing supply information',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-featured-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  const products=[{id:'a',name:'Alpha',cas:'123-45-6',featured:'yes',specification:'98%',documentation:'COA'},{id:'b',name:'Beta',featured:'yes'},{id:'c',name:'Gamma',featured:'yes'},{id:'d',name:'Delta'}];
  await writeFile(join(dir,'content.json'),JSON.stringify({products,news:[]}));await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const catalog=await readFile(join(dir,'dist/products.html'),'utf8'),detail=await readFile(join(dir,'dist/catalog-a.html'),'utf8'),service=await readFile(join(dir,'dist/services.html'),'utf8');
  const featured=catalog.match(/<div class="product-spotlight"[^>]*>(.*?)<\/div>/s)[1];assert.match(featured,/Alpha/);assert.match(featured,/Beta/);assert.match(featured,/Gamma/);assert.match(featured,/Delta/);
  assert.match(detail,/CAS number/);assert.match(detail,/Specification \/ purity/);assert.match(detail,/98%/);assert.match(detail,/Available documentation/);assert.match(detail,/COA/);assert.doesNotMatch(detail,/To be confirmed for your project|Discuss requirements with our team/);assert.doesNotMatch(detail,/<dt>Packaging<\/dt>|<dt>Supply availability<\/dt>/);assert.doesNotMatch(service,/Zhejiang Shanyuan|East Asia Pharmaceutical/i);
});

test('published product and news terms are visible and discoverable while offline products stay excluded',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-seo-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  await writeFile(join(dir,'content.json'),JSON.stringify({news:[{id:'full',title:'Article title',body:'Unique article content',keywords:'CMC, process transfer'},{id:'brief',title:'Brief title',summary:'Brief summary',keywords:'market intelligence'}],products:[{id:'published',name:'Example molecule',cas:'123-45-6',alias:'示例别名',category:'API',keywords:'synonym one, 特殊词, <script>alert(1)</script>'},{id:'offline',name:'Offline item',publication:'offline'}]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const page=await readFile(join(dir,'dist/catalog-published.html'),'utf8'),list=await readFile(join(dir,'dist/products.html'),'utf8'),full=await readFile(join(dir,'dist/news-full.html'),'utf8'),brief=await readFile(join(dir,'dist/news-brief.html'),'utf8'),map=await readFile(join(dir,'dist/sitemap.xml'),'utf8');
  assert.match(page,/<title>Example molecule \| CAS 123-45-6 \| API \| LentoTech<\/title>/);assert.match(page,/示例别名/);assert.match(page,/synonym one/);assert.match(page,/&lt;script&gt;/);assert.doesNotMatch(page,/<script>alert/);assert.match(list,/data-search="[^"]*特殊词/);assert.match(full,/Unique article content/);assert.match(full,/CMC · process transfer/);assert.match(brief,/market intelligence/);assert.doesNotMatch(brief,/noindex/);assert.match(map,/products\/example-molecule/);assert.match(map,/news-full/);assert.match(map,/news-brief/);assert.doesNotMatch(map,/catalog-offline/);
});

test('daily industry briefs expose source links and dates in crawlable canonical pages',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-industry-brief-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml'])
    await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  const source='https://english.nmpa.gov.cn/2026-11/17/c_1228996.htm';
  const slug='news-industry-brief-2026-11-27';
  const canonical='https://lentotech.com/'+slug;
  await writeFile(join(dir,'content.json'),JSON.stringify({products:[],news:[]}));
  await writeFile(join(dir,'industry-news.json'),JSON.stringify([{date:'2026-11-27',stories:[
    {date:'2026-11-17',source:'NMPA',title:'Framework & <review>',url:source}
  ]}]));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const read=f=>readFile(join(dir,'dist',f),'utf8');
  assert.ok((await read('news.html')).includes('href="/'+slug+'"'));
  const page=await read(slug+'.html');
  assert.ok(page.includes('rel="canonical" href="'+canonical+'"'));
  assert.ok(page.includes('href="'+source+'"'));
  assert.match(page,/Framework &amp; &lt;review&gt;/);
  assert.match(page,/<time datetime="2026-11-17">/);
  assert.ok((await read('sitemap.xml')).includes('<loc>'+canonical+'</loc>'));
});

test('news search preserves source titles, anchor destinations and inquiry attribution', async () => {
  const dir=await mkdtemp(join(tmpdir(),'lento-news-discovery-'));
  for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','sitemap.xml'])
    await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
  const title='API manufacturing $& </script> review';
  const date='2026-12-13';
  const stories=['New & <feed>','EMA'].map((source,i)=>({source,date,title:i?title:'GMP approval news',url:'https://example.org/'+i}));
  await writeFile(join(dir,'content.json'),JSON.stringify({products:[],news:[]}));
  stories[1].summary='Study update <test> & context';
  await writeFile(join(dir,'industry-news.json'),JSON.stringify([{date,stories}]));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const read=f=>readFile(join(dir,'dist',f+'.html'),'utf8');
  const list=await read('news');
  const rows=JSON.parse(list.match(/id="press-index">([\s\S]*?)<\/script>/)[1]);
  assert.equal(rows[1][0],title);
  const [slug,anchor]=rows[1][3].split('#');
  const issue=await read(slug);
  assert.ok(list.includes('href="/'+slug+'#'+anchor+'"'));
  assert.ok(issue.includes('id="'+anchor+'"'));
  assert.ok(issue.includes('/contact?source='+slug));
  assert.ok(issue.includes('/products?source='+slug));
  assert.ok(issue.includes('href="https://example.org/1"'));
  assert.ok(!issue.includes(title));
  assert.ok(issue.includes('<h2>New &amp; &lt;feed&gt;</h2>'));
  assert.ok(issue.includes('<p>Study update &lt;test&gt; &amp; context</p>'));
  assert.ok(issue.indexOf('<h2>New &amp;') < issue.indexOf('<h2>EMA</h2>'));
  assert.doesNotMatch(list, /class="press-art/);
  assert.doesNotMatch(list, /lab-illustrative\.jpg/);
  stories[1].cover={url:'https://www.ema.europa.eu/files/gmp-photo.png',article:stories[1].url,alt:'Original GMP photo'};
  await writeFile(join(dir,'industry-news.json'),JSON.stringify([{date,stories}]));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  assert.match(await read('news'),/https:\/\/www\.ema\.europa\.eu\/files\/gmp-photo\.png/);
  assert.match(await read(slug),/Original cover · EMA/);
  stories[1].cover.article='https://example.org/unrelated';
  await writeFile(join(dir,'industry-news.json'),JSON.stringify([{date,stories}]));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  assert.doesNotMatch(await read('news'),/gmp-photo\.png/);
});

test('the default hero uses a text-first capability preview and preserves a managed hero',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-hero-'));
  for(const file of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','specialty-crystals.jpg','specialty-crystals-960.webp','specialty-crystals.webp'])await copyFile(new URL('../'+file,import.meta.url),join(dir,file));
  const build=async(site={})=>{
    await writeFile(join(dir,'content.json'),JSON.stringify({site,products:[],news:[]}));
    await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
    return readFile(join(dir,'dist/index.html'),'utf8');
  };
  const home=await build();
  assert.match(home,/precision-capability/);
  assert.doesNotMatch(home,/<img data-hero-image src="specialty-crystals\.jpg"/);
  const baseline=(await readFile(join(dir,'dist/specialty-crystals.jpg'))).length;
  assert((await readFile(join(dir,'dist/specialty-crystals.webp'))).length<baseline);
  assert((await readFile(join(dir,'dist/specialty-crystals-960.webp'))).length<baseline/2);
  const custom=await build({heroImage:'/uploads/approved-hero.png'});
  assert.match(custom,/<img data-hero-image src="\/uploads\/approved-hero\.png"/);
  assert.doesNotMatch(custom,/srcset="specialty-crystals-/);
});
