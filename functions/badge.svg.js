function escXml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function scoreToGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 30) return "D";
  return "F";
}

function colorFor(grade) {
  if (grade === "A+" || grade === "A") return "#00D4AA";
  if (grade === "B") return "#3BE8FF";
  if (grade === "C") return "#F5B942";
  if (grade === "D" || grade === "F") return "#FF5C77";
  return "#6B7280";
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const rawDomain = (url.searchParams.get("domain") || "").trim().toLowerCase().slice(0, 80);

  // ⚠️ IMPORTANT : on ignore volontairement tier=, score=, grade=, status=
  // passés dans l'URL. Seule la base D1 (résultat scanné côté serveur) fait foi.

  let report = null;
  let verified = false;
  let domain = rawDomain;

  if (rawDomain && context.env && context.env.DB) {
    try {
      const row = await context.env.DB
        .prepare("SELECT domain, score, tier, report_json FROM scans WHERE domain = ?")
        .bind(rawDomain)
        .first();
      if (row) {
        domain = row.domain || rawDomain;
        verified = true;
        if (row.report_json) {
          try { report = JSON.parse(row.report_json); } catch {}
        }
        if (!report) {
          report = { score: row.score || 0, tier: row.tier || "T0" };
        }
      }
    } catch {}
  }

  let score, grade, tier, rightLabel, rightColor;
  if (!verified || !report) {
    // Domaine jamais scanné / inexistant -> badge neutre non vérifié
    domain = rawDomain || "unknown";
    score = 0;
    grade = "?";
    tier = "T0";
    rightLabel = "UNVERIFIED";
    rightColor = "#6B7280";
  } else {
    score = Math.max(0, Math.min(100, Number(report.score || 0)));
    grade = report.grade || scoreToGrade(score);
    tier = report.tier || "T0";
    const blocked = report.blocked_bots_count != null
      ? report.blocked_bots_count
      : Object.values(report.ai_rules || {}).filter(v => v === "blocked").length;
    if (tier === "T2" || tier === "T3") rightLabel = `VERIFIED · ${grade}`;
    else if (blocked > 0) rightLabel = `NO TRAINING · ${grade}`;
    else rightLabel = `AI POLICY · ${grade}`;
    rightColor = colorFor(grade);
  }

  const safeDomain = escXml(domain);
  const safeLabel = escXml(rightLabel);
  const safeGrade = escXml(grade);

  const shield = `<g transform="translate(7,6)">
    <path d="M8 1L2.5 3.2v4c0 3.5 2.3 6.5 5.5 7.3 3.2-.8 5.5-3.8 5.5-7.3v-4L8 1z" fill="rgba(0,212,170,0.18)" stroke="#00D4AA" stroke-width="1.2"/>
    <path d="M5.6 7.8l1.6 1.6 3.2-3.2" fill="none" stroke="#3BE8FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

  const widthLeft = 104;
  const widthRight = 152;
  const totalWidth = widthLeft + widthRight;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="28" viewBox="0 0 ${totalWidth} 28" role="img" aria-label="TrustGlyph: ${safeDomain} — ${safeLabel}">
  <title>TrustGlyph: ${safeDomain} — ${safeLabel} (${score}/100)</title>
  <desc>Badge TrustGlyph pour ${safeDomain} : note ${safeGrade}, score ${score}/100, tier ${escXml(tier)}. Preuve en direct : /scan/${safeDomain}</desc>
  <clipPath id="r"><rect width="${totalWidth}" height="28" rx="5"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${widthLeft}" height="28" fill="#050814"/>
    <rect x="${widthLeft}" width="${widthRight}" height="28" fill="${rightColor}"/>
    <rect x="${widthLeft}" width="1" height="28" fill="#0B1F3A" opacity="0.6"/>
  </g>
  ${shield}
  <text x="31" y="18" fill="#F5F7FA" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="9.5" font-weight="800" letter-spacing="0.03em">TRUSTGLYPH</text>
  <text x="${widthLeft + widthRight / 2}" y="18" text-anchor="middle" fill="#050814" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" font-weight="800">${safeLabel}</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "X-TrustGlyph-Verified": verified ? "true" : "false"
    }
  });
}
