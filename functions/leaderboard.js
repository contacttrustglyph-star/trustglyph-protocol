const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function gradeOf(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 30) return "D";
  return "F";
}

function colorOf(grade) {
  if (grade === "A+" || grade === "A") return "#00D4AA";
  if (grade === "B") return "#3BE8FF";
  if (grade === "C") return "#F5B942";
  if (grade === "D" || grade === "F") return "#FF5C77";
  return "#9BA8BB";
}

function rowHtml(r) {
  const score = Number(r.score || 0);
  const grade = gradeOf(score);
  const c = colorOf(grade);
  return `<tr>
    <td style="padding:10px 6px;border-bottom:1px solid rgba(255,255,255,0.06);">
      <a href="/scan/${esc(r.domain)}" style="color:#F5F7FA;font-weight:700;">${esc(r.domain)}</a>
    </td>
    <td style="padding:10px 6px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;">
      <span style="display:inline-block;min-width:34px;text-align:center;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,0.06);color:${c};font-weight:800;">${grade}</span>
    </td>
    <td style="padding:10px 6px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#9BA8BB;">${score}/100</td>
  </tr>`;
}

export async function onRequestGet(context) {
  let top = [], bottom = [], total = 0, avg = 0;
  if (context.env && context.env.DB) {
    try {
      const all = await context.env.DB.prepare(
        "SELECT domain, score, tier FROM scans ORDER BY score DESC LIMIT 200"
      ).all();
      const rows = (all && all.results) || [];
      total = rows.length;
      if (total > 0) {
        avg = Math.round(rows.reduce((a, b) => a + Number(b.score || 0), 0) / total);
        top = rows.slice(0, 20);
        bottom = rows.slice(-20).reverse();
      }
    } catch {}
  }

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Classement IA des sites web — Top &amp; Flop | TrustGlyph</title>
<meta name="description" content="Classement public des sites web selon leur note de protection IA (A+→F) : bots bloqués, robots.txt, tdmrep.json et signature DNS.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root{--bg:#050814;--accent:#00D4AA;--accent2:#3BE8FF;--text:#F5F7FA;--muted:#9BA8BB;--card:rgba(11,31,58,0.62);--border:rgba(0,212,170,0.18)}
  *{box-sizing:border-box}html,body{margin:0;padding:0}
  body{background:radial-gradient(60% 40% at 50% 0%,rgba(0,212,170,0.16),transparent 70%),radial-gradient(40% 30% at 85% 15%,rgba(59,232,255,0.10),transparent 70%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.55;min-height:100vh}
  a{color:var(--accent2);text-decoration:none}
  .wrap{max-width:920px;margin:0 auto;padding:20px 16px 64px}
  .topbar{display:flex;align-items:center;justify-content:space-between;padding:10px 0 22px}
  .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--text)}
  .ver-badge{font-size:11px;font-weight:700;color:var(--accent);background:rgba(0,212,170,0.12);border:1px solid rgba(0,212,170,0.35);padding:2px 8px;border-radius:999px}
  .menu-btn{width:42px;height:42px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;color:var(--text);font-size:20px;text-decoration:none}
  .card{background:var(--card);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:20px;padding:22px;margin-bottom:18px;box-shadow:0 18px 50px rgba(0,0,0,0.35)}
  h1{margin:0 0 8px;font-size:24px}
  h2{margin:0 0 12px;font-size:18px}
  .muted{color:var(--muted);font-size:14px}
  table{width:100%;border-collapse:collapse}
  .stats{display:flex;gap:12px;flex-wrap:wrap;margin-top:10px}
  .stat{flex:1;min-width:120px;background:rgba(5,8,20,0.75);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:12px}
  .stat b{display:block;font-size:22px;color:var(--accent2)}
  .btn{display:inline-flex;align-items:center;justify-content:center;padding:13px 22px;border-radius:14px;background:linear-gradient(90deg,var(--accent),var(--accent2));color:#050814;font-weight:800;border:0;cursor:pointer;font-size:15px}
  .btn-sec{display:inline-flex;align-items:center;justify-content:center;padding:11px 16px;border-radius:12px;background:rgba(11,31,58,0.75);color:var(--text);border:1px solid rgba(255,255,255,0.10);font-weight:700;font-size:14px}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">${LOGO_SVG}<span>TrustGlyph</span><span class="ver-badge">v1.0</span></a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <h1>Classement IA des sites web</h1>
    <p class="muted">Basé sur les règles robots.txt (15 bots IA), tdmrep.json, llms.txt, en-têtes de sécurité et ancrage DNS.</p>
    <div class="stats">
      <div class="stat"><span class="muted">Domaines analysés</span><b>${total}</b></div>
      <div class="stat"><span class="muted">Note moyenne</span><b>${avg}/100</b></div>
      <div class="stat"><span class="muted">Barème</span><b>A+ → F</b></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
      <a href="/#scan" class="btn">Auditer mon domaine</a>
      <a href="/tools/generator" class="btn-sec">Générer robots.txt IA</a>
    </div>
  </div>

  <div class="card">
    <h2>🏆 Top 20 — Meilleures protections IA</h2>
    ${top.length ? `<table><tbody>${top.map(rowHtml).join("")}</tbody></table>` : `<p class="muted">Aucune donnée pour le moment.</p>`}
  </div>

  <div class="card">
    <h2>⚠️ À corriger — Sites les moins protégés</h2>
    ${bottom.length ? `<table><tbody>${bottom.map(rowHtml).join("")}</tbody></table>` : `<p class="muted">Aucune donnée pour le moment.</p>`}
  </div>

  <div class="muted" style="text-align:center;margin-top:20px;">
    © 2026 TrustGlyph · Protocol v1.0 · MIT · <a href="/docs">Docs</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a>
  </div>
</div>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
