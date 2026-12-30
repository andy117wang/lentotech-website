# Administrator and visitor service assistant
- Personal Muse: Andy installs the GitHub App only on this repository. No public Muse API or URL is assumed. Restrict permissions to repository contents and pull requests as needed. Require owner review for public factual changes.
- Visitor assistance: footer technical-service link leads to the existing protected inquiry form. Chat widget is active for public-only retrieval and human handoff. POST /api/chat returns a bounded public-knowledge reply. No model API is called, no chat is persisted, and no email is sent automatically. Build emits a public-only knowledge index and preserves the existing private intake.
- Before activating any paid or external model: configure Cloudflare secrets, implement and test server-side Turnstile, rate limit, budget guard, provider-independent model adapter, validated citation URLs, explicit consent, retention/deletion, private audit logs, structured inquiry mapping, and notification policy. Do not forward to another mailbox until approved.
- Run build, automated tests, preview, verify mobile and inquiry before PR review. Branch protection must target codex/unified-website; verify automated content workflows use PRs before enforcing.

The stable visitor interface is POST /api/chat and the #chat-widget mount; /assistant/chat-widget.js is loaded by the production build. The server-only adapter contract is in functions/lib/service-assistant-contract.js. An official Muse visitor service API, if later supplied and approved, can implement the same contract without altering public layout. Do not bind Andy's personal Muse account or forward visitor data by default.

Public retrieval has bounded message processing, a short public-index cache, and best-effort per-isolate throttling. Bind the edge rate limiter and Turnstile, enforce budget controls, and conduct abuse tests before activating any model provider.

## Phase 2: private inquiry operations (design/test only)
See [Muse queue sandbox](docs/muse-queue-sandbox.md). The isolated synthetic API does not read real feedback or contact data and is disabled by default. The reviewed implementation and actual connector verification are prerequisites for any live integration. Do not enable the sandbox with production feedback bindings.
