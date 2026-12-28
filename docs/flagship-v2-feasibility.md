# LentoTech flagship V2 — functional and feasibility review (2026-12-28)

## Business architecture
- Buyer journey: public name/CAS/Catalog/intent search → qualified material profile → private RFQ or COA request → LentoTech evaluation → permitted supplier RFQ draft → commercial and technical follow-up.
- Supplier journey: independent supplier qualification portal → private intake → owner review. No buyer identity or requirements exposed publicly.
- CDMO: technical scope → site and quality-document assessment → samples, analytical comparability and milestones → commercial coordination; capacity references are not a guarantee of allocated output.
- Public technical assistance: existing deterministic public knowledge search at the footer service desk; not a private Muse account or live quotation. Muse operates using a separate, owner-reviewed production queue, remains isolated; no automatic intake migration.
- Insights: source-attributed news, distinct technical guides, editorial archive. Search/index files and structured data support discoverability; no SEO/GEO copy in visitor-facing body, no promises of ranking or AI citations.

## Feasibility / evidence gates
| Capability | Feasible now | Gate / boundary |
|--|--|--|
| Unified style, static EN/ZH navigation, responsive search & catalog | Static Cloudflare Pages build; new single public CSS | No extra runtime vendor or paid service; historical source kept for rollback |
| Product identity, CAS and graphics | Existing verified records, exact PubChem references, no invented chemistry | Verified identity where available; identity plates for unresolved / complex mixtures; no fabricated molecular properties |
| COA and technical inquiry | Existing verified private intake and email fallback | Never assert a COA is available or a supplier approved without batch-specific documents |
| Multi-site CDMO | China network profiles, cross-border coordination | Site/qualification, process fit, actual allocation, evidence and customer consent assessed for each project; no unverified “audited” promises |
| Technical assistant and Muse ops | Existing protected API, separate Worker/D1 and owner review | No new credentials, scope, permission, database or production data changes |
| GEO/SEO | Canonical URLs, hreflang, sitemap, structured data, machine-facing llms files, genuine guides | Indexing/ranking/CWV field performance require real search console and telemetry; no false guarantees |
| Frontend performance | Self-hosted Google fonts, single new CSS under 35KB excluding font-face declarations | Lab/browser results not field CWV; preserve available local font subsets |

## Scientific identity corrections
- Ensifentrine 1884461-72-6, PubChem CID 9934746 / FDA GSRS reference: https://pubchem.ncbi.nlm.nih.gov/compound/9934746 (the supplied proposed 785718-37-8 was not supported).
- Asundexian 2064121-65-7, CID 135206011: https://pubchem.ncbi.nlm.nih.gov/compound/135206011.
- Levofloxacin 100986-85-4, CID 149096: https://pubchem.ncbi.nlm.nih.gov/compound/149096. Preserve all prior product IDs; one independent direct product route added, totals derived from actual generated records, not forced to 94.
- Where equivalent structure cannot be established (salt/stereochemistry/component uncertainty), use a real material identity plate. A missing molecular weight or formula is omitted rather than invented, and no numerical acceptance limit or regulatory approval is presumed.

## Technical guides
Second source: ICH Q7/Q9/Q10/Q11, FDA DMF and EDQM FAQ.
Inhalation: EMA adopted Rev. 1 effective 2026-02-01, FDA 2018 draft, ICH Q6A.
Fermentation: ICH Q7 section 18, Q9/Q10/Q11. The guides are evidence-oriented procurement support, not clinical instructions.

## Rollback
Use normal PR revert based on current production branch codex/unified-website. Do not reset history, change DNS, change Cloudflare configuration, change Turnstile, or modify the original inquiry or Muse Worker data. Retain source assets and business records.
