// Cross-browser layout smoke test (Firefox & WebKit engines via Playwright).
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const pw = require('playwright-core');

const engine = (process.env.LT_ENGINE || 'firefox').toLowerCase();
const launcher = pw[engine];
assert.ok(launcher, 'Unsupported Playwright engine: ' + engine);

const root = path.resolve('dist');
const fileFor = p => {
  const clean = p === '/' ? 'index.html' : p.replace(/^\/+/, '');
  const a = path.join(root, clean);
  return [a, a + '.html', path.join(a, 'index.html')].find(f => fs.existsSync(f) && fs.statSync(f).isFile());
};

(async () => {
  const browser = await launcher.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.route('**/*', async r => {
      const u = new URL(r.request().url());
      if (u.hostname !== 'lentotech.com' || r.request().method() !== 'GET') return r.abort();
      if (u.pathname === '/api/feedback') return r.fulfill({ json: { available: false } });
      const f = fileFor(u.pathname);
      return f ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
    });

    // 1. Homepage desktop alignment & box-sizing
    await page.goto('https://lentotech.com/');
    const home = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      boxBefore: getComputedStyle(document.body, '::before').boxSizing,
      h1X: document.querySelector('.hero-copy h1').getBoundingClientRect().left,
      pX: document.querySelector('.hero-copy > p:not(.hero-kicker)').getBoundingClientRect().left,
    }));
    assert.equal(home.overflow, false, engine + ' home 1440 overflow');
    assert.equal(home.boxBefore, 'border-box', engine + ' ::before box-sizing');
    assert.ok(Math.abs(home.h1X - home.pX) <= 1.5, engine + ' home h1/p misaligned: ' + JSON.stringify(home));

    // 2. /services flush-left alignment
    await page.goto('https://lentotech.com/services');
    const svc = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      xs: [
        document.querySelector('.about-intro h1').getBoundingClientRect().left,
        document.querySelector('.about-intro p').getBoundingClientRect().left,
        document.querySelector('.about-intro .lead-actions a').getBoundingClientRect().left,
        document.querySelector('.quality-page section h2').getBoundingClientRect().left,
      ],
    }));
    assert.equal(svc.overflow, false, engine + ' /services overflow');
    assert.ok(Math.max(...svc.xs) - Math.min(...svc.xs) <= 1.5, engine + ' /services misaligned: ' + JSON.stringify(svc.xs));

    // 3. Phase 3 table desktop fit + CTA gap
    await page.goto('https://lentotech.com/sourcing/phase-3-pipeline/');
    const p3 = await page.evaluate(() => {
      const w = document.querySelector('.table-wrap'), t = document.querySelector('.phase3-table');
      return {
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        wrapW: w.clientWidth,
        tableW: t.scrollWidth,
        gap: document.querySelector('main h2').getBoundingClientRect().top - document.querySelector('.lead-actions a').getBoundingClientRect().bottom,
      };
    });
    assert.equal(p3.overflow, false, engine + ' phase3 overflow');
    assert.ok(p3.tableW <= p3.wrapW + 2, engine + ' phase3 table clipped: ' + JSON.stringify(p3));
    assert.ok(p3.gap >= 20, engine + ' phase3 h2 gap too small: ' + p3.gap);

    // 4. Catalog invalid filter banner & count alignment
    await page.goto('https://lentotech.com/products?vertical=bogus');
    const cat = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      mainW: document.querySelector('.catalog-main').getBoundingClientRect().width,
      warnW: document.querySelector('#filter-warning').getBoundingClientRect().width,
      h1X: document.querySelector('.catalog-main h1').getBoundingClientRect().left,
      cntX: document.querySelector('#product-count').getBoundingClientRect().left,
    }));
    assert.equal(cat.overflow, false, engine + ' catalog overflow');
    assert.ok(cat.warnW >= cat.mainW * 0.95, engine + ' #filter-warning narrow: ' + JSON.stringify(cat));
    assert.ok(Math.abs(cat.cntX - cat.h1X) <= 1.5, engine + ' #product-count misaligned: ' + JSON.stringify(cat));

    // 5. Mobile 375x812 compact-view check
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('https://lentotech.com/products');
    await page.locator('[data-catalog-view=table]').click();
    const mob = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      metaW: document.querySelector('.compact-view .material-meta').getBoundingClientRect().width,
    }));
    assert.equal(mob.overflow, false, engine + ' mobile 375 overflow');
    assert.ok(mob.metaW >= 200, engine + ' mobile .material-meta crushed: ' + mob.metaW);

    // 6. Narrow 320x700 ZH home overflow check
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('https://lentotech.com/zh/');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1), false, engine + ' zh 320 overflow');

    assert.equal(errs.length, 0, errs.join('\n'));
    console.log('PASS cross-browser layout smoke:', engine);
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
