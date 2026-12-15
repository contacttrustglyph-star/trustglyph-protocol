const BOTS = ["GPTBot","ChatGPT-User","ClaudeBot","Claude-Web","PerplexityBot","Google-Extended","CCBot","Bytespider","Applebot-Extended","Meta-ExternalAgent"];
function initBots() {
  const c = document.getElementById("botChecks");
  if (!c) return;
  c.innerHTML = BOTS.map(b => `<label><input type="checkbox" data-bot="${b}" checked> ${b}</label>`).join("");
}
initBots();
async function scanDomain() {
  const domain = document.getElementById("domain").value.trim();
  const resultEl = document.getElementById("result");
  if (!domain) return;
  resultEl.innerHTML = "Scanning...";
  try {
    const res = await fetch("/api/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain }) });
    const data = await res.json();
    if (data.error) { resultEl.innerHTML = `<p style="color:#ff8080">${data.error}</p>`; return; }
    resultEl.innerHTML = `<div style="margin-top:1rem"><div class="score-big">${data.score}/100</div><p><strong>Tier ${data.tier}</strong> · Manifest: ${data.manifest_present ? "✅" : "❌"} · DNS: ${data.dns_verified ? "✅" : "❌"} · Article 50: ${data.article50_ready ? "✅" : "⚠️"}</p><img src="/badge.svg?domain=${data.domain}&tier=${data.tier}&score=${data.score}" alt="badge"><p><a href="/scan/${data.domain}">View full public report →</a></p></div>`;
  } catch (e) { resultEl.innerHTML = `<p style="color:#ff8080">Error: ${e.message}</p>`; }
}
function generateRobots() {
  const checked = [...document.querySelectorAll("#botChecks input:checked")].map(i => i.dataset.bot);
  document.getElementById("robotsOut").textContent = checked.map(b => `User-agent: ${b}\nDisallow: /`).join("\n\n") || "# Aucun bot sélectionné";
}
function generateManifest() {
  const domain = document.getElementById("mDomain").value.trim() || "example.com";
  const train = document.getElementById("mTrain").checked;
  const infer = document.getElementById("mInfer").checked;
  const art50 = document.getElementById("mArt50").checked;
  const manifest = { protocol: "TrustGlyph", version: "0.1", domain, tier: "T1", ai_policy: { training_allowed: train, inference_allowed: infer, article50_disclosure: art50 }, content_provenance: { human_authored: !art50, ai_generated: art50, ai_assisted: art50 }, verification: { dns_txt_record: "trustglyph-verification=<ED25519_PUBLIC_KEY>", manifest_url: `https://${domain}/.well-known/trustglyph.json` } };
  document.getElementById("manifestOut").textContent = JSON.stringify(manifest, null, 2);
}
async function joinWaitlist() {
  const email = document.getElementById("leadEmail").value.trim();
  const plan = document.getElementById("leadPlan").value;
  const msg = document.getElementById("leadMsg");
  if (!email) { msg.textContent = "Please enter your email."; return; }
  const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, plan }) });
  const data = await res.json();
  msg.textContent = data.message || data.error || "Done";
}
