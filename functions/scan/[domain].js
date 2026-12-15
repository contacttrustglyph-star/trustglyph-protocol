import { runScan } from "../_lib/scanner.js";
export async function onRequestGet(context) {
  const d = context.params.domain;
  let report = null;
  if (context.env && context.env.DB) {
    try {
      const row = await context.env.DB.prepare("SELECT report_json FROM scans WHERE domain = ?").bind(d.toLowerCase()).first();
      if (row && row.report_json) report = JSON.parse(row.report_json);
    } catch {}
  }
  if (!report) {
    try { report = await runScan(d, context.env); }
    catch (e) { return new Response("Invalid domain: " + e.message, { status: 400 }); }
  }
  const botRows = Object.entries(report.ai_rules).map(([b, s]) => {
    const c = s === "blocked" ? "#00D4AA" : s === "allowed" ? "#f59e0b" : "#8fa8c8";
    return `<tr><td>${b}</td><td style="color:${c};font-weight:700">${s}</td></tr>`;
  }).join("");
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${report.domain} — TrustGlyph Score ${report.score}/100 (${report.tier})</title><meta name="description" content="TrustGlyph report for ${report.domain}: ${report.score}/100, tier ${report.tier}, AI crawler rules, Article 50 readiness."><link rel="canonical" href="https://trustglyph-scan.pages.dev/scan/${report.domain}"><style>body{font-family:system-ui;background:#0B1F3A;color:#fff;margin:0;padding:1.5rem}.wrap{max-width:760px;margin:0 auto}h1{color:#00D4AA}.card{background:#122B4F;padding:1.2rem;border-radius:12px;margin:1rem 0}.score{font-size:3rem;font-weight:800;color:#00D4AA}table{width:100%;border-collapse:collapse}td,th{padding:.5rem;border-bottom:1px solid #233f66;text-align:left}a{color:#00D4AA}</style></head><body><div class="wrap"><p><a href="/">← TrustGlyph Scanner</a></p><h1>${report.domain}</h1><div class="card"><div class="score">${report.score}/100</div><div>Tier: <strong>${report.tier}</strong></div><p>Manifest: ${report.manifest_present ? "✅" : "❌"} · DNS: ${report.dns_verified ? "✅" : "❌"} · Article 50: ${report.article50_ready ? "✅" : "⚠️"}</p><img src="/badge.svg?domain=${report.domain}&tier=${report.tier}&score=${report.score}" alt="badge"></div><div class="card"><h2>AI Crawler Rules</h2><table><thead><tr><th>Bot</th><th>Status</th></tr></thead><tbody>${botRows}</tbody></table></div><div class="card"><h2>Fix your score</h2><p>1. Publish <code>/.well-known/trustglyph.json</code><br>2. Add DNS TXT <code>trustglyph-verification=...</code><br>3. Mark AI disclosures (Article 50)</p><p><a href="/">Generate free →</a></p></div></div></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
}
