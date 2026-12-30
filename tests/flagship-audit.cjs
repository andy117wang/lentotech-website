/* Run after node build.mjs: every sitemap route, public stylesheet, references,
   metadata and all product templates. No live customer requests. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve('dist'),host='https://lentotech.com';
const fileFor=p=>{const base=path.resolve(root,'.'+decodeURIComponent(p));if(!base.startsWith(root))return null;const tries=p.endsWith('/')?[path.join(base,'index.html'),base]:[base+'.html',base,path.join(base,'index.html')];return tries.find(f=>fs.existsSync(f)&&fs.statSync(f).isFile())||null};
const read=f=>fs.readFileSync(f,'utf8');
const sitemap=[...read(path.join(root,'sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const redirects=new Map(read(path.join(root,'_redirects')).trim().split('\n').map(x=>x.split(/\s+/)).filter(x=>x.length===3).map(x=>[x[0],x[1]]));
const visible=h=>h.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<head\b[^>]*>[\s\S]*?<\/head>/gi,'').replace(/<[^>]*>/g,' ');
assert.equal(new Set(sitemap).size,sitemap.length);
const css=new Set(),failures=[],pageTitles=new Map();let en=0,cn=0,imgs=0,links=0;
for(const u of sitemap){const route=new URL(u);const p=route.pathname,f=fileFor(p);if(!f){failures.push('missing route '+p);continue}const h=read(f);
 if(['/','/zh/','/products','/zh/products'].includes(p)){
   const isHome=p.endsWith('/');
   if(p==='/zh/products'&&(!h.includes('提交寻源需求</a>')||!h.includes('申请目录外寻源 ↗</a>')))failures.push('untranslated catalog help '+p);
   const rows=[...h.matchAll(/<article class="(?:catalog-card|featured-molecule)[^>]*>([\s\S]*?)<\/article>/g)];
   if(rows.length!==(isHome?9:105))failures.push('material count '+p);
   for(const [,row] of rows){
     const raw=row.match(/href="([^"]*\/contact\?[^"]+)"/)?.[1]||'';
     const url=new URL(raw.replaceAll('&amp;','&'),host);
     const cas=row.match(/class="cas"[^>]*>CAS ([\d-]+)/)?.[1];
     if(!url.searchParams.get('product')||url.pathname!==(p.startsWith('/zh/')?'/zh/contact':'/contact')||
       /&amp;amp;/.test(raw)||(cas&&url.searchParams.get('cas')!==cas))failures.push('RFQ identity '+p+' '+raw);
   }
   if(isHome){
     const records=JSON.parse(h.match(/id="sourcing-index">([\s\S]*?)<\/script>/)[1]);
     if(new Set(records.map(x=>x.path)).size!==105||records.some(x=>!fileFor(x.path)))failures.push('search coverage '+p);
     if(!h.includes('data-buyer-news><article>'))failures.push('missing news '+p);
   }
 }
 const c=[...h.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(x=>x[1]);if(c.length!==1||c[0]!==u)failures.push('canonical '+p+' '+c);
 const title=h.match(/<title>([^<]+)<\/title>/)?.[1]?.trim();
 const description=h.match(/<meta name="description" content="([^"]+)"/)?.[1]?.trim();
 if(!title||!description||/\b(?:undefined|null)\b/i.test(title+' '+description))failures.push('invalid metadata '+p);
 if(pageTitles.has(title))failures.push('duplicate title '+pageTitles.get(title)+' and '+p);
 pageTitles.set(title,p);
 if(p==='/zh/products'&&/alt="[^"]*reference structure/i.test(h))failures.push('English structure alt in Chinese catalog');
 if(p==='/products'&&/Potency-verified|Commercial MT|USP \/ EP \/ WHO/.test(h))failures.push('unsupported grade or scale claim');
 if(p.startsWith('/zh/')){
   for(const [tag,expected] of [['og:title',title],['twitter:title',title],['og:description',description],['twitter:description',description]]){
     const matches=h.split('"'+tag+'" content="'+expected+'"').length-1;
     if(matches!==1)failures.push('localized '+tag+' '+p);
   }
 }
 const cssLinks=[...h.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(x=>x[1]);if(cssLinks.length!==1)failures.push('css '+p);cssLinks.forEach(x=>css.add(x));
 for(const x of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){try{
   const doc=JSON.parse(x[1]);
   for(const item of doc['@graph']||[doc]){
     if(p.startsWith('/zh/products/')&&item['@type']==='Product'&&/\bintermediate\b/i.test(item.category)&&!title?.includes('中间体寻源'))failures.push('incorrect intermediate title '+p);
     if(!p.startsWith('/zh/')||!['WebPage','CollectionPage','AboutPage','ContactPage'].includes(item['@type']))continue;
     if(item.url!==u||item.inLanguage!=='zh-CN'||(item['@id']&&!item['@id'].startsWith(u+'#')))failures.push('wrong Chinese page identity '+p);
   }
 }catch{failures.push('invalid JSON-LD '+p)}}
 if(/\b(?:SEO|GEO|Not supplied|To be confirmed|Illustrative image|72 catalog entries|LinkedIn|WhatsApp|Chemical identification panel)\b/i.test(visible(h)))failures.push('visible forbidden copy '+p);
 if(/(?:PR Newswire|BioSpace|FDA|EMA|NMPA)(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b|brief\d+ headline|andintermediates/i.test(visible(h)))failures.push('glued copy '+p);
 if(/<div class="swiss-top"\b/.test(h)||/\?lang=(?:ja|es|pt)"/.test(h))failures.push('legacy nav '+p);
 if(/^\/products\/[a-z0-9-]+$/.test(p)){en++;if(!h.includes('class="wrap product-detail"')||!h.includes('class="detail-tds-layout"')||!h.includes('class="tds-sticky-card"')||!h.includes('class="lt-dossier"')||!(h.includes('intent=documents&amp;docs=COA')||h.includes('topic=CDMO+project&amp;source=phase3-pipeline')))failures.push('template '+p)}
 if(/^\/zh\/products\/[a-z0-9-]+$/.test(p)){cn++;if(!h.includes('class="wrap product-detail"')||!h.includes('class="detail-tds-layout"')||!h.includes('class="tds-sticky-card"')||!h.includes('class="lt-dossier"')||!(h.includes('intent=documents&amp;docs=COA')||h.includes('topic=CDMO+project&amp;source=phase3-pipeline')))failures.push('template '+p)}
 for(const x of h.matchAll(/<a\b[^>]+href="([^"]+)"/gi)){const v=x[1].replace(/&amp;/g,'&');let a;try{a=new URL(v,u)}catch{continue}if(a.origin!==host||a.pathname===p)continue;links++;if(!fileFor(a.pathname)&&!redirects.has(a.pathname)&&!a.pathname.startsWith('/api/'))failures.push('missing link '+p+' -> '+a.pathname)}
 for(const x of h.matchAll(/<script\b[^>]+src="([^"]+)"|<link\b[^>]*rel="(?:shortcut )?icon"[^>]*href="([^"]+)"/gi)){let v;try{v=new URL(x[1]||x[2],u)}catch{continue}if(v.origin!==host)continue;if(!fileFor(v.pathname))failures.push('missing executable/icon asset '+p+' -> '+v.pathname)}
 for(const x of h.matchAll(/<img\b[^>]+src="([^"]+)"/gi)){let v;try{v=new URL(x[1],u)}catch{continue}if(v.origin!==host)continue;imgs++;if(!fileFor(v.pathname))failures.push('missing image '+p+' -> '+v.pathname)}
}
// Every catalog identity appears once in the shared public indexes, and a route
// intermediate may not be presented as a finished API in either locale.
for(const asset of ['public-search.json','service-knowledge.json']){
 const data=JSON.parse(read(path.join(root,asset))),records=Array.isArray(data)?data:data.records;
 assert.equal(new Set(records.map(x=>x.path)).size,records.length,asset+' duplicate canonical route');
 const products=records.filter(x=>x.path.startsWith('/products/'));
 assert.equal(products.length,105);
 for(const x of products){assert.match(x.cas,/^\d{2,7}-\d{2}-\d$/);const n=x.cas.replaceAll('-','');const check=[...n.slice(0,-1)].reverse().reduce((a,d,i)=>a+Number(d)*(i+1),0)%10;assert.equal(check,Number(n.at(-1)),x.name)}
 assert.equal(products.find(x=>x.path==='/products/nemonoxacin-malate').cas,'951313-26-1');
 assert.ok(!JSON.stringify(records).includes('953089-77-5'));
}
for(const prefix of ['', 'zh/']){
 const h=read(path.join(root,prefix,'products.html'));
 for(const [row] of h.matchAll(/<article class="catalog-card[^>]*>[\s\S]*?<\/article>/g)){
  const kind=row.match(/data-kind="([^"]*)"/)?.[1],label=row.match(/class="kind">([^<]*)/)?.[1];
  if(kind&&/intermediate/i.test(kind))assert.match(label||'',/intermediate|中间体/i,row.slice(0,150));
 }
 const row=[...h.matchAll(/<article class="catalog-card[^>]*>[\s\S]*?<\/article>/g)].find(([r])=>r.includes('CAS 551-16-6'))?.[0];
 assert.match(row||'',/data-vertical="Fermentation APIs"/);
 assert.match(row||'',/Penicillin intermediate|青霉素中间体/);
}
const stable=fs.readFileSync(path.join(root,'assets/css/lentotech-v2.css'));
const revision=require('node:crypto').createHash('sha256').update(stable).digest('hex').slice(0,12);
const versioned='/assets/css/lentotech-v2-'+revision+'.css';
assert.deepEqual([...css],[versioned]);
assert.ok(fs.readFileSync(path.join(root,versioned)).equals(stable),'Published stylesheet must match its version');
assert.equal(en,cn);assert.ok(en>=94);assert.ok(fs.statSync('lentotech-v2.css').size<35000);for(const pref of ['','zh/']){const h=read(path.join(root,pref,'products.html'));assert.equal((h.match(/<article class="catalog-card/g)||[]).length,en);assert.doesNotMatch(h,/identity-placeholder/)}
assert.deepEqual([...new Set(failures)],[]);console.log('PASS '+sitemap.length+' canonical routes, '+en+' bilingual product profiles each, '+links+' links, '+imgs+' image references, one stylesheet and no visitor SEO/GEO display.');

for(const prefix of ['','zh/']){
 const catalog=read(path.join(root,prefix,'products.html'));
 const cards=[...catalog.matchAll(/<article class="catalog-card[^>]*>[\s\S]*?<\/article>/g)];
 assert.equal(cards.length,en);
 for(const [card] of cards){
   const [,target,label]=card.match(/<h2><a[^>]*href="([^"]+)"[^>]*>([^<]+)/);
   const detail=read(fileFor(target));
   if(prefix){
     assert.equal(detail.match(/<h1[^>]*>([^<]+)/)[1].trim(),label.trim(),target);
     assert.ok(detail.match(/<title>([^<]+)<\/title>/)[1].includes(label.trim()),target+' title');
   }
   if(card.includes('data-kind="Intermediate"')){
     const cat=detail.match(/class="eyebrow">([^<]+)/)?.[1]||'';
     assert.match(cat,/intermediate|中间体/i,target+' visible class');
     const td=detail.match(/<(?:th|td)[^>]*>(?:Material class|物料类别)<\/(?:th|td)>\s*<td>([^<]+)/)?.[1]||'';
     assert.match(td,/intermediate|中间体/i,target+' datasheet class');
   }
   if(target.endsWith('/nemonoxacin-malate')){
     assert.match(detail,/71587894/);
     assert.match(detail,/C48H64N6O19/);
     assert.match(detail,/1029\.063/);
     assert.doesNotMatch(detail,/49863435|505\.5/);
   }
   if(card.includes('data-kind="Research"')){
     assert.match(card,/topic=CDMO\+project/);
     assert.match(detail,/topic=CDMO\+project/);
     assert.doesNotMatch(detail,/commercial quote|data-detail-add|Phase 3 API|三期临床原料药/);
   }
 }
 const home=read(path.join(root,prefix,'index.html')),news=read(path.join(root,prefix,'news.html'));
 const latest=news.match(/class="nr-edition" datetime="([^"]+)"/)?.[1];
 const newest=sitemap.filter(url=>/\/news-industry-brief-\d{4}-\d{2}-\d{2}$/.test(url)).sort().at(-1);
 if(newest){
   assert.equal(latest,newest.slice(-10));
   assert.ok(news.includes('href="/news-industry-brief-'+latest));
   for(const name of ['llms.txt','llms-full.txt'])assert.ok(read(path.join(root,name)).includes(']('+newest+')'),name+' missing latest edition');
 }
 if(latest)assert.ok(home.includes('data-buyer-news><article><a href="/news-industry-brief-'+latest));
 for(const page of ['contact','supplier-partners']){
   const form=read(path.join(root,prefix,page+'.html')).match(/<form id="inquiry-form"[\s\S]*?<\/form>/)[0];
   assert.match(form,/method="post" action="\/api\/feedback"/);
   assert.match(form,/<button[^>]*type="submit"[^>]*disabled/);
   assert.match(form,/name="consent" value="accepted-v2026-12-29"/);
 }
}

for(const name of ['llms.txt','llms-full.txt']){
 const body=read(path.join(root,name));
 const urls=[...body.matchAll(/https:\/\/lentotech\.com[^\s)|<>]*/g)].map(v=>new URL(v[0]));
 assert.ok(urls.length>=en*2);
 for(const url of urls){
   const file=fileFor(url.pathname);
   assert.ok(file,name+' broken link '+url);
   if(file.endsWith('.html'))assert.ok(sitemap.includes(url.origin+url.pathname),name+' noncanonical link '+url);
   if(url.hash)assert.ok(read(file).includes('id="'+url.hash.slice(1)+'"'),name+' missing anchor '+url);
 }
 const projects=[...read(path.join(root,'products.html')).matchAll(/<article class="catalog-card"[^>]*data-kind="Research"[^>]*>[\s\S]*?<h2><a[^>]*href="([^"]+)"/g)];
 assert.equal(projects.length,10);
 for(const [,p] of projects)for(const locale of ['','/zh'])assert.equal(urls.filter(url=>url.pathname===locale+p).length,1,name+' duplicate '+p);
 console.log('PASS '+name+' · '+urls.length+' internal URLs and research profile uniqueness');
}
const missing=read(path.join(root,'zh/404.html'));
assert.match(missing,/<html lang="zh-CN"/);
assert.match(missing,/action="\/zh\/products"/);
assert.match(missing,/href="\/zh\/contact"/);
assert.doesNotMatch(missing,/Request quote|Page not found|>Quality</);

