// Synthetic-only operations contract. Not linked to production intake. No network/outreach/model calls.
const fixtures=Object.freeze({
 'RFQ_COMPLETE':{lane:'buyer',product:'Fictional API A',cas:'not-applicable',grade:'Synthetic GMP exercise',target_market:'Training market',quantity_band:'10–25 kg (fictional)',requested_docs:'COA/specification (fictional)',due_date:'2099-01-15',coa_available:1},
 'RFQ_MISSING_COA':{lane:'buyer',product:'Fictional API B',cas:'not-applicable',grade:'Synthetic GMP exercise',target_market:'Training market',quantity_band:'25–50 kg (fictional)',requested_docs:'COA/specification (fictional)',due_date:'2099-01-15',coa_available:0},
 'RFQ_SAME_PRODUCT_DISTINCT':{lane:'buyer',product:'Fictional API A',cas:'not-applicable',grade:'Synthetic GMP exercise',target_market:'Training market',quantity_band:'10–25 kg (fictional)',requested_docs:'COA/specification (fictional)',due_date:'2099-01-15',coa_available:1},
 'SUPPLIER_ONLY':{lane:'supplier',product:'Fictional intermediate C',cas:'not-applicable',grade:'Synthetic intermediate',target_market:'Training market',quantity_band:'50–100 kg (fictional)',requested_docs:'COA/capacity (fictional)',due_date:'2099-01-15',coa_available:1}
});
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'}});
const tokenFormat=/^[A-Za-z0-9_-]{32,128}$/;
const idFormat=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const laneFormat=/^(buyer|supplier)$/;
const noData=()=>json({error:'Not found'},404);
const activeExpiry=value=>{const stamp=Date.parse(value||'');const remaining=stamp-Date.now();return Number.isFinite(stamp)&&remaining>0&&remaining<=7*86400000};
const reserveRate=(db,actor,minute)=>db.prepare(`INSERT INTO muse_sandbox_rate(actor,minute,requests) VALUES(?,?,1)
 ON CONFLICT(actor) DO UPDATE SET minute=excluded.minute,requests=CASE WHEN muse_sandbox_rate.minute=excluded.minute THEN muse_sandbox_rate.requests+1 ELSE 1 END
 WHERE muse_sandbox_rate.minute<>excluded.minute OR muse_sandbox_rate.requests<30 RETURNING requests`).bind(actor,minute).first();
