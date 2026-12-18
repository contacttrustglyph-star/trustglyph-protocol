const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export async function onRequestGet(context) {
  let total = 0, avg = 0, top = [], t0 = 0, t1 = 0, t2 = 0, t3 = 0;
  if (context.env && context.env.DB) {
    try {
      const all = await context.env.DB.prepare("SELECT domain, score, tier FROM scans ORDER BY score DESC").all();
      const rows = (all && all.results) || [];
      total = rows.length;
      if (total) {
        avg = Math.round(rows.reduce((a, b) => a + Number(b.score || 0), 0) / total);
        top = rows.slice(0, 10);
        rows.forEach(r => {
          if (r.tier === "T0") t0++;
          else if (r.tier === "T1") t1++;
          else if (r.tier === "T2") t2++;
          else if (r.tier === "T3") t3++;
        });
      }
    } catch {}
  }
  const pctT0 = total ? Math.round(t0 / total * 100) : 0;
  const pctT2 = total ? Math.round((t2 + t3) / total * 100) : 0;

  const topRows = top.map(r => `<tr><td style="padding:8px 4px;border-bottom:1px solid rgba(255,255,255,0.06);"><a href="/scan/${r.domain}" style="color:#F5F7FA;">${r.domain}</a></td><td style="padding:8px 4px;border-bottom:1px solid rgba(255,255,255,0.06);text-align:right;color:#00D4AA;font-weight:700;">${r.score}/100</td></tr>`).join("");

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>State of AI Transparency 2026 — TrustGlyph</title>
<meta name="description" content="Rapport 2026 sur la transparence IA des sites web : ${total} domaines analysés, moyenne ${avg}/100, ${pctT0}% sans politique IA lisible par machine.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root{--bg:#050814;--accent:#00D4AA;--accent2:#3BE8FF;--text:#F5F7FA;--muted:#9BA8BB;--card:rgba(11,31,58,0.62);--border:rgba(0,212,170,0.18)}
  *{box-sizing:border-box}html,body{margin:0;padding:0}
  body{background:radial-gradient(60% 40% at 50% 0%,rgba(0,212,170,0.16),transparent 70%),radial-gradient(40% 30% at 85% 15%,rgba(59,232,255,0.10),transparent 70%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.55;min-height:100vh}
  a{color:var(--accent2);text-decoration:none}
  .wrap{max-width:880px;margin:0 auto;padding:20px 16px 64px}
  .topbar{display:flex;align-items:center;justify-content:space-between;padding:10px 0 22px}
  .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--text)}
  .ver-badge{font-size:11px;font-weight:700;color:var(--accent);background:rgba(0,212,170,0.12);border:1px solid rgba(0,212,170,0.35);padding:2px 8px;border-radius:999px}
  .menu-btn{width:42px;height:42px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;color:var(--text);font-size:20px;text-decoration:none}
  .card{background:var(--card);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:20px;padding:22px;margin-bottom:18px;box-shadow:0 18px 50px rgba(0,0,0,0.35)}
  h1{margin:0 0 8px;font-size:26px}
  h2{margin:0 0 10px;font-size:18px}
  .muted{color:var(--muted);font-size:14px}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:14px}
  .stat{background:rgba(5,8,20,0.75);border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:14px}
  .stat b{display:block;font-size:24px;color:var(--accent2)}
  .btn{display:inline-flex;align-items:center;justify-content:center;padding:12px 18px;border-radius:12px;background:linear-gradient(90deg,var(--accent),var(--accent2));color:#050814;font-weight:800;border:0;cursor:pointer;font-size:14px;margin-top:10px}
  .btn-sec{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:12px;background:rgba(11,31,58,0.75);color:var(--text);border:1px solid rgba(255,255,255,0.10);font-weight:700;font-size:13px;margin-top:10px}
  table{width:100%;border-collapse:collapse}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">${LOGO_SVG}<span>TrustGlyph</span><span class="ver-badge">v1.0</span></a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <h1>State of AI Transparency 2026</h1>
    <p class="muted">Rapport généré automatiquement à partir de notre base D1 (données publiques, mises à jour en continu).</p>
    <div class="stats">
      <div class="stat"><span class="muted">Domaines analysés</span><b>${total}</b></div>
      <div class="stat"><span class="muted">Score moyen</span><b>${avg}/100</b></div>
      <div class="stat"><span class="muted">Sans politique IA (T0)</span><b>${pctT0}%</b></div>
      <div class="stat"><span class="muted">Vérifiés DNS (T2+)</span><b>${pctT2}%</b></div>
    </div>
  </div>

  <div class="card">
    <h2>Top 10 — Meilleures protections IA</h2>
    ${topRows ? `<table><tbody>${topRows}</tbody></table>` : `<p class="muted">Aucune donnée pour le moment.</p>`}
  </div>

  <div class="card">
    <h2>Constats clés</h2>
    <ul>
      <li>${pctT0}% des sites analysés ne publient aucune politique IA lisible par machine.</li>
      <li>Seulement ${pctT2}% ont une politique ancrée en DNS (T2/T3).</li>
      <li>La note moyenne actuelle est de ${avg}/100 — le web est encore loin d’être prêt pour l’Article 50 (août 2026).</li>
    </ul>
    <p class="muted">Méthodologie : robots.txt (15 bots IA), tdmrep.json, llms.txt, en-têtes de sécurité, manifeste TrustGlyph et ancrage DNS.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
      <a href="/#scan" class="btn">Auditer mon site gratuitement</a>
      <a href="/leaderboard" class="btn-sec">Voir le classement complet</a>
    </div>
  </div>

  <div class="card">
    <h2>Partager ce rapport</h2>
    <p class="muted">Aide à faire connaître TrustGlyph et à préparer le web pour l’Article 50 :</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
      <a class="btn-sec" href="https://twitter.com/intent/tweet?text=State%20of%20AI%20Transparency%202026%20%E2%80%94%20${total}%20domaines%20analys%C3%A9s%2C%20note%20moyenne%20${avg}%2F100%20via%20TrustGlyph&url=https://trustglyph-scan.pages.dev/reports/state-of-ai-2026" target="_blank" rel="noopener">Partager sur X</a>
      <a class="btn-sec" href="https://www.linkedin.com/sharing/share-offsite/?url=https://trustglyph-scan.pages.dev/reports/state-of-ai-2026" target="_blank" rel="noopener">Partager sur LinkedIn</a>
      <a class="btn-sec" href="https://news.ycombinator.com/submitlink?u=https://trustglyph-scan.pages.dev/reports/state-of-ai-2026" target="_blank" rel="noopener">Soumettre sur Hacker News</a>
    </div>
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
      "Cache-Control": "public, max-age=600",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
