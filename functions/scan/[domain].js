import { runScan } from "../_lib/scanner.js";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function scoreToGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 30) return "D";
  return "F";
}

function gradeMeta(g) {
  if (g === "A+" || g === "A") return { color: "#00D4AA", bg: "rgba(0,212,170,.14)", border: "rgba(0,212,170,.45)", label: "Excellent" };
  if (g === "B") return { color: "#3BE8FF", bg: "rgba(59,232,255,.12)", border: "rgba(59,232,255,.4)", label: "Solide" };
  if (g === "C") return { color: "#F5B942", bg: "rgba(245,185,66,.14)", border: "rgba(245,185,66,.45)", label: "Moyen" };
  if (g === "D" || g === "F") return { color: "#FF5C77", bg: "rgba(255,92,119,.14)", border: "rgba(255,92,119,.45)", label: "Critique" };
  return { color: "#9BA8BB", bg: "rgba(155,168,187,.12)", border: "rgba(155,168,187,.35)", label: "Inconnu" };
}

function botPill(status) {
  if (status === "blocked") return '<span class="pill pill-danger">Bloqué</span>';
  if (status === "allowed") return '<span class="pill pill-ok">Autorisé</span>';
  return '<span class="pill pill-muted">Non spécifié</span>';
}

const LOGO_SVG = `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2L4 5v6c0 5.25 3.4 9.74 8 11 4.6-1.26 8-5.75 8-11V5l-8-3z" stroke="#00D4AA" stroke-width="1.8" fill="rgba(0,212,170,0.12)"/>
  <path d="M8.5 12.3l2.3 2.3 4.7-4.7" stroke="#3BE8FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export async function onRequestGet(context) {
  const domainParam = context.params.domain;
  const url = new URL(context.request.url);
  const forceRefresh = url.searchParams.get("refresh") === "1";

  let report = null;

  if (!forceRefresh && context.env && context.env.DB) {
    try {
      const row = await context.env.DB
        .prepare("SELECT report_json FROM scans WHERE domain = ?")
        .bind(String(domainParam).toLowerCase())
        .first();
      if (row && row.report_json) report = JSON.parse(row.report_json);
    } catch {}
  }

  if (!report || forceRefresh) {
    try {
      report = await runScan(domainParam, context.env);
    } catch (e) {
      return new Response(
        `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Domaine invalide — TrustGlyph</title><style>body{background:#050814;color:#F5F7FA;font-family:system-ui,sans-serif;padding:40px 20px;text-align:center}a{color:#00D4AA}</style></head><body><h1>Domaine invalide</h1><p>${esc(e && e.message ? e.message : "Erreur")}</p><p><a href="/">← Retour à TrustGlyph</a></p></body></html>`,
        { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    }
  }

  const domain = esc(report.domain || domainParam);
  const score = Number(report.score || 0);
  const grade = report.grade || scoreToGrade(score);
  const gm = gradeMeta(grade);
  const tier = report.tier || "T0";
  const aiRules = report.ai_rules || {};
  const pillars = report.pillars || {
    crawl_ai_control: (report.signals && report.signals.robots) || 0,
    eu_ai_standards: (report.signals && report.signals.article50) || 0,
    transport_security: (report.signals && report.signals.security) || 0,
    identity_signature: ((report.signals && report.signals.manifest) || 0) + ((report.signals && report.signals.dns) || 0)
  };

  const blockedCount = report.blocked_bots_count != null ? report.blocked_bots_count : Object.values(aiRules).filter((v) => v === "blocked").length;
  const allowedCount = report.allowed_bots_count != null ? report.allowed_bots_count : Object.values(aiRules).filter((v) => v === "allowed").length;

  let verdict = report.verdict || `${domain} ne déclare pas encore de politique IA lisible par machine.`;
  if (!report.verdict) {
    if (blockedCount >= 3) verdict = `${domain} bloque ${blockedCount}/15 bots IA suivis (note ${grade}).`;
    else if (allowedCount >= 3) verdict = `${domain} autorise ${allowedCount}/15 bots IA à explorer son contenu (note ${grade}).`;
  }

  const pillTraining = blockedCount > 0
    ? '<span class="pill pill-ok">🛡️ Training IA : Bloqué / Restreint</span>'
    : (allowedCount > 0
      ? '<span class="pill pill-danger">⚠️ Training IA : Ouvert</span>'
      : '<span class="pill pill-muted">Training IA : Non spécifié</span>');

  const pillTdm = report.tdmrep_present
    ? '<span class="pill pill-ok">✅ Opt-out UE (TDM) : Présent</span>'
    : '<span class="pill pill-muted">❌ Opt-out UE (TDM) : Absent</span>';

  const pillSigned = report.dns_verified
    ? '<span class="pill pill-ok">🔐 Politique signée DNS : Oui (T2+)</span>'
    : '<span class="pill pill-muted">🔓 Politique signée DNS : Non</span>';

  const botRows = Object.entries(aiRules).map(([bot, status]) => `
    <tr>
      <td class="bot-name">${esc(bot)}</td>
      <td class="bot-status">${botPill(status)}</td>
    </tr>`).join("");

  function bar(label, val, max) {
    const pct = Math.round((val / max) * 100);
    return `
      <div class="bar-row">
        <div class="bar-head">
          <span>${esc(label)}</span>
          <span class="muted">${val}/${max}</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%"></div>
        </div>
      </div>`;
  }

  const badgeEmbed = `<a href="https://trustglyph-scan.pages.dev/scan/${domain}" target="_blank" rel="noopener"><img src="https://trustglyph-scan.pages.dev/badge.svg?domain=${domain}&tier=${esc(tier)}&score=${score}&grade=${esc(grade)}" alt="TrustGlyph ${esc(grade)} - ${score}/100" height="28"></a>`;
  const canonical = `https://trustglyph-scan.pages.dev/scan/${domain}`;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${domain} — Note de confiance IA ${esc(grade)} (${score}/100) | TrustGlyph</title>
