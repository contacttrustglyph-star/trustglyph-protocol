export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/scan" && request.method === "POST") {
      try {
        const { domain } = await request.json();
        if (!domain) return Response.json({ error: "domain required" }, { status: 400 });

        const target = domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
        let robots = "";
        let manifest = null;
        let status = "unknown";

        try {
          const r = await fetch(`https://${target}/robots.txt`, { cf: { cacheTtl: 300 } });
          if (r.ok) robots = await r.text();
        } catch (_) {}

        try {
          const m = await fetch(`https://${target}/.well-known/trustglyph.json`, { cf: { cacheTtl: 300 } });
          if (m.ok) manifest = await m.json();
        } catch (_) {}

        const aiBots = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "CCBot"];
        const rules = {};
        for (const bot of aiBots) {
          rules[bot] = robots.includes(`User-agent: ${bot}`)
            ? (robots.includes(`Disallow: /`) ? "blocked" : "allowed")
            : "unspecified";
        }

        const score = Math.min(
          100,
          (manifest ? 50 : 0) +
          (Object.values(rules).every(v => v === "blocked") ? 30 : 10) +
          (robots ? 10 : 0)
        );

        const record = {
          domain: target,
          score,
          tier: manifest?.tier || "T0",
          ai_rules: rules,
          manifest_present: !!manifest,
          scanned_at: new Date().toISOString()
        };

        if (env.DB) {
          await env.DB.prepare(
            "CREATE TABLE IF NOT EXISTS scans (id INTEGER PRIMARY KEY AUTOINCREMENT, domain TEXT, score INTEGER, tier TEXT, scanned_at TEXT)"
          ).run();
          await env.DB.prepare(
            "INSERT INTO scans (domain, score, tier, scanned_at) VALUES (?, ?, ?, ?)"
          ).bind(record.domain, record.score, record.tier, record.scanned_at).run();
        }

        return Response.json(record);
      } catch (e) {
        return Response.json({ error: e.message }, { status: 500 });
      }
    }

    if (url.pathname === "/badge.svg") {
      const domain = url.searchParams.get("domain") || "example.com";
      const verified = url.searchParams.get("verified") === "1";
      const color = verified ? "#00D4AA" : "#8FA8C8";
      const label = verified ? "Verified by TrustGlyph" : "TrustGlyph T1";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="32" role="img" aria-label="${label}"><rect width="220" height="32" rx="6" fill="#0B1F3A"/><circle cx="18" cy="16" r="6" fill="${color}"/><text x="32" y="21" font-family="system-ui,sans-serif" font-size="12" fill="#fff">${label}</text></svg>`;
      return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=3600" } });
    }

    return new Response("TrustGlyph API v0.1 — POST /api/scan", { status: 200 });
  }
};
