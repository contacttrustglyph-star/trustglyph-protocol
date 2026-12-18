export async function onRequestGet(context) {
  const today = new Date().toISOString().slice(0, 10);
  let todayCount = 0, totalCount = 0, avgScore = 0, blocked = 0, verifiedT2 = 0;

  if (context.env && context.env.DB) {
    try {
      const t = await context.env.DB.prepare(
        "SELECT COUNT(*) as c FROM scans WHERE updated_at LIKE ? || '%'"
      ).bind(today).first();
      todayCount = (t && t.c) || 0;

      const tot = await context.env.DB.prepare("SELECT COUNT(*) as c FROM scans").first();
      totalCount = (tot && tot.c) || 0;

      const avg = await context.env.DB.prepare(
        "SELECT AVG(score) as a FROM scans WHERE score > 0"
      ).first();
      avgScore = Math.round((avg && avg.a) || 0);

      // Compte les sites qui bloquent explicitement les bots IA OU qui bloquent via WAF/robots
      const b = await context.env.DB.prepare(
        `SELECT COUNT(*) as c FROM scans
         WHERE json_extract(report_json, '$.blocked_bots_count') > 0
            OR json_extract(report_json, '$.waf_blocked') = 1
            OR json_extract(report_json, '$.robots_blocked') = 1`
      ).first();
      blocked = (b && b.c) || 0;

      const v = await context.env.DB.prepare(
        "SELECT COUNT(*) as c FROM scans WHERE tier IN ('T2','T3')"
      ).first();
      verifiedT2 = (v && v.c) || 0;
    } catch (e) {
      console.error("[stats-daily] D1 error:", e && e.message ? e.message : e);
    }
  }

  return new Response(JSON.stringify({
    today,
    today_scanned: todayCount,
    total_scanned: totalCount,
    avg_score: avgScore,
    sites_blocking_ai: blocked,
    verified_t2: verifiedT2
  }), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=60",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
