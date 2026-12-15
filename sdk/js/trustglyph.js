export async function verifyDomain(domain) {
  const clean = String(domain).replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  try {
    const res = await fetch(`https://${clean}/.well-known/trustglyph.json`);
    if (!res.ok) return { verified: false, tier: "T0" };
    const manifest = await res.json();
    const valid = manifest.protocol === "TrustGlyph";
    return { verified: valid, tier: valid ? manifest.tier || "T1" : "T0", manifest };
  } catch { return { verified: false, tier: "T0" }; }
}
