import { classifyInbound, dispatchAutoRelease, recordReleaseOutcome } from '../lib/auto-release.js';
import { dispatchOwnerNotify } from '../lib/owner-notify.js';

const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const limit=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
async function authorized(request){
  const auth=request.headers.get('Authorization')||'';
  if(!/^Bearer [A-Za-z0-9_]{20,255}$/.test(auth))return false;
  // Repository write access alone never authorizes private inbound records.
  const headers={Authorization:auth,'User-Agent':'LentoTech-feedback','Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
  try{const user=await fetch('https://api.github.com/user',{headers});if(!user.ok)return false;const identity=await user.json();if(String(identity.login||'').toLowerCase()!=='andy117wang')return false;const response=await fetch('https://api.github.com/repos/andy117wang/lentotech-website',{headers});if(!response.ok)return false;const repo=await response.json();return repo.full_name==='andy117wang/lentotech-website'&&repo.permissions?.push===true}catch{return false}
}
export async function onRequestGet({request,env}){
  if(new URL(request.url).searchParams.get('config')==='1')return json({available:!!(env.FEEDBACK_DB&&env.TURNSTILE_SITE_KEY&&env.TURNSTILE_SECRET),siteKey:env.TURNSTILE_SITE_KEY||''});
  if(!env.FEEDBACK_DB)return json({error:'Feedback service unavailable'},503);
  if(!await authorized(request))return json({error:'Unauthorized'},401);
  try{
    const {results}=await env.FEEDBACK_DB.prepare('SELECT id, created_at, name, email, type, message, status, release_state, release_attempts, release_error FROM feedback ORDER BY created_at DESC LIMIT 200').all();
    return json({items:results,autoReleaseMode:['manual','allowlist','auto'].includes(env.MUSE_AUTO_RELEASE_MODE)?env.MUSE_AUTO_RELEASE_MODE:'manual'});
  }catch{
    // Pre-migration fallback: keep /manage working before outbox ALTER TABLE runs.
    const {results}=await env.FEEDBACK_DB.prepare('SELECT id, created_at, name, email, type, message, status FROM feedback ORDER BY created_at DESC LIMIT 200').all();
    return json({items:results,autoReleaseMode:'manual'});
  }
}
async function runAutoRelease({env,id,email,type,message}){
  const mode=['manual','allowlist','auto'].includes(env.MUSE_AUTO_RELEASE_MODE)?env.MUSE_AUTO_RELEASE_MODE:'manual';
  const decision=classifyInbound({id,email,type,message,mode});
  if(decision.action==='quarantine'){await recordReleaseOutcome(env.FEEDBACK_DB,id,{state:'quarantined',attempts:0,error:decision.reason});return decision}
  if(decision.action==='skip'){await recordReleaseOutcome(env.FEEDBACK_DB,id,{state:'manual_pending',attempts:0,error:''});return decision}
  const outcome=await dispatchAutoRelease({env,decision});
  await recordReleaseOutcome(env.FEEDBACK_DB,id,outcome);
  return outcome;
}
export async function onRequestPost({request,env,waitUntil}){
  if(!env.FEEDBACK_DB||!env.TURNSTILE_SECRET||!env.TURNSTILE_SITE_KEY)return json({error:'Feedback service unavailable'},503);
  if(request.headers.get('Origin')!==new URL(request.url).origin)return json({error:'Invalid origin'},403);
  if(Number(request.headers.get('Content-Length')||0)>16000)return json({error:'Request too large'},413);
  let input;try{const body=await request.text();if(body.length>16000)return json({error:'Request too large'},413);input=JSON.parse(body)}catch{return json({error:'Invalid request'},400)}
  if(!input||typeof input!=='object'||Array.isArray(input))return json({error:'Invalid request'},400);
  const name=limit(input.name,120),email=limit(input.email,254),type=limit(input.type,80),message=limit(input.message,3000),challenge=limit(input.challenge,2048);
  if(!name||!email||!message||!challenge||!/^\S+@\S+\.\S+$/.test(email))return json({error:'Please complete the required fields'},400);
  if(input.consent!=='accepted-v2026-12-29')return json({error:'Confirm the privacy notice before sending'},400);
  if(input.message.trim().length>3000)return json({error:'Message too long'},400);
  const result=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:challenge})});
  if(!result.ok)return json({error:'Verification unavailable'},503);
  const verdict=await result.json();if(!verdict.success||verdict.hostname!==new URL(request.url).hostname)return json({error:'Verification failed'},403);
  // A retry after an interrupted response gets the same receipt. A changed
  // payload or a new submission has its own identity. Never persist the token.
  let id=crypto.randomUUID();
  if(typeof input.requestId==='string'&&/^[a-f0-9-]{36}$/i.test(input.requestId)){
    const key=JSON.stringify([input.requestId,name,email,type,message,input.consent]);
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key));
    const hex=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
    id=[hex.slice(0,8),hex.slice(8,12),'4'+hex.slice(13,16),'a'+hex.slice(17,20),hex.slice(20,32)].join('-');
  }
  const receipt='LT-'+id.slice(0,8).toUpperCase();
  const nowIso=new Date().toISOString();
  const recorded=message+'\n[Privacy notice '+input.consent+' · '+nowIso+']';
  const resultWrite=await env.FEEDBACK_DB.prepare("INSERT INTO feedback (id,name,email,type,message,status) VALUES (?,?,?,?,?,'new') ON CONFLICT(id) DO NOTHING").bind(id,name,email,type,recorded).run();
  if(resultWrite?.success===false)return json({error:'Storage unavailable'},503);
  const mode=['manual','allowlist','auto'].includes(env.MUSE_AUTO_RELEASE_MODE)?env.MUSE_AUTO_RELEASE_MODE:'manual';
  const notifyOn=env.OWNER_NOTIFY_MODE==='on'&&!!env.OWNER_NOTIFY_ENDPOINT&&!!env.OWNER_NOTIFY_TOKEN;
  if(mode!=='manual'||notifyOn){
    const work=(async()=>{
      let decision=null;
      if(mode!=='manual'){
        decision=await runAutoRelease({env,id,email,type,message});
      }else{
        decision=classifyInbound({id,email,type,message,mode:'auto'});
      }
      if(notifyOn&&decision?.action!=='quarantine'){
        await dispatchOwnerNotify({env,payload:{ref:receipt,id,created_at:nowIso,name,email,type,message}});
      }
    })();
    if(typeof waitUntil==='function')waitUntil(work);
    else await work;
  }
  return json({ok:true,ref:receipt},201);
}
export async function onRequestPatch({request,env}){
  if(!env.FEEDBACK_DB)return json({error:'Feedback service unavailable'},503);
  if(request.headers.get('Origin')!==new URL(request.url).origin||!await authorized(request))return json({error:'Unauthorized'},401);
  let input;try{input=await request.json()}catch{return json({error:'Invalid request'},400)}
  if(!/^[0-9a-f-]{36}$/.test(input?.id||''))return json({error:'Invalid request'},400);
  if(input.action==='retry-release'){
    const row=await env.FEEDBACK_DB.prepare('SELECT id, email, type, message FROM feedback WHERE id=?').bind(input.id).first();
    if(!row)return json({error:'Not found'},404);
    const outcome=await runAutoRelease({env,id:row.id,email:row.email,type:row.type,message:row.message});
    return json({ok:!!outcome.ok,release_state:outcome.state,error:outcome.error||outcome.reason||''},outcome.ok?200:409);
  }
  if(!['new','reviewed'].includes(input.status))return json({error:'Invalid request'},400);
  await env.FEEDBACK_DB.prepare('UPDATE feedback SET status=? WHERE id=?').bind(input.status,input.id).run();return json({ok:true});
}
