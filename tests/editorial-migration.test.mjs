import test from 'node:test';import assert from 'node:assert/strict';import {mkdtemp,readFile,writeFile,copyFile} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {promisify} from 'node:util';import {execFile} from 'node:child_process';
test('semantic detail routes preserve each record, legacy redirect, search and canonical discovery',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'lento-semantic-'));
 for(const f of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','index.html','news.html','products.html','services.html','manage.html','404.html','sitemap.xml','editorial.css','editorial-shell.js'])await copyFile(new URL('../'+f,import.meta.url),join(dir,f));
 const fixtures=[{id:'product-1',name:'Agomelatine',cas:'138112-76-2',detail:'product-agomelatine.html'},{id:'product-2',name:'Example API',category:'API'},{id:'product-3',name:'Example-API',category:'Intermediate'},{id:'product-4',name:'Unknown material',cas:'Not supplied'}];
 await writeFile(join(dir,'content.json'),JSON.stringify({products:fixtures,news:[]}));
 await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);const read=f=>readFile(join(dir,'dist',f),'utf8');
 const redirects=await read('_redirects'),map=await read('sitemap.xml'),llms=await read('llms.txt'),index=JSON.parse(await read('public-search.json'));
 const rows=index.filter(x=>x.path.startsWith('/products/'));assert.equal(rows.length,4);assert.equal(new Set(rows.map(x=>x.path)).size,4);
 for(const [i,old] of ['product-agomelatine','catalog-product-2','catalog-product-3','catalog-product-4'].entries()){
  const x=rows.find(r=>r.name===fixtures[i].name);assert.ok(x);
  assert.ok(redirects.includes('/'+old+' '+x.path+' 301'));assert.ok(redirects.includes('/'+old+'.html '+x.path+' 301'));
  const h=await read(x.path.slice(1)+'.html');assert.ok(h.includes('rel="canonical" href="https://lentotech.com'+x.path+'"'));assert.ok(h.includes('detail-hero-visual'));assert.ok(h.includes('identity-placeholder'));assert.ok(h.includes('class="editorial-header"'));assert.ok(h.includes('class="editorial-footer"'));assert.ok(map.includes('https://lentotech.com'+x.path+'</loc>'));assert.ok(llms.includes('https://lentotech.com'+x.path));assert.ok(!map.includes('https://lentotech.com/'+old+'</loc>'));
 }
 const a=await read('products.html');assert.ok(a.includes('global-spotlight'));assert.ok(!a.includes('href="/product-agomelatine"'));
});
