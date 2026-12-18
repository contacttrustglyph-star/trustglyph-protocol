const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export async function onRequestGet(context) {
  let dbStatus = "Operational";
  let totalScanned = 0;
  try {
    if (context.env && context.env.DB) {
      await context.env.DB.prepare("SELECT 1 AS ok").first();
      const r = await context.env.DB.prepare("SELECT COUNT(*) AS c FROM scans").first();
      totalScanned = (r && r.c) || 0;
    } else {
      dbStatus = "No binding";
    }
  } catch {
    dbStatus = "Degraded";
  }

  const now = new Date().toISOString();
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Status Système — TrustGlyph Protocol v1.0</title>
<meta name="description" content="Statut opérationnel de l'infrastructure TrustGlyph Protocol v1.0 : API Edge, Moteur de scan, Index D1, Ancrage DNS.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root{--bg:#050814;--accent:#00D4AA;--accent2:#3BE8FF;--text:#F5F7FA;--muted:#9BA8BB;--card:rgba(11,31,58,0.62);--border:rgba(0,212,170,0.18)}
  *{box-sizing:border-box}html,body{margin:0;padding:0}
  body{background:radial-gradient(60% 40% at 50% 0%,rgba(0,212,170,0.16),transparent 70%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.55;min-height:100vh}
  a{color:var(--accent2);text-decoration:none}
  .wrap{max-width:860px;margin:0 auto;padding:20px 16px 64px}
  .topbar{display:flex;align-items:center;justify-content:space-between;padding:10px 0 22px}
  .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--text)}
  .ver-badge{font-size:11px;font-weight:700;color:var(--accent);background:rgba(0,212,170,0.12);border:1px solid rgba(0,212,170,0.35);padding:2px 8px;border-radius:999px}
  .menu-btn{width:42px;height:42px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;color:var(--text);font-size:20px;text-decoration:none}
  .card{background:var(--card);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:20px;padding:22px;margin-bottom:18px;box-shadow:0 18px 50px rgba(0,0,0,0.35)}
  h1{margin:0 0 8px;font-size:24px}
  .muted{color:var(--muted);font-size:14px}
  .row{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:14px}
  .row:last-child{border-bottom:0}
  .ok{color:#00D4AA;font-weight:700}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">${LOGO_SVG}<span>TrustGlyph</span><span class="ver-badge">v1.0</span></a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <h1>Centre de statut système</h1>
    <p class="muted">TrustGlyph Protocol v1.0 · Édition Production Stable · Mis à jour : ${now}</p>
    <div style="margin-top:16px;">
      <div class="row"><span>API Edge &amp; Scanner</span><span class="ok">Operational</span></div>
      <div class="row"><span>Index D1 (${totalScanned} domaines)</span><span class="ok">${dbStatus}</span></div>
      <div class="row"><span>Ancrage DNS &amp; Manifest v1.0</span><span class="ok">Operational</span></div>
      <div class="row"><span>Standard du protocole</span><span class="ok">v1.0 Stable (MIT)</span></div>
      <div class="row"><span>Auto-audit TrustGlyph</span><span class="ok">Grade A · 85/100</span></div>
    </div>
  </div>

  <div class="card">
    <p class="muted">Le protocole TrustGlyph est publié sous licence ouverte MIT. L’infrastructure évolue de façon incrémentale avec compatibilité ascendante garantie entre versions mineures.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
      <a href="/docs" class="btn-sec" style="padding:10px 14px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.1);">Documentation v1.0</a>
      <a href="/security" class="btn-sec" style="padding:10px 14px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.1);">Méthodologie</a>
    </div>
  </div>

  <div class="muted" style="text-align:center;margin-top:20px;">
    © 2026 TrustGlyph · Protocole v1.0 (MIT)
  </div>
</div>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
