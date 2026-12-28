export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const secret = (url.searchParams.get("secret") || ((context && context.request && context.request.headers && context.request.headers.get("Authorization")) || "").replace(/^Bearer\s+/i, ""));
  if (!context.env.CRON_SECRET || secret !== context.env.CRON_SECRET) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!context.env.DB) return Response.json({ status: "degraded", db: "missing" }, { status: 500 });
  try {
    const scans = await context.env.DB.prepare("SELECT COUNT(*) AS c FROM scans").first();
    const alerts = await context.env.DB.prepare("SELECT COUNT(*) AS c FROM alerts").first();
    const t2 = await context.env.DB.prepare("SELECT COUNT(*) AS c FROM scans WHERE tier = 'T2'").first();
    const self = await context.env.DB.prepare("SELECT domain, score, tier, updated_at FROM scans WHERE domain = 'trustglyph-scan.pages.dev'").first();
    const selfScore = self ? self.score : null;
    return Response.json({
      status: "ok",
      db: "ok",
      timestamp: new Date().toISOString(),
      scans_total: scans ? scans.c : 0,
      alerts_total: alerts ? alerts.c : 0,
      t2_total: t2 ? t2.c : 0,
      self_audit_score: selfScore,
      guardrail_ok: selfScore !== null && selfScore >= 80
    });
  } catch (e) {
    return Response.json({ status: "error", error: e.message }, { status: 500 });
  }
}
