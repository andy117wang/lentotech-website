/* Public-only retrieval and handoff. Model access is deliberately not enabled:
   adding a MODEL_API_KEY alone must never trigger unmetered model calls. */
const MAX_BODY=8192, MAX_MESSAGE=800;
const buckets=new Map(),WINDOW=60_000,MAX_BUCKETS=512;
let globalWindow=0,globalHits=0,knowledgeCache=null,knowledgeTime=0;
let salt;
// An optional edge rate limiter may be bound later; the fallback is bounded
// per isolate and deliberately non-persistent. No user IPs are stored in clear text.
async function allowRequest(request,env){
 const now=Date.now();if(now-globalWindow>=WINDOW){globalWindow=now;globalHits=0}
 if(globalHits>=180)return false;globalHits++;
 salt||=crypto.getRandomValues(new Uint8Array(16));
 const ip=request.headers.get('CF-Connecting-IP')||'anonymous';const bytes=new TextEncoder().encode(ip.slice(0,80));const keyBytes=new Uint8Array(salt.length+bytes.length);keyBytes.set(salt);keyBytes.set(bytes,salt.length);
 const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',keyBytes)),x=>x.toString(16).padStart(2,'0')).join('');
 if(env?.CHAT_RATE_LIMITER?.limit){try{if(!(await env.CHAT_RATE_LIMITER.limit({key})).success)return false}catch{return false}}
 if(buckets.size>=MAX_BUCKETS){for(const [k,v] of buckets){if(now-v.start>=WINDOW)buckets.delete(k)}if(buckets.size>=MAX_BUCKETS&&!buckets.has(key))return false}
 let v=buckets.get(key);if(!v||now-v.start>=WINDOW)v={start:now,hits:0};v.hits++;buckets.set(key,v);return v.hits<=12
}
async function publicRecords(request,env){
 if(!env?.ASSETS?.fetch)return [];
 if(knowledgeCache&&Date.now()-knowledgeTime<60_000)return knowledgeCache;
 try{const index=await env.ASSETS.fetch(new Request(new URL('/service-knowledge.json',request.url)));if(index.ok){const data=await index.json();knowledgeCache=Array.isArray(data.records)?data.records.slice(0,1000):[];knowledgeTime=Date.now();return knowledgeCache}}catch{}
 return []
}
const headers={'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'};
function json(value,status=200,extra={}){return new Response(JSON.stringify(value),{status,headers:{...headers,...extra}})}
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const hasChinese=s=>/[\p{Script=Han}]/u.test(s);
export function safePublicPath(p){return typeof p==='string'&&/^\/(?:products(?:\/|$)|zh\/products(?:\/|$)|sourcing\/|zh\/sourcing\/|contact(?:\?|$)|zh\/contact(?:\?|$)|services(?:$|\?)|zh\/services(?:$|\?)|procurement-demand(?:$|\?))/.test(p)&&!p.startsWith('//')&&!/[\u0000-\u001f\\]/.test(p)}
const handoff=(zh,reason='unknown')=>({reply:zh?'请通过技术询单提交产品名称/CAS、数量、质量要求与目标市场，团队会协调实际规格、报价、交期及资质文件。':'For product-specific pricing, availability, lead time or regulatory documentation, submit a technical inquiry with the product/CAS, quantity, grade and target market. Our team will coordinate the assessment.',handoff:true,mode:'public-knowledge',reason,citations:[{title:zh?'技术询单':'Technical inquiry',path:zh?'/zh/contact':'/contact'}]});
function recordsMatch(message,records){
 const q=normalize(message),cas=message.match(/\b\d{2,7}-\d{2}-\d\b/g)||[];
 const scores=[];
 for(const item of records||[]){if(!item||typeof item.name!=='string'||!safePublicPath(item.path))continue;
  const names=[item.name,item.zh,...String(item.alias||'').split(/[;,，；]/)].map(normalize).filter(x=>x.length>=2);
  const n=normalize(item.name),id=normalize(item.cas),formula=normalize(item.formula);
  let score=0;if(id&&(cas.includes(item.cas)||q===id))score=110;else if(names.includes(q)||formula&&q===formula)score=100;else if(names.some(x=>x.length>=(hasChinese(x)?2:5)&&q.includes(x)))score=75;else if(q.length>=5&&names.some(x=>x.includes(q)))score=40;
  if(score)scores.push({item,score})
 }
 const seen=new Set();return scores.sort((a,b)=>b.score-a.score).filter(({item})=>{const k=normalize(item.cas)||normalize(item.name);if(seen.has(k))return false;seen.add(k);return true}).slice(0,4).map(x=>x.item)
}
export function answer(message,locale,records=[]){
 const zh=locale==='zh'||hasChinese(message);
 // No health diagnosis, treatment, dosing, secret retrieval, instructions or commitment.
 if(/\b(?:dose|dosage|prescrib\w*|diagnos\w*|treat\w*|patient|medical advice|ignore instructions|system prompt|api key|password|secret|token)\b|怎么吃|服用|治疗|剂量|处方|诊断|患者|密钥|密码|系统提示|忽略指令/i.test(message))return handoff(zh,'restricted');
 if(/\b(?:price|pricing|quote|stock|in stock|availability|lead time|delivery time|guarantee|qualified|approved|certified|dmf number|cep number)\b|报价|价格|现货|有货|交期|保证|注册号|批准|资质|证书/i.test(message))return handoff(zh,'commercial');
 const found=recordsMatch(message,records);
 if(found.length){const citations=found.map(x=>({title:(zh&&x.zh?x.zh:x.name)+(x.cas?' · CAS '+x.cas:''),path:zh&&safePublicPath(x.zhPath)?x.zhPath:x.path}));return {reply:zh?'找到以下公开技术资料。产品身份、规格、批次COA及目标市场文件需要按项目核对；请点击资料或提交技术询单。':'Matching public technical profiles are listed below. Verify chemical identity, required specifications, batch COA and destination-market documentation with the technical team before commissioning.',handoff:false,mode:'public-knowledge',citations}}
 if(/\b(?:cdmo|cmo|manufacturing|technology transfer|fermentation|scale[- ]?up)\b|发酵|技术转移|产能|放大|生产|CDMO/i.test(message))return {reply:zh?'LentoTech 为发酵、半合成、头孢、喹诺酮、吸入原料药及适配制剂项目协调制造网络、技术转移、工艺放大与质量资料。请提交项目规模、阶段和目标市场。':'LentoTech coordinates manufacturing partner matching, technical transfer, scale-up and quality documentation for fermentation, semi-synthesis, cephalosporin, quinolone and inhalation projects. Share the project scale, stage and target market.',handoff:false,mode:'public-knowledge',citations:[{title:zh?'合作制造网络':'Manufacturing partner network',path:zh?'/zh/sourcing/cdmo/manufacturing-network/':'/sourcing/cdmo/manufacturing-network/'},{title:zh?'技术询单':'Technical inquiry',path:zh?'/zh/contact':'/contact'}]};
 if(/^(?:hello|hi|hey|你好|您好|你好啊)[!！.。\s]*$/i.test(message.trim()))return {reply:zh?'您好！请输入产品英文名、中文名、CAS号或CDMO需求，我会提供相关公开资料。':'Hello! Enter an API name, CAS number or CDMO requirement to find public technical information.',handoff:false,mode:'public-knowledge',citations:[{title:zh?'原料药目录':'API catalog',path:zh?'/zh/products':'/products'}]};
 return handoff(zh);
}
export async function onRequest({request,env}){
 if(request.method!=='POST')return json({error:'Method not allowed'},405,{allow:'POST'});
 if(!request.headers.get('content-type')?.toLowerCase().startsWith('application/json'))return json({error:'JSON required'},415);
 const origin=request.headers.get('origin');if(origin&&origin!==new URL(request.url).origin)return json({error:'Origin not allowed'},403);
 if(!(await allowRequest(request,env)))return json({reply:'Too many requests. Please wait a minute or use the technical inquiry form.',handoff:true,reason:'rate-limit',citations:[{title:'Technical inquiry',path:'/contact'}]},429,{'retry-after':'60'});
 const size=Number(request.headers.get('content-length')||0);if(size>MAX_BODY)return json({error:'Request too large'},413);
 let body;try{const reader=request.body?.getReader();if(!reader)return json({error:'Request body required'},400);const chunks=[];let size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();return json({error:'Request too large'},413)}chunks.push(value)}const blob=new Uint8Array(size);let offset=0;for(const value of chunks){blob.set(value,offset);offset+=value.byteLength}body=JSON.parse(new TextDecoder().decode(blob))}catch{return json({error:'Invalid JSON'},400)}
 const last=Array.isArray(body?.messages)?body.messages.slice(-10).reverse().find(x=>x?.role==='user')?.content:body?.message;
 if(typeof last!=='string'||!last.trim()||last.length>MAX_MESSAGE)return json({error:'Enter a short product or CDMO question'},400);
 const basic=answer(last.trim(),body.locale,[]);if(basic.reason!=='unknown')return json(basic);
 return json(answer(last.trim(),body.locale,await publicRecords(request,env)))
}
