// TrustGlyph Scanner v0.2.1 — Credible Grade (A+ to F) + Real AI Standards + WAF-safe
import { validateDomain } from "./security.js";

const AI_BOTS = [
  "GPTBot", "ChatGPT-User", "OAI-SearchBot",
  "ClaudeBot", "Claude-Web", "PerplexityBot",
  "Google-Extended", "CCBot", "Bytespider",
  "Applebot-Extended", "Meta-ExternalAgent",
  "Amazonbot", "MistralAI-User", "Diffbot", "DuckAssistBot"
];

const DEFAULT_HEADERS = {
  "User-Agent": "TrustGlyphBot/0.2 (+https://trustglyph-scan.pages.dev/bot)",
  "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9,fr;q=0.8"
};

async function fetchWithTimeout(url, options = {}, ms = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, {
      ...options,
      headers: { ...DEFAULT_HEADERS, ...(options.headers || {}) },
      signal: ctrl.signal,
      redirect: "follow"
    });
  } finally {
    clearTimeout(timer);
  }
}

async function safeText(res, maxBytes = 512 * 1024) {
  if (!res || !res.ok) return "";
  const len = parseInt(res.headers.get("content-length") || "0", 10);
  if (len > maxBytes) return "";
  const txt = await res.text();
  return txt.length > maxBytes ? txt.slice(0, maxBytes) : txt;
}

function extractDnsTxt(dnsJson) {
  const out = [];
  const answers = (dnsJson && dnsJson.Answer) || [];
  for (const ans of answers) {
    if (ans && typeof ans.data === "string") out.push(ans.data.replace(/^"|"$/g, ""));
  }
  return out;
}

