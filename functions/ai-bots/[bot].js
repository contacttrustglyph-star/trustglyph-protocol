const BOTS = {
  gptbot: { name: "GPTBot", owner: "OpenAI", use: "Training & crawling for ChatGPT" },
  claudebot: { name: "ClaudeBot", owner: "Anthropic", use: "Training for Claude models" },
  perplexitybot: { name: "PerplexityBot", owner: "Perplexity AI", use: "Search index for Perplexity" },
  "google-extended": { name: "Google-Extended", owner: "Google", use: "Gemini / AI training control" },
  ccbot: { name: "CCBot", owner: "Common Crawl", use: "Open dataset for AI trainers" },
  bytespider: { name: "Bytespider", owner: "ByteDance", use: "AI training / scraping" },
  "applebot-extended": { name: "Applebot-Extended", owner: "Apple", use: "Apple Intelligence training" }
};
export async function onRequestGet(context) {
  const key = String(context.params.bot || "").toLowerCase();
  const bot = BOTS[key];
  if (!bot) return new Response("Bot not found", { status: 404 });
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${bot.name} robots.txt — Block or Allow ${bot.name} | TrustGlyph</title><meta name="description" content="How to block or allow ${bot.name} (${bot.owner}) in robots.txt. Scan your domain free."><style>body{font-family:system-ui;background:#0B1F3A;color:#fff;margin:0;padding:2rem}.wrap{max-width:760px;margin:0 auto}a{color:#00D4AA}h1{color:#00D4AA}pre{background:#081529;padding:1rem;border-radius:8px;color:#a8ffea}</style></head><body><div class="wrap"><p><a href="/">← TrustGlyph</a></p><h1>${bot.name}</h1><p><strong>Owner:</strong> ${bot.owner} · <strong>Usage:</strong> ${bot.use}</p><h2>Block</h2><pre>User-agent: ${bot.name}\nDisallow: /</pre><h2>Allow</h2><pre>User-agent: ${bot.name}\nAllow: /</pre><p><a href="/">Check your domain free →</a></p></div></body></html>`;
  return new Response(html, { headers: { "content-type": "text/html;charset=UTF-8" } });
}
