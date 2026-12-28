# LentoTech website

**AI maintainers:** [AGENTS.md](AGENTS.md) is mandatory. The verified production source is `codex/unified-website`, not the legacy static `main` branch. Preserve source assets, content records and Git history; never delete records or files arbitrarily.

## Unified publishing and feedback workflow (production)

`manage.html` is the shared operating screen. GitHub stores public content and public uploads with version history. Cloudflare Pages Functions and a private D1 database store customer inquiries; inquiries are never committed to the public GitHub repository. An administrator enters a fine-grained GitHub token restricted to this repository with Contents read/write permission; the feedback endpoint verifies that token against GitHub and checks repository push permission on every administrative request. Verify this permission check with the actual token before use. The token is held only in page memory, so page refresh or closure disconnects the manager.

Deployment requires a Cloudflare Pages project connected to this repository, build command `node build.mjs`, output directory `dist`, and the Functions directory at the repository root. The build renders managed news and products into HTML so they are available without client-side JavaScript. `dist/` is generated and is not committed. Run `node --test tests/*.test.mjs` before deploying. Bind a D1 database as `FEEDBACK_DB`, apply `schema.sql`, create a Turnstile widget for the actual hostnames, and set `TURNSTILE_SITE_KEY` and the secret `TURNSTILE_SECRET` as Pages environment variables. Configure both production and preview deliberately; do not put secrets in the repository. Test a real submission, inbox read and status change in a private staging environment before routing the production domain.

The production domain is routed to Cloudflare Pages project `lentotech-stage`, production branch `codex/unified-website`. Do not change its routing or DNS as part of routine maintenance. The native inquiry service is configured; if it becomes unavailable, the form falls back to preparing an email. The form uses Turnstile server verification; it fails closed if storage or verification is not configured. The inbox displays the newest 200 inquiries, does not send email notifications, and does not automatically delete records. Retain inquiry records and private exports; do not delete them without explicit user authorization. Protect the GitHub account using two-factor authentication, keep tokens short-lived, and limit who may use the management screen.

Product and news content is search-readable in the built HTML, but ranking and indexing are not guaranteed. Language switching currently occurs client-side and is not a set of independently indexable translations; hreflang declarations were removed until separate translated pages with their own canonical URLs exist. Review actual ownership and authorization before publishing the Shanyuan partner information. The original catalog is migrated into `content.json` so it can be edited in the management screen. The three legacy product detail URLs are generated from the same managed product records, preserving their existing addresses while keeping product information consistent.

## Content management (authorized management interface)

The management page can add, edit, remove and reorder extra business areas (rendered on the services page) and capabilities (rendered on the services page). These are additional sections; the pre-existing hard-coded services are not editable in this editor. Module titles and descriptions are currently entered in English and are not automatically translated. Uploaded assets and published content are public. Changes publish through the GitHub build and are not immediate; local drafts remain in the current browser only.

`manage.html` edits `content.json` through the GitHub Contents API. Create a fine-grained token restricted to this repository with Contents read/write permission; enter it directly in the management page. The token remains in page memory only. Manage this token like a password, set an expiry, and revoke it if exposed. The management page is public but publishing requires a valid token. Protect the GitHub account with two-factor authentication.

The editor can manage news and products, update the company introduction, and upload JPG, PNG, WebP, PDF, Markdown and HTML files (up to 5 MB each). Uploads and saved content are public. HTML files are saved as text and served as downloads with script execution disabled; they do not create executable site pages. Markdown files are also served as downloads. Review factual claims, rights and documents before publishing. Company profiles can be uploaded directly from the company panel; the PDF link is filled automatically, but publishing the content remains a separate step. Replacing a profile does not delete the earlier public file. Other uploads receive a generated link to paste into the appropriate field. The upload and content save are separate commits.

