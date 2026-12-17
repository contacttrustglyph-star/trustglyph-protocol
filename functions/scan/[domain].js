import { runScan } from "../_lib/scanner.js";

function ring(score) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.max(0, Math.min(100, score)) / 100) * c;
  return `<div class="score-ring" aria-label="Score ${score} sur 100">
    <svg viewBox="0 0 140 140">
      <defs><linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#00D4AA"/><stop offset="100%" stop-color="#3BE8FF"/></linearGradient></defs>
      <circle class="ring-bg" cx="70" cy="70" r="${r}"/>
      <circle class="ring-val" cx="70" cy="70" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"/>
    </svg>
    <div class="ring-num">${score}<span>/100</span></div>
  </div>`;
}

export async function onRequestGet(context) {
  const domainParam = context.params.domain;
  let report = null;

  if (context.env && context.env.DB) {
    try {
      const row = await context.env.DB.prepare("SELECT report_json FROM scans WHERE domain = ?")
        .bind(String(domainParam).toLowerCase())
        .first();
      if (row && row.report_json) report = JSON.parse(row.report_json);
    } catch {}
  }

  if (!report) {
    try {
      report = await runScan(domainParam, context.env);
    } catch (e) {
      return new Response("Invalid domain: " + e.message, { status: 400 });
    }
  }

  const origin = new URL(context.request.url).origin;
  const botRows = Object.entries(report.ai_rules || {}).map(([bot, status]) => {
    const cls = status === "blocked" ? "status-blocked" : status === "allowed" ? "status-allowed" : "status-unspecified";
    return `<tr><td>${bot}</td><td><span class="status-pill ${cls}">${status}</span></td></tr>`;
  }).join("");

  const isT2 = report.tier === "T2" || report.tier === "T3";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${report.domain} — TrustGlyph Score ${report.score}/100 (${report.tier}) | AI Provenance &amp; Article 50</title>
<meta name="description" content="TrustGlyph report for ${report.domain}: score ${report.score}/100, tier ${report.tier}, AI crawler rules (GPTBot, ClaudeBot, PerplexityBot), manifest and EU AI Act Article 50 readiness.">
<link rel="canonical" href="${origin}/scan/${report.domain}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Report","name":"TrustGlyph Report for ${report.domain}","description":"AI provenance and Article 50 compliance scan","url":"${origin}/scan/${report.domain}"}
</script>
</head>
<body>
<header class="site-header">
  <div class="container nav-inner">
    <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28" /><span>TrustGlyph</span></a>
    <a href="/" class="btn btn-ghost btn-sm">← New scan</a>
  </div>
</header>
<main class="section" style="padding-top:2.5rem">
  <div class="container" style="max-width:860px">
    <span class="eyebrow"><span class="pulse-dot"></span> Public scan report</span>
    <h1 style="font-size:clamp(1.8rem,4vw,2.8rem)">${report.domain}</h1>

    <div class="glass-card card-pad" style="margin:1.5rem 0">
      <div class="score-ring-wrap">
        ${ring(report.score)}
        <div style="flex:1;min-width:240px">
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.75rem">
            <span class="status-pill ${isT2 ? "status-blocked" : "status-unspecified"}">Tier ${report.tier}</span>
            <span class="indicator-pill">Manifest ${report.manifest_present ? "✅" : "❌"}</span>
            <span class="indicator-pill">DNS ${report.dns_verified ? "✅" : "❌"}</span>
            <span class="indicator-pill">Article 50 ${report.article50_ready ? "✅" : "⚠️"}</span>
          </div>
          <img src="/badge.svg?domain=${encodeURIComponent(report.domain)}&tier=${encodeURIComponent(report.tier)}&score=${encodeURIComponent(report.score)}" alt="TrustGlyph badge" width="260" height="36" />
          <p class="lead" style="font-size:.88rem;margin-top:.75rem">Last scanned: ${report.scanned_at}</p>
        </div>
      </div>
    </div>

    <div class="glass-card card-pad" style="margin:1.5rem 0">
      <h2 style="font-size:1.35rem">AI crawler rules (robots.txt)</h2>
      <table class="data-table"><thead><tr><th>Bot</th><th>Status</th></tr></thead><tbody>${botRows}</tbody></table>
    </div>

    <div class="glass-card card-pad" style="margin:1.5rem 0">
      <h2 style="font-size:1.35rem">Fix your score</h2>
      <ul class="feature-list">
        <li>Publish <code>/.well-known/trustglyph.json</code> with <code>article50_disclosure: true</code></li>
        <li>Add DNS TXT <code>trustglyph-verification=…</code> or <code>_trustglyph</code></li>
        <li>Declare explicit AI crawler rules in <code>robots.txt</code></li>
        <li>Enable HTTPS + security headers (nosniff, X-Frame-Options, HSTS)</li>
      </ul>
      <div style="display:flex;gap:.65rem;flex-wrap:wrap;margin-top:1rem">
        <a href="/#tools" class="btn btn-primary">Generate manifest &amp; robots.txt free →</a>
        <a href="/#pricing" class="btn btn-ghost">Upgrade to T2</a>
      </div>
    </div>
  </div>
</main>
<footer class="site-footer">
  <div class="container footer-bottom" style="border:0;margin:0;padding:0">
    <span>© 2026 TrustGlyph · MIT Protocol</span>
    <a href="/sitemap.xml">Sitemap</a> · <a href="/docs">Docs</a> · <a href="/security">Security</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/contact">Contact</a>
  </div>
</footer>
</body>
</html>`;

  return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
}
