// Capture both languages on the local static build. Never send an inquiry.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

module.exports = async function brandPreview(browser, fileFor, variant = 'B') {
  const dir = 'ui-preview/brand-' + variant;
  fs.mkdirSync(dir, {recursive: true});
  const rows = [], errors = [];
  const page = await browser.newPage({reducedMotion: 'reduce'});
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', r => {
    const url = new URL(r.request().url());
    if (url.hostname !== 'lentotech.com' || r.request().method() !== 'GET') return r.abort();
    if (url.pathname === '/api/feedback') return r.fulfill({json:{available:false}});
    const file = fileFor(url.pathname);
    if (!file && r.request().resourceType() === 'font') errors.push(url.pathname);
    return file ? r.fulfill({path:file}) : r.fulfill({status:404,body:''});
  });
  await page.addInitScript(() => {
    window.vitals = {lcp:0,cls:0};
    new PerformanceObserver(list => {
      for (const item of list.getEntries()) window.vitals.lcp = item.startTime;
    }).observe({type:'largest-contentful-paint',buffered:true});
    new PerformanceObserver(list => {
      for (const item of list.getEntries()) if (!item.hadRecentInput) window.vitals.cls += item.value;
    }).observe({type:'layout-shift',buffered:true});
  });
  const sections = {hero:'.crystal',specialties:'.disciplines',materials:'.selection-list',
    cdmo:'.obsidian-cdmo',quality:'.qualification',news:'.reports',contact:'#inquiry-form'};
  for (const width of [1440,1280,768,390,360,320]) for (const lang of ['en','zh']) {
    const base = 'https://lentotech.com/' + (lang === 'zh' ? 'zh/' : '');
    const key = lang + '-' + width;
    await page.setViewportSize({width,height:width <= 390 ? 800 : 900});
    await page.goto(base);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    const row = await page.evaluate(() => {
      const rect = s => document.querySelector(s).getBoundingClientRect();
      const styles = s => {
        const {fontFamily,fontSize,fontWeight,lineHeight,color} = getComputedStyle(document.querySelector(s));
        return {fontFamily,fontSize,fontWeight,lineHeight,color};
      };
      return {...window.vitals, height:document.documentElement.scrollHeight,hero:rect('.crystal').height,
        search:rect('.lookup button').bottom,quote:rect('.hero-routes a[href*="contact"]').bottom,
        cta:Math.min(...[...document.querySelectorAll('.hero-routes a,.lookup button')].map(n=>n.getBoundingClientRect().height)),
        h1:styles('h1'),h2:styles('.section-line h2'),h3:styles('.discipline h3'),copy:styles('.hero-copy>p:last-of-type'),
        fonts:[...document.fonts].filter(f=>f.status==='error').length,
        serifLoaded:[...document.fonts].some(f=>f.family==='SourceSerif'&&f.status==='loaded')};
    });
    rows.push({key,...row});
    console.log(variant,key,JSON.stringify(row));
    if (row.fonts || (variant==='B' && ((lang==='en' && !row.serifLoaded) || row.cta<44 || row.quote>700 || row.search>700))) errors.push(key+' CTA or font');
    if (await page.locator('h1').count()!==1) errors.push(key+' H1');
    const pdf = await page.locator('.qualification a[href$=".pdf"]').first().getAttribute('href');
    assert.equal(fs.readFileSync(fileFor(pdf)).subarray(0,5).toString(),'%PDF-');
    for (const [name,selector] of Object.entries(sections)) {
      if (name==='contact') {
        await page.goto(base+'contact');
        await page.evaluate(()=>document.fonts.ready);
      }
      if (await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) errors.push(key+' '+name+' overflow');
      const shot = {path:path.join(dir,key+'-'+name+'.jpg'),quality:82,animations:'disabled'};
      if (name==='hero') await page.screenshot(shot);
      else {
        const section=page.locator(selector);
        await section.scrollIntoViewIfNeeded();
        await section.evaluate(el=>Promise.all([...el.querySelectorAll('img')].map(i=>{i.loading='eager';return i.decode()})));
        await section.screenshot(shot);
      }
    }
    await page.goto(base+'about');
    await page.locator('.about-view img').evaluate(img=>img.decode());
    await page.evaluate(()=>document.fonts.ready);
    const about = await page.evaluate(()=>{
      const h=document.querySelector('.about-intro h1');
      const style=getComputedStyle(h);
      const photo=document.querySelector('.about-view img');
      const links=[...document.querySelectorAll('.about-intro .lead-actions a')];
      return {
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        width:photo.clientWidth,src:photo.currentSrc.split('/').pop(),
        heading:[style.fontFamily,style.fontWeight,style.fontSize,style.lineHeight],
        lines:Math.round(h.getBoundingClientRect().height/parseFloat(style.lineHeight)),
        cta:links.map(link=>link.getBoundingClientRect().height),
        targets:links.map(link=>link.pathname),
        serif:[...document.fonts].some(f=>f.family==='SourceSerif'&&f.status==='loaded'),
        fontErrors:[...document.fonts].filter(f=>f.status==='error').length
      };
    });
    console.log('About',key,JSON.stringify(about));
    rows.at(-1).about=about;
    if(about.fontErrors || about.overflow || about.width<250 || about.cta.some(v=>v<44) ||
       (lang==='en' && (!about.serif || !about.heading[0].startsWith('SourceSerif')))) errors.push('About '+key);
    assert.deepEqual(about.targets,lang==='en'?['/contact','/products']:['/zh/contact','/zh/products']);
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('.doc-stack a[href="/china-supply-network-'+lang+'.svg"]').count(),1);
    await page.screenshot({path:path.join(dir,key+'-about.jpg'),quality:88,animations:'disabled',fullPage:true});
    if (variant === 'B') {
      const routes=['news','products','services','quality/','contact','sourcing/fermentation-apis/','products/nystatin','insights/'];
      const screens={};
      for (const route of routes) {
        await page.goto(base+route);
        await page.evaluate(()=>document.fonts.ready);
        if (['services','quality/'].includes(route)) await page.locator('.about-view img').evaluate(img=>img.decode());
        const metrics=await page.evaluate(()=>{
          const headings=document.querySelectorAll('main h1');
          const heading=headings[0];
          return {overflow:document.documentElement.scrollWidth-innerWidth,h1:headings.length,
            top:Math.round(heading.getBoundingClientRect().top-document.querySelector('.editorial-header').getBoundingClientRect().bottom),
            height:Math.round(heading.getBoundingClientRect().height)};
        });
        screens[route]=metrics;
        if (route==='products') {
          const add = page.locator('.catalog-card:visible .quote-add').first();
          await add.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
          const reachable=await add.evaluate(el=>{
            const contact=document.querySelector('#lt-chat-btn');
            const a=el.getBoundingClientRect(), b=contact.getBoundingClientRect();
            const hit=(x,y)=>document.elementFromPoint(x,y);
            return !!contact.getAttribute('aria-label') &&
              contact.contains(hit(b.x+b.width/2,b.y+b.height/2)) &&
              !(a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top) &&
              el.contains(hit(a.right-8,a.y+a.height/2));
          });
          assert.ok(reachable,lang+' '+width+' contact and quote hit targets');
          await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
          const selector=page.locator('#core-vertical');
          assert.ok(await selector.isVisible());
          assert.equal(await selector.inputValue(),'');
          assert.deepEqual(await selector.locator('option').evaluateAll(opts=>opts.map(o=>o.value)),
            ['','Research','Fermentation APIs','Cephalosporins','Quinolones','Inhalation APIs','Key Intermediates','Extended Catalog']);
          await selector.selectOption('Fermentation APIs');
          assert.ok((await page.locator('.catalog-card:visible').count())>0);
          assert.equal(await page.locator('.catalog-card:visible:not([data-vertical="Fermentation APIs"])').count(),0);
          await selector.selectOption('');
          assert.ok(await page.locator('.catalog-card:visible .material-copy p:not(.material-inn)').first().isVisible());
          assert.ok(await selector.evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
        }
        if (route==='products/nystatin') {
          assert.equal(await page.locator('.tds-sticky-card details[open]').count(),0);
          assert.equal(await page.locator('.tds-aside-actions a').count(),2);
        }
        if (metrics.overflow>1 || metrics.h1!==1 || metrics.top<0) errors.push(key+' '+route+JSON.stringify(metrics));
        await page.screenshot({path:path.join(dir,key+'-page-'+route.replaceAll('/','_')+'.jpg'),quality:86,animations:'disabled'});
        if (route==='news') {
          assert.equal(await page.locator('.nr-lead:visible').count(),1);
          assert.equal(await page.locator('.nr-analysis[open],.nr-tools details[open],img[src*="news-placeholder"]').count(),0);
          const visible=page.locator('.lt-nr-card:visible');
          const total=await page.locator('.lt-nr-card').count();
          assert.equal(await visible.count(),Math.min(total,6)-1);
          if (width===390 || width===1440) {
            if (total>6) {
              await page.locator('#nr-more').click();
              assert.equal(await visible.count(),Math.min(total,12)-1);
            }
            await visible.first().locator('summary').click();
            assert.ok(await visible.first().locator('.nr-analysis p').first().isVisible());
            await page.locator('#lt-nr-search').fill('zzz-no-result');
            assert.ok(await page.locator('#lt-nr-empty').isVisible());
            await page.locator('#lt-nr-reset').click();
            await page.locator('.nr-tools summary').click();
            await page.locator('[data-filter-body="FDA"]').click();
            assert.equal(await visible.count(),await page.locator('.lt-nr-card[data-body="FDA"]').count());
            assert.equal(await page.locator('.lt-nr-card:visible:not([data-body="FDA"])').count(),0);
            await page.reload();
            assert.equal(await page.locator('[data-filter-body="FDA"]').getAttribute('aria-pressed'),'true');
            await page.locator('#lt-nr-reset').click();
            await page.locator('a[href="#buyer-guide"]').click();
            await page.locator('[data-open-checklist]').click();
            assert.ok(await page.locator('#lt-checklist-dialog').isVisible());
            assert.equal(await page.locator('#lt-checklist-dialog a[download]').getAttribute('href'),pdf);
            await page.keyboard.press('Escape');
            assert.equal(await page.locator('#lt-checklist-dialog').isVisible(),false);
          }
        }
      }
      rows.at(-1).screens=screens;
      console.log('Layouts',key,JSON.stringify(screens));
    }
  }
  fs.writeFileSync(dir+'/metrics.json',JSON.stringify(rows,null,2));
  if (variant==='B') {
    await page.setViewportSize({width:390,height:844});
    await page.goto('https://lentotech.com/');
    await page.locator('.hc-top').click();
    await page.locator('[data-hero-mol="budesonide"]').click();
    assert.equal(await page.locator('[data-hc-cas]').getAttribute('data-copy-val'),'51333-22-3');
    await page.locator('.selection-list .quote-add').first().click();
    await page.goto('https://lentotech.com/products');
    await page.locator('.catalog-card:has(a[href="/products/nystatin"]) .quote-add').first().click();
    const overlap = await page.evaluate(()=>{
      const a=document.querySelector('.quote-bar').getBoundingClientRect();
      const b=document.querySelector('#lt-chat-btn').getBoundingClientRect();
      return a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
    });
    assert.equal(overlap,false,'Basket overlaps product finder');
    await page.locator('.quote-bar a').click();
    await page.locator('.selected-materials button').first().click();
    await page.locator('.lt-undo button').click();
    assert.equal(await page.locator('.selected-materials button').count(),2);
  }
  await page.close();
  assert.deepEqual(errors,[]);
  console.log('PASS',variant,fs.readdirSync(dir).filter(x=>x.endsWith('.jpg')).length,'section captures, 12 bilingual layouts, checklist and font checks');
};