// Site checks and a private working list for URL inspection. Never infer crawl status.
async function discoveryReport(){
 const {priority}=await import('../discovery.mjs');
 const rows=['Canonical URL,Last modified,Linking pages,GSC indexed,Last crawl,Google canonical,28d impressions,28d clicks,Bing AI citations,Checked on'];
 const targets=new Map(priority.flatMap(p=>[p,'/zh'+p]).map(p=>[p,new Set()]));
 const descriptions=new Set(),images=new Set();
 for(const u of sitemap){
   const p=new URL(u).pathname,h=read(fileFor(p));
   const description=h.match(/name="description" content="([^"]+)"/)?.[1];
   assert.ok(description&&!descriptions.has(description),'Duplicate or missing description '+p);
   descriptions.add(description);
   for(const [,href] of h.matchAll(/<a [^>]*href="(\/[^"?#]*)"/g)){
     if(href!==p)targets.get(href)?.add(p);
   }
   if(h.includes('property="og:type" content="article"')){
     assert.ok(h.includes('property="article:author"'),p);
     // The original CDMO guide has no source date. Do not borrow the related article's date.
     if(p!=='/news-editorial-cdmo-guide')assert.ok(h.includes('property="article:published_time"'),p);
   }
   if(p.endsWith('/sourcing/fermentation-apis/')){
     const ids=[...h.matchAll(/id="(material-[^"]+)"/g)].map(m=>m[1]);
     assert.equal(ids.length,new Set(ids).size);
     assert.ok(h.includes('id="material-amphotericin-b"><a class="sp-material"'));
   }
   if(!targets.has(p)&&!p.match(/^\/(zh\/)?insights\/.+\/$/))continue;
   const img=h.match(/property="og:image" content="([^"]+)"/)?.[1];
   assert.ok(img?.includes('/'+p.split('/').filter(Boolean).pop()+'-'),p+' wrong social image');
   assert.ok(fileFor(new URL(img).pathname),p+' missing social asset');
   images.add(img);
   for(const key of ['width','height','alt'])assert.ok(h.includes('property="og:image:'+key+'"'),p);
   if(p.includes('/products/'))assert.ok(h.includes('buyer-review'),p);
 }
 assert.equal(images.size,18);
 const xml=read(path.join(root,'sitemap.xml'));
 for(const [p,links] of targets){
   const u=host+p;
   assert.ok(sitemap.includes(u)&&links.size,u+' missing or orphan');
   const last=xml.split('<loc>'+u+'</loc>')[1].match(/^<lastmod>([^<]+)/)?.[1]||'';
   rows.push([u,last,links.size,...Array(7).fill('')].join(','));
 }
 fs.mkdirSync('ui-preview',{recursive:true});
 const chinese=[...targets.keys()].filter(p=>p.startsWith('/zh/')).map(p=>host+p);
 fs.writeFileSync('ui-preview/baidu-priority.txt',chinese.join('\n')+'\n');
 fs.writeFileSync('ui-preview/priority-urls.csv',rows.join('\n')+'\n');
 console.log('PASS',targets.size,'priority pages,',images.size,'topic images and unique descriptions');
}
discoveryReport().catch(err=>{console.error(err);process.exitCode=1});

