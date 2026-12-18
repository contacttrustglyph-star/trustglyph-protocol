const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export async function onRequestGet() {
  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>EU AI Act Article 50 — Checklist de conformité IA &amp; provenance | TrustGlyph</title>
<meta name="description" content="Guide et checklist EU AI Act Article 50 : divulgation des contenus générés par IA, opt-out TDM et métadonnées lisibles par machine. Scannez votre domaine avec TrustGlyph.">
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
  h1{margin:0 0 10px;font-size:26px}
  h2{margin:0 0 12px;font-size:18px}
  .muted{color:var(--muted);font-size:14px}
  .check{display:flex;align-items:flex-start;gap:12px;margin-bottom:14px;font-size:15px;line-height:1.5;cursor:pointer}
  .check input{margin:4px 0 0 0;flex:0 0 16px;width:16px;height:16px;accent-color:#00D4AA}
  .check-text{flex:1;min-width:0;display:block;word-break:normal;overflow-wrap:break-word}
  .code{display:inline;background:rgba(5,8,20,0.9);border:1px solid rgba(255,255,255,0.10);padding:1px 6px;border-radius:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;color:#3BE8FF;white-space:normal}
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
    <h1>EU AI Act Article 50 — Checklist de conformité</h1>
    <p class="muted">À partir d'août 2026, les fournisseurs et déployeurs de systèmes IA doivent assurer une divulgation claire et lisible par machine des contenus générés par IA. Voici les points concrets à préparer pour un site web.</p>
  </div>

  <div class="card">
    <h2>Checklist interactive</h2>
    <label class="check"><input type="checkbox"><span class="check-text">Politique IA publique décrivant l'usage de l'IA sur le site</span></label>
    <label class="check"><input type="checkbox"><span class="check-text">Règles explicites par bot IA dans <span class="code">robots.txt</span> (GPTBot, ClaudeBot, PerplexityBot, etc.)</span></label>
    <label class="check"><input type="checkbox"><span class="check-text">Fichier <span class="code">/.well-known/tdmrep.json</span> pour l'opt-out TDM (UE)</span></label>
    <label class="check"><input type="checkbox"><span class="check-text">Fichier <span class="code">llms.txt</span> ou métadonnées lisibles par les moteurs IA</span></label>
    <label class="check"><input type="checkbox"><span class="check-text">En-têtes HTTP de sécurité et politique IA (<span class="code">HSTS</span>, <span class="code">X-Robots-Tag</span>, <span class="code">CSP</span>)</span></label>
    <label class="check"><input type="checkbox"><span class="check-text">Manifeste signé <span class="code">/.well-known/trustglyph.json</span> + ancrage DNS TXT</span></label>
    <p class="muted" style="margin-top:12px;">Note : cette checklist est un outil technique d'aide à la préparation, pas un avis juridique.</p>
  </div>

  <div class="card">
    <h2>Vérifier votre site en 3 secondes</h2>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
      <a href="/#scan" class="btn">Auditer mon domaine gratuitement</a>
      <a href="/tools/generator" class="btn-sec">Générer mes fichiers IA</a>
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
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
