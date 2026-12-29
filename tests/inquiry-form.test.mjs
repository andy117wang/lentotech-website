import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';

test('email fallback includes the optional stage and target market without truncation',async()=>{
  const source=await readFile(new URL('../inquiry.js',import.meta.url),'utf8');
  let submit;const requirement={value:''},button={};
  const form={querySelector:s=>s==='[name=requirement]'?requirement:button,addEventListener:(event,fn)=>{if(event==='submit')submit=fn},reportValidity:()=>true};
  const values={name:'Test',email:'test@example.com',type:'CDMO project',stage:'Clinical (Phase I–III)',market:'US, EU',selectedProducts:'Requested products\nTest A\nTest B',requirement:'Process transfer'};
  const context={document:{querySelector:s=>s==='#inquiry-form'?form:s==='#form-note'?{textContent:''}:null},location:{search:'',href:''},URLSearchParams,FormData:class{get(key){return values[key]}},fetch:async()=>({ok:false}),window:{}};
  vm.runInNewContext(source,context);await submit({preventDefault(){}});
  const mail=new URL(context.location.href);const body=mail.searchParams.get('body');
  assert.match(body,/Project stage: Clinical/);assert.match(body,/Target markets: US, EU/);assert.match(body,/Process transfer/);assert.match(body,/Requested products\nTest A\nTest B/);assert.equal(body.split('Test A').length,2);
});
test('inquiry includes the article reference while rejecting unrelated sources',async()=>{
  const source=await readFile(new URL('../inquiry.js',import.meta.url),'utf8');let submit;const requirement={value:''},button={};
  const form={querySelector:s=>s==='[name=requirement]'?requirement:button,addEventListener:(event,fn)=>{if(event==='submit')submit=fn},reportValidity:()=>true};
  const values={name:'Test',email:'test@example.com',type:'Product sourcing',stage:'',market:'',requirement:'Specifications'};
  const context={document:{querySelector:s=>s==='#inquiry-form'?form:s==='#form-note'?{textContent:''}:null},location:{search:'?source=news-editorial-fda-insulin',href:''},URLSearchParams,FormData:class{get(k){return values[k]}},fetch:async()=>({ok:false}),window:{}};
  vm.runInNewContext(source,context);await submit({preventDefault(){}});assert.match(new URL(context.location.href).searchParams.get('body'),/Article reference: news-editorial-fda-insulin/);
});
test('trade product code is retained in the inquiry email and invalid codes are rejected',async()=>{
  const source=await readFile(new URL('../inquiry.js',import.meta.url),'utf8');
  for(const [code,valid] of [['PRO-0123456789ab',true],['not-valid',false]]){let submit;const requirement={value:''},button={};const form={querySelector:s=>s==='[name=requirement]'?requirement:button,addEventListener:(event,fn)=>{if(event==='submit')submit=fn},reportValidity:()=>true};const values={name:'Test',email:'test@example.invalid',type:'Product sourcing',stage:'',market:'',requirement:'Product: Example trade product'};const context={document:{querySelector:s=>s==='#inquiry-form'?form:s==='#form-note'?{textContent:''}:null},location:{search:'?product=Example&trade_code='+code,href:''},URLSearchParams,FormData:class{get(k){return values[k]}},fetch:async()=>({ok:false}),window:{}};vm.runInNewContext(source,context);await submit({preventDefault(){}});const body=new URL(context.location.href).searchParams.get('body');assert.equal(body.includes('Product code: '+code),valid);}
});

test('allowlisted referrals retain the right inquiry type and mark either delivery route',async()=>{
  const script=await readFile(new URL('../inquiry.js',import.meta.url),'utf8');
  for(const online of [false,true])for(const [referral,expected,label] of [['tech-transfer-workbench','CDMO project','Technology Transfer Workbench'],['cas-lookup','Product sourcing','CAS catalog lookup'],['api-second-source','Product sourcing','China API Second-Source Assessment'],['sourcing-inhalation-apis','Product sourcing','sourcing-inhalation-apis']]){
    let submit,post;
    const requirement={value:''},type={value:'Product sourcing'},button={querySelector:()=>({})};
    const form={querySelector:s=>({'[name=requirement]':requirement,'[name=type]':type}[s]??button),addEventListener:(k,fn)=>{if(k==='submit')submit=fn},reportValidity:()=>true,insertBefore(){},reset(){}};
    const context={
      document:{querySelector:s=>s==='#inquiry-form'?form:{},createElement:()=>({}),head:{append:s=>s.onload()}},
      location:{search:'?source='+referral+'&demo=must-not-leak',href:''}, URLSearchParams,
      FormData:class{get(k){return {name:'Demo QA',email:'qa@example.invalid',type:type.value,requirement:'Real project brief'}[k]}},
      window:{turnstile:{render:()=>1,getResponse:()=> 'synthetic',reset(){}}},
      fetch:async(path,opts)=>{if(path.includes('config'))return {ok:online,json:async()=>({available:true,siteKey:'synthetic'})};post=JSON.parse(opts.body);return {ok:true,json:async()=>({ok:true,ref:'LT-12345678'})}}
    };
    vm.runInNewContext(script,context); await new Promise(resolve=>setImmediate(resolve));
    assert.equal(type.value,expected);assert.equal(requirement.value,'');
    await submit({preventDefault(){}});
    const body=online?post.message:new URL(context.location.href).searchParams.get('body');
    assert.ok(body.includes('Inquiry source: '+label));
    assert.match(body,/Real project brief/);
    assert.doesNotMatch(body,/must-not-leak/);
    if(online)assert.equal(post.type,expected);
  }
});
test('an unrecognized source is not added to the inquiry',async()=>{
  const script=await readFile(new URL('../inquiry.js',import.meta.url),'utf8');
  let submit;
  const form={addEventListener:(k,fn)=>{if(k==='submit')submit=fn},querySelector:()=>({}),reportValidity:()=>true};
  const context={document:{querySelector:()=>form},location:{search:'?source=tech-transfer-workbench-extra',href:''},URLSearchParams,FormData:class{get(k){return {type:'Other',requirement:'Project brief'}[k]}},window:{},fetch:async()=>({ok:false})};
  vm.runInNewContext(script,context);await submit({preventDefault(){}});
  assert.doesNotMatch(new URL(context.location.href).searchParams.get('body'),/Inquiry source|extra/);
});

test('home CDMO and supplier links preselect only the intended inquiry type',async()=>{
  const script=await readFile(new URL('../inquiry.js',import.meta.url),'utf8');
  for(const [query,expected] of [['CDMO%20project','CDMO project'],['Supplier%20search','Supplier search'],['CDMO%20project&product=Agomelatine','CDMO project'],['Facility+visit+%2F+Video+verification','Facility visit / Video verification'],['unrecognized','Product sourcing']]){
    const type={value:'Product sourcing'};
    const form={querySelector:s=>s==='[name=type]'?type:{},addEventListener(){}};
    const context={document:{querySelector:()=>form},location:{search:'?topic='+query},URLSearchParams,window:{},fetch:async()=>({ok:false})};
    vm.runInNewContext(script,context);
    assert.equal(type.value,expected);
  }
});
