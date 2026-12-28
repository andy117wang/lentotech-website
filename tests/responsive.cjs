// Headless verification against the local static build only. No live form submission.
const {chromium}=require('playwright-core');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve('dist');
const dir='ui-preview';
fs.mkdirSync(dir,{recursive:true});
const failures=[];
const check=(ok,why)=>{if(!ok) failures.push(why)};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try {
  const page=await browser.newPage({viewport:{width:1440,height:960},reducedMotion:'reduce'});
  page.setDefaultTimeout(4500);
  page.on('pageerror',error=>failures.push(error.message));
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.hostname!=='lentotech.com'||route.request().method()!=='GET')return route.abort();
    let file=path.join(root,u.pathname==='/'?'index.html':u.pathname);
    if(!path.extname(file)&&fs.existsSync(file+'.html'))file+='.html';
    else if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
    else if(!path.extname(file))file+='.html';
    return file.startsWith(root+'/')&&fs.existsSync(file)? route.fulfill({path:file}):route.fulfill({status:404,body:''});
  });
  const shot=async(name,fullPage=false)=>page.screenshot({path:dir+'/'+name+'.jpg',quality:83,fullPage});
  const go=async(route,width)=>{
    await page.setViewportSize({width,height:width<600?850:960});
    await page.goto('https://lentotech.com/'+route);
    await page.evaluate(()=>document.fonts.ready);
  };
  const layout=async label=>{
    const result=await page.evaluate(()=>{
      const bad=[...document.querySelectorAll('main h1,main h2,.buyer-first-paths a,.buyer-list h3,.hero-search-controls button,#primary-links a,.buyer-answers article')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+3).map(n=>n.outerHTML.slice(0,76));
      if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page overflow '+document.documentElement.scrollWidth+' > '+innerWidth);
      if(document.querySelector('body>header').getBoundingClientRect().height>85)bad.push('header wraps');
      return bad;
    });
    check(!result.length,label+' '+result.join(', '));
    if(await page.locator('#catalog-query').count()){const size=await page.locator('.hero-search-form button[type=submit]').boundingBox();check(size&&size.height>=44&&size.width>=44,label+' usable search button');check(!!await page.locator('.hero-search-form button[type=submit]').getAttribute('aria-label'),label+' accessible search label');check(await page.locator('.hero-search-form button[type=submit]').evaluate(n=>[...n.querySelectorAll('svg,.action-label,[data-i18n]')].some(a=>{const r=a.getBoundingClientRect();return r.width>8&&r.height>8&&getComputedStyle(a).clipPath==='none'&&getComputedStyle(a).visibility==='visible'})),label+' visible search label or icon');}
  };
  for(const w of [1440,1151,1024,768,390,320]){
    await go('',w);
    for(const lang of ['en','zh','ja','es','pt']){
      await page.selectOption('#language',lang);
      await layout(w+' '+lang);
      if([1440,390].includes(w)&&['en','zh'].includes(lang))await shot('home-'+w+'-'+lang,lang==='en');
      if(w===390&&lang==='ja')await shot('japanese');
      if(w===320&&lang==='es')await shot('narrow');
    }
  }
  await page.selectOption('#language','en');
  for(const route of ['products','services','about','procurement-demand','news','contact','products/agomelatine','material-pneumocandin-b0','material-micafungin-sodium']){
    for(const width of [1440,1024,768,390]){
      await go(route,width);
      await layout(route+' '+width);
      await shot(route.replace(/\//g,'-')+'-'+width);
    }
  }
  await go('procurement-demand',390);
  await page.selectOption('#language','zh');
  check((await page.locator('h1').textContent()).includes('LentoTech'),'Chinese procurement title');
  await page.fill('#demand-query','Pneumocandin B0');
  check(await page.locator('.demand-card:visible').count()===1,'fermentation-family filter');
  check(await page.locator('.demand-card:visible details').evaluate(n=>n.open),'matching group expands');
  check(await page.locator('a[href*="role=supply"]').count()===0,'no supplier offer on buyer page');
  await page.locator('.demand-card:visible a[href*="product=Pneumocandin%20B0"]').click();
  await page.waitForFunction(()=>document.querySelector('#inquiry-form [name=product]')?.value==='Pneumocandin B0');
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='Product sourcing','buyer requirement path');
  check(await page.locator('#inquiry-form [name=product]').inputValue()==='Pneumocandin B0','exact product prefilled');
  for(const width of [1440,1024,768,390,320]){
    await go('supplier-partners?ref=LT-RFQ-ABC123&product=7-ACA',width);
    check(await page.locator('#inquiry-form [name=type]').inputValue()==='Supplier offer','supplier-only form');
    check(await page.locator('#supplier-reference').inputValue()==='LT-RFQ-ABC123','RFQ reference preserved');
    check(await page.locator('#supplier-product').inputValue()==='7-ACA','supplier product prefill');
    check(await page.locator('#primary-links').count()===1&&await page.locator('.contact-assistant').count()===0,'supplier navigation without buyer widget');
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'supplier no horizontal overflow '+width);
    await shot('supplier-partners-'+width);
  }
  await page.selectOption('#language','en');
  await go('',1440);
  check(await page.locator('.lt-home-cta').evaluate(n=>getComputedStyle(n).color!==getComputedStyle(n).backgroundColor),'workbench contrast');
  check(await page.locator('.buyer-first-paths [role=tab]').count()===0,'traditional workbench tabs removed');
  check(await page.locator('#catalog-query').count()===1,'unified search');
  await page.fill('#catalog-query','138112-76-2');
  check(await page.locator('.matcher-product').first().textContent()==='Agomelatine','CAS search');
  await shot('matched');
  await page.fill('#catalog-query','135575-42-7');
  check(await page.locator('#sourcing-results a[href="/material-pneumocandin-b0"]').count()===1,'scope material discovery');
  await page.locator('#sourcing-results a[href="/material-pneumocandin-b0"]').click();
  check(await page.locator('h1').textContent()==='Pneumocandin B0','material detail');
  await shot('material-pneumocandin-desktop');
  await page.locator('.material-actions a').nth(1).click();
  await page.waitForFunction(()=>document.querySelector('#inquiry-form [name=product]')?.value==='Pneumocandin B0');
  check(new URL(page.url()).searchParams.get('intent')==='documents','documents intent');
  await go('',390);
  await page.fill('#catalog-query','卡泊芬净 COA');
  check(await page.locator('#sourcing-results a[href*="intent=documents"]').count()===1,'Chinese documents intent');
  check(new URL(await page.locator('#sourcing-results a[href*="intent=documents"]').getAttribute('href'),'https://lentotech.com').searchParams.get('product')==='Caspofungin acetate','exact product document prefill');
  check(await page.locator('#sourcing-results .intent-action a').evaluate(a=>getComputedStyle(a).color==='rgb(255, 255, 255)'),'document action contrast');
  await shot('intent-mobile');
  await page.fill('#catalog-query','7-ACA');
  await page.locator('#sourcing-results a[href="/material-7-aca"]').first().click();
  check((await page.locator('h1').textContent()).includes('7-ACA'),'new 7-ACA detail');
  await go('',390);await page.fill('#catalog-query','GCLE');
  await page.locator('#sourcing-results a[href="/sourcing/cephalosporin-intermediates/#material-gcle"]').first().click();
  check(await page.locator('#material-gcle').count()===1,'scope anchor for GCLE');
  await go('',1440);
  await page.fill('#catalog-query','We manufacture FR901379');
  check(await page.locator('#sourcing-results a[href^="/supplier-partners"]').count()===1,'explicit supplier intent');
  check(await page.locator('#sourcing-results a[href*="role=buy"]').count()===0,'supplier isolated');
  await page.locator('#sourcing-results a[href^="/supplier-partners"]').click();
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='Supplier offer','supplier intent enters isolated intake');
  check(await page.locator('#supplier-product').inputValue()==='FR901379','supplier known product prefill');
  await go('',1440);
  await page.fill('#catalog-query','latest news');
  check(await page.locator('#sourcing-results .intent-result-row').count()>0,'related news searchable');
  await page.fill('#catalog-query','');
  await page.evaluate(()=>window.scrollTo(0,780));
  await page.waitForTimeout(180);
  check(await page.locator('body>header').evaluate(n=>n.getBoundingClientRect().height<=66),'compact header');
  await page.fill('#catalog-query','CDMO process development');
  await page.locator('#sourcing-results a[href*="topic=CDMO"]').click();
  await page.waitForFunction(()=>document.querySelector('#inquiry-form [name=type]')?.value==='CDMO project');
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='CDMO project','CDMO project inquiry type');
  await go('',390);
  await page.click('.site-menu');
  check(await page.locator('#primary-links').isVisible(),'mobile nav');
  await page.keyboard.press('Escape');
  check(!await page.locator('#primary-links').isVisible(),'close menu');
  await page.locator('[data-buyer-list] a[href*="contact"]').first().click();
  check(new URL(page.url()).searchParams.get('product')==='Amphotericin B','curated featured quote link');
  check(await page.locator('#inquiry-form').count()===1,'native inquiry form');
  // Product-specific English/Chinese and focused CDMO routes, with genuine inquiry wiring.
  for(const route of ['material-rifamycin-o','material-amphotericin-b','material-nystatin','sourcing/zh/materials/rifamycin-o/','sourcing/zh/materials/nystatin/','sourcing/cdmo/fermentation-cdmo/','sourcing/zh/cdmo/fermentation-cdmo/','sourcing/cdmo/api-purification/','sourcing/zh/cdmo/api-purification/','sourcing/cdmo/manufacturing-network/','sourcing/zh/cdmo/manufacturing-network/']){
    for(const width of [1440,1024,768,390,320]){
      await go(route,width);check(await page.locator('h1').count()===1,route+' one heading');
      check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' no overflow '+width);
      check((await page.locator('link[rel=canonical]').getAttribute('href'))==='https://lentotech.com/'+route,route+' canonical');
      if(width===390||width===1440)await shot('geo-'+route.replace(/\//g,'-')+'-'+width);
    }
  }
  await go('',390);await page.selectOption('#language','en');await page.keyboard.press('Control+k');check(await page.locator('#spotlight-query').evaluate(x=>document.activeElement===x),'global Spotlight keyboard search');await page.fill('#spotlight-query','Amphotericin B');await page.locator('#global-spotlight a[href="/material-amphotericin-b"]').first().waitFor({state:'visible'});await page.keyboard.press('Escape');await page.locator('#global-spotlight').waitFor({state:'hidden'});check(!await page.locator('#global-spotlight').isVisible(),'Spotlight closes by Escape');
  await page.locator('.featured-molecule .quote-add').first().click();check(await page.locator('.quote-bar:visible').count()===1,'home inquiry tray');await page.locator('.quote-bar a').click();check(new URL(page.url()).searchParams.getAll('item').length===1,'home multi-inquiry prefill');
  await go('',390);await page.locator('.quote-bar button').click();
  await go('',390);
  await page.locator('.featured-molecule').last().scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.querySelectorAll('.featured-molecule .molecule-structure img')].every(i=>i.complete&&i.naturalWidth>0));
  check(await page.locator('.featured-molecule .molecule-structure img').count()===6,'six verified core structure graphics');
  check(await page.locator('header').count()===1,'one header');
  check(!((await page.locator('body').textContent()).match(/Dose4Cure|Vietnamus\.store/)),'irrelevant retail warnings excluded from home');
  const contrast=await page.locator('footer a').first().evaluate(el=>{const rgb=x=>(x.match(/[\d.]+/g)||[]).slice(0,3).map(Number);const l=x=>rgb(x).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);const a=l(getComputedStyle(el).color),b=l(getComputedStyle(el.closest('footer')).backgroundColor);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)});
  check(contrast>=4.5,'footer text contrast AA');
  await go('news',390);check(!((await page.locator('body').textContent()).match(/Dose4Cure|Vietnamus\.store/)),'irrelevant retail warnings excluded from news');
  await go('supplier-partners',390);await page.locator('.site-menu').click();check(await page.locator('#primary-links:visible').count()===1,'supplier compact menu opens');await page.keyboard.press('Escape');check(await page.locator('#primary-links:visible').count()===0,'supplier compact menu closes');
  await go('products?q=14487-05-9',390);
  check(await page.locator('#precision-catalog-suggestions option').count()>0,'catalog immediate CAS suggestions');
  check(await page.locator('#scope-search-results a[href*="rifamycin-o"]').count()===1,'catalog CAS routes to Rifamycin O');
  check(!await page.locator('#no-results').isVisible(),'catalog scope results not falsely empty');
  await go('',390);await page.selectOption('#language','zh');await page.fill('#catalog-query','利福霉素O COA');
  check(await page.locator('#sourcing-results a[href="/sourcing/zh/materials/rifamycin-o/"]').count()===1,'Chinese Rifamycin O search');
  await page.locator('#sourcing-results a[href="/sourcing/zh/materials/rifamycin-o/"]').click();
  await page.locator('a[href*="intent=documents"]').first().click();
  check(await page.locator('#inquiry-form [name=product]').inputValue()==='Rifamycin O','Rifamycin O prefilled');
  await go('sourcing/zh/cdmo/api-purification/',390);await page.locator('.sp-primary').first().click();
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='CDMO project','CDMO service type');
  await go('',390);await page.selectOption('#language','en');
  // All nested specialty landing pages at desktop and narrow mobile widths.
  for(const lang of ['', 'zh/'])for(const slug of ['', 'cdmo/','fermentation-apis/','inhalation-apis/','cephalosporin-apis/','pharmaceutical-intermediates/','cephalosporin-intermediates/','quinolone-apis/','priority-apis/']){
    const route='sourcing/'+lang+slug;
    for(const width of [1440,1024,768,390,320]){
      await go(route,width);
      check(await page.locator('h1').count()===1,route+' heading');
      check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' no overflow '+width);
      check((await page.locator('link[rel=canonical]').getAttribute('href'))==='https://lentotech.com/'+route,route+' canonical');
      check(await page.locator('.sp-primary').first().getAttribute('href').then(v=>v.startsWith('/contact?source=sourcing-')),route+' direct intake');
      if([1440,390].includes(width)&&['','inhalation-apis/'].includes(slug))await shot('specialty-'+(lang?'zh':'en')+'-'+(slug?'inhalation':'hub')+'-'+width);
    }
  }
  await go('sourcing/zh/inhalation-apis/',390);
  await page.locator('#material-budesonide a[href*="intent=documents"]').click();
  await page.waitForFunction(()=>document.querySelector('#inquiry-form [name=product]')?.value==='Budesonide');
  check(await page.locator('#inquiry-form [name=product]').inputValue()==='Budesonide','specialty documents prefilled');
  check(new URL(page.url()).searchParams.get('source')==='sourcing-inhalation-apis','specialty source retained');
  check(await page.locator('#inquiry-form details').first().evaluate(d=>d.open),'specialty brief open');
  await go('sourcing/zh/quinolone-apis/',390);
  await page.locator('#material-levofloxacin-hemihydrate a[href*="intent=documents"]').click();
  check(await page.locator('#inquiry-form [name=product]').inputValue()==='Levofloxacin hemihydrate','quinolone docs exact prefill');
  await go('sourcing/zh/cdmo/manufacturing-network/',390);
  await page.locator('.sp-guide-grid article a').nth(3).click();
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='CDMO project','manufacturing network project type');
  check((await page.locator('#inquiry-form [name=product]').inputValue()).includes('Flexible small-molecule'),'capacity project prefill');
  await go('sourcing/cdmo/',1440);
  await page.locator('.sp-primary').first().click();
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='CDMO project','specialty CDMO direct type');
  await go('',390);
  await page.selectOption('#language','zh');
  check((await page.locator('[data-specialty="inhalation-apis"]').getAttribute('href')).includes('/sourcing/zh/'),'home language-specific specialty path');
  await page.fill('#catalog-query','吸入用原料药');
  check(await page.locator('#sourcing-results a[href="/sourcing/zh/inhalation-apis/"]').count()===1,'home specialty intent result');

 }finally{
   await browser.close();
   fs.writeFileSync(dir+'/checks.json',JSON.stringify(failures,null,2));
 }
 if(failures.length)throw Error(JSON.stringify(failures));
})().catch(error=>{console.error(error);process.exitCode=1});
