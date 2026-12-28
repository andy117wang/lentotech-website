# Service assistant setup (Cloudflare + GitHub)

- Frontend: `assistant/chat-widget.js`, loaded on all pages. It posts to
  `POST /api/chat` and falls back to an email handoff if the backend is off.
- Backend: `functions/api/chat.js` (Cloudflare Pages Function). It needs
  `MODEL_API_KEY` as a Cloudflare secret; `MODEL_NAME` / `MODEL_API_BASE`
  select any OpenAI-compatible model API. Without the key, visitors get a
  polite handoff to info@lentotech.com — nothing breaks.
- Guardrails in the system prompt: no prices, no supply/lead-time/qualification
  promises, no medical advice, unknown answers go to a human.
- Administrator: Andy's Muse works through this GitHub repository (branch +
  PR + Andy preview/merge). Inquiry notifications can cc andywang7@muse.ai.
- Next steps: add Turnstile + rate limiting, index the product catalog for
  retrieval answers with site links, and store structured inquiries.
