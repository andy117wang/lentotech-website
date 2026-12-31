// The only key deployed is a public issuer key generated independently of contact data.
// Signed contact records belong exclusively in printed QR fragments. Do not commit them.
const page = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#ffffff">
<title>Lentotech | Contact</title>
<style>
*{box-sizing:border-box}
:root{color-scheme:only light;--blue:#003da6;--line:#dce3ee}
body{font:16px/1.4 -apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif;margin:0;background:#f3f6fa;color:#1a1a1a}
main{width:min(100%,460px);margin:clamp(12px,4vh,60px) auto;background:white;box-shadow:0 5px 28px #0a326009}
header{display:flex;gap:20px;align-items:center;font-size:17px;font-weight:720;letter-spacing:1.9px}
header svg{width:100px;height:70px;background:var(--blue);display:block}
article{padding:28px 7%}
h1{font-size:clamp(30px,8vw,38px);letter-spacing:-1.2px;line-height:1.1;margin:0 0 5px}
p{margin:0}
#role,h2{color:var(--blue);font-weight:600}
#role{margin-bottom:22px}
a{text-decoration:none;color:inherit;display:flex;align-items:center;justify-content:space-between;min-height:52px;border-bottom:1px solid var(--line);gap:8px}
a:after{content:"↗";color:var(--blue);font-size:18px}
a:focus-visible{outline:3px solid #408eff;outline-offset:3px}
#save{background:var(--blue);color:white;font-weight:600;padding:0 16px;margin-bottom:5px;border:0;border-radius:6px}
#save:after{content:"↓";color:white}
#phone span{font-variant-numeric:tabular-nums;color:var(--blue)}
#phone:after{display:none}
#note{font-size:15px;color:#455366;padding-bottom:14px}
footer{padding-top:22px;font-size:14px;color:#374455}
strong{font-size:16px;color:#1a1a1a}
address{font-style:normal}
h2{font-size:14px;margin:17px 0 2px}
[hidden]{display:none!important}
@media(max-width:480px){body{background:white}main{margin:0 auto;box-shadow:none}}
</style>
</head>
<body>
<main>
<header><svg aria-hidden="true" viewBox="0 0 24 17"><g transform="translate(12 8.5) scale(0.066197183) translate(0 0)"><g id="Swiss02molecule">
    <path fill="none" stroke="#FFFFFF" stroke-width="5.5" d="M-33 -18.5 L-5 -34.7"/>
    <path fill="none" stroke="#FFFFFF" stroke-width="5" d="M-52 -24.4 L-78 -9.4 L-99 -21.52"/>
    <circle cx="-78" cy="-9.4" r="6.8" fill="#FFFFFF"/>
    <path fill="none" stroke="#FFFFFF" stroke-width="4.8" d="M-78 -9.4 V10"/>
    <circle cx="-78" cy="10" r="5.5" fill="#FFFFFF"/>
  <g transform="rotate(180)">
    <path fill="none" stroke="#FFFFFF" stroke-width="5.5" d="M-33 -18.5 L-5 -34.7"/>
    <path fill="none" stroke="#FFFFFF" stroke-width="5" d="M-52 -24.4 L-78 -9.4 L-99 -21.52"/>
    <circle cx="-78" cy="-9.4" r="6.8" fill="#FFFFFF"/>
    <path fill="none" stroke="#FFFFFF" stroke-width="4.8" d="M-78 -9.4 V10"/>
    <circle cx="-78" cy="10" r="5.5" fill="#FFFFFF"/>
    </g>
    <circle cx="-99" cy="-21.52" r="7.5" fill="#FFFFFF"/>
    <circle cx="99" cy="21.52" r="7.5" fill="#FFFFFF"/>
    </g>
  <path id="Swiss02LENTOTECH" fill="#FFFFFF" fill-rule="evenodd"
    d="M-99 41 Q-78 27.8 -57 15.6 V-32 L0 -65 L46 -38.37 L32 -30.3 L0 -48.8 L-43 -23.9 V7 C-17 -9.4 9 -33 39 -21
       C57 -32.4 77 -40 99 -41 Q78 -27.8 57 -15.6 V32 L0 65 L-46 38.37 L-32 30.3 L0 48.8 L43 23.9 V-7 C17 9.4 -9 33 -39 21 C-57 32.4 -77 40 -99 41 Z
       M-35 20 C-27.033 21.992 -19.175 19.575 -11.392 15.019 L-15.406 5.894 C-21.953 11.423 -28.476 16.596 -35 20 Z
       M-7.091 12.293 C-4.634 10.624 -2.184 8.783 0.26 6.841 L-4.308 -3.542 C-6.679 -1.568 -9.044 0.464 -11.406 2.486 Z
       M4.308 3.542 C6.679 1.568 9.044 -0.464 11.406 -2.486 L7.091 -12.293 C4.634 -10.624 2.184 -8.783 -0.26 -6.841 Z
       M15.406 -5.894 C21.953 -11.423 28.476 -16.596 35 -20 C27.033 -21.992 19.175 -19.575 11.392 -15.019 Z"/>
</g></svg>LENTOTECH</header>
<article>
<h1 id="name">Contact us</h1>
<p id="role">Taizhou Lentotech Co., Ltd.</p>
<p id="note" role="status">Scan the QR code on your business card to view direct contact details.</p>
<div id="direct" hidden>
<a id="save" download="Lentotech.vcf">Save contact</a>
<a id="phone">Call <span id="number"></span></a>
<a id="wa" rel="noreferrer">WhatsApp</a>
</div>
<a id="mail" href="mailto:info@lentotech.com">info@lentotech.com</a>
<a href="https://lentotech.com/" rel="noreferrer">Company website</a>
<footer><strong>Taizhou Lentotech Co., Ltd.</strong>
<address><h2>Shanghai Office</h2>29F, Shanghai Tower<br>501 Yincheng Middle Road<br>Pudong New Area, Shanghai, China
<h2>Headquarters</h2>Taizhou, Zhejiang, China</address></footer>
</article>
</main>
<script nonce="__NONCE__">
const get = id => document.getElementById(id);
const issuer = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEfR0j3PH3BVYFhdznUe+VyP7bcfX11nDZjyLv2LV2hwnfeKLRApX+xgm46deXj88pQsFNy+RWHwHhP2ADVLDHhA==';
async function displayCard() {
  const token = location.hash.slice(1);
  if (!token) return;
  try {
    if (!/^[a-zA-Z0-9_-]{90,260}$/.test(token)) throw Error();
    const bytes = data => Uint8Array.from(atob(data), c => c.charCodeAt(0));
    const packed = bytes(token.replace(/-/g,'+').replace(/_/g,'/'));
    const payload = packed.slice(64);
    const key = await crypto.subtle.importKey('spki', bytes(issuer),
      {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']);
    const valid = await crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'},
      key, packed.slice(0,64), payload);
    if (!valid) throw Error();
    const [first,last,job,digits] = new TextDecoder().decode(payload).split('|');
    if (!/^[1-9]\d{6,14}$/.test(digits) ||
        ![first,last,job].every(x => x && /^[a-zA-Z .'-]{1,40}$/.test(x))) throw Error();
    const name = first+' '+last;
    const title = job==='COO' ? 'Chief Operating Officer' : job;
    const phone = '+'+digits;
    const chat = 'https://wa.me/'+digits;
    get('name').textContent = name;
    get('role').textContent = title;
    get('phone').href = 'tel:'+phone;
    get('number').textContent = phone.replace(/^\+86(1\d{2})(\d{4})(\d{4})$/, '+86 $1 $2 $3');
    get('wa').href = chat;
    const lines = ['BEGIN:VCARD','VERSION:3.0','N:'+last+';'+first+';;;','FN:'+name,
      'ORG:Taizhou Lentotech Co.\\, Ltd.','TITLE:'+title,'TEL;TYPE=CELL:'+phone,
      'EMAIL;TYPE=WORK:info@lentotech.com','URL;TYPE=WORK:https://www.lentotech.com',
      'item1.URL:'+chat,'item1.X-ABLabel:WhatsApp',
      'ADR;TYPE=WORK:;;29F\\, Shanghai Tower\\, 501 Yincheng Middle Road\\,',
      '  Pudong New Area;Shanghai;;;China','END:VCARD',''];
    const file = new Blob([lines.join('\r\n')],{type:'text/vcard;charset=utf-8'});
    get('save').href = URL.createObjectURL(file);
    get('save').download = first+'-'+last+'.vcf';
    get('direct').hidden = false;
    get('note').hidden = true;
  } catch {
    get('note').textContent = 'Scan the original QR code again, or email us below.';
  }
}
window.addEventListener('hashchange', () => location.reload());
displayCard();
</script>
</body></html>`;

export function onRequest({request}) {
  if (!['GET','HEAD'].includes(request.method)) {
    return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  }
  const nonce = crypto.randomUUID().replaceAll('-','');
  return new Response(request.method === 'HEAD' ? null : page.replace('__NONCE__',nonce),{
    headers:{
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':'private, no-store, no-transform',
      'Referrer-Policy':'no-referrer',
      'X-Robots-Tag':'noindex, nofollow, noarchive',
      'X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    }
  });
}
