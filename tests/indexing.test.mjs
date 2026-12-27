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
