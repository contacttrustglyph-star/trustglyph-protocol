export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const domain = url.searchParams.get("domain") || "example.com";
  const tierParam = url.searchParams.get("tier");
  const verifiedParam = url.searchParams.get("verified");
  const tier = tierParam ? tierParam : (verifiedParam === "1" ? "T2" : "T1");
  const score = url.searchParams.get("score") || "";

  const isVerified = tier === "T2" || tier === "T3";
  const color = isVerified ? "#00D4AA" : tier === "T1" ? "#F59E0B" : "#8FA8C8";
  const label = tier === "T3" ? "Enterprise Verified" : isVerified ? "Verified by TrustGlyph" : "TrustGlyph " + tier;
  const sub = score ? ` (${score}/100)` : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="270" height="36" role="img" aria-label="${label}">
<rect width="270" height="36" rx="8" fill="#0B1F3A"/>
<circle cx="18" cy="18" r="7" fill="${color}"/>
<text x="34" y="23" font-family="system-ui,-apple-system,sans-serif" font-size="12" font-weight="600" fill="#ffffff">${label}${sub}</text>
</svg>`;

  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml",
      "cache-control": "public, max-age=3600",
      "access-control-allow-origin": "*"
    }
  });
}
