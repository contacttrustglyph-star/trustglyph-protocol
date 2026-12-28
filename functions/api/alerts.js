export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const secret = (url.searchParams.get("secret") || ((context && context.request && context.request.headers && context.request.headers.get("Authorization")) || "").replace(/^Bearer\s+/i, ""));
  if (!context.env.CRON_SECRET || secret !== context.env.CRON_SECRET) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!context.env.DB) return Response.json({ alerts: [] });
  try {
    await context.env.DB.prepare(
      "CREATE TABLE IF NOT EXISTS alerts (id INTEGER PRIMARY KEY AUTOINCREMENT, domain TEXT, type TEXT, message TEXT, created_at TEXT)"
    ).run();
    const res = await context.env.DB.prepare(
      "SELECT id, domain, type, message, created_at FROM alerts ORDER BY id DESC LIMIT 100"
    ).all();
    return Response.json({ count: (res.results || []).length, alerts: res.results || [] });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
