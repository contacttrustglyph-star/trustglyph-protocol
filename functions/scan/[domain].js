import { runScan } from "../_lib/scanner.js";

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function gradeColor(g) {
  if (g === "A+" || g === "A") return "#10B981";
  if (g === "B") return "#3B82F6";
  if (g === "C") return "#F59E0B";
  if (g === "D" || g === "F") return "#EF4444";
  return "#6B7280";
}

function scoreToGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 30) return "D";
  return "F";
}

function botPill(status) {
  if (status === "blocked") return '<span style="background:#7f1d1d;color:#fecaca;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">BLOQUÉ</span>';
  if (status === "allowed") return '<span style="background:#064e3b;color:#a7f3d0;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">AUTORISÉ</span>';
  return '<span style="background:#1e293b;color:#94a3b8;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:700;">NON SPÉCIFIÉ</span>';
}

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
  const gColor = gradeColor(grade);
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
    ? '<span style="background:#064e3b;color:#a7f3d0;border:1px solid #10B981;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">🛡️ Training IA : Bloqué / Restreint</span>'
    : (allowedCount > 0
      ? '<span style="background:#7f1d1d;color:#fecaca;border:1px solid #ef4444;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">⚠️ Training IA : Ouvert</span>'
      : '<span style="background:#1e293b;color:#94a3b8;border:1px solid #334155;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">Training IA : Non spécifié</span>');

  const pillTdm = report.tdmrep_present
    ? '<span style="background:#064e3b;color:#a7f3d0;border:1px solid #10B981;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">✅ Opt-out UE (TDM) : Présent</span>'
    : '<span style="background:#1e293b;color:#94a3b8;border:1px solid #334155;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">❌ Opt-out UE (TDM) : Absent</span>';

  const pillSigned = report.dns_verified
    ? '<span style="background:#064e3b;color:#a7f3d0;border:1px solid #10B981;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">🔐 Politique signée DNS : Oui (T2+)</span>'
    : '<span style="background:#1e293b;color:#94a3b8;border:1px solid #334155;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;">🔓 Politique signée DNS : Non</span>';

  const botRows = Object.entries(aiRules).map(([bot, status]) => `
    <tr>
      <td style="padding:10px 8px;border-bottom:1px solid #1e293b;color:#F5F7FA;font-family:monospace;font-size:13px;">${esc(bot)}</td>
      <td style="padding:10px 8px;border-bottom:1px solid #1e293b;text-align:right;">${botPill(status)}</td>
    </tr>`).join("");

  function bar(label, val, max) {
    const pct = Math.round((val / max) * 100);
    return `
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;color:#F5F7FA;">
          <span>${esc(label)}</span>
          <span style="color:#9BA8BB;">${val}/${max}</span>
        </div>
        <div style="height:8px;background:#0B1F3A;border-radius:99px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#00D4AA,#3BE8FF);"></div>
        </div>
      </div>`;
  }

  const badgeEmbed = `<a href="https://trustglyph-scan.pages.dev/scan/${domain}" target="_blank" rel="noopener"><img src="https://trustglyph-scan.pages.dev/badge.svg?domain=${domain}&tier=${esc(tier)}&score=${score}" alt="TrustGlyph ${esc(grade)} - ${score}/100" height="28"></a>`;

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
<meta property="og:type" content="website">
<style>
  * { box-sizing: border-box; }
  body { margin:0; background:#050814; color:#F5F7FA; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height:1.5; }
  a { color:#3BE8FF; text-decoration:none; }
  .wrap { max-width: 920px; margin: 0 auto; padding: 24px 16px 64px; }
  .card { background: rgba(11,31,58,.85); border:1px solid #1e3a5f; border-radius:16px; padding:24px; margin-bottom:20px; }
  .btn { display:inline-block; padding:12px 20px; border-radius:10px; background:linear-gradient(90deg,#00D4AA,#3BE8FF); color:#050814; font-weight:800; border:0; cursor:pointer; font-size:15px; }
  .btn-secondary { display:inline-block; padding:12px 20px; border-radius:10px; background:#0B1F3A; color:#F5F7FA; border:1px solid #1e3a5f; font-weight:700; cursor:pointer; font-size:14px; }
  input[type=email] { flex:1; min-width:220px; padding:12px 14px; border-radius:10px; border:1px solid #1e3a5f; background:#050814; color:#F5F7FA; font-size:15px; }
  @media (max-width:600px) { .grade-num { font-size: 76px !important; } }
</style>
</head>
<body>
<div class="wrap">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
    <a href="/" style="font-weight:800;color:#F5F7FA;font-size:18px;">🛡️ TrustGlyph</a>
    <a href="/?domain=${domain}" class="btn-secondary" style="padding:8px 12px;font-size:13px;">Scanner un autre domaine</a>
  </div>

  <div class="card" style="display:flex;gap:24px;align-items:center;flex-wrap:wrap;">
    <div style="width:140px;height:140px;border-radius:24px;background:#050814;border:2px solid ${gColor};display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0;">
      <div class="grade-num" style="font-size:64px;font-weight:900;color:${gColor};line-height:1;">${esc(grade)}</div>
      <div style="font-size:13px;color:#9BA8BB;margin-top:4px;">${score}/100</div>
    </div>
    <div style="flex:1;min-width:240px;">
      <div style="font-size:13px;color:#9BA8BB;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">Audit IA &amp; Provenance</div>
      <h1 style="margin:0 0 8px;font-size:26px;word-break:break-word;">${domain}</h1>
      <p style="margin:0;color:#9BA8BB;font-size:15px;">${esc(verdict)}</p>
      <div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap;">
        ${pillTraining}
        ${pillTdm}
        ${pillSigned}
      </div>
    </div>
  </div>

  <div class="card" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
    <div>
      <strong style="font-size:16px;">Corriger votre site en 30 secondes</strong>
      <div style="color:#9BA8BB;font-size:13px;">Ajoutez robots.txt IA + tdmrep.json + signature DNS pour passer en A+.</div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <a href="#tg-watch" class="btn">Recevoir le guide &amp; la veille gratuite</a>
      <a href="/docs" class="btn-secondary">Voir la doc</a>
    </div>
  </div>

  <div class="card">
    <h2 style="margin:0 0 16px;font-size:18px;">Détail des 4 piliers</h2>
    ${bar("1. Contrôle du crawl IA (robots.txt)", pillars.crawl_ai_control || 0, 35)}
    ${bar("2. Standards UE & IA (TDMRep, llms.txt, Art. 50)", pillars.eu_ai_standards || 0, 25)}
    ${bar("3. Sécurité transport (HTTPS + headers)", pillars.transport_security || 0, 15)}
    ${bar("4. Identité & signature cryptographique (DNS)", pillars.identity_signature || 0, 25)}
    <div style="margin-top:12px;font-size:12px;color:#9BA8BB;">
      Tiers : <strong>${esc(tier)}</strong> · Manifeste : ${report.manifest_present ? "présent" : "absent"} · DNS vérifié : ${report.dns_verified ? "oui" : "non"} · TDMRep : ${report.tdmrep_present ? "oui" : "non"} · llms.txt : ${report.llms_txt_present ? "oui" : "non"}
    </div>
  </div>

  <div class="card">
    <h2 style="margin:0 0 12px;font-size:18px;">Politique des 15 bots IA suivis</h2>
    <table style="width:100%;border-collapse:collapse;">
      <tbody>${botRows}</tbody>
    </table>
  </div>

  <div class="card">
    <h2 style="margin:0 0 8px;font-size:18px;">Badge à intégrer sur ${domain}</h2>
    <p style="margin:0 0 10px;color:#9BA8BB;font-size:13px;">Copiez ce code dans le pied de page de votre site :</p>
    <textarea readonly id="badge-code" style="width:100%;height:70px;background:#050814;color:#F5F7FA;border:1px solid #1e3a5f;border-radius:10px;padding:10px;font-family:monospace;font-size:12px;">${esc(badgeEmbed)}</textarea>
    <button class="btn-secondary" id="copy-badge" style="margin-top:8px;">Copier le code du badge</button>
  </div>

  <div class="card" id="tg-watch" style="border-color:#00D4AA;">
    <h2 style="margin:0 0 8px;font-size:20px;">Ne ratez pas le prochain changement de politique IA</h2>
    <p style="margin:0 0 16px;color:#9BA8BB;font-size:14px;">
      Recevez une alerte gratuite par email si les règles IA / <code>robots.txt</code> de <strong>${domain}</strong> changent, si un nouveau bot IA majeur apparaît, ou avant l'échéance UE AI Act (août 2026).
    </p>
    <form id="tg-watch-form" style="display:flex;gap:10px;flex-wrap:wrap;">
      <input id="tg-watch-email" type="email" required placeholder="vous@entreprise.com">
      <button type="submit" class="btn">Activer la veille gratuite</button>
    </form>
    <p id="tg-watch-msg" style="margin:12px 0 0;font-size:14px;display:none;"></p>
    <p style="margin:12px 0 0;font-size:12px;color:#9BA8BB;">Gratuit. Pas de carte bancaire. Désinscription en 1 clic.</p>
  </div>

  <div style="font-size:12px;color:#9BA8BB;text-align:center;margin-top:24px;">
    TrustGlyph est un outil d'analyse technique et de déclaration machine-readable. Il ne constitue pas un avis juridique ni une certification officielle de conformité à l'EU AI Act.
    <br><a href="/privacy">Confidentialité</a> · <a href="/terms">Conditions</a> · <a href="/?refresh=1&domain=${domain}">Actualiser ce scan</a>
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
      catch(e) { copyBtn.textContent = "Sélectionnez et copiez manuellement"; }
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
        msg.style.color = "#ef4444";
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
