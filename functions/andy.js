// Only the public verification key is bundled here. Never commit QR links, private
// keys or personal records. An optional encrypted record can be provided at runtime.
const page=String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#09283a">
<title>Lentotech | Business Card</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:clamp(12px,4vw,36px) 12px;background:#e8eff1;color:#0e2a3b;font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
main{margin:auto;max-width:455px;overflow:hidden;border-radius:19px;background:white;box-shadow:0 12px 40px #0d374014}
header{background:#09283a;padding:26px 25px 23px;position:relative;overflow:hidden;color:white}
header svg:first-child{width:173px;display:block;max-width:58%;height:auto}
header svg+svg{width:235px;height:auto;position:absolute;right:-102px;top:-36px;opacity:.18}
header p{position:relative;margin:14px 0 0;font-size:13px;color:#deeff2;letter-spacing:.02em}
section{padding:23px 25px 25px}h1{font-size:clamp(29px,7vw,36px);letter-spacing:-.035em;line-height:1.15;margin:0 0 3px}
p{margin:0}#title{color:#006668;font-weight:500}
#org{font-size:15px;margin:14px 0 17px;font-weight:600}
#note{margin-bottom:17px;font-size:14px;color:#486674}
a{color:inherit;text-decoration:none;display:flex;gap:12px;align-items:center;min-height:51px;font-weight:500}
#save{background:#00676c;color:white;justify-content:center;border-radius:10px;margin-bottom:9px;font-weight:600}
#save:hover{background:#004b52}
a.row{border-bottom:1px solid #dde7e9;min-height:56px;overflow-wrap:anywhere}
a.row:hover{color:#00757a;background:#f7fbfb}
a.row:after{content:"›";margin-left:auto;color:#697c87;font-size:23px}
a svg{width:21px;height:21px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.row svg{color:#00696e}
address{font-style:normal;color:#546976;font-size:13.5px;line-height:1.52;margin-top:18px}
[hidden]{display:none!important}
@media(max-width:370px){body{padding:0}main{border-radius:0}header,section{padding:20px}a.row{font-size:15px}}
</style>
</head>
<body><main>
<header>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-481 -95 973 190"  role="img" aria-labelledby="Light-brand">
  <title id="Light-brand">LENTOTECH</title>
  <defs>
    <linearGradient id="Light-fusion" gradientUnits="userSpaceOnUse" x1="-193" y1="0" x2="193" y2="0">
      <stop stop-color="#F0F8FF"/>
      <stop offset=".33" stop-color="#6BD8EA"/>
      <stop offset=".5" stop-color="#23E7D2"/>
      <stop offset=".67" stop-color="#6BD8EA"/>
      <stop offset="1" stop-color="#F0F8FF"/>
    </linearGradient>
  </defs>
  <g id="Light-molecule">
    <path fill="none" stroke="#34D9D2" stroke-width="5.5" d="M-33 -18.5 L-5 -34.7"/>
    <path fill="none" stroke="#91DCFF" stroke-width="5" d="M-52 -24.4 L-78 -9.4 L-99 -21.52"/>
    <circle cx="-78" cy="-9.4" r="6.8" fill="#91DCFF"/>
    <path fill="none" stroke="#91DCFF" stroke-width="4.8" d="M-78 -9.4 V10"/>
    <circle cx="-78" cy="10" r="5.5" fill="#34D9D2"/>
  <g transform="rotate(180)">
    <path fill="none" stroke="#34D9D2" stroke-width="5.5" d="M-33 -18.5 L-5 -34.7"/>
    <path fill="none" stroke="#91DCFF" stroke-width="5" d="M-52 -24.4 L-78 -9.4 L-99 -21.52"/>
    <circle cx="-78" cy="-9.4" r="6.8" fill="#91DCFF"/>
    <path fill="none" stroke="#91DCFF" stroke-width="4.8" d="M-78 -9.4 V10"/>
    <circle cx="-78" cy="10" r="5.5" fill="#34D9D2"/>
    </g>
    <circle cx="-99" cy="-21.52" r="7.5" fill="#FF6372"/>
    <circle cx="99" cy="21.52" r="7.5" fill="#34D9D2"/>
    </g>
  <path id="Light-wordmark" fill="url(#Light-fusion)" fill-rule="evenodd"
    d="M-465 -52 H-450 V38 H-374 L-368 32 V-52 H-287 L-295 -38 H-353 V-7 H-298 L-306 7 H-353 V38 H-287 L-274 25 V-52 H-260 L-197 27 V-39 L-184 -52 H-75 L-83 -38 H-114 V43.6
       C-94 35.6 -75 26 -57 15.6 V-32 L0 -65 L46 -38.37 L32 -30.3 L0 -48.8 L-43 -23.9 V7 C-17 -9.4 9 -33 39 -21
       C149 -91 322 -98 476 -52
       V52 H461 V7 H402 V52 H387 V13 L353 52 H201 L188 39 V-33 L183 -38 H136 V52 H121 V-38 H101
       C86 -31.5 71 -23.7 57 -15.6 V32 L0 65 L-46 38.37 L-32 30.3 L0 48.8 L43 23.9 V-7 C17 9.4 -9 33 -39 21 C-161 96.2 -324 96.95 -446 52 L-465 45 Z
       M-430 52 C-332 83 -219 81 -129 49.4 V-38 H-175 L-182 -31 V52 H-196 L-259 -27 V39 L-272 52 Z
       M147 -52 H269 L261 -38 H203 V-7 H258 L250 7 H203 V31 L210 38 H279 L285 32 L279 26 V-26 L306 -52 H353 L375 -31 L363 -23 L347 -38 H312 L294 -21 V21 L312 38 H347 L387 -7 V-52 H402 V-7 H461 V-52 C352 -81 238 -80 147 -52 Z
       M-35 20 C-27.033 21.992 -19.175 19.575 -11.392 15.019 L-15.406 5.894 C-21.953 11.423 -28.476 16.596 -35 20 Z
       M-7.091 12.293 C-4.634 10.624 -2.184 8.783 0.26 6.841 L-4.308 -3.542 C-6.679 -1.568 -9.044 0.464 -11.406 2.486 Z
       M4.308 3.542 C6.679 1.568 9.044 -0.464 11.406 -2.486 L7.091 -12.293 C4.634 -10.624 2.184 -8.783 -0.26 -6.841 Z
       M15.406 -5.894 C21.953 -11.423 28.476 -16.596 35 -20 C27.033 -21.992 19.175 -19.575 11.392 -15.019 Z"/>
</svg>

<svg xmlns="http://www.w3.org/2000/svg" viewBox="-116 -116 232 232"  role="img" aria-labelledby="Symbol-brand">
  <title id="Symbol-brand">LENTOTECH</title>
  <defs>
    <linearGradient id="Symbol-fusion" gradientUnits="userSpaceOnUse" x1="-127" y1="0" x2="127" y2="0">
      <stop stop-color="#07396F"/>
      <stop offset=".33" stop-color="#007E99"/>
      <stop offset=".5" stop-color="#00B9AF"/>
      <stop offset=".67" stop-color="#008AA1"/>
      <stop offset="1" stop-color="#07396F"/>
    </linearGradient>
  </defs>
  <g id="Symbol-molecule">
    <path fill="none" stroke="#47d6cc" stroke-width="5.5" d="M-33 -18.5 L-5 -34.7"/>
    <path fill="none" stroke="#47d6cc" stroke-width="5" d="M-52 -24.4 L-78 -9.4 L-99 -21.52"/>
    <circle cx="-78" cy="-9.4" r="6.8" fill="#47d6cc"/>
    <path fill="none" stroke="#47d6cc" stroke-width="4.8" d="M-78 -9.4 V10"/>
    <circle cx="-78" cy="10" r="5.5" fill="#47d6cc"/>
  <g transform="rotate(180)">
    <path fill="none" stroke="#47d6cc" stroke-width="5.5" d="M-33 -18.5 L-5 -34.7"/>
    <path fill="none" stroke="#47d6cc" stroke-width="5" d="M-52 -24.4 L-78 -9.4 L-99 -21.52"/>
    <circle cx="-78" cy="-9.4" r="6.8" fill="#47d6cc"/>
    <path fill="none" stroke="#47d6cc" stroke-width="4.8" d="M-78 -9.4 V10"/>
    <circle cx="-78" cy="10" r="5.5" fill="#47d6cc"/>
    </g>
    <circle cx="-99" cy="-21.52" r="7.5" fill="#47d6cc"/>
    <circle cx="99" cy="21.52" r="7.5" fill="#47d6cc"/>
    </g>
  <path id="Symbol-wordmark" fill="#47d6cc" fill-rule="evenodd"
    d="M-99 41 Q-78 27.8 -57 15.6 V-32 L0 -65 L46 -38.37 L32 -30.3 L0 -48.8 L-43 -23.9 V7 C-17 -9.4 9 -33 39 -21
       C57 -32.4 77 -40 99 -41 Q78 -27.8 57 -15.6 V32 L0 65 L-46 38.37 L-32 30.3 L0 48.8 L43 23.9 V-7 C17 9.4 -9 33 -39 21 C-57 32.4 -77 40 -99 41 Z
       M-35 20 C-27.033 21.992 -19.175 19.575 -11.392 15.019 L-15.406 5.894 C-21.953 11.423 -28.476 16.596 -35 20 Z
       M-7.091 12.293 C-4.634 10.624 -2.184 8.783 0.26 6.841 L-4.308 -3.542 C-6.679 -1.568 -9.044 0.464 -11.406 2.486 Z
       M4.308 3.542 C6.679 1.568 9.044 -0.464 11.406 -2.486 L7.091 -12.293 C4.634 -10.624 2.184 -8.783 -0.26 -6.841 Z
       M15.406 -5.894 C21.953 -11.423 28.476 -16.596 35 -20 C27.033 -21.992 19.175 -19.575 11.392 -15.019 Z"/>
</svg>

<p>API &amp; Intermediate Sourcing<br>CDMO Partnerships</p></header>
<section>
<h1 id="person">Lentotech</h1>
<p id="title"></p><p id="org"></p>
<p id="note" role="status">Scan the full QR code on your business card to see direct contact details.</p>
<div id="private" hidden>
<a id="save" download="Contact.vcf"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>Save contact</a>
<a id="phone" class="row"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h4l2 5-3 2c1.3 3.2 3.6 5.5 7 7l2-3 5 2v4c0 1-1 1.5-2 1.5C10 21 3 14 2.5 5 2.5 4 3 3 4 3Z"/></svg><span id="tel"></span></a>
<a id="wa" class="row" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21l1.5-5a9 9 0 1 1 3.5 3.5L3 21Z"/><path d="M8.5 8c.3 3.9 3.6 7.2 7.5 7.5M9 8l1 2-1 1m7 4-2-1-1 1"/></svg>WhatsApp</a>
</div>
<a class="row" id="email" href="mailto:info@lentotech.com"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg><span id="mail">info@lentotech.com</span></a>
<a class="row" id="site" href="https://lentotech.com/" rel="noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M3 12h18"/></svg>Company website</a>
<address id="address" hidden></address>
</section></main>
<script>
const get=id=>document.getElementById(id);
const box="__BOX__";

const publicKey="MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEae4f+/bMmmDoGnkUCNrnMWdg/oXeN4ACx4XwgNS0C6NzQ72mspYo8NiOBZw+hq5ALVbzcdyhmUm//sjpEUu2Vg==";
function bytes(s){
  const normalized=s.replace(/-/g,'+').replace(/_/g,'/');
  return Uint8Array.from(atob(normalized+'='.repeat((4-normalized.length%4)%4)),c=>c.charCodeAt(0));
}
async function openContact(fragment){
  if(!/^[A-Za-z0-9_-]{22,300}$/.test(fragment))throw Error();
  if(fragment.length===22 && box){
    const key=await crypto.subtle.importKey('raw',bytes(fragment),'AES-GCM',false,['decrypt']);
    const data=bytes(box);
    const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
    return JSON.parse(new TextDecoder().decode(plain));
  }
  // A standalone QR carries its signed fields in the URL fragment, never in the HTTP request.
  const packed=bytes(fragment);
  if(packed.length<=64)throw Error();
  const pub=await crypto.subtle.importKey('spki',bytes(publicKey),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const fields=packed.slice(64);
  if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},pub,packed.slice(0,64),fields))throw Error();
  const [first,last,job,number]=new TextDecoder().decode(fields).split('|');
  if(!/^\d{7,15}$/.test(number)||![first,last,job].every(v=>/^[A-Za-z .'-]{1,50}$/.test(v)))throw Error();
  const name=first+' '+last,title=job==='COO'?'Chief Operating Officer':job;
  const mail='info@lentotech.com',url='https://www.lentotech.com';
  const vcf=['BEGIN:VCARD','VERSION:3.0','N:'+last+';'+first+';;;','FN:'+name,'ORG:Lentotech','TITLE:'+job,
    'TEL;TYPE=CELL:+'+number,'EMAIL:'+mail,'URL;TYPE=WORK:'+url,'URL:https://wa.me/'+number,'END:VCARD',''].join('\r\n');
  return {name,person:name,title,number:'+'+number,tel:'+'+number,mail,url,org:'Lentotech',address:'Shanghai, China',vcf};
}

let fileUrl;
async function show(){
  get('private').hidden=true;
  get('address').hidden=true;
  get('note').hidden=false;
  if (!location.hash) return;
  try{
    const fragment=location.hash.slice(1);
    const d=await openContact(fragment);
    if(!/^\+[1-9]\d{6,14}$/.test(d.number)||!/^https:\/\//.test(d.url))throw Error();
    document.title=d.name+' | Lentotech';
    for(const field of ['person','title','org','tel','mail'])get(field).textContent=d[field];
    get('email').href='mailto:'+d.mail;
    get('site').href=d.url;
    get('phone').href='tel:'+d.number;
    get('wa').href='https://wa.me/'+d.number.slice(1);
    get('address').textContent=d.address;
    get('address').hidden=false;
    fileUrl=URL.createObjectURL(new Blob([d.vcf],{type:'text/vcard;charset=utf-8'}));
    get('save').download=d.name.replace(/[^a-zA-Z0-9]+/g,'-')+'.vcf';
    get('save').href=fileUrl;
    get('private').hidden=false;
    get('note').hidden=true;
  }catch{
    get('note').textContent='Open the complete QR link in Safari or Chrome. You can also reach us by email below.';
  }
}
window.addEventListener('hashchange',()=>location.reload());
show();
</script></body></html>
`;
export function onRequest({request,env={}}) {
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const encrypted=env.LENTOTECH_CARD_BOX || '';
  const box=/^[A-Za-z0-9+/]{1,8192}={0,2}$/.test(encrypted)?encrypted:'';
  return new Response(request.method==='HEAD' ? null : page.replace('__BOX__',box),{
    headers:{
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':'private, no-store',
      'Referrer-Policy':'no-referrer',
      'X-Robots-Tag':'noindex, nofollow, noarchive',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    }
  });
}
