# AGENTS.md — LentoTech website

This repository is www.lentotech.com (API/intermediates sourcing, FDF/HPAPI,
CDMO partner matching, product catalog, pharma news). Andy's personal Muse
acts as administrator assistant through this repository; the visitor-facing
service assistant is the separate chatbot in `assistant/` + `functions/api/`.

## Rules for AI collaborators (Muse, Codex, others)

- Work on a branch and open a PR. Never push directly to `main`.
  Publishing, page deletion, and changes to contact details or qualification
  wording need Andy's confirmation in the PR before merge.
- Never invent qualifications, capacity, supply commitments, lead times or
  prices. Partner capability wording stays "subject to project confirmation".
- Product data comes from the repository catalog (preserve existing entries
  and IDs). News items keep dates, source links and English text; facts and
  commentary stay separate. Human editorial approval is required to publish news.
- Images are illustrative assets, not evidence of LentoTech-owned facilities.
- Secrets live only in Cloudflare/GitHub secrets. Never commit keys or tokens.
  `.env.example` lists variable names only.
- Keep changes minimal; include preview link and self-test results in the PR.
- The service assistant must not quote prices, promise supply/lead time/
  qualification, or give medical advice; unknown answers go to a human
  (info@lentotech.com).
