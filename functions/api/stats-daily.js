export async function onRequestGet(context) {
  const today = new Date().toISOString().slice(0, 10);
  let todayCount = 0, totalCount = 0, avgScore = 0, blocked = 0;
  if (context.env && context.env.DB) {
    try {
      const t = await context.env.DB.prepare(
        "SELECT COUNT(*) as c FROM scans WHERE updated_at LIKE ? || '%'"
      ).bind(today).first();
      todayCount = (t && t.c) || 0;

      const tot = await context.env.DB.prepare("SELECT COUNT(*) as c, AVG(score) as a FROM scans").first();
      totalCount = (tot && tot.c) || 0;
      avgScore = Math.round((tot && tot.a) || 0);

      const b = await context.env.DB.prepare(
        "SELECT COUNT(*) as c FROM scans WHERE report_json LIKE '%\"blocked\"%'"
      ).first();
      blocked = (b && b.c) || 0;
    } catch {}
  }
  return new Response(JSON.stringify({
    today,
    today_scanned: todayCount,
    total_scanned: totalCount,
    avg_score: avgScore,
    sites_blocking_ai: blocked
  }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=60",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
