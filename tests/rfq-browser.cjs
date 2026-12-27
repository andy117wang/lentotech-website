const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:960}});const root=path.resolve('dist');
 try{
 const synthetic=[
 {id:'abcdef12-3456-7890-abcd-0123456789ab',name:'PRIVATE BUYER',email:'private-buyer@example.invalid',type:'Product sourcing',message:'Product: Pneumocandin B0\nPRIVATE BUYER SECRET',status:'new',created_at:'2026-12-27'},
 {id:'12121212-3456-7890-abcd-0123456789ab',name:'SUPPLIER QA',email:'supplier@example.invalid',type:'Supplier offer',message:'Inquiry source: LentoTech procurement — Supplier offer\nLentoTech RFQ reference: LT-RFQ-ABCDEF123456',status:'new',created_at:'2026-12-27'}
 ];
 await page.route('**/*',route=>{const req=route.request(),u=new URL(req.url());if(req.method()!=='GET')return route.abort();
 if(u.hostname==='api.github.com'&&u.pathname.endsWith('/contents/content.json'))return route.fulfill({json:{sha:'synthetic',content:fs.readFileSync(path.resolve('content.json')).toString('base64')}});
 if(u.hostname!=='lentotech.com')return route.abort();
 if(u.pathname==='/api/feedback')return route.fulfill({json:{items:synthetic}});
 let file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!path.extname(file))file+='.html';
 return file.startsWith(root+'/')&&fs.existsSync(file)?route.fulfill({path:file}):route.fulfill({status:404,body:''});});
 await page.goto('https://lentotech.com/manage');await page.fill('#token','synthetic_only_not_a_real_token');await page.click('#connect');await page.locator('#load-feedback').click();await page.waitForFunction(()=>document.querySelector('#feedback-list')?.innerText.includes('PRIVATE BUYER'));
 assert.equal(await page.locator('#feedback-list .entry').count(),1);assert.equal(await page.locator('#feedback-list .rfq-draft').count(),1);
 await page.locator('#feedback-list .rfq-draft summary').click();await page.locator('#feedback-list .rfq-draft input').first().fill('Pneumocandin B0');await page.locator('#feedback-list .rfq-draft input').nth(2).fill('10 kg');await page.getByText('生成草稿（不发送）',{exact:true}).click();const draft=await page.locator('#feedback-list .rfq-draft textarea').inputValue();
 assert.match(draft,/LT-RFQ-ABCDEF123456/);assert.match(draft,/10 kg/);assert.doesNotMatch(draft,/PRIVATE BUYER|example.invalid|SECRET/);
 await page.selectOption('#feedback-role','suppliers');await page.waitForFunction(()=>document.querySelector('#feedback-list')?.innerText.includes('SUPPLIER QA'));assert.equal(await page.locator('#feedback-list .entry').count(),1);assert.equal(await page.locator('#feedback-list .rfq-draft').count(),0);assert.doesNotMatch(await page.locator('#feedback-list').innerText(),/PRIVATE BUYER/);
 await page.goto('https://lentotech.com/supplier-partners?ref=LT-RFQ-ABC123');await page.fill('#supplier-query','Pneumocandin B0');assert.equal(await page.locator('.supplier-family:visible').count(),1);await page.locator('.supplier-family:visible [data-supplier-product="Pneumocandin B0"]').click();assert.equal(await page.locator('#supplier-product').inputValue(),'Pneumocandin B0');assert.equal(await page.locator('#supplier-reference').inputValue(),'LT-RFQ-ABC123');
 console.log('Synthetic buyer queue → anonymized RFQ draft → separate supplier queue and product selection: PASS');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
