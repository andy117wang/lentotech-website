// Direct server-side owner notification dispatcher (#77 Option A).
// Sends full inquiry details directly to Andy's verified mailbox via Cloudflare Email Service,
// completely bypassing Muse AI and OPS_DB.
export async function dispatchOwnerNotify({ env, payload, fetchImpl = fetch }) {
  if (env.OWNER_NOTIFY_MODE !== 'on') return { ok: false, skipped: true, reason: 'mode-off' };
  const endpoint = String(env.OWNER_NOTIFY_ENDPOINT || '').trim();
  const token = String(env.OWNER_NOTIFY_TOKEN || '').trim();
  if (!endpoint || !token) return { ok: false, skipped: true, reason: 'not-configured' };
  let lastError = '';
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(5000) : undefined,
      });
      if (res.ok) return { ok: true, attempts: attempt };
      lastError = `http-${res.status}`;
      if (res.status >= 400 && res.status < 500 && res.status !== 429) break;
    } catch {
      lastError = 'network-or-timeout';
    }
  }
  return { ok: false, error: lastError };
}
