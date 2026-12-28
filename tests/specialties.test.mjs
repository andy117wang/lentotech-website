import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildSpecialties,specialtyUrls,matchingSpecialties,specialtyRelatedLinks,specialtyGEO} from '../specialties.mjs';
test('18 bilingual sourcing pages are canonical, reciprocal, sourced and lead directly to native contact',async()=>{
 const d=await mkdtemp(join(tmpdir(),'lento-specialties-'));
 try{
 await buildSpecialties(d,[{title:'Budesonide inhalation research',date:'2026-12-27',path:'/news-example',text:'Budesonide inhalation research'},{title:'Generic merger',date:'2026-12-27',path:'/news-other',text:'Generic merger'}]);
 assert.equal(specialtyUrls.length,18);assert.equal(new Set(specialtyUrls).size,18);
 const titles=new Set();
 for(const url of specialtyUrls){
   const path=new URL(url).pathname;
   const html=await readFile(join(d,path.slice(1),'index.html'),'utf8');
   assert.equal((html.match(/<h1>/g)||[]).length,1);assert.ok(html.includes('rel="canonical" href="'+url+'"'));
   const en=path.replace('/sourcing/zh/','/sourcing/'),zh=en.replace('/sourcing/','/sourcing/zh/');
   assert.ok(html.includes('hreflang="en" href="https://lentotech.com'+en+'"'));assert.ok(html.includes('hreflang="zh-CN" href="https://lentotech.com'+zh+'"'));
   assert.match(html,/href="\/contact\?source=sourcing-/);assert.doesNotMatch(html,/data-kind=|<dialog|role=supply|Draft only|noindex/);
   assert.ok(html.includes('/supplier-partners'));assert.ok(html.includes('/products'));
   const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);assert.equal(schema['@graph'][0].url,url);assert.ok(!schema['@graph'].some(g=>g.offers));
   titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
   if(path.includes('inhalation-apis')){assert.match(html,/Budesonide inhalation research/);assert.doesNotMatch(html,/Generic merger/);assert.match(html,/product=Budesonide/)}
   if(path.includes('fermentation-apis')){assert.match(html,path.includes('/zh/')?/materials\/pneumocandin-b0\//:/material-pneumocandin-b0/);assert.match(html,/CAS 135575-42-7/)}
 }
 assert.equal(titles.size,18);assert.match(specialtyGEO,/\/sourcing\/zh\/inhalation-apis\//);
 }finally{await rm(d,{recursive:true,force:true})}
});
test('news and category matching has bounded relevance and no false Nysfungin identity',()=>{
 assert.ok(matchingSpecialties('Budesonide inhalation suspension').some(x=>x.slug==='inhalation-apis'));
 assert.ok(matchingSpecialties('7-ACA 头孢中间体').some(x=>x.slug==='pharmaceutical-intermediates'));
 assert.equal(matchingSpecialties('Generic merger news').length,0);
 assert.equal(matchingSpecialties('制霉素').length,0);
 assert.match(specialtyRelatedLinks('CDMO partner selection'),/\/sourcing\/cdmo\//);
 assert.match(specialtyRelatedLinks('米卡芬净',true),/\/sourcing\/zh\/fermentation-apis\//);
});
