export async function onRequestGet(context) {
  let scanned = [];
  if (context.env && context.env.DB) {
    try {
      const res = await context.env.DB.prepare("SELECT domain FROM scans ORDER BY updated_at DESC LIMIT 500").all();
      scanned = res.results || [];
    } catch {}
  }
  const bots = ["gptbot","claudebot","perplexitybot","google-extended","ccbot","bytespider","applebot-extended","meta-externalagent"];
  const base = "https://trustglyph-scan.pages.dev";
  const urls = [
    `${base}/`, `${base}/docs`, `${base}/security`, `${base}/terms`, `${base}/privacy`, `${base}/contact`,
    `${base}/compliance/eu-ai-act-article-50`,
    ...bots.map(b => `${base}/ai-bots/${b}`),
    ...scanned.map(s => `${base}/scan/${s.domain}`)
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>`;
  return new Response(xml, { headers: { "content-type": "application/xml" } });
}
