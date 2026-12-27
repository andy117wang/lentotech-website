import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
test('procurement page has both paths, a clear non-order boundary and preserves the independent demo',async()=>{
 const [home,demand,old,build,llms,app]=await Promise.all(['index.html','procurement-demand.html','tech-transfer-workbench.html','build.mjs','llms.txt','app.js'].map(read));
 assert.match(home,/href="\/procurement-demand"/);
 assert.doesNotMatch(home,/id="lt-demo-title"/);
 assert.match(old,/Technology Transfer/i);
 assert.match(demand,/not confirmed purchase orders/);
 assert.equal((demand.match(/class="demand-card"/g)||[]).length,13);
 assert.match(demand,/Pneumocandin B0/);assert.match(demand,/7-ACA/);assert.match(demand,/Ascomycin/);
 assert.match(demand,/role=supply/);assert.match(demand,/role=buy/);assert.match(build,/procurement-demand\.html/);
 assert.match(llms,/https:\/\/lentotech\.com\/procurement-demand/);assert.match(app,/采购需求/);
});
test('buyer and supplier referral is preserved on online and email routes',async()=>{
 const script=await read('inquiry.js');
 for(const role of ['supply','buy'])for(const online of [false,true]){
  let submit,post;
  const requirement={value:'Project details'},type={value:'Product sourcing'},product={value:'',closest:()=>({setAttribute(){}})},button={querySelector:()=>({})};
  const form={querySelector:s=>({'[name=requirement]':requirement,'[name=type]':type,'[name=product]':product}[s]??button),addEventListener:(k,fn)=>{if(k==='submit')submit=fn},reportValidity:()=>true,insertBefore(){},reset(){}};
  const context={document:{querySelector:s=>s==='#inquiry-form'?form:{},createElement:()=>({}),head:{append:s=>s.onload()}},
   location:{search:'?source=procurement-demand&role='+role+'&product=Pneumocandin%20B0&unknown=private',href:''},URLSearchParams,
   FormData:class{get(k){return {name:'QA',email:'qa@example.invalid',type:type.value,product:product.value,requirement:'Project details'}[k]}},
   window:{turnstile:{render:()=>1,getResponse:()=> 'synthetic',reset(){}}},
   fetch:async(path,opts)=>{if(path.includes('config'))return {ok:online,json:async()=>({available:true,siteKey:'synthetic'})};post=JSON.parse(opts.body);return {ok:true}}
  };
  vm.runInNewContext(script,context);await new Promise(r=>setImmediate(r));await submit({preventDefault(){}});
  assert.equal(type.value,role==='supply'?'Other':'Product sourcing');
  assert.equal(product.value,'Pneumocandin B0');
  const body=online?post.message:new URL(context.location.href).searchParams.get('body');
  assert.match(body,/Pneumocandin B0/);assert.ok(body.includes(role==='supply'?'Supplier offer':'Buyer requirement'));assert.doesNotMatch(body,/private/);
 }
});
