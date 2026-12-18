function escXml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export async function onRequestGet(context) {
  const origin = new URL(context.request.url).origin;
  const urls = [];

  const staticPaths = [
    "/", "/docs", "/security", "/terms", "/privacy", "/contact",
    "/tools/generator", "/leaderboard", "/status", "/pricing", "/reports/state-of-ai-2026", "/compliance/eu-ai-act-article-50"
  ];
  staticPaths.forEach((p) => urls.push({ loc: `${origin}${p}`, priority: "0.9" }));

  const bots = ["gptbot", "claudebot", "perplexitybot", "google-extended", "ccbot", "bytespider", "applebot-extended", "meta-externalagent"];
  bots.forEach((b) => urls.push({ loc: `${origin}/ai-bots/${b}`, priority: "0.8" }));

  if (context.env && context.env.DB) {
    try {
      const res = await context.env.DB.prepare(
        "SELECT domain FROM scans ORDER BY updated_at DESC LIMIT 1000"
      ).all();
      const rows = (res && res.results) || [];
      rows.forEach((r) => {
        if (r && r.domain) {
          urls.push({ loc: `${origin}/scan/${encodeURIComponent(r.domain)}`, priority: "0.7" });
        }
      });
    } catch {}
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escXml(u.loc)}</loc><changefreq>daily</changefreq><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
