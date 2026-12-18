import { runScan } from "../_lib/scanner.js";
import { validateDomain, checkRateLimit, timingSafeEqualStr } from "../_lib/security.js";

const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "X-Content-Type-Options": "nosniff",
  "Cache-Control": "public, max-age=300"
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...BASE_HEADERS, ...extra }
  });
}

async function isTrustedBearer(context) {
  const secret = context.env && context.env.CRON_SECRET;
  if (!secret) return false;
  const auth = (context.request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!auth) return false;
  return timingSafeEqualStr(auth, secret);
}

async function handleScan(rawDomain, context) {
  const domain = validateDomain(rawDomain);
  if (!domain) return json({ error: "Invalid domain" }, 400);

  const trusted = await isTrustedBearer(context);
  if (!trusted) {
    const rl = await checkRateLimit(context.request, { limit: 60, windowSec: 900, prefix: "scan" });
    if (!rl.allowed) {
      return json({ error: "Rate limit exceeded. Retry later." }, 429, {
        "Cache-Control": "no-store",
        "Retry-After": String(rl.retryAfter || 900)
      });
    }
  }

  try {
    const report = await runScan(domain, context.env);
    return json(report, 200, trusted ? { "Cache-Control": "no-store" } : {});
  } catch (e) {
    console.error("[scan] error for", domain, e && e.message ? e.message : e);
    return json({ error: "Unable to scan this domain" }, 502);
  }
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const domain = url.searchParams.get("domain");
  if (!domain) return json({ error: "domain query param required" }, 400);
  return handleScan(domain, context);
}

export async function onRequestPost(context) {
  let raw = "";
  try { raw = await context.request.text(); } catch { return json({ error: "Invalid request body" }, 400); }
  if (raw.length > 2048) return json({ error: "Body too large" }, 413);
  let body = null;
  try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON" }, 400); }
  if (!body || typeof body.domain !== "string") return json({ error: "domain field required" }, 400);
  return handleScan(body.domain, context);
}
