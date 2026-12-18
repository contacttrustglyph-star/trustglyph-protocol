const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const BOTS = {
  "gptbot": { name: "GPTBot", owner: "OpenAI", agent: "GPTBot", purpose: "Entraînement des modèles OpenAI" },
  "claudebot": { name: "ClaudeBot", owner: "Anthropic", agent: "ClaudeBot", purpose: "Entraînement des modèles Claude" },
  "perplexitybot": { name: "PerplexityBot", owner: "Perplexity", agent: "PerplexityBot", purpose: "Indexation pour réponses IA" },
  "google-extended": { name: "Google-Extended", owner: "Google", agent: "Google-Extended", purpose: "Entraînement Gemini / Vertex AI" },
  "ccbot": { name: "CCBot", owner: "Common Crawl", agent: "CCBot", purpose: "Corpus public d'entraînement" },
  "bytespider": { name: "Bytespider", owner: "ByteDance", agent: "Bytespider", purpose: "Entraînement TikTok / Doubao" },
  "applebot-extended": { name: "Applebot-Extended", owner: "Apple", agent: "Applebot-Extended", purpose: "Entraînement Apple Intelligence" },
  "meta-externalagent": { name: "Meta-ExternalAgent", owner: "Meta", agent: "Meta-ExternalAgent", purpose: "Entraînement Llama / Meta AI" }
};

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function onRequestGet(context) {
  const slug = String(context.params.bot || "").toLowerCase();
  const bot = BOTS[slug] || { name: slug, owner: "Inconnu", agent: slug, purpose: "Robot IA" };
  const title = `${bot.name} (${bot.agent}) — Bloquer ou autoriser dans robots.txt | TrustGlyph`;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="Comment bloquer ou autoriser ${esc(bot.name)} (${esc(bot.agent)}) dans votre robots.txt. Vérifiez si votre site bloque déjà ${esc(bot.name)} avec TrustGlyph.">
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
  h2{margin:0 0 10px;font-size:18px}
  .muted{color:var(--muted);font-size:14px}
  pre{background:rgba(5,8,20,0.9);border:1px solid rgba(255,255,255,0.10);border-radius:12px;padding:14px;overflow:auto;font-size:13px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}
  .btn{display:inline-flex;align-items:center;justify-content:center;padding:13px 22px;border-radius:14px;background:linear-gradient(90deg,var(--accent),var(--accent2));color:#050814;font-weight:800;border:0;cursor:pointer;font-size:15px}
  .btn-sec{display:inline-flex;align-items:center;justify-content:center;padding:11px 16px;border-radius:12px;background:rgba(11,31,58,0.75);color:var(--text);border:1px solid rgba(255,255,255,0.10);font-weight:700;font-size:14px}
  .kv{display:grid;grid-template-columns:120px 1fr;gap:6px 12px;font-size:14px;margin:10px 0}
  .kv dt{color:var(--muted)}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">${LOGO_SVG}<span>TrustGlyph</span><span class="ver-badge">v1.0</span></a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <h1>${esc(bot.name)} <span class="muted">(${esc(bot.agent)})</span></h1>
    <p class="muted">Comment bloquer ou autoriser ${esc(bot.name)} dans votre <code>robots.txt</code> et vérifier votre note IA.</p>
    <dl class="kv">
      <dt>Propriétaire</dt><dd>${esc(bot.owner)}</dd>
      <dt>User-agent</dt><dd><code>${esc(bot.agent)}</code></dd>
      <dt>Usage</dt><dd>${esc(bot.purpose)}</dd>
    </dl>
  </div>

  <div class="card">
    <h2>Bloquer ${esc(bot.name)} dans robots.txt</h2>
    <pre>User-agent: ${esc(bot.agent)}
Disallow: /</pre>
  </div>

  <div class="card">
    <h2>Autoriser ${esc(bot.name)} dans robots.txt</h2>
    <pre>User-agent: ${esc(bot.agent)}
Allow: /</pre>
  </div>

  <div class="card">
    <h2>Vérifier si votre site bloque déjà ${esc(bot.name)}</h2>
    <p class="muted">Scannez votre domaine pour voir votre note A+→F, les 15 bots IA suivis et générer vos fichiers en 1 clic.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
      <a href="/#scan" class="btn">Scanner mon site gratuitement</a>
      <a href="/tools/generator" class="btn-sec">Générateur robots.txt IA</a>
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