Cloudflare Pages builds take time. An editing conflict requires reconnecting and re-entering unsaved changes. A successful API response confirms the commit, not that the Pages build has succeeded; check the Cloudflare production deployment and the actual public site. The browser needs connectivity to api.github.com. GitHub authorization and Cloudflare Pages build configuration determine whether saving and deployment work.

Without the configured Cloudflare service, the inquiry form prepares an email in the visitor's email application. It never sends email automatically.

Production website for lentotech.com, built by `node build.mjs` on Cloudflare Pages. The legacy static `main` branch is not the Cloudflare production source.

## Design and content maintenance

- `design.css` is the shared visual system loaded after the existing `styles.css`.
- The website pages share Products, Sourcing & CDMO, News & insights, About and Contact navigation.
- The landing page contains the company introduction, quick catalog matching and three illustrated topic previews. Featured entries live in Products, technologies in Services, published news in News, the company profile and publication counts in About, and the full inquiry form in Contact.
- `catalog.js` accepts `?q=` for product name/CAS searches; preserve the 72 existing catalog entries and IDs.
- Images are existing illustrative assets, not evidence of LentoTech-owned manufacturing facilities.
- The native form submits to private feedback storage after verification when configured; email fallback prepares an email without sending it automatically.

## WorkBuddy news updates

Always fetch current `codex/unified-website` before preparing a news branch. News is managed through the corresponding `content.json` records or authorized management interface; the build renders the news archive and article pages. Preserve existing article IDs, dates, source links, English content, shared visual system, product search, and page structure. Do not overwrite complete pages from older static checkouts or delete historical articles. Publish only within the user-authorized editorial scope.

## Verification — 2026-10-31

JavaScript syntax and local links/assets/anchors checked. Desktop and 400px mobile screenshots visually inspected. Browser-based layout checks cover 320/400/768/1440px across homepage, news, catalog, technical guide and a product detail page. Query search tested with CAS 138112-76-2. No third-party font, animation library or framework added.


## Trade catalog and inquiry integration

PR #3 integrated `trade-catalog.json`, whose seven public product fields are validated before native catalog rendering and product code inquiry linking. Original managed product IDs and assets are preserved. Only explicitly approved public products go into this feed; never copy customer/contact, supplier, price, order, private inquiry, database or workbench data here. The authorized administrator can export private inquiries, which must never be committed. Use publication/offline states for authorized withdrawals, keeping original records and attachments. Read AGENTS.md, test and verify the actual production URL after maintenance.

## Public interface and search discovery (2026 design)

`brand-2026.css` extends the existing visual system across the site; do not delete the earlier shared styles or content. Product detail pages use a responsive facts panel, visible inquiry entry and links to related public products. The homepage introduction, search controls and shared navigation are available through the existing five-language selector. The indexable base pages are English; client-side translations are not separate indexed-language pages, so no artificial `hreflang` alternate URLs are emitted.

The build derives one clean canonical URL, Open Graph metadata, Schema.org JSON-LD (Organization, WebSite, WebPage, breadcrumbs, Product, Article and catalog/news ItemList where applicable), and a sitemap from actual public generated pages. Product metadata never invents offers, ratings, inventory, approvals or price; article dates and citations come only from published records. `dist/llms.txt` is refreshed from public catalog and published news on every build as a supplemental discovery index. The public canonical host is `https://lentotech.com`. The `www` host permanently redirects GET/HEAD requests to the same path and query. Cloudflare Pages serves missing URLs with the dedicated `404.html` and a 404 status. Sitemap entries exclude error and management pages. Search crawlers can read the public pages, while robots excludes API paths. The real production branch `codex/unified-website` is not covered by the preview-wide `X-Robots-Tag: noindex`; management and preview paths remain non-indexable. Search/GEO discovery is not guaranteed by these signals. Check `node --test tests/*.test.mjs`, generate `node build.mjs`, compare the public output, and verify actual deployment.

## Sourcing experience and evidence-first public interface (2026-11-26)

