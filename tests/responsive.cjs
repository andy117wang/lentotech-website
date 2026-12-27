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
    if(!path.extname(file))file+='.html';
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
  };
  for(const w of [1440,1151,1080,768,390,320]){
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
  for(const route of ['products','services','about','procurement-demand','news','contact','product-agomelatine']){
    for(const width of [1440,390]){
      await go(route,width);
      await layout(route+' '+width);
      await shot(route+'-'+width);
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
  for(const width of [1440,390,320]){
    await go('supplier-partners?ref=LT-RFQ-ABC123&product=7-ACA',width);
    check(await page.locator('#inquiry-form [name=type]').inputValue()==='Supplier offer','supplier-only form');
    check(await page.locator('#supplier-reference').inputValue()==='LT-RFQ-ABC123','RFQ reference preserved');
    check(await page.locator('#supplier-product').inputValue()==='7-ACA','supplier product prefill');
    check(await page.locator('#primary-links,.contact-assistant').count()===0,'supplier no buyer navigation');
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'supplier no horizontal overflow '+width);
    await shot('supplier-partners-'+width);
  }
  await page.selectOption('#language','en');
  await go('',1440);
  check(await page.locator('.lt-home-cta').evaluate(n=>getComputedStyle(n).color!==getComputedStyle(n).backgroundColor),'workbench contrast');
  check(await page.locator('.buyer-first-paths [role=tab]').count()===3,'role tab count');
  await page.locator('#api-panel-tab').focus();
  await page.keyboard.press('ArrowRight');
  check(await page.locator('#partner-panel').isVisible(),'keyboard CDMO tab');
  await page.keyboard.press('Home');
  check(await page.locator('#api-panel').isVisible(),'keyboard return');
  await page.fill('#catalog-query','138112-76-2');
  check(await page.locator('.matcher-product').first().textContent()==='Agomelatine','CAS search');
  await shot('matched');
  await page.fill('#catalog-query','');
  if(await page.locator('.buyer-first-paths [role=tab]').count()){
    for(const i of [1,2,0]){
      const tab=page.locator('.buyer-first-paths [role=tab]').nth(i);
      await tab.click();
      check(await tab.getAttribute('aria-selected')==='true','role tab '+i);
      check(await page.locator('[role=tabpanel]:visible').count()===1,'single role panel '+i);
      if(i===1)await shot('cdmo');
    }
  }
  await page.evaluate(()=>window.scrollTo(0,780));
  await page.waitForTimeout(180);
  check(await page.locator('body>header').evaluate(n=>n.getBoundingClientRect().height<=66),'compact header');
  await page.locator('#partner-panel-tab').click();
  await page.locator('#partner-panel .path-main').click();
  await page.waitForFunction(()=>document.querySelector('#inquiry-form [name=type]')?.value==='CDMO project');
  check(await page.locator('#inquiry-form [name=type]').inputValue()==='CDMO project','CDMO project inquiry type');
  await go('',390);
  await page.click('.site-menu');
  check(await page.locator('#primary-links').isVisible(),'mobile nav');
  await page.keyboard.press('Escape');
  check(!await page.locator('#primary-links').isVisible(),'close menu');
  await page.locator('[data-buyer-list] a[href*="contact"]').first().click();
  check(new URL(page.url()).searchParams.get('product')==='Agomelatine','quote link');
  check(await page.locator('#inquiry-form').count()===1,'native inquiry form');
 }finally{
   await browser.close();
   fs.writeFileSync(dir+'/checks.json',JSON.stringify(failures,null,2));
 }
 if(failures.length)throw Error(JSON.stringify(failures));
})().catch(error=>{console.error(error);process.exitCode=1});
