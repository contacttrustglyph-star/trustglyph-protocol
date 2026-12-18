function escXml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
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
  if (grade === "A+" || grade === "A") return "#10B981";
  if (grade === "B") return "#3B82F6";
  if (grade === "C") return "#F59E0B";
  if (grade === "D" || grade === "F") return "#EF4444";
  return "#6B7280";
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const domain = (url.searchParams.get("domain") || "example.com").slice(0, 80);
  const scoreRaw = parseInt(url.searchParams.get("score") || "0", 10) || 0;
  const score = Math.max(0, Math.min(100, scoreRaw));
  const grade = url.searchParams.get("grade") || scoreToGrade(score);
  const tier = url.searchParams.get("tier") || "T0";
  const statusParam = url.searchParams.get("status") || "";

  let rightLabel = "";
  if (statusParam === "no_training") rightLabel = `NO TRAINING · ${grade}`;
  else if (statusParam === "open") rightLabel = `AI OPEN · ${grade}`;
  else if (tier === "T2" || tier === "T3") rightLabel = `VERIFIED · ${grade}`;
  else rightLabel = `AI POLICY · ${grade}`;

  const rightColor = colorFor(grade);
  const safeDomain = escXml(domain);
  const safeLabel = escXml(rightLabel);
  const safeGrade = escXml(grade);
  const leftText = "TRUSTGLYPH";
  const widthLeft = 92;
  const widthRight = 148;
  const totalWidth = widthLeft + widthRight;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="28" viewBox="0 0 ${totalWidth} 28" role="img" aria-label="TrustGlyph: ${safeDomain} — ${safeLabel}">
  <title>TrustGlyph: ${safeDomain} — ${safeLabel} (${score}/100)</title>
  <desc>Badge TrustGlyph pour ${safeDomain} : note ${safeGrade}, score ${score}/100, tier ${escXml(tier)}.</desc>
  <clipPath id="r"><rect width="${totalWidth}" height="28" rx="4"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${widthLeft}" height="28" fill="#050814"/>
    <rect x="${widthLeft}" width="${widthRight}" height="28" fill="${rightColor}"/>
    <rect x="${widthLeft}" width="1" height="28" fill="#0B1F3A" opacity="0.5"/>
  </g>
  <text x="8" y="18" fill="#F5F7FA" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" font-weight="800" letter-spacing="0.04em">🛡️ ${leftText}</text>
  <text x="${widthLeft + widthRight / 2}" y="18" text-anchor="middle" fill="#050814" font-family="system-ui,-apple-system,Segoe UI,sans-serif" font-size="10.5" font-weight="800">${safeLabel}</text>
</svg>`;

  return new Response(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'"
    }
  });
}
