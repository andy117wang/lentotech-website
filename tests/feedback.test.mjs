import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../functions/api/feedback.js';
import { classifyInbound } from '../functions/lib/auto-release.js';
import autoCatalog from '../functions/lib/auto-release-catalog.js';
import { readFileSync } from 'node:fs';
test('auto-release catalog module stays synced with operations/muse/catalog.json',()=>{
  const ops=JSON.parse(readFileSync(new URL('../operations/muse/catalog.json',import.meta.url),'utf8')).map(({id,name,cas})=>({id,name,cas:cas||''}));
  assert.deepEqual(autoCatalog,ops);
});
const base='https://example.test/api/feedback';
test('fails closed when database and verification are missing',async()=>{
  const r=await api.onRequestPost({request:new Request(base,{method:'POST'}),env:{}});assert.equal(r.status,503);
});
test('rejects inbox access without repository authorization',async()=>{
  const r=await api.onRequestGet({request:new Request(base),env:{FEEDBACK_DB:{}}});assert.equal(r.status,401);
});
test('requires write access to the intended GitHub repository',async()=>{
  const original=globalThis.fetch;const request=()=>new Request(base,{headers:{Authorization:'Bearer '+('x'.repeat(30))}});const db={prepare(){return{async all(){return{results:[]}}}}};
  try{globalThis.fetch=async u=>Response.json(u.endsWith('/user')?{login:'andy117wang'}:{full_name:'andy117wang/lentotech-website',permissions:{push:false}});assert.equal((await api.onRequestGet({request:request(),env:{FEEDBACK_DB:db}})).status,401);globalThis.fetch=async u=>Response.json(u.endsWith('/user')?{login:'delegated-app'}:{full_name:'andy117wang/lentotech-website',permissions:{push:true}});assert.equal((await api.onRequestGet({request:request(),env:{FEEDBACK_DB:db}})).status,401);globalThis.fetch=async u=>Response.json(u.endsWith('/user')?{login:'andy117wang'}:{full_name:'andy117wang/lentotech-website',permissions:{push:true}});assert.equal((await api.onRequestGet({request:request(),env:{FEEDBACK_DB:db}})).status,200)}finally{globalThis.fetch=original}
});
test('validates Turnstile before storing an inquiry',async()=>{
  const original=globalThis.fetch;let writes=0;
  globalThis.fetch=async()=>Response.json({success:false});
  try{const db={prepare(){return{bind(){return{run(){writes++;}}}}}};const request=new Request(base,{method:'POST',headers:{Origin:'https://example.test','Content-Type':'application/json'},body:JSON.stringify({name:'Test',email:'test@example.com',message:'A question',challenge:'token',consent:'accepted-v2026-12-29'})});const r=await api.onRequestPost({request,env:{FEEDBACK_DB:db,TURNSTILE_SECRET:'secret',TURNSTILE_SITE_KEY:'site'}});assert.equal(r.status,403);assert.equal(writes,0)}finally{globalThis.fetch=original}
});
test('accepts a verified inquiry up to 3000 chars and returns a real reference id',async()=>{
  const original=globalThis.fetch;let values;
  const longMsg='Item brief '.repeat(220);
  globalThis.fetch=async()=>Response.json({success:true,hostname:'example.test'});
  try{const db={prepare(){return{bind(...args){values=args;return{async run(){}}}}}};const request=new Request(base,{method:'POST',headers:{Origin:'https://example.test','Content-Type':'application/json'},body:JSON.stringify({name:'Test',email:'test@example.com',type:'Product',message:longMsg,challenge:'token',consent:'accepted-v2026-12-29'})});const r=await api.onRequestPost({request,env:{FEEDBACK_DB:db,TURNSTILE_SECRET:'secret',TURNSTILE_SITE_KEY:'site'}});const body=await r.json();assert.equal(r.status,201);assert.equal(body.ok,true);assert.match(body.ref,/^LT-[A-F0-9]{8}$/);assert.equal(values[1],'Test');assert.ok(values[4].startsWith(longMsg.trim()+'\n[Privacy notice accepted-v2026-12-29'))}finally{globalThis.fetch=original}
});
test('stores the guided assistant phone and request in the private inquiry message',async()=>{
  const original=globalThis.fetch;let values;globalThis.fetch=async()=>Response.json({success:true,hostname:'example.test'});
  try{const db={prepare(){return{bind(...args){values=args;return{async run(){}}}}}};const request=new Request(base,{method:'POST',headers:{Origin:'https://example.test','Content-Type':'application/json'},body:JSON.stringify({name:'Visitor',email:'visitor@example.com',type:'CDMO project',message:'Phone / WhatsApp: +123456789\nSource: guided website assistant\nRequirement: API project',challenge:'token',consent:'accepted-v2026-12-29'})});const r=await api.onRequestPost({request,env:{FEEDBACK_DB:db,TURNSTILE_SECRET:'secret',TURNSTILE_SITE_KEY:'site'}});assert.equal(r.status,201);assert.match(values[4],/Phone \/ WhatsApp: \+123456789/);assert.match(values[4],/API project/)}finally{globalThis.fetch=original}
});

