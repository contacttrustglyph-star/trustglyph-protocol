// TrustGlyph — Security helpers (edge-safe, 0€)
// Validation anti-SSRF + rate limiting via Cloudflare Cache API + timing-safe compare

export function validateDomain(input) {
  if (typeof input !== "string") return null;
  let d = input.trim().toLowerCase();
  if (d.endsWith(".")) d = d.slice(0, -1);
  if (!d || d.length > 253) return null;

  // Rejeter protocoles, chemins, ports, auth, espaces
  if (/[\s/\\:@?#]/.test(d)) return null;
  if (d.includes("..")) return null;

  // Rejeter IPv4 / IPv6
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(d)) return null;
  if (d.includes(":")) return null;

  // Rejeter TLD/suffixes internes
  const blockedSuffixes = [
    ".local", ".localhost", ".internal", ".arpa",
    ".lan", ".home", ".corp", ".invalid", ".test", ".example"
  ];
  if (blockedSuffixes.some((s) => d.endsWith(s))) return null;
  if (d === "localhost") return null;

  // Regex DNS strict (labels 1-63, TLD >= 2 lettres ou punycode)
  const re = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/;
  if (!re.test(d)) return null;

  return d;
}

export function getClientIp(request) {
  return (
    request.headers.get("CF-Connecting-IP") ||
    (request.headers.get("X-Forwarded-For") || "").split(",")[0].trim() ||
    "unknown"
  );
}

export async function checkRateLimit(request, { limit = 60, windowSec = 900, prefix = "rl" } = {}) {
  if (typeof caches === "undefined" || !caches.default) {
    return { allowed: true, remaining: limit };
  }
  const ip = getClientIp(request);
  const bucket = Math.floor(Date.now() / (windowSec * 1000));
  const key = `https://internal.trustglyph.invalid/${prefix}/${encodeURIComponent(ip)}/${bucket}`;
  const cache = caches.default;

  let count = 0;
  const hit = await cache.match(key);
  if (hit) {
    count = parseInt(hit.headers.get("X-Rate-Count") || "0", 10) || 0;
  }
  if (count >= limit) {
    return { allowed: false, remaining: 0, retryAfter: windowSec };
  }

  const next = count + 1;
  const res = new Response("1", {
    headers: {
      "Cache-Control": `max-age=${windowSec}`,
      "X-Rate-Count": String(next)
    }
  });
  await cache.put(key, res);
  return { allowed: true, remaining: Math.max(0, limit - next) };
}

export async function timingSafeEqualStr(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  const len = Math.max(ab.length, bb.length);
  let diff = ab.length ^ bb.length;
  for (let i = 0; i < len; i++) {
    diff |= (ab[i] || 0) ^ (bb[i] || 0);
  }
  return diff === 0;
}