- `sourcing-2026.css` extends the shared visual system; the landing hero is asymmetric, the catalog uses evidence labels and responsive cards, and the native inquiry presents optional structured requirements. The homepage matcher in `sourcing.js` searches the static allowlisted JSON index produced by `build.mjs` from **published** product records only. Exact CAS, name, synonym and formula matches and partial text matches are described as catalog matches; never as actual supplier availability, quality qualification or regulatory approval. No external AI service or private workbench data.
- The matcher passes the selected public product name and existing public trade code to the native contact form. Unlisted search text is handed off as a sourcing request, never a fabricated product or supplier. Company, quantity, specification and requested documents are optional and remain in the existing private inquiry message or email fallback; the total 1,200-character limit and Turnstile behavior are retained. Email preparation is not an online submission.
- The About page metrics are computed from actual public product entries, entries with a CAS field and published insight records. Historical manual `metricApi`, `metricCdmo`, `metricMarkets` values are retained in management data but are no longer used for public counts. No invented supply or partnership metrics.
- The public page build inserts the shared navigation and five-language selector, persists the chosen UI language, and translates the major search/brief/navigation controls. Product names and technical/news original content remain unchanged; per-language indexed content is not claimed. English canonical product and article metadata are unchanged by UI language.

## Daily industry brief

The industry brief is generated from the FDA drug updates RSS, EMA news RSS, NMPA English news page and BioSpace All News RSS. The public archive records headlines, source dates and links. Each edition appears in the news archive and general sitemap as static HTML. Existing managed articles continue to come from `content.json`.

Run `python3 scripts/update-industry-news.py` to prepare the current Asia/Shanghai edition. Each edition selects up to two previously unused links per source, using a seven-day window for BioSpace and a thirty-day window for regulators. An empty selection produces no edition. A failed source leaves the other sources eligible. Dates displayed beside links come from the source, and the edition date records the release date. The GitHub Actions scheduler lives on the GitHub default branch (`main`) and runs against `codex/unified-website`, which remains the Cloudflare production branch.

### Daily Pharma News Collector integration

The daily workflow on main reads a separate private headlines checkout using NEWS_FEED_READER, restricted to read-only access to that feed. It never receives Drive credentials, the raw collection or a token for the collector. The website validates the edition, source, HTTPS destination and source date, then confirms each headline against a publisher title or H1. Company announcements are linked under their wire service. This check confirms attribution, not the scientific claims in the announcement.

The publisher gives confirmed headlines priority and fills remaining space from its existing sources, up to eight headlines and two per source. Retries can append late collector items without changing previous entries. If the handoff is missing, stale or empty the standard sources remain available. A manual check-only run tests a fresh edition without writing. The schedule is in Asia/Shanghai local time (09:23 and 16:43).

### Search and feed publishing

Every build generates the most recent 30 daily briefs in /news.xml, adds RSS discovery links and lists the latest source anchors in /llms.txt. An edition can include a short headline and intro. Automatic editions use the lead headline when no editorial title is supplied. Original source URLs determine permanent story IDs. Headlines link out to the publisher and the dates link to individual stories within the edition.

The updater records a Shanghai timestamp when adding today's edition and a separate modification time when appending new links. Repeated runs with no changes preserve both timestamps. The general sitemap uses only recorded dates for freshness. A historical day without a recorded timestamp retains the date only. Build the site and run the Node and Python tests before publishing changes.

## Fermentation procurement demand center (2026-12-27)

The public /procurement-demand page lists ongoing sourcing interests in fermentation-derived and semi-synthetic pharmaceutical products, not actual purchase orders or supply commitments. Buyer and supplier CTAs route to the existing private inquiry form with an allowlisted role attribution. Never publish private COAs, prices, buyers, suppliers, purchase orders or unapproved RFQs. The former technology-transfer demo is retained in source for rollback but excluded from the production build and redirected to the procurement demand center.

## Buyer-first intermediary flow (2026-12-27)

