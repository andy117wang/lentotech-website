import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../functions/_middleware.js',import.meta.url),'utf8');
const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('preview is noindex while the public domain can be indexed',async()=>{
  const run=url=>onRequest({request:new Request(url),next:async()=>new Response('ok',{headers:{'X-Robots-Tag':'noindex, nofollow'}})});
  assert.equal((await run('https://lentotech-stage.pages.dev/')).headers.get('X-Robots-Tag'),'noindex, nofollow');
  assert.equal((await run('https://lentotech.com/')).headers.get('X-Robots-Tag'),null);
  assert.equal((await run('https://lentotech.com/manage')).headers.get('X-Robots-Tag'),'noindex, nofollow');
});

test('www sends readers to the same canonical path and query in one response',async()=>{
  for(const method of ['GET','HEAD']){
    const response=await onRequest({
      request:new Request('https://www.lentotech.com/contact?source=news-alpha', {method}),
      next:async()=>assert.fail('a duplicate page must not be served'),
    });
    assert.equal(response.status,301);
    assert.equal(response.headers.get('location'),'https://lentotech.com/contact?source=news-alpha');
  }
  const post=await onRequest({
    request:new Request('https://www.lentotech.com/api/feedback',{method:'POST'}),
    next:async()=>new Response(null,{status:202}),
  });
  assert.equal(post.status,202);
});
test('a missing page retains its 404 status and explicit noindex',async()=>{
  const response=await onRequest({
    request:new Request('https://lentotech.com/missing'),
    next:async()=>new Response('Missing',{status:404}),
  });
  assert.equal(response.status,404);
  assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
});

test('retired technology-transfer demo retains the source but is no longer a public discovery route',async()=>{
  const root=new URL('../',import.meta.url);
  const read=name=>readFile(new URL(name,root),'utf8');
  const [work,services,llms,home,build,middleware]=await Promise.all(['tech-transfer-workbench.html','services.html','llms.txt','index.html','build.mjs','functions/_middleware.js'].map(read));
  assert.match(work,/<h1>Pharmaceutical technology transfer<\/h1>/);
  assert.doesNotMatch(services,/href="tech-transfer-workbench.html"/);
  assert.doesNotMatch(home,/href="\/tech-transfer-workbench/);
  assert.doesNotMatch(llms,/https:\/\/lentotech.com\/tech-transfer-workbench/);
  assert.match(services,/href="procurement-demand.html"/);
  assert.match(build,/'tech-transfer-workbench.html','transfer-workbench.js'/);
  const {onRequest}=await import(new URL('functions/_middleware.js',root));
  for(const suffix of ['', '.html', '/']){
    const response=await onRequest({request:new Request('https://lentotech.com/tech-transfer-workbench'+suffix),next:()=>{throw Error('obsolete route served')}});
    assert.equal(response.status,301);assert.equal(response.headers.get('location'),'https://lentotech.com/procurement-demand');
  }
});

test('API second-source assessment is findable and connects to the native intake',async()=>{
  const read=name=>readFile(new URL('../'+name,import.meta.url),'utf8');
  const [page,services,llms,build]=await Promise.all(['api-second-source.html','services.html','llms.txt','build.mjs'].map(read));
  assert.match(page,/<link rel="canonical" href="https:\/\/lentotech\.com\/api-second-source">/);
  for(const phrase of ['Exact material','Current and target specifications','Target markets and quality evidence','Supply and qualification','Illustrative example only'])assert.ok(page.includes(phrase));
  assert.match(page,/href="contact\.html\?source=api-second-source"/);
  assert.match(services,/href="api-second-source\.html"/);
  assert.match(llms,/\(https:\/\/lentotech\.com\/api-second-source\)/);
  assert.match(build,/'api-second-source\.html':'China API second-source assessment'/);
});

test('research-cdmo and EN-only Chinese URLs redirect cleanly without 404s',async()=>{
  const {onRequest}=await import(new URL('../functions/_middleware.js',import.meta.url));
  for(const [from,to] of [
    ['/sourcing/research-cdmo/','/sourcing/phase-3-pipeline/'],
    ['/sourcing/research-cdmo','/sourcing/phase-3-pipeline/'],
    ['/zh/cdmo-guide','/zh/services'],
    ['/zh/api-second-source','/zh/insights/second-source-api-qualification/']
  ]){
    const r=await onRequest({request:new Request('https://lentotech.com'+from),next:()=>{throw Error('should redirect '+from)}});
    assert.equal(r.status,301,from);
    assert.equal(r.headers.get('location'),'https://lentotech.com'+to,from);
  }
});

test('discovery aliases and alternate slash forms resolve directly with query retained',async()=>{
  const paths=[['manufacturing-network','sourcing/cdmo/manufacturing-network/'],['supplier-qualification','supplier-partners'],['guides','insights/'],['intelligence','news'],['privacy-policy','privacy'],['terms-of-use','terms'],['cdmo','services'],['products/','products'],['products/nystatin/','products/nystatin'],['quality','quality/']];
  for(const locale of ['', '/zh'])for(const [key,target] of paths)for(const suffix of (key.includes('/')||key==='quality'?['']:['','/'])){
    const root='https://lentotech.com'+locale+'/';
    const r=await onRequest({request:new Request(root+key+suffix+'?q=test'),next:async()=>new Response('unexpected')});
    assert.equal(r.status,301,key);assert.equal(r.headers.get('location'),root+target+'?q=test');
    const end=await onRequest({request:new Request(r.headers.get('location')),next:async()=>new Response('canonical')});
    assert.equal(end.status,200);
  }
});
test('missing Chinese pages return localized HTML with a real 404 and noindex',async()=>{
  const r=await onRequest({request:new Request('https://lentotech.com/zh/products/missing?private=1'),
    env:{ASSETS:{fetch:async url=>{assert.equal(url,'https://lentotech.com/zh/404');return new Response('未找到页面',{headers:{'Content-Type':'text/html'}})}}},
    next:async()=>new Response('Page not found',{status:404})});
  assert.equal(r.status,404);assert.equal(await r.text(),'未找到页面');assert.equal(r.headers.get('x-robots-tag'),'noindex, nofollow');
});