const roleFor=async(request,env)=>{
 const m=/^Bearer ([A-Za-z0-9_-]{32,128})$/.exec(request.headers.get('Authorization')||'');if(!m)return null;
 const digest=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
 const a=await digest(m[1]);const compare=async t=>{const b=await digest(t);let d=0;for(let i=0;i<a.length;i++)d|=a[i]^b[i];return d===0};
 const [agent,reviewer]=await Promise.all([compare(env.MUSE_SANDBOX_AGENT_TOKEN),compare(env.MUSE_SANDBOX_REVIEWER_TOKEN)]);
 return agent?'muse':reviewer?'reviewer':null;
};
const only=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));
const columns='id,fixture_key,lane,product,cas,grade,target_market,quantity_band,requested_docs,due_date,coa_available,status,owner,result,version,created_at,updated_at';
const selectTask=(db,id,lane)=>db.prepare(`SELECT ${columns} FROM muse_sandbox_task WHERE id=? AND lane=?`).bind(id,lane).first();
const bodyOf=async req=>{if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||'')||Number(req.headers.get('Content-Length')||0)>2048)return null;const reader=req.body?.getReader();if(!reader)return null;let bytes=0;const chunks=[];try{while(true){const r=await reader.read();if(r.done)break;bytes+=r.value.byteLength;if(bytes>2048){await reader.cancel();return null}chunks.push(r.value)}const raw=new Uint8Array(bytes);let offset=0;for(const b of chunks){raw.set(b,offset);offset+=b.byteLength}return JSON.parse(new TextDecoder().decode(raw))}catch{return null}};
const expectedResult=t=>!t.coa_available?'missing_coa':t.lane==='supplier'?'supplier_review':'ready_for_review';
export async function handleMuseSandbox({request,env}){
 // Explicitly distinct binding and secrets; fail closed even for a repository writer.
 const db=env.MUSE_SANDBOX_DB;
 if(env.MUSE_QUEUE_MODE!=='synthetic-v1'||!activeExpiry(env.MUSE_SANDBOX_EXPIRES_AT)||!db||db===env.FEEDBACK_DB||typeof env.MUSE_SANDBOX_AGENT_TOKEN!=='string'||typeof env.MUSE_SANDBOX_REVIEWER_TOKEN!=='string'||!tokenFormat.test(env.MUSE_SANDBOX_AGENT_TOKEN)||!tokenFormat.test(env.MUSE_SANDBOX_REVIEWER_TOKEN)||env.MUSE_SANDBOX_AGENT_TOKEN===env.MUSE_SANDBOX_REVIEWER_TOKEN)return noData();
 const role=await roleFor(request,env);if(!role)return json({error:'Unauthorized'},401);
 const url=new URL(request.url);const lane=url.searchParams.get('lane');
 if(!laneFormat.test(lane||'')||[...url.searchParams.keys()].some(k=>k!=='lane'&&k!=='audit')||url.searchParams.getAll('lane').length!==1||url.searchParams.getAll('audit').length>1)return json({error:'Invalid lane'},400);
 try{
  // Authenticated role only; unauthenticated requests never query the isolated DB.
  const minute=Math.floor(Date.now()/60000);const budget=await reserveRate(db,role,minute);
  if(!budget)return Response.json({error:'Rate limit; retry later'},{status:429,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow','Retry-After':String(Math.max(1,60-Math.floor(Date.now()/1000)%60))}});
  if(request.method==='GET'){
   if(url.searchParams.has('audit')){if(role!=='reviewer')return json({error:'Forbidden'},403);const id=url.searchParams.get('audit');if(!idFormat.test(id||'')||!await selectTask(db,id,lane))return noData();const rows=await db.prepare('SELECT previous_status,next_status,task_version,actor,occurred_at FROM muse_sandbox_audit WHERE task_id=? ORDER BY task_version LIMIT 100').bind(id).all();return json({mode:'synthetic-only',audit:rows.results})}
   const records=await db.prepare(`SELECT ${columns} FROM muse_sandbox_task WHERE lane=? ORDER BY created_at DESC,id LIMIT 50`).bind(lane).all();return json({mode:'synthetic-only',lane,items:records.results});
  }
  if(request.method!=='POST')return json({error:'Method not allowed'},405);
  if(url.searchParams.has('audit'))return json({error:'Invalid request'},400);
  const input=await bodyOf(request);if(!input||typeof input.action!=='string')return json({error:'Invalid request'},400);
  if(input.action==='seed'){
   if(role!=='reviewer')return json({error:'Forbidden'},403);
   if(!only(input,['action','fixture'])||typeof input.fixture!=='string'||!Object.hasOwn(fixtures,input.fixture))return json({error:'Only fixed fictional fixtures are accepted'},400);
   const f=fixtures[input.fixture];if(f.lane!==lane)return json({error:'Invalid lane'},400);
   const id=crypto.randomUUID();const inserted=await db.prepare('INSERT INTO muse_sandbox_task(id,fixture_key,lane,product,cas,grade,target_market,quantity_band,requested_docs,due_date,coa_available,last_actor) VALUES(?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(fixture_key) DO NOTHING RETURNING id').bind(id,input.fixture,lane,f.product,f.cas,f.grade,f.target_market,f.quantity_band,f.requested_docs,f.due_date,f.coa_available,role).first();
   const task=await db.prepare(`SELECT ${columns} FROM muse_sandbox_task WHERE fixture_key=? AND lane=?`).bind(input.fixture,lane).first();return json({mode:'synthetic-only',duplicate:!inserted,task},inserted?201:200);
  }
  const actions={claim:['muse','queued','claimed'],start:['muse','claimed','processing'],submit:['muse','processing','review'],approve:['reviewer','review','approved'],hold:['reviewer','review','needs_information'],close:['reviewer','approved','closed'],requeue:['reviewer',null,'queued']};
  if(!Object.hasOwn(actions,input.action))return json({error:'Unknown action'},400);
  if(!only(input,['action','id','version'])||typeof input.id!=='string'||!idFormat.test(input.id)||!Number.isSafeInteger(input.version)||input.version<0)return json({error:'Invalid transition request'},400);
  const [required,from,to]=actions[input.action];if(role!==required)return json({error:'Forbidden'},403);
  const task=await selectTask(db,input.id,lane);if(!task)return noData();
  if(task.version!==input.version)return json({error:'Version conflict'},409);
  if(input.action==='requeue'&&!['claimed','processing','needs_information'].includes(task.status))return json({error:'Invalid transition'},409);
  if(from&&task.status!==from)return json({error:'Invalid transition'},409);
  if(input.action==='approve'&&(!task.coa_available||task.result==='missing_coa'||task.result!==expectedResult(task)))return json({error:'Evidence missing; hold for review'},409);
  const owner=to==='queued'?null:'muse';const result=to==='queued'?null:input.action==='submit'?expectedResult(task):task.result;
  // Compare-and-set by ID, lane, previous version and state; SQL trigger records the transition atomically.
  const changed=await db.prepare("UPDATE muse_sandbox_task SET status=?,owner=?,result=?,version=version+1,last_actor=?,updated_at=strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id=? AND lane=? AND version=? AND status=? RETURNING id,version,status,result").bind(to,owner,result,role,task.id,lane,input.version,task.status).first();
  if(!changed)return json({error:'Concurrent update; reload task'},409);
  return json({mode:'synthetic-only',id:task.id,lane,status:to,version:input.version+1,result});
 }catch{return json({error:'Sandbox unavailable'},503)}
}
