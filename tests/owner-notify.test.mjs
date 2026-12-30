import test from 'node:test';
import assert from 'node:assert/strict';
import { handleNotify } from '../operations/owner-notify/worker.mjs';

const token = 'owner-notify-test-token-0000000000000000000000000';
const basePayload = {
  ref: 'LT-1234ABCD',
  id: '1234abcd-1234-4123-8123-123456789abc',
  created_at: '2026-12-30T07:00:00.000Z',
  name: 'Dr. Jane <script>alert(1)</script>',
  email: 'jane@pharma.example',
  type: 'Product sourcing\r\nBcc: evil@example.com',
  message: 'Product: Amphotericin B\nCAS: 1397-89-3\nQuantity / unit: 25 kg\nPhone / WhatsApp: +1-555-0100\nNotes: <img src=x onerror=alert(1)>',
};

function makeEnv(sent) {
  return {
    NOTIFY_MODE: 'on',
    ALERT_FROM: 'inquiries@notify.lentotech.com',
    ALERT_TO: 'andy.w@dotmail.com',
    OWNER_NOTIFY_TOKEN: token,
    EMAIL: { async send(msg) { sent.push(msg); return { messageId: 'msg-001' }; } },
  };
}

test('owner-notify fails closed on missing mode, bad token, cross-origin, or invalid payload', async () => {
  const sent = [];
  const env = makeEnv(sent);
  const post = (body, headers = {}, override = {}) => handleNotify(new Request('https://example.test/api/owner-notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, ...headers },
    body: JSON.stringify(body),
  }), { ...env, ...override });

  assert.equal((await post(basePayload, {}, { NOTIFY_MODE: 'off' })).status, 404);
  assert.equal((await post(basePayload, { Authorization: 'Bearer bad' })).status, 401);
  assert.equal((await post(basePayload, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await post({ ...basePayload, ref: 'BAD' })).status, 400);
  assert.equal(sent.length, 0);
});

test('owner-notify sends full escaped inquiry with sanitized headers and replyTo directly to owner', async () => {
  const sent = [];
  const res = await handleNotify(new Request('https://example.test/api/owner-notify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(basePayload),
  }), makeEnv(sent));
  assert.equal(res.status, 200);
  assert.equal(sent.length, 1);
  const m = sent[0];
  assert.equal(m.from, 'inquiries@notify.lentotech.com');
  assert.equal(m.to, 'andy.w@dotmail.com');
  assert.equal(m.replyTo, 'jane@pharma.example');
  assert.ok(!/[\r\n]/.test(m.subject), 'header CR/LF stripped');
  assert.match(m.subject, /LT-1234ABCD/);
  assert.match(m.subject, /Amphotericin B/);
  assert.match(m.text, /\+1-555-0100/);
  assert.match(m.text, /1397-89-3/);
  assert.match(m.text, /NOT sent to Muse AI queue/);
  assert.ok(!m.html.includes('<script>') && !m.html.includes('<img src=x'), 'HTML escaped');
  assert.ok(m.html.includes('&lt;script&gt;'));
});
