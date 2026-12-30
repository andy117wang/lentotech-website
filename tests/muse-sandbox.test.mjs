import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const native=await import('node:sqlite').catch(()=>null);
function openSqlite(){
 if(native&&process.env.MUSE_TEST_SQLITE_PYTHON!=='1')return new native.DatabaseSync(':memory:');
 // GitHub runners with older Node can use standard Python sqlite instead.
 const dir=mkdtempSync(join(tmpdir(),'lento-muse-test-')),file=join(dir,'sandbox.sqlite');
 const runner=`import sqlite3,json,sys
q=json.loads(sys.stdin.read()); c=sqlite3.connect(sys.argv[1]); c.row_factory=sqlite3.Row
if q['mode']=='exec': c.executescript(q['sql']); c.commit(); result=None
else:
 x=c.execute(q['sql'],q['params']); mode=q['mode']
 if mode=='get':
  rows=x.fetchall(); result=dict(rows[0]) if rows else None; c.commit()
 elif mode=='all': result=[dict(y) for y in x.fetchall()]
 else: result={'changes':x.rowcount}; c.commit()
c.close(); print(json.dumps(result))`;
 const call=(mode,sql,params=[])=>JSON.parse(execFileSync('python3',['-c',runner,file],{input:JSON.stringify({mode,sql,params}),encoding:'utf8'}));
 return {exec:s=>call('exec',s),prepare:sql=>({get:(...p)=>call('get',sql,p),all:(...p)=>call('all',sql,p),run:(...p)=>call('run',sql,p)}),close:()=>rmSync(dir,{recursive:true,force:true})};
}
import {onRequest} from '../functions/api/muse-sandbox.js';
const schema=readFileSync(new URL('../migrations/muse-sandbox.sql',import.meta.url),'utf8');
const agent='test-only-agent-token-0000000000000000000000',reviewer='test-only-reviewer-token-000000000000000000';
function context(){
 const db=openSqlite();db.exec(schema);
 // SQLite executes the exact D1 queries and transaction triggers. No production DB or network.
 const d1={prepare(sql){return{bind(...params){const st=db.prepare(sql);return{async first(){return st.get(...params)||null},async all(){return {results:st.all(...params)}},async run(){return {meta:{changes:Number(st.run(...params).changes)}}}}}}}};
 const env={MUSE_QUEUE_MODE:'synthetic-v1',MUSE_SANDBOX_EXPIRES_AT:new Date(Date.now()+3600000).toISOString(),MUSE_SANDBOX_DB:d1,MUSE_SANDBOX_AGENT_TOKEN:agent,MUSE_SANDBOX_REVIEWER_TOKEN:reviewer};
 return{db,env,async request({role='reviewer',lane='buyer',body,query='',headers={},override={}}={}){const t=role==='agent'?agent:role==='reviewer'?reviewer:role;const request=new Request('https://example.test/api/muse-sandbox?lane='+lane+query,{method:body===undefined?'GET':'POST',headers:{...(t?{Authorization:'Bearer '+t}:{}),'Content-Type':'application/json',...headers},...(body===undefined?{}:{body:JSON.stringify(body)})});const r=await onRequest({request,env:{...env,...override}});return{status:r.status,body:await r.json(),headers:r.headers}}};
}
const seed=(c,fixture,lane='buyer')=>c.request({lane,body:{action:'seed',fixture}});
const change=(c,action,task,role='agent',lane=task.lane)=>c.request({role,lane,body:{action,id:task.id,version:task.version}});
const transition=async(c,task,action,role='agent')=>{const r=await change(c,action,task,role);assert.equal(r.status,200,JSON.stringify(r.body));return{...task,...r.body}};
test('sandbox is fail-closed, separate from feedback, with distinct reviewer/agent roles',async()=>{const c=context();try{
 for(const override of [{MUSE_QUEUE_MODE:undefined},{MUSE_QUEUE_MODE:'production'},{MUSE_SANDBOX_EXPIRES_AT:undefined},{MUSE_SANDBOX_EXPIRES_AT:'2000-01-01T00:00:00Z'},{MUSE_SANDBOX_EXPIRES_AT:new Date(Date.now()+8*86400000).toISOString()},{MUSE_SANDBOX_DB:undefined},{MUSE_SANDBOX_REVIEWER_TOKEN:agent},{FEEDBACK_DB:c.env.MUSE_SANDBOX_DB}])assert.equal((await c.request({override})).status,404);
 for(const role of ['','wrong_token', 'x'.repeat(36)])assert.equal((await c.request({role})).status,401);
 assert.equal((await c.request({role:'agent',body:{action:'seed',fixture:'RFQ_COMPLETE'}})).status,403);
 assert.equal((await c.request({body:{action:'seed',fixture:'RFQ_COMPLETE',email:'PII-SYNTHETIC'}})).status,400);
 assert.equal((await c.request({body:{action:'seed',fixture:'REAL_LEAD'}})).status,400);
 assert.equal((await c.request({lane:'all'})).status,400);
 assert.equal((await c.request()).headers.get('cache-control'),'no-store');
 assert.equal(c.db.prepare('SELECT COUNT(*) AS n FROM muse_sandbox_task').get().n,0);
 }finally{c.db.close()}});
