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
<title>Tarifs — TrustGlyph</title>
<meta name="description" content="Tarifs TrustGlyph : Free, Pro 79€/mois, Business 199€/mois, Enterprise 499€/mois. Veille IA, badge vérifié T2, conformité EU AI Act Article 50.">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root{--bg:#050814;--accent:#00D4AA;--accent2:#3BE8FF;--text:#F5F7FA;--muted:#9BA8BB;--card:rgba(11,31,58,0.62);--border:rgba(0,212,170,0.18)}
  *{box-sizing:border-box}html,body{margin:0;padding:0}
  body{background:radial-gradient(60% 40% at 50% 0%,rgba(0,212,170,0.16),transparent 70%),radial-gradient(40% 30% at 85% 15%,rgba(59,232,255,0.10),transparent 70%),var(--bg);color:var(--text);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.55;min-height:100vh}
  a{color:var(--accent2);text-decoration:none}
  .wrap{max-width:960px;margin:0 auto;padding:20px 16px 64px}
  .topbar{display:flex;align-items:center;justify-content:space-between;padding:10px 0 22px}
  .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:18px;color:var(--text)}
  .ver-badge{font-size:11px;font-weight:700;color:var(--accent);background:rgba(0,212,170,0.12);border:1px solid rgba(0,212,170,0.35);padding:2px 8px;border-radius:999px}
  .menu-btn{width:42px;height:42px;border-radius:12px;background:rgba(11,31,58,0.75);border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;color:var(--text);font-size:20px;text-decoration:none}
  .card{background:var(--card);backdrop-filter:blur(12px);border:1px solid var(--border);border-radius:20px;padding:22px;margin-bottom:18px;box-shadow:0 18px 50px rgba(0,0,0,0.35)}
  h1{margin:0 0 8px;font-size:26px}
  h2{margin:0 0 8px;font-size:18px}
  .muted{color:var(--muted);font-size:14px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-top:14px}
  .plan{background:rgba(5,8,20,0.75);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:8px}
  .plan h3{margin:0;font-size:17px}
  .price{font-size:28px;font-weight:900;color:var(--accent2)}
  .price small{font-size:13px;font-weight:600;color:var(--muted)}
  ul{margin:0;padding-left:18px;font-size:13px;color:var(--muted);line-height:1.6}
  .btn{display:inline-flex;align-items:center;justify-content:center;padding:12px 18px;border-radius:12px;background:linear-gradient(90deg,var(--accent),var(--accent2));color:#050814;font-weight:800;border:0;cursor:pointer;font-size:14px;margin-top:10px}
  .btn-sec{display:inline-flex;align-items:center;justify-content:center;padding:10px 14px;border-radius:12px;background:rgba(11,31,58,0.75);color:var(--text);border:1px solid rgba(255,255,255,0.10);font-weight:700;font-size:13px;margin-top:10px}
  input[type=email]{width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.10);background:rgba(5,8,20,0.9);color:var(--text);font-size:15px;margin-top:8px}
  .badge-soon{display:inline-block;font-size:11px;font-weight:700;color:#F5B942;background:rgba(245,185,66,0.12);border:1px solid rgba(245,185,66,0.4);padding:2px 8px;border-radius:999px;margin-left:6px}
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">${LOGO_SVG}<span>TrustGlyph</span><span class="ver-badge">v0.1</span></a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <h1>Tarifs TrustGlyph <span class="badge-soon">Paiement bientôt</span></h1>
    <p class="muted">Choisissez votre plan. Laissez votre email pour être prévenu dès l’ouverture du paiement et bloquer votre tarif Early Access.</p>
    <div class="grid">
      <div class="plan">
        <h3>Free</h3>
        <div class="price">0 €</div>
        <ul><li>Scanner public</li><li>Badge gratuit</li><li>Générateur 1-click</li></ul>
        <a href="/#scan" class="btn-sec">Utiliser gratuitement</a>
      </div>
      <div class="plan" style="border-color:rgba(0,212,170,0.55)">
        <h3>Pro <span class="badge-soon">Populaire</span></h3>
        <div class="price">79 €<small>/mois</small></div>
        <ul><li>Badge vérifié T2</li><li>Monitoring continu + alertes</li><li>Veille 25 domaines</li><li>Re-scans illimités</li></ul>
        <input id="email-pro" type="email" placeholder="vous@entreprise.com">
        <button class="btn" data-plan="pro" data-input="email-pro">Réserver ma place Pro</button>
      </div>
      <div class="plan">
        <h3>Business</h3>
        <div class="price">199 €<small>/mois</small></div>
        <ul><li>Tout Pro</li><li>Rapports Article 50 exportables</li><li>Multi-domaines (100)</li><li>Accès API</li></ul>
        <input id="email-business" type="email" placeholder="vous@agence.com">
        <button class="btn" data-plan="business" data-input="email-business">Réserver ma place Business</button>
      </div>
      <div class="plan">
        <h3>Enterprise</h3>
        <div class="price">499 €<small>/mois</small></div>
        <ul><li>Tout Business</li><li>Vérification organisation T3</li><li>SLA &amp; support prioritaire</li><li>Rapports signés</li></ul>
        <input id="email-enterprise" type="email" placeholder="vous@grandcompte.com">
        <button class="btn" data-plan="enterprise" data-input="email-enterprise">Réserver ma place Enterprise</button>
      </div>
    </div>
    <p class="muted" style="margin-top:12px;">Aucun paiement n’est prélevé aujourd’hui. Vous serez prévenu personnellement à l’ouverture.</p>
    <p id="pricing-msg" style="margin-top:10px;font-size:14px;display:none;"></p>
  </div>

  <div class="muted" style="text-align:center;margin-top:20px;">
    © 2026 TrustGlyph · MIT Protocol · <a href="/docs">Docs</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a>
  </div>
</div>

<script>
(function(){
  var msg = document.getElementById("pricing-msg");
  document.querySelectorAll("[data-plan]").forEach(function(btn){
    btn.addEventListener("click", async function(){
      var plan = btn.getAttribute("data-plan");
      var inputId = btn.getAttribute("data-input");
      var input = document.getElementById(inputId);
      var email = (input && input.value || "").trim();
      if (!email) { input && input.focus(); return; }
      msg.style.display = "block";
      msg.style.color = "#9BA8BB";
      msg.textContent = "Enregistrement...";
      try {
        var res = await fetch("/api/lead", {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({ email: email, plan: plan })
        });
        var data = await res.json().catch(function(){ return {}; });
        if (!res.ok) throw new Error(data.error || "Erreur");
        msg.style.color = "#00D4AA";
        msg.textContent = "✅ Place réservée pour le plan " + plan + ". Vous serez prévenu dès l’ouverture du paiement.";
        btn.textContent = "✅ Réservé";
        btn.disabled = true;
      } catch (err) {
        msg.style.color = "#FF5C77";
        msg.textContent = "Erreur : " + err.message;
      }
    });
  });
})();
</script>

<script>
/* TG_PLAN_PRESELECT */
(function(){
  var qs = new URLSearchParams(location.search);
  var plan = (qs.get("plan") || "").toLowerCase();
  if (!plan) return;
  var input = document.getElementById("email-" + plan);
  if (input) {
    input.scrollIntoView({ behavior: "smooth", block: "center" });
    input.focus();
    input.style.borderColor = "#00D4AA";
    input.style.boxShadow = "0 0 0 3px rgba(0,212,170,0.25)";
  }
})();
</script>


<script>
/* TG_POLAR_REDIRECT */
(function(){
  var links = { pro: "#", business: "#", enterprise: "#" };
  // Les vrais liens Polar seront injectés ici la semaine prochaine (ou modifiés directement)
  document.querySelectorAll("[data-plan]").forEach(function(btn){
    btn.addEventListener("click", async function(e){
      var plan = btn.getAttribute("data-plan");
      var inputId = btn.getAttribute("data-input");
      var input = document.getElementById(inputId);
      var email = (input && input.value || "").trim();
      if (!email) return;
      // 1) Toujours enregistrer le lead en D1 (fallback si paiement pas encore actif)
      try {
        await fetch("/api/lead", { method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ email: email, plan: plan }) });
      } catch (err) {}
      // 2) Si l'URL Polar est prête, rediriger
      var url = links[plan];
      if (url && url !== "#") {
        window.location.href = url + (url.includes("?") ? "&" : "?") + "customer_email=" + encodeURIComponent(email);
      }
    });
  });
})();
</script>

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
