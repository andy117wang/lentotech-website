import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const read=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
test('buyer-facing home and sourcing scope have no supplier offer and retain legacy source only',async()=>{
 const [home,demand,old,build,llms,app,supplier,services]=await Promise.all(['index.html','procurement-demand.html','tech-transfer-workbench.html','build.mjs','llms.txt','app.js','supplier-partners.html','services.html'].map(read));
 assert.match(home,/href="\/procurement-demand"/);
 assert.doesNotMatch(home,/id="lt-demo-title"/);assert.match(old,/Technology Transfer/i);
 for(const page of [home,demand,services])assert.doesNotMatch(page,/role=supply|Offer supply|demandSupply/);
 assert.match(demand,/Your inquiry goes to LentoTech only/);
 assert.equal((demand.match(/class="demand-card"/g)||[]).length,13);
 for(const p of ['Pneumocandin%20B0','7-ACA','Ascomycin'])assert.ok(demand.includes('product='+p));
 assert.match(demand,/role=buy/);assert.match(build,/procurement-demand\.html/);
 assert.match(llms,/https:\/\/lentotech\.com\/procurement-demand/);assert.match(app,/采购需求/);
 assert.match(supplier,/<link rel="canonical" href="https:\/\/lentotech.com\/supplier-partners">/);assert.match(supplier,/Materials of procurement interest/);assert.equal((supplier.match(/class="supplier-family"/g)||[]).length,13);
 assert.match(supplier,/name="type" value="Supplier offer"/);
 assert.doesNotMatch(supplier,/href="\/procurement-demand|href="products\.html|role=buy|buyer requirements/i);
});
test('buyer and supplier referral is preserved on both online and email routes, and supplier quotation is private',async()=>{
 const script=await read('inquiry.js');
 for(const supplier of [false,true])for(const online of [false,true]){
  let submit,post;
  const requirement={value:'Project details'},type={value:'Product sourcing'},product={value:'',closest:()=>({setAttribute(){}})},reference={value:''},button={querySelector:()=>({})};
  const form={querySelector:s=>({'[name=requirement]':requirement,'[name=type]':type,'[name=product]':product,'[name=reference]':reference}[s]??button),addEventListener:(k,fn)=>{if(k==='submit')submit=fn},reportValidity:()=>true,insertBefore(){},reset(){}};
  const context={document:{querySelector:s=>s==='#inquiry-form'?form:{},createElement:()=>({}),head:{append:s=>s.onload()}},
   location:{pathname:supplier?'/supplier-partners':'/contact',search:supplier?'?ref=LT-RFQ-ABC123&product=Pneumocandin%20B0':'?source=procurement-demand&role=buy&product=Pneumocandin%20B0',href:''},URLSearchParams,
   FormData:class{get(k){return {name:'QA',email:'qa@example.invalid',type:type.value,product:product.value,reference:reference.value,site:'Factory A',price:'100 USD/kg FOB',lead:'4 weeks',requirement:'Project details'}[k]}},
   window:{turnstile:{render:()=>1,getResponse:()=> 'synthetic',reset(){}}},
   fetch:async(path,opts)=>{if(path.includes('config'))return {ok:online,json:async()=>({available:true,siteKey:'synthetic'})};post=JSON.parse(opts.body);return {ok:true,json:async()=>({ok:true,ref:'LT-12345678'})}}
  };
  vm.runInNewContext(script,context);await new Promise(r=>setImmediate(r));await submit({preventDefault(){}});
  assert.equal(type.value,supplier?'Supplier offer':'Product sourcing');
  assert.equal(product.value,'Pneumocandin B0');
  const body=online?post.message:new URL(context.location.href).searchParams.get('body');
  assert.match(body,/Pneumocandin B0/);assert.ok(body.includes(supplier?'Supplier offer':'Buyer requirement'));
  if(supplier){assert.match(body,/LT-RFQ-ABC123/);assert.match(body,/100 USD\/kg FOB/);assert.match(body,/Factory A/)}else assert.doesNotMatch(body,/Factory A|100 USD/);
 }
});
test('old supplier offer redirects to isolated portal and no buyer parameters leak',async()=>{
 const {onRequest}=await import(new URL('../functions/_middleware.js',import.meta.url));
 const r=await onRequest({request:new Request('https://lentotech.com/contact?source=procurement-demand&role=supply&product=7-ACA&email=private%40example.com'),next:()=>{throw Error('old mixed route')}});
 assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://lentotech.com/supplier-partners?product=7-ACA');
 const response=await onRequest({request:new Request('https://lentotech.com/supplier-partners?ref=LT-RFQ-ABC123'),next:()=>new Response('supplier')});
 assert.match(response.headers.get('X-Robots-Tag'),/noindex/);
});
test('RFQ draft uses only operator-entered approved fields and no buyer contact or automatic send',async()=>{
 const script=await read('supplier-rfq.js');const context={window:{}};vm.runInNewContext(script,context);
 const rfq=context.window.LentoSupplierRFQ,ref=rfq.reference('abcdef12-3456-7890-abcd-0123456789ab');
 assert.equal(ref,'LT-RFQ-ABCDEF123456');
 const result=rfq.draft(ref,{product:'Pneumocandin B0',grade:'HPLC 98%',quantity:'10 kg',market:'EU',buyer:'PRIVATE BUYER',email:'buyer@example.invalid',message:'Secret customer message'});
 assert.match(result,/LentoTech Procurement/);assert.match(result,/10 kg/);assert.match(result,/supplier-partners\?ref=LT-RFQ-ABCDEF123456/);
 assert.doesNotMatch(result,/PRIVATE BUYER|buyer@example|Secret customer/);
 assert.throws(()=>rfq.draft(ref,{product:''}));
});
