// Minimal, non-identifying auto-release classifier and outbox dispatcher (#72).
// Never exports customer name, email, company, phone, or free-text message.
import catalog from './auto-release-catalog.js';

const CAS_RE = /\b\d{2,7}-\d{2}-\d\b/g;
const URL_RE = /https?:\/\/\S+/gi;
const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com', 'guerrillamail.com', 'tempmail.com', 'temp-mail.org',
  '10minutemail.com', 'yopmail.com', 'trashmail.com', 'throwawaymail.com',
  'sharklasers.com', 'getnada.com',
]);
const SPAM_RE = /\b(casino|viagra|cialis|backlink|guest post|seo service|crypto airdrop|forex signal|telegram\s*@|whatsapp\s*group\s*invest)\b/i;

const byCas = new Map();
const byName = new Map();
for (const item of catalog) {
  if (item.cas) byCas.set(item.cas.toLowerCase(), item);
  if (item.name) byName.set(item.name.toLowerCase().trim(), item);
}

const isSupplier = (type, message) =>
  /supplier|供应商/i.test(type || '') ||
  /Inquiry source:\s*LentoTech procurement\s*—\s*Supplier offer/i.test(message || '');

function fieldValue(message, labels) {
  for (const line of String(message || '').split('\n')) {
    for (const label of labels) {
      if (line.startsWith(label + ':')) return line.slice(label.length + 1).trim();
    }
  }
  return '';
}

function matchCatalogProduct(message, type) {
  const casMatches = [...String(message || '').matchAll(CAS_RE)].map(m => m[0].toLowerCase());
  for (const cas of casMatches) {
    if (byCas.has(cas)) return byCas.get(cas);
  }
  const prodLine = fieldValue(message, ['Product', 'Selected products', '产品']);
  if (prodLine) {
    const normalized = prodLine.toLowerCase().trim();
    if (byName.has(normalized)) return byName.get(normalized);
    for (const part of prodLine.split(/[;,，；|]/)) {
      const p = part.replace(/\s*\(.*?\)\s*/g, '').replace(/\s*·.*$/, '').trim().toLowerCase();
      if (byName.has(p)) return byName.get(p);
    }
  }
  if (/cdmo/i.test(type || '') && byName.has('cdmo project (public scope; private details withheld)')) {
    return byName.get('cdmo project (public scope; private details withheld)');
  }
  return null;
}

function mapPurpose(lane, type, message) {
  if (lane === 'supplier') return 'supplier-qualification';
  if (/cdmo|process|scale-up|fermentation/i.test(type || '')) return 'cdmo';
  if (/second[- ]source|二供/i.test(message || '')) return 'second-source';
  if (/technical|document|dossier|coa|dmf|cep/i.test(type || '')) return 'technical-package';
  return 'sourcing';
}

function mapGrade(message) {
  const text = (fieldValue(message, ['Specification', 'Grade']) + ' ' + fieldValue(message, ['Product'])).toLowerCase();
  if (/inhal/.test(text)) return 'inhalation';
  if (/inject|sterile/.test(text)) return 'injection';
  if (/intermediate/.test(text)) return 'intermediate';
  if (/\b(usp|ep|jp|bp|chp)\b|pharmacop/.test(text)) return 'pharmacopoeial';
  if (/\bgmp\b|\bcgmp\b/.test(text)) return 'gmp';
  if (/r&d|research|dev/.test(text)) return 'development';
  return 'unknown';
}

function mapMarket(message) {
  const text = fieldValue(message, ['Target markets', 'Target market']).toLowerCase();
  if (!text) return 'unspecified';
  if (/\b(us|usa|fda|united states)\b/.test(text)) return 'us';
  if (/\b(eu|ema|europe|cep)\b/.test(text)) return 'eu';
  if (/\b(cn|china|nmpa)\b/.test(text)) return 'china';
  if (/\bindia\b/.test(text)) return 'india';
  if (/\b(japan|korea|jp|kr|pmda|mfds)\b/.test(text)) return 'japan-korea';
  return 'other';
}

