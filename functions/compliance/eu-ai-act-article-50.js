export async function onRequestGet(context) {
  const origin = new URL(context.request.url).origin;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>EU AI Act Article 50 Compliance Checker — Machine-Readable AI Disclosure (August 2026)</title>
<meta name="description" content="EU AI Act Article 50 requires machine-readable marking of AI-generated content from August 2026. Scan your domain free with TrustGlyph and generate your manifest + robots.txt.">
<link rel="canonical" href="${origin}/compliance/eu-ai-act-article-50">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"Article","headline":"EU AI Act Article 50 Compliance Checker","description":"Machine-readable AI disclosure requirements and how to comply with TrustGlyph.","url":"${origin}/compliance/eu-ai-act-article-50"}
</script>
</head>
<body>
<header class="site-header">
  <div class="container nav-inner">
    <a class="brand" href="/"><img src="/favicon.svg" alt="" width="28" height="28" /><span>TrustGlyph</span></a>
    <a href="/#scan" class="btn btn-primary btn-sm">Scan Free</a>
  </div>
</header>
<main class="section" style="padding-top:2.5rem">
  <div class="container" style="max-width:820px">
    <span class="eyebrow"><span class="pulse-dot"></span> Applicable August 2, 2026</span>
    <h1 style="font-size:clamp(1.9rem,4.4vw,3rem)">EU AI Act — <span class="gradient-text">Article 50</span> Compliance</h1>
    <p class="lead">Article 50 imposes transparency obligations on providers and deployers of AI systems: AI-generated or AI-assisted content must be marked in a machine-readable format, with clear disclosure to users and downstream systems.</p>

    <div class="glass-card card-pad" style="margin:2rem 0">
      <h2 style="font-size:1.4rem">Compliance checklist</h2>
      <ul class="checklist" id="checklist">
        <li><input type="checkbox" id="c1"><label for="c1">Publish <code>/.well-known/trustglyph.json</code> with <code>article50_disclosure: true</code></label></li>
        <li><input type="checkbox" id="c2"><label for="c2">Declare AI crawler rules in <code>robots.txt</code> (GPTBot, ClaudeBot, PerplexityBot, Google-Extended)</label></li>
        <li><input type="checkbox" id="c3"><label for="c3">Add DNS TXT anchor <code>trustglyph-verification=…</code> (or <code>_trustglyph</code>)</label></li>
        <li><input type="checkbox" id="c4"><label for="c4">Enable HTTPS + security headers (nosniff, X-Frame-Options, HSTS)</label></li>
        <li><input type="checkbox" id="c5"><label for="c5">Display the Verified by TrustGlyph badge on your site</label></li>
      </ul>
      <p class="lead" style="font-size:.88rem">Progress is saved locally in your browser.</p>
    </div>

    <div class="glass-card compliance-banner" style="margin:2rem 0">
      <h2 style="font-size:1.4rem">3 steps to comply with TrustGlyph</h2>
      <ol style="color:var(--text-secondary);line-height:1.8">
        <li>Publish the manifest at <code>/.well-known/trustglyph.json</code>.</li>
        <li>Add explicit AI bot rules in <code>robots.txt</code>.</li>
        <li>Anchor the domain via DNS TXT to reach Tier T2 and unlock exportable compliance reports on Business.</li>
      </ol>
      <a href="/#scan" class="btn btn-primary">Scan your domain now →</a>
    </div>
  </div>
</main>
<footer class="site-footer">
  <div class="container footer-bottom" style="border:0;margin:0;padding:0">
    <span>© 2026 TrustGlyph · MIT Protocol</span>
    <a href="/sitemap.xml">Sitemap</a> · <a href="/docs">Docs</a> · <a href="/security">Security</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/contact">Contact</a>
  </div>
</footer>
<script>
(function(){
  const key = "trustglyph_art50_checklist";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || "{}"); } catch {}
  document.querySelectorAll("#checklist input").forEach(inp => {
    if (saved[inp.id]) inp.checked = true;
    inp.addEventListener("change", () => {
      saved[inp.id] = inp.checked;
      try { localStorage.setItem(key, JSON.stringify(saved)); } catch {}
    });
  });
})();
</script>
</body>
</html>`;
  return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
}