test('complete fictional RFQ: idempotent seed, claim, process, submit, reviewer approve, close; audit is atomic',async()=>{const c=context();try{
 const a=await seed(c,'RFQ_COMPLETE');assert.equal(a.status,201);let t=a.body.task;
 const duplicate=await seed(c,'RFQ_COMPLETE');assert.equal(duplicate.status,200);assert.equal(duplicate.body.duplicate,true);assert.equal(duplicate.body.task.id,t.id);
 const separate=await seed(c,'RFQ_SAME_PRODUCT_DISTINCT');assert.equal(separate.status,201);assert.notEqual(separate.body.task.id,t.id);
 assert.equal((await change(c,'approve',t,'agent')).status,403);
 assert.equal((await change(c,'start',t)).status,409);
 // Both requests read the same initial version; only one compare-and-set may win.
 const results=await Promise.all([change(c,'claim',t),change(c,'claim',t)]);
 assert.deepEqual(results.map(x=>x.status).sort(),[200,409]);t={...t,...results.find(x=>x.status===200).body};
 t=await transition(c,t,'start');t=await transition(c,t,'submit');assert.equal(t.result,'ready_for_review');
 assert.equal((await change(c,'approve',t,'agent')).status,403);
 assert.equal((await change(c,'close',t,'reviewer')).status,409);
 t=await transition(c,t,'approve','reviewer');t=await transition(c,t,'close','reviewer');assert.equal(t.status,'closed');
 const audit=await c.request({query:'&audit='+t.id});assert.equal(audit.status,200);assert.deepEqual(audit.body.audit.map(x=>x.next_status),['queued','claimed','processing','review','approved','closed']);assert.deepEqual(audit.body.audit.map(x=>x.task_version),[0,1,2,3,4,5]);
 assert.equal((await c.request({role:'agent',query:'&audit='+t.id})).status,403);
 }finally{c.db.close()}});
test('missing COA is held, reviewer cannot approve or close before evidence; stale task is rejected after requeue',async()=>{const c=context();try{
 let t=(await seed(c,'RFQ_MISSING_COA')).body.task;for(const action of ['claim','start','submit'])t=await transition(c,t,action);assert.equal(t.result,'missing_coa');
 assert.equal((await change(c,'approve',t,'reviewer')).status,409);assert.equal((await change(c,'close',t,'reviewer')).status,409);
 t=await transition(c,t,'hold','reviewer');const old=t;t=await transition(c,t,'requeue','reviewer');assert.equal(t.status,'queued');assert.equal(t.result,null);
 assert.equal((await change(c,'claim',old)).status,409);
 const audit=await c.request({query:'&audit='+t.id});assert.deepEqual(audit.body.audit.map(x=>x.next_status),['queued','claimed','processing','review','needs_information','queued']);
 }finally{c.db.close()}});
test('supplier-only lane never returns buyer records; cross-lane lookup/transition is denied; no arbitrary text',async()=>{const c=context();try{
 const buyer=(await seed(c,'RFQ_COMPLETE')).body.task;let s=(await seed(c,'SUPPLIER_ONLY','supplier')).body.task;
 assert.equal((await seed(c,'RFQ_COMPLETE','supplier')).status,400);
 const suppliers=await c.request({lane:'supplier',role:'agent'});assert.deepEqual(suppliers.body.items.map(x=>x.id),[s.id]);assert.ok(!JSON.stringify(suppliers.body).includes(buyer.id));
 assert.equal((await change(c,'claim',buyer,'agent','supplier')).status,404);
 assert.equal((await c.request({lane:'supplier',query:'&audit='+buyer.id})).status,404);
 for(const action of ['claim','start','submit'])s=await transition(c,s,action);assert.equal(s.result,'supplier_review');
 assert.equal((await c.request({role:'agent',lane:'supplier',body:{action:'submit',id:s.id,version:s.version,price:'SYNTHETIC'}})).status,400);
 assert.equal((await c.request({lane:'supplier',body:{action:'seed',fixture:'X'.repeat(2100)}})).status,400);
 assert.equal((await c.request({lane:'supplier',body:{action:'seed',fixture:'SUPPLIER_ONLY'},headers:{'Content-Type':'text/plain'}})).status,400);
 }finally{c.db.close()}});

 test('credentials rotate, expire and enforce bounded per-role rate counters without unauthenticated DB writes',async t=>{const fixed=Date.now();t.mock.method(Date,'now',()=>fixed);const c=context();try{
 const rotated='rotated-test-agent-token-00000000000000000000';
 assert.equal((await c.request({role:'agent',override:{MUSE_SANDBOX_AGENT_TOKEN:rotated}})).status,401);
 assert.equal(c.db.prepare('SELECT COUNT(*) AS n FROM muse_sandbox_rate').get().n,0);
 assert.equal((await c.request({role:rotated,override:{MUSE_SANDBOX_AGENT_TOKEN:rotated}})).status,200);
 const statuses=await Promise.all(Array.from({length:30},()=>c.request({role:'agent'})));
 assert.equal(statuses.filter(x=>x.status===200).length,29);assert.equal(statuses.filter(x=>x.status===429).length,1);
 const limited=statuses.find(x=>x.status===429);assert.ok(Number(limited.headers.get('retry-after'))>0);
 assert.equal((await c.request({role:'reviewer'})).status,200);
 assert.equal(c.db.prepare('SELECT COUNT(*) AS n FROM muse_sandbox_rate').get().n,2);
 }finally{c.db.close()}});
