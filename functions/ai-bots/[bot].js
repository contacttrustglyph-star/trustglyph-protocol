const BOTS = {
  gptbot: { name: "GPTBot", owner: "OpenAI", use: "Training & crawling for ChatGPT" },
  claudebot: { name: "ClaudeBot", owner: "Anthropic", use: "Training for Claude models" },
  perplexitybot: { name: "PerplexityBot", owner: "Perplexity AI", use: "Search index for Perplexity" },
  "google-extended": { name: "Google-Extended", owner: "Google", use: "Gemini / AI training control" },
  ccbot: { name: "CCBot", owner: "Common Crawl", use: "Open dataset used by AI trainers" },
  bytespider: { name: "Bytespider", owner: "ByteDance", use: "AI training / scraping" },
  "applebot-extended": { name: "Applebot-Extended", owner: "Apple", use: "Apple Intelligence training" },
  "meta-externalagent": { name: "Meta-ExternalAgent", owner: "Meta", use: "Meta AI crawling & training" }
};

export async function onRequestGet(context) {
  const key = String(context.params.bot || "").toLowerCase();
  const bot = BOTS[key];
  if (!bot) return new Response("Bot not found", { status: 404 });

  const origin = new URL(context.request.url).origin;
  const blockBlock = `User-agent: ${bot.name}\nDisallow: /`;
  const allowBlock = `User-agent: ${bot.name}\nAllow: /`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${bot.name} robots.txt — Block or Allow ${bot.name} (${bot.owner}) | TrustGlyph</title>
<meta name="description" content="How to block or allow ${bot.name} (${bot.owner}) in robots.txt. ${bot.use}. Scan your domain free with TrustGlyph.">
<link rel="canonical" href="${origin}/ai-bots/${key}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="stylesheet" href="/styles.css">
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
    <span class="eyebrow">AI crawler reference</span>
    <h1 style="font-size:clamp(1.8rem,4vw,2.8rem)">${bot.name} — robots.txt rules</h1>
    <p class="lead"><strong>Owner:</strong> ${bot.owner} · <strong>Usage:</strong> ${bot.use}</p>

    <div class="glass-card card-pad" style="margin:1.5rem 0">
      <h2 style="font-size:1.3rem">Block ${bot.name}</h2>
      <div class="code-shell"><div class="code-bar"><span>robots.txt</span></div><pre class="code-pre">${blockBlock}</pre></div>
    </div>

    <div class="glass-card card-pad" style="margin:1.5rem 0">
      <h2 style="font-size:1.3rem">Allow ${bot.name}</h2>
      <div class="code-shell"><div class="code-bar"><span>robots.txt</span></div><pre class="code-pre">${allowBlock}</pre></div>
    </div>

    <div class="glass-card card-pad" style="margin:1.5rem 0">
      <h2 style="font-size:1.3rem">Check your domain free</h2>
      <p class="lead" style="font-size:.95rem">Find out whether ${bot.name} and 9 other AI crawlers are blocked, allowed, or unspecified on your site — and get your TrustGlyph score.</p>
      <a href="/#scan" class="btn btn-primary" style="margin-top:1rem">Run free scan →</a>
    </div>
  </div>
</main>
<footer class="site-footer">
  <div class="container footer-bottom" style="border:0;margin:0;padding:0">
    <span>© 2026 TrustGlyph · MIT Protocol</span>
    <a href="/sitemap.xml">Sitemap</a> · <a href="/docs">Docs</a> · <a href="/security">Security</a> · <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/contact">Contact</a>
  </div>
</footer>
</body>
</html>`;

  return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
}
