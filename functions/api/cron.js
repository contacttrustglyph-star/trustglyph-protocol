import { runScan } from "../_lib/scanner.js";

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const secret = (url.searchParams.get("secret") || ((context && context.request && context.request.headers && context.request.headers.get("Authorization")) || "").replace(/^Bearer\s+/i, ""));

  if (!context.env.CRON_SECRET || secret !== context.env.CRON_SECRET) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const results = { checked: 0, changed: 0, alerts: [] };

  try {
    await context.env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS alerts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        domain TEXT,
        type TEXT,
        message TEXT,
        created_at TEXT
      )`
    ).run();

    const list = await context.env.DB.prepare(
      "SELECT domain, report_json FROM scans ORDER BY updated_at DESC LIMIT 200"
    ).all();

    for (const row of list.results || []) {
      const old = JSON.parse(row.report_json || "{}");
      const fresh = await runScan(row.domain, context.env);
      results.checked++;

      const diffs = [];
      if (old.manifest_present !== fresh.manifest_present) diffs.push("manifest_presence_changed");
      if (old.dns_verified !== fresh.dns_verified) diffs.push("dns_verification_changed");
      if (old.article50_ready !== fresh.article50_ready) diffs.push("article50_changed");
      if (JSON.stringify(old.ai_rules) !== JSON.stringify(fresh.ai_rules)) diffs.push("robots_rules_changed");

      if (diffs.length > 0) {
        results.changed++;
        for (const d of diffs) {
          await context.env.DB.prepare(
            "INSERT INTO alerts (domain, type, message, created_at) VALUES (?,?,?,?)"
          ).bind(row.domain, d, JSON.stringify({ old, fresh }), new Date().toISOString()).run();
          results.alerts.push({ domain: row.domain, type: d });
        }
      }
    }

    try {
      const selfFresh = await runScan("trustglyph-scan.pages.dev", context.env);
      if (selfFresh && selfFresh.score < 80) {
        await context.env.DB.prepare("INSERT INTO alerts (domain, type, message, created_at) VALUES (?,?,?,?)")
          .bind("trustglyph-scan.pages.dev", "self_audit_degraded", JSON.stringify({ score: selfFresh.score, tier: selfFresh.tier }), new Date().toISOString()).run();
        results.alerts.push({ domain: "trustglyph-scan.pages.dev", type: "self_audit_degraded" });
      }
    } catch (e) {}
    return Response.json({ ok: true, ...results });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}


export const onRequestPost = onRequestGet;
