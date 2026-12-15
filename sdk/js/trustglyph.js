export async function verifyDomain(domain) {
  const res = await fetch(`https://${domain}/.well-known/trustglyph.json`);
  if (!res.ok) return { verified: false, tier: "T0" };
  const manifest = await res.json();
  return { verified: true, tier: manifest.tier || "T1", manifest };
}
