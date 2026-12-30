/* Verify the buyer UI against static production build; feedback is synthetic. */
const {chromium}=require('playwright-core'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('dist');
const fileFor=p=>{const a=path.join(root,p==='/'?'index.html':p),v=[a,a+'.html',path.join(a,'index.html')];return v.find(f=>fs.existsSync(f)&&fs.statSync(f).isFile())};
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{const p=await b.newPage({viewport:{width:1440,height:900}});let errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.hostname!=='lentotech.com'||r.request().method()!=='GET')return r.abort();if(u.pathname==='/api/feedback')return r.fulfill({json:{available:false}});const f=fileFor(u.pathname);return f?r.fulfill({path:f}):r.fulfill({status:404,body:''})});
await require('./brand-preview.cjs')(b,fileFor);
await p.goto('https://lentotech.com/');
await p.evaluate(()=>document.fonts.ready);
assert.equal(await p.locator('.featured-molecule').count(),9);
assert.equal(await p.locator('.phase3-card').count(),4);
assert.equal(await p.locator('[data-product-count]').textContent(),'105');
// Rapid selection must not retain a previous molecule's image or RFQ parameters.
await p.locator('[data-hero-mol="caspofungin-acetate"]').click();
await p.locator('[data-hero-mol="budesonide"]').click();
await p.waitForFunction(()=>{const i=document.querySelector('[data-hc-img]');return !i.hidden&&i.complete&&i.naturalWidth>0&&i.getAttribute('src')==='/molecules/5281004.svg'});
assert.equal(await p.locator('[data-hc-cas]').getAttribute('data-copy-val'),'51333-22-3');
assert.match(await p.locator('[data-hc-quote]').getAttribute('href'),/cas=51333-22-3/);
await p.locator('[data-hero-mol="budesonide"]').press('Home');
await p.waitForFunction(()=>{const i=document.querySelector('[data-hc-img]');return !i.hidden&&i.complete&&i.naturalWidth>0&&i.getAttribute('src')==='/molecules/5280965.svg'});
assert.equal(await p.locator('[data-hero-mol="amphotericin-b"]').getAttribute('aria-selected'),'true');
assert.equal(await p.locator('#hc-panel').getAttribute('aria-labelledby'),'hc-tab-amphotericin-b');
assert.equal(await p.locator('#primary-links a[href="/quality/"]').count(),1);
assert.equal(await p.locator('kbd').count(),0);
assert.equal(await p.locator('.discipline img').count(),4);
await p.locator('.discipline').first().scrollIntoViewIfNeeded();
await p.waitForFunction(()=>[...document.querySelectorAll('.discipline img,.crystal-art')].every(x=>x.complete&&x.naturalWidth>0));
assert.ok(await p.locator('[data-buyer-news] time').count()>0);
assert.equal(await p.locator('.featured-molecule:visible').count(),6);
await p.locator('.more-materials summary').click();
assert.equal(await p.locator('.featured-molecule:visible').count(),9);
const aligned=await p.locator('.featured-molecule .quote-add').evaluateAll(links=>new Set(links.map(x=>Math.round(x.getBoundingClientRect().left))).size);
assert.equal(aligned,1);
// The search must be reachable before the long product preview, even on a phone.
for(const lang of ['','zh/']){
  await p.goto('https://lentotech.com/'+lang);
  await p.evaluate(()=>document.fonts.ready);
  for(const width of [320,375,390]){
    await p.setViewportSize({width,height:844});
    const fits=await p.locator('#catalog-query').evaluate(input=>{
      const ctx=document.createElement('canvas').getContext('2d');
      const style=getComputedStyle(input);
      ctx.font=style.fontSize+' '+style.fontFamily;
      return ctx.measureText(input.placeholder).width+12<=input.clientWidth;
    });
    assert.ok(fits,'Clipped search hint at '+lang+width);
    const rows=await p.locator('.hero-routes a').evaluateAll(links=>new Set(links.map(el=>Math.round(el.getBoundingClientRect().top))).size);
    assert.equal(rows,1,'Wrapped search links at '+lang+width);
  }
}
const box=await p.locator('#catalog-query').boundingBox();
assert.ok(box&&box.y>0&&box.y+box.height<720,JSON.stringify(box));
await p.locator('#catalog-query').fill('COA DMF 1397-89-3');
await p.locator('#sourcing-results a[href*="intent=documents"]').first().click();
await p.waitForURL('**/zh/contact?**');
assert.equal(await p.locator('#brief-product').inputValue(),'Amphotericin B · CAS 1397-89-3');
assert.equal(await p.locator('#brief-documents').inputValue(),'COA, DMF');
await p.locator('a[data-static-lang=en]').click();
await p.waitForURL('**/contact?**');
assert.equal(await p.locator('#brief-documents').inputValue(),'COA, DMF');
assert.equal(await p.locator('.quote-docs button[aria-pressed=true]').count(),2);
await p.goto('https://lentotech.com/products');
const term=p.locator('#product-search');
for(const q of ['CAS No. 1397-89-3','1397893','CAS 号：１３９７‑８９‑３','Amphotericin B']){
  await term.fill(q);
  assert.equal(await p.locator('.catalog-card:visible').count(),1,q);
  assert.equal(await p.locator('.catalog-card:visible h2 a').textContent(),'Amphotericin B',q);
  assert.equal(await p.locator('#scope-search-results a[href$="/products/amphotericin-b"]').count(),0);
}
await p.locator('#core-vertical').selectOption('Quinolones');
await p.locator('[data-catalog-segment="API"]').click();
await p.locator('#clear-product-filters').click();
assert.equal(await p.locator('#core-vertical').inputValue(),'');
assert.equal(await p.locator('[data-catalog-segment=""]').getAttribute('aria-pressed'),'true');
assert.equal(await p.locator('.lt-search-clear').isVisible(),false);
assert.equal(await p.locator('.catalog-card:visible').count(),25);
for(let i=0;i<4;i++)await p.locator('#catalog-more').click();
assert.equal(await p.locator('.catalog-card:visible').count(),105);
await p.locator('[data-catalog-segment="Research"]').click();
assert.equal(await p.locator('.catalog-card:visible').count(),10);
assert.ok(p.url().includes('/products'));
await p.goto('https://lentotech.com/');
await p.keyboard.press('Control+k');
await p.locator('#spotlight-query').fill('CAS 1397-89-3');
await p.locator('#global-spotlight a[href="/products/amphotericin-b"]').waitFor({timeout:8000});
await p.keyboard.press('Escape');
await p.setViewportSize({width:1440,height:900});
await p.locator('#catalog-query').fill('1397-89-3');
await p.locator('#catalog-query').press('Enter');
await p.waitForURL('**/products/amphotericin-b?source=cas-lookup');
await p.goto('https://lentotech.com/');
await p.locator('[data-hero-mol="amphotericin-b"]').click();
await p.locator('[data-hc-quote]').click();
await p.waitForURL('**/contact?**');
assert.equal(await p.locator('#brief-product').inputValue(),'Amphotericin B · CAS 1397-89-3');
assert.ok(await p.locator('#brief-product').isVisible());
await p.locator('#requirement').fill('Synthetic draft only');
await p.locator('#privacy-consent').check();
await p.locator('a[data-static-lang=zh]').click();
await p.waitForURL('**/zh/contact?**');
assert.equal(await p.locator('#brief-product').inputValue(),'Amphotericin B · CAS 1397-89-3');
assert.equal(await p.locator('#requirement').inputValue(),'Synthetic draft only');
assert.equal(await p.locator('#privacy-consent').isChecked(),false);
assert.ok(!p.url().includes('Synthetic'));
assert.equal(await p.evaluate(()=>sessionStorage.getItem('lentotech:locale-draft')),null);
await p.goto('https://lentotech.com/products');assert.equal(await p.locator('.catalog-card').count(),105);assert.equal(await p.locator('#core-vertical').isVisible(),true);
await p.locator('#core-vertical').selectOption('Quinolones');assert.equal(await p.locator('#core-vertical option:checked').isDisabled(),false);assert.equal(await p.locator('#core-vertical').inputValue(),'Quinolones');
assert.ok(await p.locator('.catalog-card:visible').filter({hasText:'Nemonoxacin malate hemihydrate'}).count());
await p.locator('#core-vertical').selectOption('');assert.equal(await p.locator('#product-type option').count(),4);assert.equal(await p.locator('#area-filter').isVisible(),false);assert.equal(await p.locator('#stage-filter').isVisible(),false);assert.equal(await p.locator('.catalog-card .identity-visual').count(),0);await p.locator('[data-catalog-view=table]').click();assert.ok(await p.locator('.catalog-grid.compact-view').count());await p.locator('[data-catalog-view=grid]').click();let buttons=p.locator('.catalog-card .quote-add');for(let i=0;i<10;i++)await buttons.nth(i).click();assert.equal(await p.locator('.catalog-card.is-chosen').count(),10);assert.equal(await buttons.nth(10).isDisabled(),true);
await p.locator('.quote-bar a').click();await p.locator('.selected-materials > button').first().waitFor();assert.equal(await p.locator('.selected-materials > button').count(),10);await p.locator('.selected-materials > button').first().click();assert.equal(await p.locator('.selected-materials > button').count(),9);assert.equal(await p.locator('#requirement').inputValue(),'');
assert.equal(await p.locator('#requirement').evaluate(el=>el.required),false);
const selected=await p.locator('#inquiry-form').evaluate(el=>new FormData(el).get('selectedProducts'));
assert.equal(selected.split('\n').length,10);
assert.match(selected,/^Requested products\n/);
assert.equal(await p.locator('label.consent a').getAttribute('href'),'/privacy');await p.reload();await p.locator('.selected-materials > button').first().waitFor();assert.equal(await p.locator('.selected-materials > button').count(),9);await p.goto('https://lentotech.com/products');await p.locator('.catalog-card .quote-add').first().waitFor();assert.equal(await p.locator('.catalog-card.is-chosen').count(),9);
await p.goto('https://lentotech.com/zh/supplier-partners?ref=LT-RFQ-ABC123');assert.equal(await p.locator('[name=type]').inputValue(),'Supplier offer');assert.equal(await p.locator('[name=reference]').inputValue(),'LT-RFQ-ABC123');await p.locator('#supplier-query').fill('Pneumocandin B0');assert.equal(await p.locator('.supplier-family:visible').count(),1);
await p.goto('https://lentotech.com/quality/');assert.equal(await p.locator('.quality-responsibility article').count(),3);assert.ok(await p.locator('a[href*="lentotech-company-quality-overview-en.pdf"]').count()>0);assert.ok(await p.locator('.quality-matrix tbody tr').count()>=5);await p.goto('https://lentotech.com/products/amphotericin-b');assert.equal(await p.locator('.buyer-product-matrix tbody tr').count(),3);await p.goto('https://lentotech.com/services');assert.equal(await p.locator('.service-evidence-grid article').count(),4);for(const route of ['/zh/quality/','/zh/privacy','/zh/terms','/zh/procurement-demand','/zh/supplier-partners']){await p.goto('https://lentotech.com'+route);assert.equal(await p.locator('html').getAttribute('lang'),'zh-CN');assert.equal(await p.locator('footer a[href="/zh/privacy"]').count(),1);}
for(const locale of ['', '/zh']){
 await p.goto('https://lentotech.com'+locale+'/');
 const loaded=p.waitForResponse(r=>r.url().includes('/intent-index-'));
 await p.locator('#catalog-query').fill(locale?'两性梅素':'amphotericn');
 await loaded;
 await p.locator('#sourcing-results .matcher-example').first().click();
 await p.locator('#sourcing-results .matcher-product[href*="amphotericin-b"]').first().waitFor();
 await p.locator('.phase3-card a[href*="product=Orforglipron"]').first().click();
 assert.equal(await p.locator('[name=type]').inputValue(),'CDMO project');
 assert.equal(await p.locator('.selected-materials').count(),0);
 assert.match(await p.locator('[name=product]').inputValue(),/Orforglipron/);
 await p.goto('https://lentotech.com'+locale+'/contact?item=Amphotericin+B');
 assert.equal(await p.locator('[name=product]').inputValue(),'Amphotericin B');
 assert.equal(await p.locator('#requirement').evaluate(el=>el.required),false);
 await p.locator('#requirement').fill('Preserve my own notes');
 await p.locator('.selected-materials > button').first().click();
 assert.equal(await p.locator('[name=product]').inputValue(),'');
 assert.equal(new URL(p.url()).searchParams.has('item'),false);
 assert.equal(await p.locator('#requirement').evaluate(el=>el.required),true);
 assert.equal(await p.locator('#requirement').inputValue(),'Preserve my own notes');
 await p.locator('.lt-undo button').click();
 assert.equal(await p.locator('[name=product]').inputValue(),'Amphotericin B');
 await p.goto('https://lentotech.com'+locale+'/supplier-partners?item=Buyer&product=Buyer&topic=CDMO+project');
 assert.equal(await p.locator('.selected-materials').count(),0);
 assert.equal(await p.locator('[name=product]').inputValue(),'');
 assert.equal(await p.locator('[name=requirement]').inputValue(),'');
 await p.goto('https://lentotech.com'+locale+'/products/orforglipron');
 await p.locator('.tds-aside-actions a').first().click();
 assert.equal(await p.locator('[name=type]').inputValue(),'CDMO project');
 assert.match(await p.locator('[name=product]').inputValue(),/Orforglipron/);
 assert.ok(await p.locator('[name=requirement]').inputValue());
 assert.equal(await p.locator('.selected-materials').count(),0);
 await p.goto('https://lentotech.com'+locale+'/products?q=ceftriaxone');
 assert.match(await p.locator('#product-count').innerText(),/2 (additional profiles|项扩展档案)/);
}
// Layout alignment & regression gates (desktop 1440, tablet 830, mobile 375).
await p.setViewportSize({width:1440,height:900});
await p.goto('https://lentotech.com/');
const homeBox=await p.evaluate(()=>({
  boxBefore:getComputedStyle(document.body,'::before').boxSizing,
  h1X:document.querySelector('.hero-copy h1').getBoundingClientRect().left,
  pX:document.querySelector('.hero-copy > p:not(.hero-kicker)').getBoundingClientRect().left,
}));
assert.equal(homeBox.boxBefore,'border-box');
assert.ok(Math.abs(homeBox.h1X-homeBox.pX)<=1,'Home hero h1/p misaligned: '+JSON.stringify(homeBox));
await p.goto('https://lentotech.com/services');
const svcBox=await p.evaluate(()=>({
  h1X:document.querySelector('.about-intro h1').getBoundingClientRect().left,
  pX:document.querySelector('.about-intro p').getBoundingClientRect().left,
  ctaX:document.querySelector('.about-intro .lead-actions a').getBoundingClientRect().left,
  h2X:document.querySelector('.quality-page section h2').getBoundingClientRect().left,
  h3X:document.querySelector('.service-evidence-grid h3').getBoundingClientRect().left,
  h3pX:document.querySelector('.service-evidence-grid p').getBoundingClientRect().left,
}));
assert.ok(Math.max(svcBox.h1X,svcBox.pX,svcBox.ctaX,svcBox.h2X)-Math.min(svcBox.h1X,svcBox.pX,svcBox.ctaX,svcBox.h2X)<=1,'/services left edges misaligned: '+JSON.stringify(svcBox));
assert.ok(Math.abs(svcBox.h3X-svcBox.h3pX)<=1,'/services card h3/p misaligned: '+JSON.stringify(svcBox));
await p.goto('https://lentotech.com/sourcing/phase-3-pipeline/');
const p3Fit=await p.evaluate(()=>{const w=document.querySelector('.table-wrap'),t=document.querySelector('.phase3-table');return{wrapW:w.clientWidth,tableW:t.scrollWidth,h2Top:document.querySelector('main h2').getBoundingClientRect().top,ctaBot:document.querySelector('.lead-actions a').getBoundingClientRect().bottom}});
assert.ok(p3Fit.tableW<=p3Fit.wrapW+2,'Phase 3 table clips at 1440px: '+JSON.stringify(p3Fit));
assert.ok(p3Fit.h2Top-p3Fit.ctaBot>=20,'Phase 3 h2 collides with CTA: '+JSON.stringify(p3Fit));
await p.goto('https://lentotech.com/products?vertical=bogus');
const catBox=await p.evaluate(()=>({
  mainW:document.querySelector('.catalog-main').getBoundingClientRect().width,
  warnW:document.querySelector('#filter-warning').getBoundingClientRect().width,
  h1X:document.querySelector('.catalog-main h1').getBoundingClientRect().left,
  cntX:document.querySelector('#product-count').getBoundingClientRect().left,
}));
assert.ok(catBox.warnW>=catBox.mainW*0.95,'#filter-warning too narrow: '+JSON.stringify(catBox));
assert.ok(Math.abs(catBox.cntX-catBox.h1X)<=1,'#product-count not flush left: '+JSON.stringify(catBox));
await p.setViewportSize({width:830,height:900});
await p.goto('https://lentotech.com/');
const tabBox=await p.evaluate(()=>({
  h1X:document.querySelector('.hero-copy h1').getBoundingClientRect().left,
  h2X:document.querySelector('.obsidian-cdmo h2, main section h2').getBoundingClientRect().left,
}));
assert.ok(Math.abs(tabBox.h1X-tabBox.h2X)<=2,'Tablet 830px hero h1 jumped vs h2: '+JSON.stringify(tabBox));
await p.setViewportSize({width:375,height:812});
await p.goto('https://lentotech.com/products');
await p.locator('[data-catalog-view=table]').click();
const mobMeta=await p.evaluate(()=>document.querySelector('.compact-view .material-meta').getBoundingClientRect().width);
assert.ok(mobMeta>=200,'Mobile compact-view .material-meta crushed: '+mobMeta);
assert.equal(errs.length,0,errs.join('\n'));console.log('PASS: 9 aligned materials, 4 research spotlights, 4 specialties, exact CAS lookup and bilingual RFQ draft, 105 unified catalog cards, 10-item cart and removal, separate Chinese supplier intake, localized compliance routes, layout alignment gates, no runtime errors.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
