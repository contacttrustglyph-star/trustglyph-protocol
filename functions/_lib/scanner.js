const AI_BOTS = ["GPTBot","ChatGPT-User","ClaudeBot","Claude-Web","PerplexityBot","Google-Extended","CCBot","Bytespider","Applebot-Extended","Meta-ExternalAgent"];

function cleanDomain(input) {
  if (!input) return null;
  let d = String(input).trim().toLowerCase();
  d = d.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) return null;
  return d;
}

async function fetchWithTimeout(url, options = {}, ms = 4500) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...options, signal: c.signal }); }
  catch { return null; }
  finally { clearTimeout(t); }
}

export function parseRobots(robotsText) {
  const result = {};
  for (const bot of AI_BOTS) {
    if (!robotsText) { result[bot] = "unspecified"; continue; }
    const esc = bot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = robotsText.match(new RegExp(`User-agent:\\s*${esc}[\\s\\S]*?(?=\\nUser-agent:|$)`, "i"));
    if (!match) { result[bot] = "unspecified"; continue; }
    result[bot] = /Disallow:\s*\/\s*(\n|$)/i.test(match[0]) ? "blocked" : "allowed";
  }
  return result;
}

export async function runScan(rawDomain, env) {
  const domain = cleanDomain(rawDomain);
  if (!domain) throw new Error("Invalid domain format. Use e.g. example.com");

  const [robotsRes, manifestRes, homeRes, dnsRes] = await Promise.all([
    fetchWithTimeout(`https://${domain}/robots.txt`),
    fetchWithTimeout(`https://${domain}/.well-known/trustglyph.json`),
    fetchWithTimeout(`https://${domain}/`),
    fetchWithTimeout(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=TXT`, { headers: { accept: "application/dns-json" } })
  ]);

  const robotsText = robotsRes && robotsRes.ok ? await robotsRes.text() : "";
  const aiRules = parseRobots(robotsText);

  let manifest = null, manifestValid = false;
  if (manifestRes && manifestRes.ok) {
    try { manifest = await manifestRes.json(); manifestValid = manifest && manifest.protocol === "TrustGlyph"; } catch {}
  }

  let dnsVerified = false, dnsRecordValue = null;
  if (dnsRes && dnsRes.ok) {
    try {
      const j = await dnsRes.json();
      for (const ans of (j.Answer || [])) {
        const txt = String(ans.data || "").replace(/^"|"$/g, "");
        if (txt.includes("trustglyph-verification=")) { dnsVerified = true; dnsRecordValue = txt; }
      }
    } catch {}
  }

  let article50Ready = false, c2paHint = false;
  if (homeRes && homeRes.ok) {
    const html = (await homeRes.text()).slice(0, 150000);
    c2paHint = Boolean(homeRes.headers.get("c2pa") || homeRes.headers.get("x-c2pa")) || /c2pa|content-credentials/i.test(html);
    article50Ready = /ai-generated|ai-disclosure|article-50|article50/i.test(html) || Boolean(manifest?.ai_policy?.article50_disclosure);
  } else if (manifest?.ai_policy?.article50_disclosure) {
    article50Ready = true;
  }

  const configuredBots = Object.values(aiRules).filter(v => v !== "unspecified").length;
  let score = (manifestValid ? 40 : 0) + (dnsVerified ? 25 : 0) + (article50Ready ? 20 : 0) + (configuredBots > 0 ? 15 : 0);
  score = Math.min(100, score);

  let tier = "T0";
  if (manifestValid && dnsVerified) tier = "T2";
  else if (manifestValid || article50Ready) tier = "T1";

  const report = { domain, score, tier, manifest_present: manifestValid, manifest_tier: manifest?.tier || null, dns_verified: dnsVerified, dns_record: dnsRecordValue, article50_ready: article50Ready, c2pa_hint: c2paHint, ai_rules: aiRules, robots_present: Boolean(robotsText), scanned_at: new Date().toISOString() };

  if (env && env.DB) {
    try {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS scans (domain TEXT PRIMARY KEY, score INTEGER, tier TEXT, manifest_present INTEGER, dns_verified INTEGER, article50_ready INTEGER, ai_rules_json TEXT, report_json TEXT, updated_at TEXT)`).run();
      await env.DB.prepare(`INSERT INTO scans (domain, score, tier, manifest_present, dns_verified, article50_ready, ai_rules_json, report_json, updated_at) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(domain) DO UPDATE SET score=excluded.score, tier=excluded.tier, manifest_present=excluded.manifest_present, dns_verified=excluded.dns_verified, article50_ready=excluded.article50_ready, ai_rules_json=excluded.ai_rules_json, report_json=excluded.report_json, updated_at=excluded.updated_at`)
        .bind(report.domain, report.score, report.tier, report.manifest_present ? 1 : 0, report.dns_verified ? 1 : 0, report.article50_ready ? 1 : 0, JSON.stringify(report.ai_rules), JSON.stringify(report), report.scanned_at).run();
    } catch (e) { console.error("D1:", e.message); }
  }
  return report;
}