<meta name="description" content="${esc(verdict)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${domain} — TrustGlyph ${esc(grade)} (${score}/100)">
<meta property="og:description" content="${esc(verdict)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
  :root {
    --bg: #050814;
    --bg2: #0B1F3A;
    --accent: #00D4AA;
    --accent2: #3BE8FF;
    --text: #F5F7FA;
    --muted: #9BA8BB;
    --card: rgba(11, 31, 58, 0.62);
    --border: rgba(0, 212, 170, 0.18);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background:
      radial-gradient(60% 40% at 50% 0%, rgba(0, 212, 170, 0.16), transparent 70%),
      radial-gradient(40% 30% at 85% 15%, rgba(59, 232, 255, 0.10), transparent 70%),
      var(--bg);
    color: var(--text);
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    line-height: 1.55;
    min-height: 100vh;
  }
  a { color: var(--accent2); text-decoration: none; }
  .wrap { max-width: 920px; margin: 0 auto; padding: 20px 16px 64px; }

  /* Header identique à la landing */
  .topbar {
    display: flex; align-items: center; justify-content: space-between;
    padding: 10px 0 22px;
  }
  .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 18px; color: var(--text); }
  .ver-badge {
    font-size: 11px; font-weight: 700; color: var(--accent);
    background: rgba(0, 212, 170, 0.12);
    border: 1px solid rgba(0, 212, 170, 0.35);
    padding: 2px 8px; border-radius: 999px;
  }
  .menu-btn {
    width: 42px; height: 42px; border-radius: 12px;
    background: rgba(11, 31, 58, 0.75);
    border: 1px solid rgba(255, 255, 255, 0.08);
    display: flex; align-items: center; justify-content: center;
    color: var(--text); font-size: 20px; text-decoration: none;
  }

  .card {
    background: var(--card);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 22px;
    margin-bottom: 18px;
    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
  }

  .hero-scan { display: flex; gap: 22px; align-items: center; flex-wrap: wrap; }
  .grade-box {
    width: 138px; height: 138px; border-radius: 26px;
    background: linear-gradient(180deg, rgba(5, 8, 20, 0.95), rgba(11, 31, 58, 0.9));
    border: 1.5px solid ${gm.border};
    box-shadow: 0 0 32px ${gm.bg};
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .grade-letter { font-size: 64px; font-weight: 900; color: ${gm.color}; line-height: 1; }
  .grade-score { font-size: 13px; color: var(--muted); margin-top: 4px; font-weight: 600; }

  .eyebrow { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 4px; }
  h1 { margin: 0 0 8px; font-size: 26px; word-break: break-word; }
  .verdict { margin: 0 0 14px; color: var(--muted); font-size: 15px; }

  .pills { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
  .pill {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700;
  }
  .pill-ok { background: rgba(0, 212, 170, 0.12); color: #7df5dd; border: 1px solid rgba(0, 212, 170, 0.4); }
  .pill-danger { background: rgba(255, 92, 119, 0.12); color: #ff9db0; border: 1px solid rgba(255, 92, 119, 0.4); }
  .pill-muted { background: rgba(11, 31, 58, 0.75); color: var(--muted); border: 1px solid rgba(255,255,255,0.08); }

  .btn {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 13px 22px; border-radius: 14px;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    color: #050814; font-weight: 800; border: 0; cursor: pointer; font-size: 15px;
    box-shadow: 0 8px 24px rgba(0, 212, 170, 0.25);
  }
  .btn-sec {
    display: inline-flex; align-items: center; justify-content: center;
    padding: 12px 18px; border-radius: 14px;
    background: rgba(11, 31, 58, 0.75); color: var(--text);
    border: 1px solid rgba(255,255,255,0.10); font-weight: 700; cursor: pointer; font-size: 14px;
  }

  h2 { margin: 0 0 14px; font-size: 18px; }
  .muted { color: var(--muted); font-size: 13px; }

  .bar-row { margin-bottom: 14px; }
  .bar-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 5px; }
  .bar-track { height: 8px; background: rgba(5, 8, 20, 0.9); border-radius: 999px; overflow: hidden; border: 1px solid rgba(255,255,255,0.05); }
  .bar-fill { height: 100%; background: linear-gradient(90deg, var(--accent), var(--accent2)); border-radius: 999px; }

  table { width: 100%; border-collapse: collapse; }
  .bot-name { padding: 10px 6px; border-bottom: 1px solid rgba(255,255,255,0.06); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; }
  .bot-status { padding: 10px 6px; border-bottom: 1px solid rgba(255,255,255,0.06); text-align: right; }

  textarea {
    width: 100%; min-height: 76px; background: rgba(5, 8, 20, 0.9);
    color: var(--text); border: 1px solid rgba(255,255,255,0.10);
    border-radius: 12px; padding: 10px; font-family: ui-monospace, monospace; font-size: 12px;
  }
  input[type=email] {
    flex: 1; min-width: 220px; padding: 13px 14px; border-radius: 12px;
    border: 1px solid rgba(255,255,255,0.10); background: rgba(5, 8, 20, 0.9);
    color: var(--text); font-size: 15px;
  }

  .footer-note { font-size: 12px; color: var(--muted); text-align: center; margin-top: 22px; }
  @media (max-width: 560px) {
    .hero-scan { justify-content: center; text-align: center; }
    .pills { justify-content: center; }
    .grade-letter { font-size: 58px; }
  }
</style>
</head>
<body>
<div class="wrap">
  <header class="topbar">
    <a href="/" class="brand">
      ${LOGO_SVG}
      <span>TrustGlyph</span>
      <span class="ver-badge">v0.1</span>
    </a>
    <a href="/" class="menu-btn" aria-label="Accueil">☰</a>
  </header>

  <div class="card">
    <div class="hero-scan">
      <div class="grade-box">
        <div class="grade-letter">${esc(grade)}</div>
        <div class="grade-score">${score}/100 · ${gm.label}</div>
      </div>
      <div style="flex:1;min-width:240px;">
        <div class="eyebrow">Audit IA &amp; Provenance</div>
        <h1>${domain}</h1>
        <p class="verdict">${esc(verdict)}</p>
        <div class="pills">
          ${pillTraining}
          ${pillTdm}
          ${pillSigned}
        </div>
      </div>
    </div>
  </div>

  <div class="card" style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
    <div>
      <strong style="font-size:16px;">Corriger votre site en 30 secondes</strong>
      <div class="muted">Ajoutez robots.txt IA + tdmrep.json + signature DNS pour passer en A+.</div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <a href="/tools/generator?domain=${domain}" class="btn">Générer mes fichiers IA</a>
      <a href="/pricing" class="btn-sec" id="tg-plan-btn">Voir les plans (Early Access)</a>
      <a href="/#scan" class="btn-sec">Scanner un autre domaine</a>
    </div>
  </div>

  <div class="card">
    <h2>Détail des 4 piliers</h2>
    ${bar("1. Contrôle du crawl IA (robots.txt)", pillars.crawl_ai_control || 0, 35)}
    ${bar("2. Standards UE & IA (TDMRep, llms.txt, Art. 50)", pillars.eu_ai_standards || 0, 25)}
    ${bar("3. Sécurité transport (HTTPS + headers)", pillars.transport_security || 0, 15)}
    ${bar("4. Identité & signature cryptographique (DNS)", pillars.identity_signature || 0, 25)}
    <div class="muted" style="margin-top:10px;">
      Tier : <strong>${esc(tier)}</strong> · Manifeste : ${report.manifest_present ? "présent" : "absent"} · DNS vérifié : ${report.dns_verified ? "oui" : "non"} · TDMRep : ${report.tdmrep_present ? "oui" : "non"} · llms.txt : ${report.llms_txt_present ? "oui" : "non"}
    </div>
  </div>

  <div class="card">
    <h2>Politique des 15 bots IA suivis</h2>
    <table><tbody>${botRows}</tbody></table>
  </div>

  <div class="card">
    <h2>Badge à intégrer sur ${domain}</h2>
    <p class="muted" style="margin:0 0 10px;">Copiez ce code dans le pied de page de votre site :</p>
    <textarea readonly id="badge-code">${esc(badgeEmbed)}</textarea>
    <div style="margin-top:10px;">
      <button class="btn-sec" id="copy-badge">Copier le code du badge</button>
    </div>
  </div>

  <div class="card" id="tg-watch" style="border-color:rgba(0,212,170,0.45);">
    <h2>Ne ratez pas le prochain changement de politique IA</h2>
    <p class="muted" style="margin:0 0 14px;">
      Recevez une alerte gratuite par email si les règles IA / <code>robots.txt</code> de <strong>${domain}</strong> changent, ou avant l'échéance UE AI Act (août 2026).
    </p>
    <form id="tg-watch-form" style="display:flex;gap:10px;flex-wrap:wrap;">
      <input id="tg-watch-email" type="email" required placeholder="vous@entreprise.com">
      <button type="submit" class="btn">Activer la veille gratuite</button>
    </form>
    <p id="tg-watch-msg" style="margin:12px 0 0;font-size:14px;display:none;"></p>
    <p class="muted" style="margin:10px 0 0;">Gratuit. Pas de carte bancaire. Désinscription en 1 clic.</p>
  </div>

  <div class="footer-note">
    TrustGlyph est un outil d'analyse technique et de déclaration machine-readable. Il ne constitue pas un avis juridique ni une certification officielle de conformité à l'EU AI Act.
    <br><a href="/privacy">Confidentialité</a> · <a href="/terms">Conditions</a> · <a href="/scan/${domain}?refresh=1">Actualiser ce scan</a>
  </div>
</div>

<script>
(function(){
  var copyBtn = document.getElementById("copy-badge");
  if (copyBtn) {
    copyBtn.addEventListener("click", function(){
      var ta = document.getElementById("badge-code");
      if (!ta) return;
      ta.select();
      try { document.execCommand("copy"); copyBtn.textContent = "✅ Copié !"; }
      catch(e) { copyBtn.textContent = "Copiez manuellement"; }
      setTimeout(function(){ copyBtn.textContent = "Copier le code du badge"; }, 2500);
    });
  }

  var form = document.getElementById("tg-watch-form");
  var msg = document.getElementById("tg-watch-msg");
  if (form) {
    form.addEventListener("submit", async function(e){
      e.preventDefault();
      var email = document.getElementById("tg-watch-email").value.trim();
      if (!email) return;
      msg.style.display = "block";
      msg.style.color = "#9BA8BB";
      msg.textContent = "Enregistrement...";
      var domain = ${JSON.stringify(report.domain || domainParam)};
      try {
        var res = await fetch("/api/lead", {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({ email: email, domain: domain, plan: "watch" })
        });
        if (!res.ok) {
          res = await fetch("/api/lead", {
            method: "POST",
            headers: {"Content-Type":"application/json"},
            body: JSON.stringify({ email: email, domain: domain, plan: "free" })
          });
        }
        var data = await res.json().catch(function(){ return {}; });
        if (!res.ok) throw new Error(data.error || "Erreur serveur");
        form.style.display = "none";
        msg.style.color = "#00D4AA";
        msg.textContent = "✅ Veille activée ! Vous recevrez une alerte si la politique IA de ce domaine change.";
      } catch (err) {
        msg.style.color = "#FF5C77";
        msg.textContent = "Erreur : " + err.message;
      }
    });
  }
})();
</script>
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
