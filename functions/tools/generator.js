const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

function htmlPage() {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Générateur gratuit robots.txt IA + tdmrep.json + llms.txt | TrustGlyph</title>
<meta name="description" content="Générez en 1 clic votre robots.txt anti-IA (GPTBot, ClaudeBot, PerplexityBot...), votre fichier tdmrep.json (opt-out UE) et votre manifeste TrustGlyph. Gratuit, sans inscription.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root {
    --bg:#050814; --bg2:#0B1F3A; --accent:#00D4AA; --accent2:#3BE8FF;
    --text:#F5F7FA; --muted:#9BA8BB;
    --card:rgba(11,31,58,0.62); --border:rgba(0,212,170,0.18);
  }
  *{box-sizing:border-box}
  html,body{margin:0;padding:0}
  body{
    background:
      radial-gradient(60% 40% at 50% 0%, rgba(0,212,170,0.16), transparent 70%),
      radial-gradient(40% 30% at 85% 15%, rgba(59,232,255,0.10), transparent 70%),
      var(--bg);
    color:var(--text);
    font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
    line-height:1.55;min-height:100vh;
  }
  a{color:var(--accent2);text-decoration:none}
  .wrap{max-width:960px;margin:0 auto;padding:20px 16px 64px}
  .topbar{display:flex;align-items:center;justify-content:space-between;padding:10px 0 22px}
  .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--text)}
  .ver-badge{font-size:11px;font-weight:700;color:var(--accent);background:rgba(0,212,170,0.12);border:1px solid rgba(0,212,170,0.35);padding:2px 8px;border-radius:999px}
  .menu-btn{width:42px;height:42px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;color:var(--text);font-size:20px;text-decoration:none}
  .card{background:var(--card);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:20px;padding:22px;margin-bottom:18px;box-shadow:0 18px 50px rgba(0,0,0,0.35)}
  input[type=text]{width:100%;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.10);background:rgba(5,8,20,0.9);color:var(--text);font-size:15px}
  .btn{display:inline-flex;align-items:center;justify-content:center;padding:13px 22px;border-radius:14px;background:linear-gradient(90deg,var(--accent),var(--accent2));color:#050814;font-weight:800;border:0;cursor:pointer;font-size:15px;box-shadow:0 8px 24px rgba(0,212,170,0.25)}
  .btn-sec{display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;border-radius:12px;background:rgba(11,31,58,0.75);color:var(--text);border:1px solid rgba(255,255,255,0.10);font-weight:700;cursor:pointer;font-size:13px}
  textarea{width:100%;min-height:110px;background:rgba(5,8,20,0.9);color:var(--text);border:1px solid rgba(255,255,255,0.10);border-radius:12px;padding:10px;font-family:ui-monospace,monospace;font-size:12px}
  .row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:10px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
  label.chk{display:flex;align-items:center;gap:8px;background:rgba(5,8,20,0.9);border:1px solid rgba(255,255,255,0.08);padding:8px 10px;border-radius:10px;font-size:13px;cursor:pointer}
  h2{margin:0 0 8px;font-size:17px}
  .muted{color:var(--muted);font-size:13px}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">
      ${LOGO_SVG}
      <span>TrustGlyph</span>
      <span class="ver-badge">v1.0</span>
    </a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <h1 style="margin:0 0 8px;font-size:24px;">Générateur gratuit de protection IA pour votre site</h1>
    <p class="muted" style="margin:0 0 14px;">Bloquez les robots d'entraînement IA, déclarez votre opt-out UE (TDM) et publiez votre manifeste TrustGlyph en 2 minutes. Sans inscription.</p>
    <div class="row">
      <input id="domain" type="text" placeholder="Entrez votre domaine (ex: monsite.fr)" value="">
      <button class="btn" id="gen-btn">Générer mes fichiers</button>
    </div>
  </div>

  <div class="card">
    <h2>1. Choisissez la politique par bot IA</h2>
    <p class="muted">Par défaut : blocage de l'entraînement. Vous pouvez autoriser certains bots (ex: recherche avec attribution).</p>
    <div class="grid" id="bots-grid"></div>
  </div>

  <div class="card">
    <h2>2. robots.txt</h2>
    <p class="muted">À placer à la racine : <code>https://votredomaine.tld/robots.txt</code></p>
    <textarea id="out-robots" readonly></textarea>
    <div class="row"><button class="btn-sec" data-copy="out-robots">Copier robots.txt</button></div>
  </div>

  <div class="card">
    <h2>3. /.well-known/tdmrep.json (opt-out UE / TDM)</h2>
    <p class="muted">À placer ici : <code>https://votredomaine.tld/.well-known/tdmrep.json</code></p>
    <textarea id="out-tdm" readonly></textarea>
    <div class="row"><button class="btn-sec" data-copy="out-tdm">Copier tdmrep.json</button></div>
  </div>

  <div class="card">
    <h2>4. /llms.txt (résumé lisible par les IA)</h2>
    <p class="muted">À placer à la racine : <code>https://votredomaine.tld/llms.txt</code></p>
    <textarea id="out-llms" readonly></textarea>
    <div class="row"><button class="btn-sec" data-copy="out-llms">Copier llms.txt</button></div>
  </div>

  <div class="card">
    <h2>5. /.well-known/trustglyph.json (manifeste T1)</h2>
    <p class="muted">À placer ici : <code>https://votredomaine.tld/.well-known/trustglyph.json</code>. Pour passer en T2 vérifié, ajoutez l'enregistrement DNS TXT indiqué dans <a href="/docs">la doc</a>.</p>
    <textarea id="out-manifest" readonly></textarea>
    <div class="row">
      <button class="btn-sec" data-copy="out-manifest">Copier trustglyph.json</button>
      <a id="audit-link" class="btn" href="/scan/example.com?refresh=1" target="_blank" rel="noopener">Auditer mon site maintenant →</a>
    </div>
  </div>

  <div class="card" style="border-color:rgba(0,212,170,0.45)">
    <h2>6. Affichez votre badge sur votre site</h2>
    <p class="muted">Une fois vos fichiers déployés, relancez l'audit pour obtenir votre note A+→F et collez le badge dans votre pied de page.</p>
    <textarea id="out-badge" readonly></textarea>
    <div class="row"><button class="btn-sec" data-copy="out-badge">Copier le badge</button></div>
  </div>

  <div class="muted" style="text-align:center;margin-top:20px;">
    Outil gratuit et open source. <a href="/">Retour à l'accueil</a> · <a href="/docs">Docs</a>
  </div>
</div>

<script>
(function(){
  var BOTS = [
    ["GPTBot", true],["ChatGPT-User", true],["OAI-SearchBot", true],
    ["ClaudeBot", true],["Claude-Web", true],["PerplexityBot", true],
    ["Google-Extended", true],["CCBot", true],["Bytespider", true],
    ["Applebot-Extended", true],["Meta-ExternalAgent", true],["Amazonbot", true],
    ["MistralAI-User", true],["Diffbot", true],["DuckAssistBot", true]
  ];
  var grid = document.getElementById("bots-grid");
  BOTS.forEach(function(b){
    var lbl = document.createElement("label");
    lbl.className = "chk";
    var cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = b[1]; cb.dataset.bot = b[0];
    lbl.appendChild(cb); lbl.appendChild(document.createTextNode(b[0]));
    grid.appendChild(lbl);
  });

  function cleanDomain(v) {
    return (v || "").trim().toLowerCase().replace(/^https?:\\/\\//, "").replace(/\\/.*$/, "");
  }

  function generate() {
    var domain = cleanDomain(document.getElementById("domain").value) || "example.com";
    var blocked = [], allowed = [];
    document.querySelectorAll("#bots-grid input[type=checkbox]").forEach(function(cb){
      if (cb.checked) blocked.push(cb.dataset.bot); else allowed.push(cb.dataset.bot);
    });

    var robots = "# Generated & audited by TrustGlyph\\n" +
      "# https://trustglyph-scan.pages.dev/scan/" + domain + "\\n\\n" +
      "User-agent: TrustGlyph\\nAllow: /\\n\\n" +
      blocked.map(function(b){ return "User-agent: " + b + "\\nDisallow: /\\n"; }).join("\\n") +
      "\\n# Bots autorisés (recherche / attribution)\\n" +
      allowed.map(function(b){ return "User-agent: " + b + "\\nAllow: /\\n"; }).join("\\n") +
      "\\nSitemap: https://" + domain + "/sitemap.xml\\n";
    document.getElementById("out-robots").value = robots;

    document.getElementById("out-tdm").value = JSON.stringify({
      version: "1.0", tdm_reservation: true, domain: domain,
      ai_training: "disallowed", ai_inference: "allowed_with_attribution",
      updated_at: new Date().toISOString().slice(0,10), contact: "contact@" + domain
    }, null, 2);

    document.getElementById("out-llms").value =
      "# llms.txt — " + domain + "\\n\\n" +
      "> Ce site déclare sa politique IA et ses conditions d'utilisation par les moteurs IA.\\n\\n" +
      "## Politique IA\\n- Entraînement IA : interdit sauf autorisation écrite.\\n" +
      "- Recherche / inférence : autorisée avec attribution.\\n" +
      "- Provenance : contenu éditorial humain sauf mention contraire.\\n\\n" +
      "## Pages principales\\n- Accueil : https://" + domain + "/\\n" +
      "- Politique IA : https://" + domain + "/ai-policy\\n" +
      "- Contact : mailto:contact@" + domain + "\\n";

    document.getElementById("out-manifest").value = JSON.stringify({
      protocol: "TrustGlyph", version: "0.2", domain: domain, tier: "T1",
      ai_policy: { training_allowed: blocked.length === 0, inference_allowed: true, article50_disclosure: true },
      content_provenance: { human_authored: true, ai_generated: false, ai_assisted: true },
      verification: { dns_txt_record: "trustglyph-verification=<VOTRE_CLE_A_AJOUTER_EN_DNS>" }
    }, null, 2);

    document.getElementById("out-badge").value =
      '<a href="https://trustglyph-scan.pages.dev/scan/' + domain + '" target="_blank" rel="noopener">' +
      '<img src="https://trustglyph-scan.pages.dev/badge.svg?domain=' + domain + '&tier=T1&score=65&grade=B&status=no_training" ' +
      'alt="TrustGlyph AI Policy — ' + domain + '" height="28"></a>';

    document.getElementById("audit-link").href = "/scan/" + encodeURIComponent(domain) + "?refresh=1";
  }

  document.getElementById("gen-btn").addEventListener("click", generate);
  document.getElementById("domain").addEventListener("input", generate);
  document.querySelectorAll("[data-copy]").forEach(function(btn){
    btn.addEventListener("click", function(){
      var ta = document.getElementById(btn.dataset.copy);
      if (!ta) return;
      ta.select();
      try {
        document.execCommand("copy");
        var old = btn.textContent;
        btn.textContent = "✅ Copié !";
        setTimeout(function(){ btn.textContent = old; }, 2000);
      } catch(e){}
    });
  });
  generate();
})();
</script>
</body>
</html>`;
}

export async function onRequestGet() {
  return new Response(htmlPage(), {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
