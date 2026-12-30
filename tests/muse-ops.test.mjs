import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import {handleOps} from '../operations/muse/worker.mjs';
const schema=readFileSync(new URL('../operations/muse/schema.sql',import.meta.url),'utf8');const catalog=JSON.parse(readFileSync(new URL('../operations/muse/catalog.json',import.meta.url),'utf8'));const product=catalog.find(x=>x.name==='Amphotericin B');assert.ok(product);
const agent='synthetic-agent-token-0000000000000000000000000',reviewer='synthetic-reviewer-token-000000000000000000000000';
const ref='11111111-1111-4111-8111-111111111111';const ref2='22222222-2222-4222-8222-222222222222';const coaChecks={identity:true,grade:true,lot:true,specification:true,actual_results:true,issuer:true};
function ctx(){const db=new DatabaseSync(':memory:');db.exec(schema);const bind={prepare(sql){return{bind(...params){return{async first(){return db.prepare(sql).get(...params)||null},async all(){return{results:db.prepare(sql).all(...params)}}}},async first(){return db.prepare(sql).get()||null}}}};let edge=true;const env={OPS_DB:bind,OPS_MODE:'owner-reviewed-v1',OPS_EXPIRES_AT:new Date(Date.now()+86400000).toISOString(),OPS_EDGE_LIMIT:{async limit(){return {success:edge}}},OPS_AGENT_TOKEN:agent,OPS_REVIEWER_TOKEN:reviewer};return {db,env,edge(v){edge=v},async req({role='reviewer',lane='buyer',data,query='',origin,override={},method}={}){const token=role==='agent'?agent:role==='reviewer'?reviewer:role;const url='https://example.test/api/muse-ops'+(query==='catalog'?'?catalog=1':'?lane='+lane+query);const request=new Request(url,{method:method||(data?'POST':'GET'),headers:{...(token?{Authorization:'Bearer '+token}:{}),...(origin?{Origin:origin}:{}),'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const res=await handleOps(request,{...env,...override});return {status:res.status,body:res.status===204?{}:await res.json(),headers:res.headers}}}}
const projection=(source_ref=ref,purpose='sourcing')=>({action:'release',source_ref,product_id:product.id,purpose,grade:'gmp',quantity:'10-50kg',market:'eu',docs:['coa','specification'],due_band:'within-90d',authorized:true});
async function release(c,source_ref=ref,lane='buyer'){const r=await c.req({lane,data:projection(source_ref,lane==='supplier'?'supplier-qualification':'sourcing')});assert.equal(r.status,201,JSON.stringify(r.body));return r.body.task}
const change=async(c,t,action,role='agent',extra={},lane=t.lane)=>c.req({role,lane,data:{action,id:t.id,version:t.version,...extra}});
async function step(c,t,action,role='agent',extra={}){const r=await change(c,t,action,role,extra);assert.equal(r.status,200,JSON.stringify(r.body));return {...t,...r.body}}
test('owner-gated production endpoint denies missing bindings, wrong credentials, wrong origin and synthetic/unauthorized release',async()=>{const c=ctx();try{for(const override of [{OPS_MODE:'synthetic-v1'},{OPS_EDGE_LIMIT:null},{OPS_EXPIRES_AT:'1999-01-01T00:00:00Z'},{FEEDBACK_DB:c.env.OPS_DB},{OPS_REVIEWER_TOKEN:agent}])assert.equal((await c.req({override})).status,404);assert.equal((await c.req({role:''})).status,401);assert.equal((await c.req({origin:'https://evil.example'})).status,403);assert.equal((await c.req({role:'agent',data:projection()})).status,403);assert.equal((await c.req({data:{...projection(),authorized:false}})).status,400);assert.equal((await c.req({data:{...projection(),name:'private-name',email:'private-email'}})).status,400);assert.equal((await c.req({data:{...projection(),product_id:'unlisted-product'}})).status,400);assert.equal((await c.req({role:'agent',query:'catalog'})).status,403);assert.equal((await c.req({query:'catalog',origin:'https://lentotech.com'})).headers.get('access-control-allow-origin'),'https://lentotech.com');assert.equal((await c.req({method:'OPTIONS',origin:'https://lentotech.com'})).status,204);assert.equal(c.db.prepare('SELECT COUNT(*) n FROM ops_task').get().n,0);c.edge(false);assert.equal((await c.req()).status,429)}finally{c.db.close()}});
test('opaque operational tasks, idempotence, exact release, supplier separation and concurrent atomic claim',async()=>{const c=ctx();try{let t=await release(c);assert.equal(t.source_ref,ref);const dup=await c.req({data:projection()});assert.equal(dup.body.duplicate,true);assert.equal(dup.body.task.id,t.id);assert.equal((await c.req({data:{...projection(),grade:'injection'}})).status,409);const supplier=await release(c,ref2,'supplier');const buyerList=await c.req({role:'agent'});assert.deepEqual(buyerList.body.items.map(x=>x.id),[t.id]);assert.ok(!JSON.stringify(buyerList.body).includes(ref));assert.ok(!Object.hasOwn(buyerList.body.items[0],'source_ref'));assert.deepEqual((await c.req({role:'agent',lane:'supplier'})).body.items.map(x=>x.id),[supplier.id]);assert.equal((await change(c,t,'claim','agent',{},'supplier')).status,404);const claims=await Promise.all([change(c,t,'claim'),change(c,t,'claim')]);assert.deepEqual(claims.map(x=>x.status).sort(),[200,409]);t={...t,...claims.find(x=>x.status===200).body};const stale=t;t=await step(c,t,'requeue','reviewer');assert.equal((await change(c,stale,'start')).status,409);assert.equal(t.status,'queued') }finally{c.db.close()}});
test('agent research result, missing/wrong-grade COA and six-part owner check gate; reviewer only approval',async()=>{const c=ctx();try{let t=await release(c);t=await step(c,t,'claim');t=await step(c,t,'start');assert.equal((await change(c,t,'submit','agent',{result:'research-ready',questions:[],evidence:['https://evil.example/a']})).status,400);assert.equal((await change(c,t,'submit','agent',{result:'research-ready',questions:[],evidence:['https://www.fda.gov/a?token=x']})).status,400);t=await step(c,t,'submit','agent',{result:'coa-mismatch',questions:['confirm-grade-lot','request-coa'],evidence:['https://www.fda.gov/drugs']});assert.equal((await change(c,t,'approve','reviewer')).status,409);assert.equal((await change(c,t,'coa-review','reviewer',{coa:'reviewer-verified',verified_checks:{...coaChecks,lot:false}})).status,409);t=await step(c,t,'coa-review','reviewer',{coa:'reviewer-verified',verified_checks:coaChecks});assert.equal((await change(c,t,'approve','reviewer')).status,409);t=await step(c,t,'requeue','reviewer');t=await step(c,t,'claim');t=await step(c,t,'start');t=await step(c,t,'submit','agent',{result:'research-ready',questions:['request-lead-time'],evidence:['https://www.fda.gov/drugs']});assert.equal((await change(c,t,'approve','agent')).status,403);t=await step(c,t,'approve','reviewer');t=await step(c,t,'close','reviewer');assert.equal(t.status,'closed');const a=await c.req({query:'&audit='+t.id});assert.equal(a.status,200);assert.equal(a.body.audit.at(-1).next_status,'closed');assert.ok(a.body.audit.some(x=>x.action==='coa-review'));assert.equal((await c.req({role:'agent',query:'&audit='+t.id})).status,403)}finally{c.db.close()}});
test('independent per-role rate limit with expiry, stale credentials and anonymous requests never query private tables',async t=>{const fixed=Date.now();t.mock.method(Date,'now',()=>fixed);const c=ctx();try{assert.equal((await c.req({role:'agent',override:{OPS_AGENT_TOKEN:'rotated-agent-token-000000000000000000000000000'}})).status,401);assert.equal(c.db.prepare('SELECT COUNT(*) n FROM ops_rate').get().n,0);const x=await Promise.all(Array.from({length:31},()=>c.req({role:'agent'})));assert.equal(x.filter(r=>r.status===200).length,30);assert.equal(x.filter(r=>r.status===429).length,1);assert.equal((await c.req()).status,200);assert.equal(c.db.prepare('SELECT COUNT(*) n FROM ops_rate').get().n,2)}finally{c.db.close()}});

test('least-privilege auto-release token can only enqueue minimized tasks and never read, approve, or close (#72)',async()=>{
  const autoTok='synthetic-auto-release-token-000000000000000000000';
  const c=ctx();
  const autoOverride={OPS_AUTO_RELEASE_TOKEN:autoTok};
  try{
    // Collision with existing tokens fails closed
    assert.equal((await c.req({role:agent,override:{OPS_AUTO_RELEASE_TOKEN:agent}})).status,404);
    assert.equal((await c.req({role:autoTok,override:autoOverride,query:'catalog'})).status,403);
    assert.equal((await c.req({role:autoTok,override:autoOverride})).status,403);
    const payload={action:'auto-release',source_ref:ref,product_id:product.id,purpose:'sourcing',grade:'gmp',market:'eu',quantity:'10-50kg',docs:['coa','dmf'],due_band:'unknown'};
    // Rejects PII fields and unauthorized manual-release action
    assert.equal((await c.req({role:autoTok,override:autoOverride,data:{...payload,email:'secret@example.com'}})).status,400);
    assert.equal((await c.req({role:autoTok,override:autoOverride,data:projection()})).status,403);
    // Reviewer cannot call auto-release action either
    assert.equal((await c.req({role:'reviewer',override:autoOverride,data:payload})).status,403);
    // Valid auto-release inserts queued task + records audit actor 'auto-release'
    const ok=await c.req({role:autoTok,override:autoOverride,data:payload});
    assert.equal(ok.status,201);
    assert.equal(ok.body.status,'queued');
    assert.equal(ok.body.duplicate,false);
    // Duplicate source_ref is idempotent
    const dup=await c.req({role:autoTok,override:autoOverride,data:payload});
    assert.equal(dup.status,200);
    assert.equal(dup.body.duplicate,true);
    // Auto-release cannot read audit or approve/close
    assert.equal((await c.req({role:autoTok,override:autoOverride,query:'&audit='+ok.body.id})).status,403);
    assert.equal((await c.req({role:autoTok,override:autoOverride,data:{action:'approve',id:ok.body.id,version:0}})).status,403);
    const audit=await c.req({role:'reviewer',override:autoOverride,query:'&audit='+ok.body.id});
    assert.equal(audit.status,200);
    assert.equal(audit.body.audit[0].actor,'auto-release');
    assert.equal(audit.body.audit[0].action,'auto-release');
    // Muse sees queued task with zero source_ref leakage
    const list=await c.req({role:'agent',override:autoOverride});
    assert.equal(list.body.items.length,1);
    assert.ok(!Object.hasOwn(list.body.items[0],'source_ref'));
  }finally{c.db.close()}
});
