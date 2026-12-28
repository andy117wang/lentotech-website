import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,copyFile,writeFile,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {promisify} from 'node:util';
import {execFile} from 'node:child_process';

test('daily discovery keeps original attribution, stable URLs and recorded timestamps',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'lento-discovery-'));
  for(const name of ['build.mjs','news-content.js','specialties.mjs','fermentation-discovery.mjs','material-coverage.mjs','manage.html','index.html','news.html','products.html','services.html'])
    await copyFile(new URL('../'+name,import.meta.url),join(dir,name));
  const latest={date:'2026-12-18',publishedAt:'2026-12-18T09:24:35+08:00',modifiedAt:'2026-12-18T16:44:35+08:00',
    stories:[{title:'API manufacturing & research $& <review>',source:'EMA',date:'2026-12-17',url:'https://example.org/new'}]};
  const previous={date:'2026-12-15',headline:'Earlier editorial headline',
    stories:[{title:'Earlier GMP manufacturing announcement',source:'FDA',date:'2026-12-14',url:'https://example.org/old'}]};
  await writeFile(join(dir,'content.json'),'{"products":[],"news":[]}');
  await writeFile(join(dir,'industry-news.json'),JSON.stringify([latest,previous]));
  await promisify(execFile)(process.execPath,[join(dir,'build.mjs')]);
  const read=file=>readFile(join(dir,'dist',file),'utf8');
  const slug='news-industry-brief-'+latest.date;
  const doc=await read(slug+'.html');
  const graph=JSON.parse(doc.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])['@graph'];
  const article=graph.find(x=>x['@type']==='Article');
  assert.equal(article.headline,latest.stories[0].title);
  assert.equal(article.datePublished,latest.publishedAt);
  assert.equal(article.dateModified,latest.modifiedAt);
  assert.equal(article.citation[0].url,latest.stories[0].url);
  assert.equal(article.citation[0].publisher.name,'EMA');
  const target=article.hasPart[0].url;
  const anchor=new URL(target).hash;
  assert.ok(doc.includes('id="'+anchor.slice(1)+'"'));
  assert.ok(doc.includes('href="'+anchor+'"'));
  assert.ok((await read('llms.txt')).includes(target));
  assert.ok((await read('news.html')).includes('type="application/rss+xml"'));
  assert.ok((await read('index.html')).includes('href="https://lentotech.com/news.xml"'));
  const feed=await read('news.xml');
  assert.equal((feed.match(/<item>/g)||[]).length,2);
  assert.ok(feed.includes(target));
  assert.ok(feed.includes('Earlier editorial headline'));
  assert.ok(feed.includes('API manufacturing &amp; research $&amp; &lt;review&gt;'));
  assert.equal((feed.match(/<pubDate>/g)||[]).length,1);
  assert.ok(feed.includes(new Date(latest.publishedAt).toUTCString()));
  const map=await read('sitemap.xml');
  assert.ok(map.includes(slug+'</loc><lastmod>'+latest.modifiedAt+'</lastmod>'));
  assert.ok(map.includes('2026-12-15</loc></url>'));
  assert.ok(!map.includes('news.xml'));
});
