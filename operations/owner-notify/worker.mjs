// Standalone private owner inquiry notifier (#77 Option A).
// Sends full inquiry details directly from Cloudflare to Andy's verified mailbox.
// Zero external AI calls, zero D1 PII copies, zero third-party SaaS.
const TOKEN_RE = /^[a-zA-Z0-9_-]{43,128}$/;
const REF_RE = /^LT-[A-F0-9]{8}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

const cleanHeader = (v, max = 160) => String(v || '').replace(/[\r\n]+/g, ' ').trim().slice(0, max);
const escHtml = v => String(v || '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const reply = (body, status = 200) => Response.json(body, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex, nofollow' },
});

async function verifyBearer(req, expected) {
  if (typeof expected !== 'string' || !TOKEN_RE.test(expected)) return false;
  const presented = /^Bearer ([a-zA-Z0-9_-]{43,128})$/.exec(req.headers.get('Authorization') || '')?.[1];
  if (!presented) return false;
  const hash = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const [a, b] = await Promise.all([hash(presented), hash(expected)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function formatBeijing(iso) {
  const d = new Date(iso || Date.now());
  if (Number.isNaN(d.getTime())) return String(iso || '');
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  }).format(d) + ' (UTC+8)';
}

function buildMail({ ref, id, created_at, name, email, type, message, test }, env) {
  const from = String(env.ALERT_FROM || 'inquiries@notify.lentotech.com').trim();
  const to = String(env.ALERT_TO || 'andy.w@dotmail.com').trim();
  const cleanType = cleanHeader(type || 'Inquiry', 60);
  const cleanName = cleanHeader(name, 120);
  const cleanEmail = cleanHeader(email, 254);
  const prodLine = String(message || '').split('\n').find(l => /^(Product|Selected products|产品):/.test(l)) || '';
  const prodShort = cleanHeader(prodLine.replace(/^[^:]+:\s*/, ''), 60);
  const prefix = test ? '[VERIFY] ' : '';
  const subject = cleanHeader(`${prefix}[LentoTech] ${ref} · ${cleanType}${prodShort ? ' · ' + prodShort : ''}`, 180);
  const bj = formatBeijing(created_at);

  const text = [
    test ? '=== Synthetic connectivity verification (no customer PII) ===' : 'LentoTech — New website inquiry (private owner copy)',
    'Reference: ' + ref,
    'Record ID: ' + id,
    'Received: ' + created_at + ' / ' + bj,
    'Type: ' + cleanType,
    'Name: ' + cleanName,
    'Email: ' + cleanEmail,
    '',
    '--- Full inquiry details ---',
    String(message || ''),
    '',
    '--- Privacy boundary ---',
    'Direct copy from Cloudflare to owner mailbox (NOT sent to Muse AI queue).',
    'Manage inbox: https://lentotech.com/manage#feedback-panel',
  ].join('\n');

  const html = `<div style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;color:#0f172a;line-height:1.6;max-width:680px">
  <h2 style="margin:0 0 12px;font-size:18px;color:#002e6c">${test ? '[VERIFY] ' : ''}LentoTech Inquiry · ${escHtml(ref)}</h2>
  <table style="border-collapse:collapse;width:100%;margin:0 0 16px;font-size:14px">
    <tr><td style="padding:6px 10px 6px 0;color:#475569;width:110px">Type</td><td style="padding:6px 0"><strong>${escHtml(cleanType)}</strong></td></tr>
    <tr><td style="padding:6px 10px 6px 0;color:#475569">Name</td><td style="padding:6px 0">${escHtml(cleanName)}</td></tr>
    <tr><td style="padding:6px 10px 6px 0;color:#475569">Email</td><td style="padding:6px 0"><a href="mailto:${escHtml(cleanEmail)}">${escHtml(cleanEmail)}</a></td></tr>
    <tr><td style="padding:6px 10px 6px 0;color:#475569">Received</td><td style="padding:6px 0">${escHtml(bj)}<br><small style="color:#64748b">${escHtml(created_at)}</small></td></tr>
    <tr><td style="padding:6px 10px 6px 0;color:#475569">Record ID</td><td style="padding:6px 0;font-family:monospace;font-size:12px">${escHtml(id)}</td></tr>
  </table>
  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:14px;white-space:pre-wrap;font-size:14px">${escHtml(message)}</div>
  <p style="margin:16px 0 0;font-size:12px;color:#64748b">Direct private owner copy — NOT sent to Muse AI queue. Muse only receives minimized non-identifying fields keyed by ${escHtml(ref)}. <a href="https://lentotech.com/manage#feedback-panel">Open /manage</a></p>
</div>`;

  const msg = { from, to, subject, text, html };
  if (!test && EMAIL_RE.test(cleanEmail)) msg.replyTo = cleanEmail;
  return msg;
}

export async function handleNotify(req, env) {
  const url = new URL(req.url);
  if (url.pathname !== '/api/owner-notify' || env.NOTIFY_MODE !== 'on' || !env.EMAIL || !TOKEN_RE.test(env.OWNER_NOTIFY_TOKEN || '')) {
    return reply({ error: 'Not found' }, 404);
  }
  if (req.headers.get('Origin')) return reply({ error: 'Forbidden' }, 403);
  if (req.method !== 'POST') return reply({ error: 'Method not allowed' }, 405);
  if (!await verifyBearer(req, env.OWNER_NOTIFY_TOKEN)) return reply({ error: 'Unauthorized' }, 401);
  if (Number(req.headers.get('Content-Length') || 0) > 16000) return reply({ error: 'Too large' }, 413);
  let input;
  try {
    const raw = await req.text();
    if (raw.length > 16000) return reply({ error: 'Too large' }, 413);
    input = JSON.parse(raw);
  } catch {
    return reply({ error: 'Invalid JSON' }, 400);
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return reply({ error: 'Invalid payload' }, 400);
  const { ref, id, created_at, name, email, type, message, test } = input;
  if (!REF_RE.test(String(ref || '')) || !UUID_RE.test(String(id || '')) || !name || !email || !message) {
    return reply({ error: 'Missing required fields' }, 400);
  }
  try {
    const res = await env.EMAIL.send(buildMail({
      ref: String(ref),
      id: String(id),
      created_at: String(created_at || new Date().toISOString()),
      name: String(name).slice(0, 120),
      email: String(email).slice(0, 254),
      type: String(type || 'Inquiry').slice(0, 80),
      message: String(message).slice(0, 3500),
      test: test === true,
    }, env));
    return reply({ ok: true, messageId: String(res?.messageId || '') });
  } catch (e) {
    return reply({ ok: false, error: String(e?.code || e?.name || 'send-failed').slice(0, 80) }, 502);
  }
}

export default { fetch: handleNotify };