function mapQuantity(message) {
  const text = fieldValue(message, ['Quantity / unit', 'Quantity']).toLowerCase();
  const num = parseFloat(text.replace(/,/g, ''));
  if (!text) return 'unknown';
  if (/sample/.test(text)) return 'sample';
  if (!Number.isFinite(num)) return 'unknown';
  if (/\b(t|mt|ton|tonne)/.test(text)) return '500kg-plus';
  if (/\b(g|mg|gram)\b/.test(text) && !/\bkg\b/.test(text)) return 'under-1kg';
  if (num < 1) return 'under-1kg';
  if (num < 10) return '1-10kg';
  if (num < 50) return '10-50kg';
  if (num < 100) return '50-100kg';
  if (num < 500) return '100-500kg';
  return '500kg-plus';
}

function mapDocs(message) {
  const text = fieldValue(message, ['Requested documents', 'Documents']).toLowerCase();
  if (!text) return [];
  const allowed = ['coa', 'specification', 'sds', 'gmp', 'dmf', 'cep', 'stability', 'impurities', 'sample'];
  return allowed.filter(k => new RegExp(`\\b${k}\\b`).test(text) || (k === 'sds' && /msds/.test(text)));
}

export function classifyInbound({ id, email, type, message, mode = 'manual' }) {
  const cleanMode = ['manual', 'allowlist', 'auto'].includes(mode) ? mode : 'manual';
  if (cleanMode === 'manual') return { action: 'skip', state: 'manual_pending', reason: 'mode-manual' };

  const domain = String(email || '').split('@')[1]?.toLowerCase().trim() || '';
  const urlCount = (String(message || '').match(URL_RE) || []).length;
  if (DISPOSABLE_DOMAINS.has(domain)) return { action: 'quarantine', state: 'quarantined', reason: 'disposable-domain' };
  if (urlCount >= 3) return { action: 'quarantine', state: 'quarantined', reason: 'excessive-urls' };
  if (SPAM_RE.test(String(message || ''))) return { action: 'quarantine', state: 'quarantined', reason: 'spam-pattern' };

  const lane = isSupplier(type, message) ? 'supplier' : 'buyer';
  let matched = matchCatalogProduct(message, type);
  if (!matched) {
    if (cleanMode === 'allowlist') return { action: 'skip', state: 'manual_pending', reason: 'not-in-allowlist' };
    // Full auto mode: never leak free-text product names to OPS_DB.
    // Route unmatched non-spam inquiries to the neutral generic catalog entry.
    matched = byName.get('unlisted inquiry (public scope; private details withheld)');
    if (!matched) return { action: 'skip', state: 'manual_pending', reason: 'missing-unlisted-entry' };
  }

  return {
    action: 'release',
    state: 'queued',
    lane,
    payload: {
      action: 'auto-release',
      source_ref: id,
      product_id: matched.id,
      purpose: mapPurpose(lane, type, message),
      grade: mapGrade(message),
      market: mapMarket(message),
      quantity: mapQuantity(message),
      docs: mapDocs(message),
      due_band: 'unknown',
    },
  };
}

export async function dispatchAutoRelease({ env, decision, fetchImpl = fetch }) {
  const endpoint = String(env.MUSE_AUTO_RELEASE_ENDPOINT || '').trim();
  const token = String(env.MUSE_AUTO_RELEASE_TOKEN || '').trim();
  if (!endpoint || !token || !decision || decision.action !== 'release') {
    return { ok: false, state: 'manual_pending', attempts: 0, error: 'auto-release-not-configured' };
  }
  const url = `${endpoint.replace(/\?.*$/, '')}?lane=${encodeURIComponent(decision.lane)}`;
  let lastError = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetchImpl(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(decision.payload),
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(5000) : undefined,
      });
      if (res.ok) return { ok: true, state: 'queued', attempts: attempt, error: '' };
      lastError = `http-${res.status}`;
      if (res.status >= 400 && res.status < 500 && res.status !== 429) break;
    } catch {
      lastError = 'network-or-timeout';
    }
  }
  return { ok: false, state: 'failed', attempts: lastError === 'network-or-timeout' || lastError.startsWith('http-5') || lastError === 'http-429' ? 2 : 1, error: lastError };
}

export async function recordReleaseOutcome(db, id, { state, attempts = 0, error = '' }) {
  if (!db) return;
  try {
    await db
      .prepare('UPDATE feedback SET release_state=?, release_attempts=?, release_error=? WHERE id=?')
      .bind(state, attempts, String(error || '').slice(0, 120), id)
      .run();
  } catch {
    // Migration not applied yet; keep primary inbound record intact without failing.
  }
}
