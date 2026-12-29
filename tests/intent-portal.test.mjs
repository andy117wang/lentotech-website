import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
test('trade intents preserve buyer and supplier separation, localized terms, and exact CAS',async()=>{
 const root={};vm.runInNewContext(await source('sourcing.js'),{window:root,URLSearchParams});
 const {intentQuery,intentMatches}=root.LentoSourcing;
 for(const [query,kind,term] of [['卡泊芬净 COA','documents','Caspofungin'],['Pneumocandin B0 quote','quote','pneumocandin b0'],['We manufacture FR901379','supplier','we manufacture fr901379'],['CDMO process development','cdmo','cdmo process development'],['latest news','news',''],['need CAS 138112-76-2','quote','138112-76-2']]){
   const q=intentQuery(query);assert.equal(q.kind,kind);assert.equal(q.term,term);
 }
 assert.notEqual(intentQuery('find a supplier for Pneumocandin B0').kind,'supplier');
 const result=intentMatches([{name:'Pneumocandin B0'},{name:'FR901379'}],'10 kg pneumocandin b0','need 10 kg Pneumocandin B0');
 assert.equal(result[0].item.name,'Pneumocandin B0');
});
test('landing source has single intent search and accessible independent supplier portal, no traditional role panels',async()=>{
 const html=await source('index.html');assert.equal((html.match(/id="catalog-query"/g)||[]).length,1);assert.doesNotMatch(html,/role-console|buyer-first-paths|role-panel|role=supply/);
 assert.match(html,/id="intent-index"/);assert.match(html,/href="\/supplier-partners"/);assert.match(html,/action="products.html"/);
 for(const slug of ['pneumocandin-b0','fr901379','caspofungin-acetate','micafungin-sodium','amphotericin-b','nystatin'])assert.match(html,new RegExp('/material-'+slug));
});
test('material pages, canonical and GEO discovery derive from approved public scope',async()=>{
 const {mkdtemp,copyFile,writeFile,rm}=await import('node:fs/promises');
 const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const {execFile}=await import('node:child_process');const {promisify}=await import('node:util');
 const dir=await mkdtemp(join(tmpdir(),'lento-intent-'));
 try{
  for(const file of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','404.html','index.html','news.html','products.html','services.html','about.html','manage.html','sitemap.xml','contact.html','procurement-demand.html','supplier-partners.html','llms.txt','robots.txt'])await copyFile(new URL('../'+file,import.meta.url),join(dir,file));
  await writeFile(join(dir,'content.json'),JSON.stringify({products:[{id:'product-test',name:'Public example',cas:'123-45-6'},{id:'hidden',name:'PRIVATE-TEST',publication:'offline'}],news:[{id:'test',title:'Pneumocandin B0 research',date:'2026-12-26',url:'https://example.invalid/article'}]}));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')],{env:{...process.env,CF_PAGES_BRANCH:'codex/unified-website'}});
  const read=f=>readFile(join(dir,'dist',f),'utf8'),home=await read('index.html'),index=JSON.parse(home.match(/id="intent-index">([^<]+)/)[1]),map=await read('sitemap.xml'),llms=await read('llms.txt');
  assert.equal(index.specialties.length,8);for(const topic of index.specialties){for(const path of [topic.path,topic.path.replace('/sourcing/','/sourcing/zh/')]){assert.ok(map.includes('<loc>https://lentotech.com'+path+'</loc>'));assert.ok(llms.includes('https://lentotech.com'+path));assert.ok((await read(path.slice(1)+'index.html')).includes('rel="canonical" href="https://lentotech.com'+path+'"'))}}
  assert.ok(index.scope.length>=353);assert.equal(index.scope.filter(x=>x.cas&&x.path.startsWith("/material-")).length,22);
  for(const item of index.scope.filter(x=>x.cas&&x.path.startsWith("/material-"))){
   const page=await read(item.path.slice(1)+'.html');assert.ok(page.includes('rel="canonical" href="https://lentotech.com'+item.path+'"'));assert.ok(page.includes(item.cas));assert.match(page,/pubchem\.ncbi\.nlm\.nih\.gov\/compound\//);const zh=await read(item.zhPath.slice(1)+'index.html');assert.ok(zh.includes('rel="canonical" href="https://lentotech.com'+item.zhPath+'"'));assert.ok(zh.includes('hreflang="en" href="https://lentotech.com'+item.path+'"'));assert.ok(page.includes('hreflang="zh-CN" href="https://lentotech.com'+item.zhPath+'"'));assert.ok(map.includes('<loc>https://lentotech.com'+item.zhPath+'</loc>'));assert.ok(llms.includes('https://lentotech.com'+item.zhPath));assert.doesNotMatch(zh,/role=supply|PRIVATE-TEST/);assert.ok(map.includes('<loc>https://lentotech.com'+item.path+'</loc>'));assert.ok(llms.includes('https://lentotech.com'+item.path));assert.doesNotMatch(page,/role=supply|PRIVATE-TEST/);
  }
  assert.match(await read('material-pneumocandin-b0.html'),/Pneumocandin B0 research/);
  const rif=index.scope.find(x=>x.name==='Rifamycin O');assert.equal(rif.cas,'14487-05-9');assert.equal(rif.path,'/material-rifamycin-o');assert.match(rif.alias,/利福霉素O/);
  const root={};vm.runInNewContext(await source('sourcing.js'),{window:root,URLSearchParams});for(const q of ['Rifamycin O','利福霉素O','14487-05-9','14487059','利福霉素O COA']){const term=root.LentoSourcing.intentQuery(q).term;assert.equal(root.LentoSourcing.intentMatches(index.scope,term,q)[0].item.name,'Rifamycin O',q)}
  for(const item of index.scope.filter(x=>x.path.includes('#material-'))){
   for(const href of [item.path,item.zhPath]){
    const [path,anchor]=href.split('#');const html=await read(path.slice(1)+'index.html');
    assert.ok(html.includes('id="'+anchor+'"'),href);assert.ok(map.includes('<loc>https://lentotech.com'+path+'</loc>'),path);
   }
  }
  for(const [q,name] of [['GCLE','GCLE'],['左氧氟沙星半水合物 COA','Levofloxacin hemihydrate'],['85721-33-1','Ciprofloxacin'],['MAEM','MAEM active ester'],['布地奈德','Budesonide'],['盐酸二甲双胍','Metformin hydrochloride']]){
   const term=root.LentoSourcing.intentQuery(q).term;assert.equal(root.LentoSourcing.intentMatches(index.scope,term,q)[0]?.item.name,name,q);
  }
  assert.match(await read('sourcing/fermentation-apis/index.html'),/100 metric tonnes per month/);
  assert.match(await read('sourcing/zh/fermentation-apis/index.html'),/100吨\/月/);
  assert.match(llms,/Expanded material enquiry scope/);
  for(const lang of ['','zh/']){const page=await read('sourcing/'+lang+'cdmo/manufacturing-network/index.html');assert.match(page,lang?/伏诺拉生/:/vonoprazan/i);assert.match(page,lang?/100吨\/月/:/100 metric tonnes per month/);assert.equal((page.match(/CDMO\+project/g)||[]).length,7);assert.match(page,lang?/中国GMP/:/China GMP/);assert.match(page,/FDA cGMP/);assert.match(page,lang?/10万–100万单位/:/100,000–1,000,000/);assert.match(page,/eudragmdp.ema.europa.eu/);}
  assert.match(llms,/manufacturing-network/);for(const q of ["头孢原料药工厂","制剂工厂","喹诺酮产能","manufacturing capacity"]){assert.equal(root.LentoSourcing.intentQuery(q).kind,"cdmo",q);}
  for(const slug of ['fermentation-cdmo','api-purification','manufacturing-network'])for(const zh of ['', 'zh/']){const path='/sourcing/'+zh+'cdmo/'+slug+'/';const html=await read(path.slice(1)+'index.html');assert.ok(map.includes('<loc>https://lentotech.com'+path+'</loc>'));assert.ok(llms.includes('https://lentotech.com'+path));assert.match(html,/source=sourcing-cdmo/);assert.match(html,/topic=CDMO\+project/);assert.doesNotMatch(html,/role=supply|\"offers\"/);}
 }finally{await rm(dir,{recursive:true,force:true})}
});

test('CAS identifiers from specifications match exactly across punctuation, language and digit styles', async()=>{
  const root={};
  vm.runInNewContext(await source('sourcing.js'),{window:root,URLSearchParams});
  const {rankProducts,intentMatches,requestLink}=root.LentoSourcing;
  const product={name:'Amphotericin B',cas:'1397-89-3',zh:'两性霉素B'};
  const index=[product,{name:'Other',cas:'11397-89-3'}];
  for(const q of ['1397-89-3','CAS: 1397-89-3','CAS No. 1397-89-3','CAS RN 1397893','CAS 号：１３９７‑８９‑３','1397 – 89 – 3']){
    const result=rankProducts(index,q);
    assert.equal(result.length,1,q);
    assert.equal(result[0].item,product);
    assert.equal(result[0].reason,'matchCAS');
  }
  assert.equal(intentMatches(index,'1397-89-4','COA Amphotericin B 1397-89-4').length,0);
  const url=new URL(requestLink('COA, DMF and CEP 1397-89-3','documents',product),'https://lentotech.com');
  assert.equal(url.searchParams.get('docs'),'COA,DMF,CEP');
  assert.equal(url.searchParams.get('product'),product.name);
  const unknown=new URL(requestLink('COA 1397-89-4','documents',null),'https://lentotech.com');
  assert.equal(unknown.searchParams.get('product'),'1397-89-4');
  assert.equal(unknown.searchParams.get('docs'),'COA');
  assert.equal(unknown.searchParams.get('topic'),'Supplier search');
  assert.equal(unknown.searchParams.has('cas'),false);
});

test('homepage corrections are suggestions only and never fuzzy-match a numeric CAS',async()=>{
 const root={};vm.runInNewContext(await source('sourcing.js'),{window:root,URLSearchParams});
 const {suggestProducts,requestLink}=root.LentoSourcing;
 const index=[{name:'Amphotericin B',alias:'两性霉素B',cas:'1397-89-3'}];
 for(const q of ['amphotericn','两性梅素'])assert.equal(suggestProducts(index,q)[0].item.name,'Amphotericin B');
 assert.equal(suggestProducts(index,'1397-89-4').length,0);
 const link=requestLink('COA Orforglipron','documents',{category:'Research',name:'Orforglipron',inquiry:'/contact?topic=CDMO+project&source=phase3-pipeline'});
 assert.match(link,/topic=CDMO\+project/);assert.doesNotMatch(link,/intent=documents/);
});
