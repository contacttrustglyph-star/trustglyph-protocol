import { validateDomain, checkRateLimit } from "../_lib/security.js";

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: HEADERS });
}

function validEmail(e) {
  return typeof e === "string" && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

async function notify(env, lead) {
  if (!env) return;
  const text = `Nouveau lead TrustGlyph: ${lead.email} | domain=${lead.domain || "-"} | plan=${lead.plan || "free"}`;
  try {
    if (env.LEAD_WEBHOOK_URL) {
      await fetch(env.LEAD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text, text })
      });
    }
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
      });
    }
  } catch (e) {
    console.error("[lead] notify error:", e && e.message ? e.message : e);
  }
}

export async function onRequestPost(context) {
  const rl = await checkRateLimit(context.request, { limit: 10, windowSec: 3600, prefix: "lead" });
  if (!rl.allowed) return json({ error: "Rate limit exceeded" }, 429);

  let body = null;
  try { body = await context.request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!body) return json({ error: "Body required" }, 400);

  const email = String(body.email || "").trim().toLowerCase();
  if (!validEmail(email)) return json({ error: "Invalid email" }, 400);

  let domain = null;
  if (body.domain) {
    domain = validateDomain(String(body.domain));
    if (!domain) return json({ error: "Invalid domain" }, 400);
  }

  let plan = String(body.plan || "free").toLowerCase().slice(0, 24);
  if (!["free", "watch", "pro", "business", "enterprise"].includes(plan)) plan = "free";

  const createdAt = new Date().toISOString();

  if (context.env && context.env.DB) {
    try {
      await context.env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS leads (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT,
          domain TEXT,
          plan TEXT,
          created_at TEXT
        )`
      ).run();

      await context.env.DB.prepare(
        "INSERT INTO leads (email, domain, plan, created_at) VALUES (?, ?, ?, ?)"
      ).bind(email, domain, plan, createdAt).run();
    } catch (e) {
      console.error("[lead] D1 error:", e && e.message ? e.message : e);
      return json({ error: "Unable to save lead" }, 500);
    }
  }

  await notify(context.env, { email, domain, plan });
  return json({ ok: true, plan, domain, created_at: createdAt }, 200);
}
