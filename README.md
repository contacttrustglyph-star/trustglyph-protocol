# TrustGlyph — Verifiable Trust & AI Provenance Protocol

Open protocol (MIT) + free scanner for AI crawler rules, provenance manifests and EU AI Act Article 50 compliance.

## Live
- Production: https://trustglyph-scan.pages.dev
- D1 binding: DB → trustglyph-db
- Auto-monitor: GitHub Actions every 6h → /api/cron?secret=...

## Routes
- `/` — Apple-premium landing, spotlight scanner, free generators, pricing, FAQ
- `/api/scan` — GET ?domain= / POST {domain}
- `/api/lead` — POST {email, domain?, plan?}
- `/api/cron` — GET ?secret=
- `/api/webhook` — POST (ready for Merchant of Record)
- `/scan/:domain` — Public SSR report
- `/ai-bots/:bot` — SEO pages (gptbot, claudebot, perplexitybot, google-extended, ccbot, bytespider, applebot-extended, meta-externalagent)
- `/compliance/eu-ai-act-article-50` — Guide + checklist
- `/badge.svg` — Dynamic badge (domain, tier, score)
- `/sitemap.xml` — Dynamic sitemap

## Scoring (5 signals)
Manifest 30 · DNS 20 · Robots IA 20 · HTTPS+Headers 15 · Article 50 15 = 100
Tiers: T0 absent · T1 self-declared · T2 manifest+DNS · T3 enterprise_verified.


## Guardrails
- `GET /api/alerts` (auth Bearer/secret): last 100 alerts.
- `GET /api/self-audit` (auth Bearer/secret): DB counts, self-audit score, guardrail_ok.
- `cron.js`: adds `self_audit_degraded` alert if self-audit score < 80.