test('a lost receipt can be retried without a second write, and consent is mandatory',async()=>{
  const before=globalThis.fetch,ids=new Set();
  globalThis.fetch=async()=>Response.json({success:true,hostname:'example.test'});
  const env={TURNSTILE_SECRET:'test',TURNSTILE_SITE_KEY:'test',FEEDBACK_DB:{prepare(sql){
    assert.match(sql,/ON CONFLICT\(id\) DO NOTHING/);
    return {bind(id){return {run(){ids.add(id);return {success:true}}}}};
  }}};
  const send=(consent,message='Test')=>api.onRequestPost({request:new Request(base,{method:'POST',headers:{Origin:'https://example.test'},body:JSON.stringify({name:'Test',email:'qa@example.invalid',challenge:'fixture',requestId:'5a010a2f-2cb4-4272-938a-f13e59863bee',message,consent})}),env});
  try{
    assert.equal((await send('')).status,400);assert.equal(ids.size,0);
    const version='accepted-v2026-12-29';
    const first=await (await send(version)).json();
    assert.deepEqual(await (await send(version)).json(),first);assert.equal(ids.size,1);
    await send(version,'Changed');assert.equal(ids.size,2);
  }finally{globalThis.fetch=before}
});

test('auto-release defaults to manual, exports zero PII in allowlist mode, quarantines spam, retries 5xx, and survives pre-migration D1',async()=>{
  const orig=globalThis.fetch;
  // 1. Default manual mode never calls auto-release endpoint
  let outCalls=[];
  globalThis.fetch=async(u,opts)=>{
    if(String(u).includes('siteverify'))return Response.json({success:true,hostname:'example.test'});
    outCalls.push({u:String(u),opts});
    return Response.json({ok:true},{status:201});
  };
  const updates=[];
  const makeDb=(failOutbox=false)=>({
    prepare(sql){
      return {
        bind(...args){
          return {
            async run(){
              if(failOutbox&&sql.includes('release_state'))throw Error('no such column');
              if(sql.includes('release_state'))updates.push({sql,args});
              return {success:true};
            },
            async first(){
              return {id:'33333333-3333-4333-8333-333333333333',email:'buyer@pharma.example',type:'Product',message:'Product: Amphotericin B\nQuantity / unit: 25 kg\nTarget markets: EU\nRequested documents: COA, DMF'};
            },
          };
        },
        async all(){
          if(failOutbox&&sql.includes('release_state'))throw Error('no such column');
          return {results:[]};
        },
      };
    },
  });
  const post=(body,env)=>api.onRequestPost({request:new Request(base,{method:'POST',headers:{Origin:'https://example.test'},body:JSON.stringify({name:'Secret Buyer',email:'buyer@pharma.example',type:'Product',challenge:'tok',consent:'accepted-v2026-12-29',...body})}),env});
  try{
    const baseEnv={TURNSTILE_SECRET:'s',TURNSTILE_SITE_KEY:'k',MUSE_AUTO_RELEASE_ENDPOINT:'https://ops.example/api/muse-ops',MUSE_AUTO_RELEASE_TOKEN:'a'.repeat(48)};
    // Manual default
    assert.equal((await post({message:'Product: Amphotericin B\nCAS 1397-89-3'},{...baseEnv,FEEDBACK_DB:makeDb()})).status,201);
    assert.equal(outCalls.length,0);
    // Allowlist exact CAS match -> sends minimized payload with ZERO PII
    const r2=await post({message:'Product: Amphotericin B\nCAS: 1397-89-3\nQuantity / unit: 25 kg\nTarget markets: EU\nRequested documents: COA, DMF\nConfidential project code: SECRET-99'},{...baseEnv,MUSE_AUTO_RELEASE_MODE:'allowlist',FEEDBACK_DB:makeDb()});
    assert.equal(r2.status,201);
    assert.equal(outCalls.length,1);
    assert.equal(outCalls[0].u,'https://ops.example/api/muse-ops?lane=buyer');
    const sent=outCalls[0].opts.body;
    assert.ok(!sent.includes('Secret Buyer')&&!sent.includes('buyer@pharma.example')&&!sent.includes('SECRET-99'),'PII leaked in auto-release payload');
    const parsed=JSON.parse(sent);
    assert.equal(parsed.action,'auto-release');
    assert.equal(parsed.market,'eu');
    assert.equal(parsed.quantity,'10-50kg');
    assert.deepEqual(parsed.docs,['coa','dmf']);
    assert.equal(updates.at(-1).args[0],'queued');
    // Allowlist non-match stays manual_pending
    outCalls=[];
    await post({message:'Custom unlisted molecule XYZ-001'},{...baseEnv,MUSE_AUTO_RELEASE_MODE:'allowlist',FEEDBACK_DB:makeDb()});
    assert.equal(outCalls.length,0);
    assert.equal(updates.at(-1).args[0],'manual_pending');
    // Full auto mode routes non-match safely to neutral 'unlisted-inquiry' without leaking XYZ-001
    outCalls=[];
    await post({message:'Custom unlisted molecule XYZ-001\nQuantity / unit: 5 kg\nTarget markets: US'},{...baseEnv,MUSE_AUTO_RELEASE_MODE:'auto',FEEDBACK_DB:makeDb()});
    assert.equal(outCalls.length,1);
    assert.ok(!outCalls[0].opts.body.includes('XYZ-001'),'Unlisted free-text leaked');
    const autoPayload=JSON.parse(outCalls[0].opts.body);
    assert.equal(autoPayload.product_id,'unlisted-inquiry');
    assert.equal(autoPayload.market,'us');
    assert.equal(autoPayload.quantity,'1-10kg');
    assert.equal(updates.at(-1).args[0],'queued');
    // Spam quarantine
    const q=classifyInbound({id:'44444444-4444-4444-8444-444444444444',email:'x@mailinator.com',type:'Product',message:'Amphotericin B 1397-89-3',mode:'allowlist'});
    assert.equal(q.state,'quarantined');
    // Upstream 503 retries once, marks failed, STILL returns 201 to visitor
    let tries=0;
    globalThis.fetch=async u=>{
      if(String(u).includes('siteverify'))return Response.json({success:true,hostname:'example.test'});
      tries++;
      return Response.json({error:'down'},{status:503});
    };
    const r5=await post({message:'Product: Amphotericin B\nCAS: 1397-89-3'},{...baseEnv,MUSE_AUTO_RELEASE_MODE:'allowlist',FEEDBACK_DB:makeDb()});
    assert.equal(r5.status,201);
    assert.equal(tries,2);
    assert.equal(updates.at(-1).args[0],'failed');
    assert.equal(updates.at(-1).args[1],2);
    // Pre-migration D1 (missing outbox columns) still serves 200 GET & 201 POST
    globalThis.fetch=async u=>{
      if(String(u).includes('/user'))return Response.json({login:'andy117wang'});
      if(String(u).includes('/repos/'))return Response.json({full_name:'andy117wang/lentotech-website',permissions:{push:true}});
      if(String(u).includes('siteverify'))return Response.json({success:true,hostname:'example.test'});
      return Response.json({ok:true},{status:201});
    };
    assert.equal((await post({message:'Product: Amphotericin B\nCAS: 1397-89-3'},{...baseEnv,MUSE_AUTO_RELEASE_MODE:'allowlist',FEEDBACK_DB:makeDb(true)})).status,201);
    const getRes=await api.onRequestGet({request:new Request(base,{headers:{Authorization:'Bearer '+'x'.repeat(30)}}),env:{FEEDBACK_DB:makeDb(true),MUSE_AUTO_RELEASE_MODE:'allowlist'}});
    assert.equal(getRes.status,200);
    assert.equal((await getRes.json()).autoReleaseMode,'manual');
    // PATCH retry-release requires owner auth & dispatches cleanly
    const patchUnauth=await api.onRequestPatch({request:new Request(base,{method:'PATCH',headers:{Origin:'https://example.test'},body:JSON.stringify({id:'33333333-3333-4333-8333-333333333333',action:'retry-release'})}),env:{...baseEnv,MUSE_AUTO_RELEASE_MODE:'allowlist',FEEDBACK_DB:makeDb()}});
    assert.equal(patchUnauth.status,401);
    const patchOk=await api.onRequestPatch({request:new Request(base,{method:'PATCH',headers:{Origin:'https://example.test',Authorization:'Bearer '+'x'.repeat(30)},body:JSON.stringify({id:'33333333-3333-4333-8333-333333333333',action:'retry-release'})}),env:{...baseEnv,MUSE_AUTO_RELEASE_MODE:'allowlist',FEEDBACK_DB:makeDb()}});
    assert.equal(patchOk.status,200);
    assert.equal((await patchOk.json()).release_state,'queued');
    // Option A (#77): full details go ONLY to direct owner notify endpoint, never to Muse OPS_DB; spam skips notify
    const opsCalls=[],notifyCalls=[];
    globalThis.fetch=async(u,opts)=>{
      if(String(u).includes('siteverify'))return Response.json({success:true,hostname:'example.test'});
      if(String(u).includes('owner-notify')){notifyCalls.push(JSON.parse(opts.body));return Response.json({ok:true});}
      opsCalls.push(opts.body);return Response.json({ok:true},{status:201});
    };
    const bothEnv={...baseEnv,MUSE_AUTO_RELEASE_MODE:'auto',OWNER_NOTIFY_MODE:'on',OWNER_NOTIFY_ENDPOINT:'https://notify.example/api/owner-notify',OWNER_NOTIFY_TOKEN:'n'.repeat(48),FEEDBACK_DB:makeDb()};
    assert.equal((await post({message:'Product: Amphotericin B\nCAS: 1397-89-3\nPhone / WhatsApp: +1-555-9999'},bothEnv)).status,201);
    assert.equal(opsCalls.length,1);assert.equal(notifyCalls.length,1);
    assert.ok(!opsCalls[0].includes('555-9999')&&!opsCalls[0].includes('Secret Buyer'),'PII must stay out of Muse queue');
    assert.ok(notifyCalls[0].message.includes('555-9999')&&notifyCalls[0].email==='buyer@pharma.example','Owner copy gets full details');
    opsCalls.length=0;notifyCalls.length=0;
    await post({email:'spam@mailinator.com',message:'Buy cheap casino backlink https://a.test https://b.test https://c.test'},bothEnv);
    assert.equal(opsCalls.length,0);assert.equal(notifyCalls.length,0,'Spam quarantined from both Muse and owner inbox');
  }finally{globalThis.fetch=orig}
});