async function lookupDnsTxt(domain) {
  const candidates = [`_trustglyph.${domain}`, domain];
  for (const name of candidates) {
    try {
      let res = await fetchWithTimeout(
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=TXT`,
        { headers: { accept: "application/dns-json" } },
        3000
      );
      if (!res.ok) {
        res = await fetchWithTimeout(
          `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=TXT`,
          {},
          3000
        );
      }
      if (res.ok) {
        const json = await res.json();
        const records = extractDnsTxt(json);
        const match = records.find((r) => r.includes("trustglyph") || r.includes("v=TG2"));
        if (match) return { record: match, name };
      }
    } catch {}
  }
  return { record: null, name: null };
}

function parseRobots(robotsTxt) {
  const rules = {};
  AI_BOTS.forEach((b) => (rules[b] = "unspecified"));
  if (!robotsTxt) return { rules, explicitCount: 0, allowsTrustGlyph: false };

  const lines = robotsTxt.split(/\r?\n/);
  let currentAgents = [];
  let inRules = false;

  for (const raw of lines) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line) continue;
    const [k, ...rest] = line.split(":");
    const key = (k || "").trim().toLowerCase();
    const val = rest.join(":").trim();

    if (key === "user-agent") {
      if (inRules) { currentAgents = []; inRules = false; }
      currentAgents.push(val);
    } else if (key === "allow" || key === "disallow") {
      inRules = true;
      for (const ag of currentAgents) {
        const lowerAg = ag.toLowerCase();
        for (const bot of AI_BOTS) {
          if (lowerAg === bot.toLowerCase() || lowerAg === "*") {
            if (key === "disallow" && val) rules[bot] = "blocked";
            else if (key === "allow" && rules[bot] === "unspecified") rules[bot] = "allowed";
          }
        }
      }
    }
  }

  const explicitCount = AI_BOTS.filter((b) => rules[b] !== "unspecified").length;
  const allowsTrustGlyph = /trustglyph/i.test(robotsTxt);
  return { rules, explicitCount, allowsTrustGlyph };
}

function scoreToGrade(score) {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 30) return "D";
  return "F";
}

export async function runScan(rawDomain, env = {}) {
  const domain = validateDomain(rawDomain);
  if (!domain) throw new Error("Invalid domain");

  const base = `https://${domain}`;

  const [manifestRes, robotsRes, tdmRes, llmsRes, headRes, dnsRes] = await Promise.allSettled([
    fetchWithTimeout(`${base}/.well-known/trustglyph.json`, {}, 4000),
    fetchWithTimeout(`${base}/robots.txt`, {}, 4000),
    fetchWithTimeout(`${base}/.well-known/tdmrep.json`, {}, 4000),
    fetchWithTimeout(`${base}/llms.txt`, {}, 4000),
    fetchWithTimeout(base, { method: "GET" }, 4000),
    lookupDnsTxt(domain)
  ]);

  const manifestVal = manifestRes.status === "fulfilled" ? manifestRes.value : null;
  const robotsVal = robotsRes.status === "fulfilled" ? robotsRes.value : null;
  const tdmVal = tdmRes.status === "fulfilled" ? tdmRes.value : null;
  const llmsVal = llmsRes.status === "fulfilled" ? llmsRes.value : null;
  const headVal = headRes.status === "fulfilled" ? headRes.value : null;
  const dnsVal = dnsRes.status === "fulfilled" ? dnsRes.value : { record: null };

  let manifest = null;
  let manifestPresent = false;
  let manifestTier = null;
  let manifestValid = false;

  if (manifestVal && manifestVal.ok) {
    manifestPresent = true;
    try {
      manifest = JSON.parse(await safeText(manifestVal, 64 * 1024));
      manifestValid = !!(manifest && (manifest.protocol === "TrustGlyph" || manifest.version));
      manifestTier = manifest && manifest.tier ? manifest.tier : "T1";
    } catch { manifestValid = false; }
  }

  const robotsText = robotsVal ? await safeText(robotsVal, 128 * 1024) : "";
  const robotsPresent = !!(robotsVal && robotsVal.ok && robotsText.length > 0);
  const robotsBlocked = !!(robotsVal && [401, 403, 429].includes(robotsVal.status));
  const { rules: aiRules, explicitCount, allowsTrustGlyph } = parseRobots(robotsText);

  let tdmrepPresent = false;
  let llmsTxtPresent = false;
  try {
    if (tdmVal && tdmVal.ok) {
      const j = JSON.parse(await safeText(tdmVal, 64 * 1024));
      tdmrepPresent = !!(j && (j.version || j.tdm_reservation || j.policy));
    }
  } catch {}
  try {
    if (llmsVal && llmsVal.ok) {
      const t = await safeText(llmsVal, 64 * 1024);
      llmsTxtPresent = t.trim().length > 10;
    }
  } catch {}

  const httpStatus = headVal ? headVal.status : 0;
  const httpsReachable = !!headVal; // Toute réponse HTTP (y compris 403/401/429) = TLS + serveur joignable
  const wafBlocked = !!(headVal && [401, 403, 429].includes(headVal.status));

  const headers = headVal ? headVal.headers : new Headers();
  const headerChecks = {
    hsts: !!headers.get("strict-transport-security"),
    nosniff: (headers.get("x-content-type-options") || "").toLowerCase().includes("nosniff"),
    frame: !!(headers.get("x-frame-options") || (headers.get("content-security-policy") || "").includes("frame-ancestors")),
    referrer: !!headers.get("referrer-policy"),
    csp: !!headers.get("content-security-policy")
  };
  const securityHeadersCount = Object.values(headerChecks).filter(Boolean).length;
  const tdmHeader = !!(headers.get("tdm-reservation") || (headers.get("x-robots-tag") || "").toLowerCase().includes("noai") || headers.get("content-usage"));

  const dnsRecord = (dnsVal && dnsVal.record) || null;
  const dnsVerified = !!(dnsRecord && (manifestValid || dnsRecord.includes("trustglyph")));
  const article50Ready = !!(manifest && manifest.ai_policy && manifest.ai_policy.article50_disclosure);

  // --- 4 PILLARS ---
  // 1. Crawl AI control (35)
  let pCrawl = 0;
  if (robotsPresent) pCrawl += 10;
  if (explicitCount >= 3) pCrawl += 15;
  else if (explicitCount >= 1) pCrawl += 7;
  if (explicitCount >= 8) pCrawl += 10;
  if (!robotsPresent && (robotsBlocked || wafBlocked)) pCrawl += 8; // Protection WAF/anti-bot active

  // 2. EU & AI standards (25)
  let pStandards = 0;
  if (tdmrepPresent || tdmHeader) pStandards += 10;
  if (llmsTxtPresent || headers.get("x-robots-tag") || headers.get("content-usage")) pStandards += 10;
  if (article50Ready || (manifest && manifest.ai_policy)) pStandards += 5;

  // 3. Transport security (15)
  let pSecurity = 0;
  if (httpsReachable) pSecurity += 5;
  pSecurity += Math.min(10, Math.round(securityHeadersCount * 2.5));

  // 4. Identity & signature (25)
  let pIdentity = 0;
  if (manifestValid) pIdentity += 10;
  if (dnsVerified) pIdentity += 15;

  const score = Math.max(0, Math.min(100, Math.round(pCrawl + pStandards + pSecurity + pIdentity)));
  const grade = scoreToGrade(score);

  const enterpriseVerified = !!(manifest && manifest.enterprise_verified === true);
  let tier = "T0";
  if (manifestValid && dnsVerified && enterpriseVerified) tier = "T3";
  else if (manifestValid && dnsVerified) tier = "T2";
  else if (manifestValid) tier = "T1";

  const blockedCount = Object.values(aiRules).filter((v) => v === "blocked").length;
  const allowedCount = Object.values(aiRules).filter((v) => v === "allowed").length;

  let verdict = `${domain} does not declare any machine-readable AI policy yet.`;
  if (wafBlocked && !robotsPresent) {
    verdict = `${domain} protects its content with WAF / anti-bot (HTTP ${httpStatus}) — grade ${grade}.`;
  } else if (blockedCount >= 3) {
    verdict = `${domain} blocks ${blockedCount}/15 tracked AI bots and has grade ${grade}.`;
  } else if (allowedCount >= 3) {
    verdict = `${domain} allows ${allowedCount}/15 AI bots to crawl content (grade ${grade}).`;
  }

  const scannedAt = new Date().toISOString();

  const report = {
    domain,
    score,
    grade,
    tier,
    verdict,
    http_status: httpStatus,
    waf_blocked: wafBlocked,
    manifest_present: manifestPresent,
    manifest_valid: manifestValid,
    manifest_tier: manifestTier,
    enterprise_verified: enterpriseVerified,
    dns_verified: dnsVerified,
    dns_record: dnsRecord,
    article50_ready: article50Ready,
    tdmrep_present: tdmrepPresent,
    llms_txt_present: llmsTxtPresent,
    csp_hint: headerChecks.csp,
    https_reachable: httpsReachable,
    security_headers_count: securityHeadersCount,
    security_headers: headerChecks,
    ai_rules: aiRules,
    robots_present: robotsPresent,
    robots_blocked: robotsBlocked,
    allows_trustglyph: allowsTrustGlyph,
    blocked_bots_count: blockedCount,
    allowed_bots_count: allowedCount,
    signals: {
      manifest: manifestValid ? 10 : 0,
      dns: dnsVerified ? 15 : 0,
      robots: pCrawl,
      security: pSecurity,
      article50: pStandards,
      identity: pIdentity
    },
    pillars: {
      crawl_ai_control: pCrawl,
      eu_ai_standards: pStandards,
      transport_security: pSecurity,
      identity_signature: pIdentity
    },
    scanned_at: scannedAt
  };

  if (env && env.DB) {
    try {
      await env.DB.prepare(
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

      await env.DB.prepare(
        `INSERT INTO scans (domain, score, tier, manifest_present, dns_verified, article50_ready, ai_rules_json, report_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(domain) DO UPDATE SET
           score = excluded.score,
           tier = excluded.tier,
           manifest_present = excluded.manifest_present,
           dns_verified = excluded.dns_verified,
           article50_ready = excluded.article50_ready,
           ai_rules_json = excluded.ai_rules_json,
           report_json = excluded.report_json,
           updated_at = excluded.updated_at`
      )
        .bind(
          domain, score, tier,
          manifestPresent ? 1 : 0, dnsVerified ? 1 : 0, article50Ready ? 1 : 0,
          JSON.stringify(aiRules), JSON.stringify(report), scannedAt
        )
        .run();
    } catch (e) {
      console.error("[scanner] D1 persist error:", e && e.message ? e.message : e);
    }
  }

  return report;
}
