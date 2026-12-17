export async function onRequestGet(context) {
  const base = { status: "operational", protocol: "TrustGlyph", version: "0.1.0", domains_scanned: 0, average_score: 0, tiers: { T0: 0, T1: 0, T2: 0, T3: 0 }, last_scan_at: null, timestamp: new Date().toISOString() };
  if (!context.env || !context.env.DB) return Response.json(base);
  try {
    const total = await context.env.DB.prepare("SELECT COUNT(*) as n, AVG(score) as avg, MAX(updated_at) as last FROM scans").first();
    const tiers = await context.env.DB.prepare("SELECT tier, COUNT(*) as n FROM scans GROUP BY tier").all();
    base.domains_scanned = total?.n || 0;
    base.average_score = total?.avg ? Math.round(total.avg) : 0;
    base.last_scan_at = total?.last || null;
    for (const row of tiers.results || []) {
      if (row.tier in base.tiers) base.tiers[row.tier] = row.n;
    }
  } catch (e) { base.error = e.message; }
  return Response.json(base);
}
