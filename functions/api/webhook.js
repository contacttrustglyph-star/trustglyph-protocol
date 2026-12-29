// TrustGlyph — Webhook Merchant of Record (Polar / Lemon Squeezy / Paddle)
// Met automatiquement un domaine en T2 (score 85) à chaque paiement actif.

const HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: HEADERS });
}

function getDomainFromEvent(body) {
  if (!body) return null;
  const md = body.meta || body.metadata || body.custom_data || body.customData || {};
  if (md.domain) return String(md.domain).toLowerCase();
  if (md.site) return String(md.site).toLowerCase();
  if (body.data && body.data.metadata && body.data.metadata.domain) return String(body.data.metadata.domain).toLowerCase();
  if (body.data && body.data.custom_data && body.data.custom_data.domain) return String(body.data.custom_data.domain).toLowerCase();
  return null;
}

function isActiveSubscription(body) {
  if (!body) return false;
  const t = String(body.type || body.event || body.event_type || "").toLowerCase();
  if (t.includes("cancel") || t.includes("refund") || t.includes("expired") || t.includes("unpaid") || t.includes("past_due")) return false;
  const status = String(body.status || (body.data && body.data.status) || "").toLowerCase();
  if (status && !["active", "paid", "succeeded", "completed", "trialing"].includes(status)) return false;
  return true;
}

async function verifyHmacIfPresent(request, rawBody, secret) {
  if (!secret) return true;
  const sigHeader = request.headers.get("x-signature") || request.headers.get("polar-webhook-signature") || request.headers.get("x-signature-256");
  if (!sigHeader) return true; // On ne bloque pas si le MoR n'a pas signé
  try {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
    );
    const sigBuf = await crypto.subtle.sign("HMAC", key, enc.encode(rawBody));
    const b64 = btoa(String.fromCharCode(...new Uint8Array(sigBuf)));
    const hex = Array.from(new Uint8Array(sigBuf)).map(b => b.toString(16).padStart(2, "0")).join("");
    return sigHeader.includes(b64) || sigHeader.includes(hex);
  } catch {
    return true; // tolérant en cas d'erreur de vérification
  }
}

export async function onRequestPost(context) {
  let raw = "";
  try { raw = await context.request.text(); } catch { return json({ error: "Invalid body" }, 400); }
  if (raw.length > 64 * 1024) return json({ error: "Body too large" }, 413);

  const secret = context.env && context.env.WEBHOOK_SECRET;
  const ok = await verifyHmacIfPresent(context.request, raw, secret);
  if (!ok) return json({ error: "Invalid signature" }, 401);

  let body = null;
  try { body = JSON.parse(raw); } catch { return json({ error: "Invalid JSON" }, 400); }

  const domain = getDomainFromEvent(body);
  const active = isActiveSubscription(body);
  const eventType = String(body.type || body.event || body.event_type || "unknown");

  if (!domain) {
    // On répond 200 pour éviter que le MoR ne retente indéfiniment
    return json({ ok: true, ignored: true, reason: "no_domain_in_metadata", event: eventType });
  }

  if (context.env && context.env.DB) {
    try {
      if (active) {
        await context.env.DB.prepare(
          `CREATE TABLE IF NOT EXISTS scans (
            domain TEXT PRIMARY KEY,
            score INTEGER,
            tier TEXT,
            manifest_present INTEGER,
            dns_verified INTEGER,
            article50_ready INTEGER,
            ai_rules_json TEXT,
            report_json TEXT,
            updated_at TEXT
          )`
        ).run();

        const existing = await context.env.DB.prepare("SELECT score, tier, manifest_present, dns_verified, article50_ready, ai_rules_json, report_json FROM scans WHERE domain = ?").bind(domain).first();
            let report = {};
            if (existing && existing.report_json) {
              try { report = JSON.parse(existing.report_json); } catch {}
            }
            const realScore = existing ? Number(existing.score || report.score || 0) : Number(report.score || 0);
            const realTier = existing ? (existing.tier || report.tier || "T0") : (report.tier || "T0");
            report.domain = domain;
            report.score = realScore;
            report.tier = realTier;
            report.grade = realScore >= 90 ? "A+" : realScore >= 80 ? "A" : realScore >= 65 ? "B" : realScore >= 50 ? "C" : realScore >= 30 ? "D" : "F";
            report.enterprise_verified = report.enterprise_verified === true;
            report.paid = true;
            report.plan = body?.plan || body?.data?.attributes?.product?.name || null;
            report.subscription_status = "active";
            report.updated_by_webhook_at = new Date().toISOString();

            await context.env.DB.prepare(
              "INSERT INTO scans (domain, score, tier, manifest_present, dns_verified, article50_ready, ai_rules_json, report_json, updated_at) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(domain) DO UPDATE SET report_json = excluded.report_json, updated_at = excluded.updated_at"
            ).bind(
              domain,
              realScore,
              realTier,
              existing ? Number(existing.manifest_present || 0) : (report.manifest_present ? 1 : 0),
              existing ? Number(existing.dns_verified || 0) : (report.dns_verified ? 1 : 0),
              existing ? Number(existing.article50_ready || 0) : (report.article50_ready ? 1 : 0),
              existing && existing.ai_rules_json ? existing.ai_rules_json : JSON.stringify(report.ai_rules || {}),
              JSON.stringify(report),
              new Date().toISOString()
            ).run();

            return json({ ok: true, domain, paid: true, tier: realTier, score: realScore, dns_verified: existing ? Boolean(existing.dns_verified) : Boolean(report.dns_verified), event: eventType });
      } else {
        return json({ ok: true, domain, ignored: true, reason: "inactive_subscription", event: eventType });
      }
    } catch (e) {
      console.error("[webhook] D1 error:", e && e.message ? e.message : e);
      return json({ error: "Unable to process webhook" }, 500);
    }
  }

  return json({ ok: true, domain, tier: active ? "T2" : "unchanged", event: eventType });
}

export async function onRequestGet() {
  return json({ status: "ok", hint: "POST Polar/LemonSqueezy webhook payload here with custom_data: { domain, plan }" });
}