The public website and /procurement-demand are buyer-only. Every inquiry is received privately by LentoTech; the independent, indexed /supplier-partners portal is intended for procurement outreach and supplier qualification and shows no actual buyer data or confirmed procurement orders; only the approved public sourcing scope. The existing authorized inbox can prepare a supplier RFQ draft from operator-entered fields; no buyer contact, raw message or automatic external communication is included. Staff review the draft and send it from their own authorized LentoTech mailbox, then reconcile responses by the RFQ reference. The prior supplier link redirects to the independent form.

Browser regression: with Playwright Core installed, run \`node tests/rfq-browser.cjs\` after \`node build.mjs\`. The test uses synthetic inbox and content responses; it does not contact external services or send RFQs.

## Unified intent-driven public portal (2026-12-27)

The homepage now offers one lightweight rule-based search interface. It combines existing approved catalog records, procurement scope (deduplicated for search), public industry news, and explicit quote/document/CDMO/supplier actions. No external AI, inferred stock, or private data is involved. A supplier intent opens the separate supplier portal; the intermediary-led buyer/RFQ workflow and authorization are unchanged. Six core material profiles are linked from the homepage, include checked PubChem identity references and distinct buyer-side quality questions, and remain independently canonical/indexable. Procurement scope lists are not live stock or orders. Related news is matched against published titles, explicit related terms and public keywords only; no hypothetical articles are generated. Unknown or ambiguous product intents are not automatically mapped to an unrelated material.

Run all Node tests, build, the browser responsive suite (five UI languages and six widths), and the synthetic RFQ browser suite before deployment. The responsive suite verifies actual button dimensions and document action contrast to catch legacy mobile layout conflicts. Browser tests intercept network requests and never submit actual inquiries.

### Specialty discovery (V4)

The production build creates 12 canonical, crawlable EN/ZH pages under `/sourcing/` from `specialties.mjs`. Five public areas cover CDMO, fermentation, inhalation APIs, cephalosporins and intermediates. These describe sourcing scope, not stock or supplier qualification; the original catalog, priority material profiles and all historical news remain authoritative. Matching article titles/editorial terms link to up to two specialties on each build; relevant public news links back. The main sitemap and llms.txt include the new pages. There is no online AI dependency. Topic and product links use the existing native private contact form with an allowlisted source, never a public buyer-supplier match or copy/paste draft. The preview branch remains noindex. Verify nested paths, cross-links, native intake and responsive layouts before fast-forwarding production.

## Fermentation API discovery and specialist CDMO (2026-12-28)

The 22 priority material profiles are scope records, not new inventory/catalog listings. Identity references (CAS/CID) are in the curated build data; Chinese translations have reciprocal hreflang, self-canonicals, and stable English legacy URLs. Rifamycin O (14487-05-9) is separate from B/S/SV. Source scope, homepage intent search, catalogue profile fallback, specialty pages and sitemap/llms resolve to the same material pages. Two bilingual CDMO service topics cover fermentation scale-up and API purification/semi-synthesis. The 72 managed catalog records remain independent; suppliers and buyer enquiries remain isolated. No fabricated prices, certifications, manufacturing sites or orders. Search visibility depends on search engine crawling/indexing and relevance, not a ranking guarantee; llms.txt is supplementary.


## Production Muse collaboration and visitor assistant (2026-12-28)
The production repository is andy117wang/lentotech-website, branch codex/unified-website, Cloudflare Pages project lentotech-stage. Muse uses GitHub as a private administrator collaborator; public visitor queries use assistant/chat-widget.js and the separate /api/chat endpoint. The assistant performs bounded deterministic matching against public service-knowledge.json and provides a human inquiry link for prices, regulatory credentials, stock, lead time, medical questions and unknown requests. No model API calls, chat storage or automatic email forwarding are enabled. Before any future provider activation, independently test Turnstile, rate limits, budget cap, privacy and security. See MUSE-INTEGRATION.md.