// Verify the response a crawler can read without running storefront scripts.
{
 const clean=s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
 const xml=read(path.join(root,'sitemap.xml'));
 const report=['url,canonical,hreflang_count,jsonld_entities,initial_faq_answers,lastmod'];
 const alternates=s=>new Map([...s.matchAll(/<(?:link|xhtml:link) rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(m=>[m[1],m[2]]));
 const pairs=new Map();
 let faqCount=0;
 for(const entry of xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/gs)){
   const [,url,tail]=entry,p=new URL(url).pathname;
   const h=read(fileFor(p)),langs=alternates(h),mapped=alternates(tail);
   assert.deepEqual(langs,mapped,'HTML / sitemap language mismatch '+p);
   assert.equal(langs.size,[...h.matchAll(/<link rel="alternate" hreflang=/g)].length,'Duplicate alternate '+p);
   if(langs.size){
     assert.equal(langs.size,3,p);
     assert.equal(langs.get(p.startsWith('/zh/')?'zh-CN':'en'),url,p);
     assert.equal(langs.get('x-default'),langs.get('en'),p);
     pairs.set(url,langs);
   } else assert.ok(!p.startsWith('/zh/'),'Unpaired translation '+p);
   const body=clean(h.split('<body')[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,''));
   let answers=0,entities=0;
   for(const [,raw] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)){
     const data=JSON.parse(raw);
     for(const node of data['@graph']||[data]){
       assert.ok(node['@type'],p);
       entities++;
       if(node['@type']==='FAQPage')for(const q of node.mainEntity){
         for(const v of [q.name,q.acceptedAnswer.text])assert.ok(clean(v)&&body.includes(clean(v)),'FAQ missing from HTML '+p+' '+v);
         answers++;
       }
     }
   }
   assert.ok(entities,'Missing structured data '+p);
   if(/^\/(?:zh\/)?insights\/.+\/$/.test(p)){
     assert.match(h,/class="guide-nav"/);
     for(const [,id] of h.matchAll(/href="#([^"]+)"/g))assert.ok(h.includes('id="'+id+'"'),p+'#'+id);
   }
   if(/^\/(?:zh\/)?products$/.test(p)){
     const prefix=p.startsWith('/zh/')?'/zh':'';
     const rows=[...h.matchAll(/<article class="catalog-card[^>]*>[\s\S]*?<h2><a [^>]*href="([^"]+)"/g)];
     const items=sitemap.filter(u=>u.startsWith(host+p+'/'));
     assert.deepEqual(rows.map(m=>host+m[1]).sort(),items.sort(),'All catalog records must be directly linked '+p);
     for(const topic of ['phase-3-pipeline','pharmaceutical-intermediates','fermentation-apis','inhalation-apis','cephalosporin-intermediates','quinolone-apis']){
       assert.ok(h.includes('href="'+prefix+'/sourcing/'+topic+'/"'),topic+' '+p);
     }
   }
   faqCount+=answers;
   report.push([url,h.match(/rel="canonical" href="([^"]+)"/)[1],langs.size,entities,answers,tail.match(/<lastmod>([^<]+)/)?.[1]||''].join(','));
 }
 for(const [url,langs] of pairs)for(const other of langs.values())assert.deepEqual(pairs.get(other),langs,'Missing return link '+url+' -> '+other);
 assert.equal(report.length,sitemap.length+1);
 for(const [file,match] of [['products',/^\/(zh\/)?products\//],['guides',/^\/(zh\/)?insights\/.+\/$/],['news',/^\/news-industry-brief-/]]){
   const index=read(path.join(root,'llms-'+file+'.txt'));
   const links=[...index.matchAll(/\]\((https:\/\/lentotech\.com\/[^)]+)\)/g)].map(m=>m[1]);
   assert.deepEqual(links.sort(),sitemap.filter(u=>match.test(new URL(u).pathname)).sort(),file+' index');
 }
 const robots=read(path.join(root,'robots.txt'));
 for(const agent of ['Baiduspider','OAI-SearchBot','Claude-SearchBot','GPTBot','ClaudeBot']){
   assert.ok(robots.includes('User-agent: '+agent+'\nAllow: /\nDisallow: /api/\nDisallow: /manage'),agent);
 }
 fs.mkdirSync('ui-preview',{recursive:true});
 fs.writeFileSync('ui-preview/crawl-audit.csv',report.join('\n')+'\n');
 console.log('PASS',pairs.size/2,'reciprocal language pairs,',faqCount,'FAQ answers in HTML, 3 topic indexes');
}
{
 const v2=read('lentotech-v2.css'),at=read('apple-trust.css'),allCss=v2+'\n'+at;
 assert.ok(v2.includes('*,*::before,*::after{box-sizing:border-box}'),'box-sizing must cover pseudo-elements');
 assert.ok(!/margin\s*:\s*0\s+-?\d+(?:\.\d+)?(?:px|rem|em)\b/.test(allCss),'Corrupted 2-value margin:0 X detected (expected 0 0 X)');
 for(const m of allCss.matchAll(/padding\s*:\s*0\s+(-?\d+(?:\.\d+)?(?:px|rem|em))\s*(?:!important)?\s*[;}]/g)){
   assert.ok(['9px','14px','16px','18px','20px'].includes(m[1]),'Unexpected 2-value padding:0 '+m[1]);
 }
 assert.match(at,/\.compact-view \.material-meta\{[^}]*grid-area:meta\b/,'compact-view material-meta must keep grid-area:meta');
 assert.match(at,/\.catalog-view-toggle #product-count\{[^}]*margin:0 auto 0 0\b/,'#product-count must push left via margin:0 auto 0 0');
 assert.match(at,/\.lt-filter-warn\{[^}]*max-width:none\b/,'.lt-filter-warn must span full container width');
 assert.ok(v2.includes('max-height:calc(100vh - 28px);max-height:calc(100dvh - 28px)'),'dialog needs vh fallback before dvh');
 assert.ok(v2.includes('max-height:45vh;max-height:45dvh'),'chat log needs vh fallback before dvh');
 for(const rel of ['sourcing/phase-3-pipeline/index.html','zh/sourcing/phase-3-pipeline/index.html']){
   const tag=read(path.join(root,rel)).match(/<main\b[^>]*>/)?.[0]||'';
   assert.equal((tag.match(/\bdata-brand\b/g)||[]).length,1,'Duplicate data-brand on <main> in '+rel);
 }
 console.log('PASS layout alignment CSS regression gates');
}
