import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../functions/api/feedback.js',import.meta.url),'utf8');
const api=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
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
