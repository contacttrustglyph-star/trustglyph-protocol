export async function onRequestPost(context) {
  try {
    const raw = await context.request.text();
    let payload = {};
    try { payload = JSON.parse(raw); } catch {}
    const eventName = payload?.meta?.event_name || payload?.event_type || payload?.alert_name || "unknown";
    const email = payload?.data?.attributes?.user_email || payload?.data?.customer?.email || payload?.email || "";
    const domain = payload?.meta?.custom_data?.domain || payload?.data?.custom_data?.domain || "";
    const plan = payload?.meta?.custom_data?.plan || payload?.data?.custom_data?.plan || "pro";
    const active = /active|paid|subscription_created|order_created/i.test(eventName);
    if (context.env?.DB && domain) {
      const tier = active ? "T2" : "T1";
      await context.env.DB.prepare(`CREATE TABLE IF NOT EXISTS subscriptions (domain TEXT PRIMARY KEY, email TEXT, plan TEXT, status TEXT, updated_at TEXT)`).run();
      await context.env.DB.prepare(`INSERT INTO subscriptions (domain, email, plan, status, updated_at) VALUES (?,?,?,?,?) ON CONFLICT(domain) DO UPDATE SET email=excluded.email, plan=excluded.plan, status=excluded.status, updated_at=excluded.updated_at`)
        .bind(domain, email, plan, active ? "active" : "inactive", new Date().toISOString()).run();
      await context.env.DB.prepare(`UPDATE scans SET tier = ?, updated_at = ? WHERE domain = ?`).bind(tier, new Date().toISOString(), domain).run();
    }
    return Response.json({ ok: true, event: eventName, domain, plan, active });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
