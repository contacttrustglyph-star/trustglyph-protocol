(() => {
  "use strict";

  const AI_BOTS = [
    "GPTBot", "ChatGPT-User", "ClaudeBot", "Claude-Web",
    "PerplexityBot", "Google-Extended", "CCBot", "Bytespider",
    "Applebot-Extended", "Meta-ExternalAgent"
  ];

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  /* ---------- Mobile Menu ---------- */
  const menu = $("#mobileMenu");
  const burger = $("#burgerBtn");
  const closeBtn = $("#closeMenuBtn");
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    if (burger) burger.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }
  burger?.addEventListener("click", () => setMenu(true));
  closeBtn?.addEventListener("click", () => setMenu(false));
  $$("[data-close]").forEach(el => el.addEventListener("click", () => setMenu(false)));

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$(".reveal").forEach(el => io.observe(el));
  } else {
    $$(".reveal").forEach(el => el.classList.add("in"));
  }

  /* ---------- Spotlight Scan ---------- */
  const scanForm = $("#scanForm");
  const domainInput = $("#domainInput");
  const scanPreview = $("#scanPreview");
  const scanError = $("#scanError");
  const scanSubmit = $("#scanSubmit");

  function cleanDomain(v) {
    return String(v || "").trim().toLowerCase()
      .replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/:\d+$/, "");
  }

  function renderScanResult(data) {
    const isT2 = data.tier === "T2" || data.tier === "T3";
    const badgeColor = isT2 ? "#00D4AA" : "#9BA8BB";
    const botsRows = Object.entries(data.ai_rules || {}).map(([bot, status]) => {
      const cls = status === "blocked" ? "status-blocked" : status === "allowed" ? "status-allowed" : "status-unspecified";
      return `<tr><td>${escapeHtml(bot)}</td><td><span class="status-pill ${cls}">${escapeHtml(status)}</span></td></tr>`;
    }).join("");

    scanPreview.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;margin-bottom:1rem">
        <div>
          <span class="eyebrow" style="margin-bottom:.5rem">Scan result</span>
          <h3 style="margin:0;font-size:1.4rem">${escapeHtml(data.domain)}</h3>
          <div style="margin-top:.5rem;display:flex;gap:.5rem;flex-wrap:wrap">
            <span class="indicator-pill">Tier ${escapeHtml(data.tier)}</span>
            <span class="indicator-pill">Manifest ${data.manifest_present ? "✅" : "❌"}</span>
            <span class="indicator-pill">DNS ${data.dns_verified ? "✅" : "❌"}</span>
            <span class="indicator-pill">Article 50 ${data.article50_ready ? "✅" : "⚠️"}</span>
          </div>
        </div>
        <div style="text-align:right">
          <div style="font-size:2.6rem;font-weight:800;letter-spacing:-.04em;line-height:1;color:${badgeColor}">${data.score}<span style="font-size:1rem;color:var(--text-muted)">/100</span></div>
          <img src="/badge.svg?domain=${encodeURIComponent(data.domain)}&tier=${encodeURIComponent(data.tier)}&score=${encodeURIComponent(data.score)}" alt="TrustGlyph badge" width="220" height="32" style="margin-top:.5rem" />
        </div>
      </div>
      <div class="code-shell" style="margin-bottom:1rem">
        <div class="code-bar"><span>AI crawler rules (robots.txt)</span></div>
        <div style="padding:.75rem 1rem"><table class="data-table"><thead><tr><th>Bot</th><th>Status</th></tr></thead><tbody>${botsRows}</tbody></table></div>
      </div>
      <div style="display:flex;gap:.65rem;flex-wrap:wrap">
        <a class="btn btn-primary btn-sm" href="/scan/${encodeURIComponent(data.domain)}">View full public report →</a>
        <a class="btn btn-ghost btn-sm" href="#tools">Fix your score</a>
      </div>`;
    scanPreview.classList.add("visible");
    scanPreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  let scanTimer = null;
  async function runScan(domainRaw) {
    const domain = cleanDomain(domainRaw);
    scanError.classList.remove("visible");
    if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
      scanError.textContent = "Please enter a valid domain, e.g. example.com";
      scanError.classList.add("visible");
      return;
    }
    scanSubmit.disabled = true;
    scanSubmit.textContent = "Scanning…";
    try {
      const res = await fetch(`/api/scan?domain=${encodeURIComponent(domain)}`);
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Scan failed");
      renderScanResult(data);
    } catch (err) {
      scanError.textContent = "Scan error: " + err.message;
      scanError.classList.add("visible");
    } finally {
      scanSubmit.disabled = false;
      scanSubmit.textContent = "Scan Domain Free";
    }
  }

  scanForm?.addEventListener("submit", e => {
    e.preventDefault();
    clearTimeout(scanTimer);
    scanTimer = setTimeout(() => runScan(domainInput.value), 150);
  });
  $$(".chip-btn[data-domain]").forEach(btn => {
    btn.addEventListener("click", () => {
      domainInput.value = btn.dataset.domain;
      runScan(btn.dataset.domain);
    });
  });

  /* ---------- robots.txt Generator ---------- */
  const botToggles = $("#botToggles");
  const robotsOut = $("#robotsOut");
  const state = {};
  AI_BOTS.forEach(b => state[b] = true);

  function renderBotToggles() {
    if (!botToggles) return;
    botToggles.innerHTML = AI_BOTS.map(bot => `
      <div class="toggle-pill" data-bot="${bot}" data-blocked="${state[bot]}" role="button" tabindex="0" aria-pressed="${state[bot]}">
        <span>${bot}</span>
        <span class="status-tag ${state[bot] ? "tag-blocked" : "tag-allowed"}">${state[bot] ? "Block" : "Allow"}</span>
      </div>`).join("");
  }

  function updateRobots() {
    if (!robotsOut) return;
    const lines = AI_BOTS.map(bot => {
      const status = state[bot] ? "Disallow: /" : "Allow: /";
      return `User-agent: ${bot}\n${status}`;
    }).join("\n\n");
    robotsOut.textContent = lines;
  }

  botToggles?.addEventListener("click", e => {
    const pill = e.target.closest(".toggle-pill");
    if (!pill) return;
    const bot = pill.dataset.bot;
    state[bot] = !state[bot];
    renderBotToggles();
    updateRobots();
  });

  $$(".chip-btn[data-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.preset;
      AI_BOTS.forEach(b => {
        if (mode === "block-all") state[b] = true;
        else if (mode === "allow-all") state[b] = false;
        else if (mode === "training-only") state[b] = ["GPTBot","ClaudeBot","Google-Extended","CCBot","Bytespider","Applebot-Extended","Meta-ExternalAgent"].includes(b);
      });
      renderBotToggles();
      updateRobots();
    });
  });

  renderBotToggles();
  updateRobots();

  /* ---------- Manifest Generator ---------- */
  const mDomain = $("#mDomain");
  const mTrain = $("#mTrain");
  const mInfer = $("#mInfer");
  const mArt50 = $("#mArt50");
  const manifestOut = $("#manifestOut");

  function updateManifest() {
    if (!manifestOut) return;
    const domain = cleanDomain(mDomain?.value) || "example.com";
    const manifest = {
      protocol: "TrustGlyph",
      version: "0.1",
      domain,
      tier: "T1",
      enterprise_verified: false,
      ai_policy: {
        training_allowed: !!mTrain?.checked,
        inference_allowed: !!mInfer?.checked,
        article50_disclosure: !!mArt50?.checked
      },
      content_provenance: {
        human_authored: !mArt50?.checked,
        ai_generated: !!mArt50?.checked,
        ai_assisted: !!mArt50?.checked
      },
      verification: {
        dns_txt_record: `trustglyph-verification=<ED25519_PUBLIC_KEY>`,
        manifest_url: `https://${domain}/.well-known/trustglyph.json`,
        signature_algorithm: "Ed25519"
      }
    };
    manifestOut.textContent = JSON.stringify(manifest, null, 2);
  }
  [mDomain, mTrain, mInfer, mArt50].forEach(el => el?.addEventListener("input", updateManifest));
  updateManifest();

  /* ---------- Badge Live Preview ---------- */
  const bDomain = $("#bDomain");
  const bScore = $("#bScore");
  const badgePreview = $("#badgePreview");
  const badgeEmbed = $("#badgeEmbed");
  const badgeTierLabel = $("#badgeTierLabel");

  function updateBadge() {
    if (!badgePreview) return;
    const domain = cleanDomain(bDomain?.value) || "example.com";
    const score = Math.max(0, Math.min(100, parseInt(bScore?.value || "92", 10)));
    const tier = score >= 80 ? "T2" : score >= 40 ? "T1" : "T0";
    const url = `/badge.svg?domain=${encodeURIComponent(domain)}&tier=${tier}&score=${score}`;
    badgePreview.src = url;
    if (badgeTierLabel) {
      badgeTierLabel.textContent = `${tier} · ${tier === "T2" ? "Verified" : tier === "T1" ? "Self-declared" : "Unverified"}`;
      badgeTierLabel.className = "status-tag " + (tier === "T2" ? "tag-blocked" : tier === "T1" ? "tag-allowed" : "tag-unspecified");
    }
    if (badgeEmbed) {
      badgeEmbed.textContent = `<img src="https://trustglyph-scan.pages.dev/badge.svg?domain=${domain}&tier=${tier}&score=${score}" alt="Verified by TrustGlyph" />`;
    }
  }
  [bDomain, bScore].forEach(el => el?.addEventListener("input", updateBadge));
  updateBadge();

  /* ---------- Copy Buttons ---------- */
  $$(".copy-btn").forEach(btn => {
    btn.addEventListener("click", async () => {
      const target = document.getElementById(btn.dataset.copy);
      if (!target) return;
      const text = target.textContent;
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "Copied ✓";
        setTimeout(() => { btn.textContent = prev; }, 1500);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(target);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  });

  /* ---------- Checkout Links ---------- */
  $$("[data-checkout]").forEach(a => {
    const key = a.dataset.checkout;
    if (CHECKOUT_LINKS[key] && CHECKOUT_LINKS[key] !== "#") {
      a.href = CHECKOUT_LINKS[key];
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", e => {
        e.preventDefault();
        $("#leadEmail")?.focus();
        $("#leadForm")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  });

  /* ---------- Lead Form ---------- */
  const leadForm = $("#leadForm");
  const leadFeedback = $("#leadFeedback");
  leadForm?.addEventListener("submit", async e => {
    e.preventDefault();
    const email = $("#leadEmail")?.value.trim();
    const plan = $("#leadPlan")?.value || "pro";
    const domain = cleanDomain($("#leadDomain")?.value);
    if (!email || !email.includes("@")) {
      leadFeedback.className = "lead-feedback error";
      leadFeedback.textContent = "Please enter a valid email.";
      return;
    }
    leadFeedback.className = "lead-feedback";
    leadFeedback.textContent = "";
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, plan, domain })
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error || "Request failed");
      leadFeedback.className = "lead-feedback success";
      leadFeedback.textContent = data.message || "You're on the list. We'll be in touch.";
      leadForm.reset();
    } catch (err) {
      leadFeedback.className = "lead-feedback error";
      leadFeedback.textContent = "Error: " + err.message;
    }
  });
})();

/* --- TrustGlyph Production Waitlist CTA (v1.0.2) --- */
(function () {
  if (typeof window === 'undefined') return;
  if (!window.location.pathname.startsWith('/scan/')) return;
  if (document.getElementById('tg-waitlist-box')) return;

  const domain = decodeURIComponent(window.location.pathname.split('/')[2] || '');
  const box = document.createElement('section');
  box.id = 'tg-waitlist-box';
  box.style.cssText = 'max-width:860px;margin:32px auto;padding:24px;border-radius:16px;background:rgba(11,31,58,.88);border:1px solid rgba(0,212,170,.35);color:#F5F7FA;font-family:system-ui,sans-serif;';
  box.innerHTML = `
    <h3 style="margin:0 0 8px;font-size:1.25rem;">Passer en Pro (vérification DNS T2 séparée)</h3>
    <p style="margin:0 0 16px;color:#9BA8BB;font-size:.95rem;">Le paiement ouvre très disponible. Réservez votre vérification DNS + badge <strong>Verified by TrustGlyph</strong> pour <strong>${domain}</strong>.</p>
    <form id="tg-waitlist-form" style="display:flex;gap:10px;flex-wrap:wrap;">
      <input id="tg-waitlist-email" type="email" required placeholder="vous@entreprise.com" style="flex:1;min-width:220px;padding:12px 14px;border-radius:10px;border:1px solid #1e3a5f;background:#050814;color:#F5F7FA;"/>
      <button type="submit" style="padding:12px 18px;border-radius:10px;border:0;background:linear-gradient(90deg,#00D4AA,#3BE8FF);color:#050814;font-weight:700;cursor:pointer;">Réserver ma place Pro</button>
    </form>
    <p id="tg-waitlist-msg" style="margin:12px 0 0;font-size:.9rem;color:#00D4AA;display:none;"></p>
  `;
  document.body.appendChild(box);

  const form = box.querySelector('#tg-waitlist-form');
  const msg = box.querySelector('#tg-waitlist-msg');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = box.querySelector('#tg-waitlist-email').value.trim();
    if (!email) return;
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, plan: 'pro', domain })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Erreur serveur');
      form.style.display = 'none';
      msg.textContent = '✅ Place réservée ! Vous serez contacté en priorité dès l’ouverture du paiement.';
      msg.style.display = 'block';
    } catch (err) {
      msg.style.color = '#ff6b6b';
      msg.textContent = 'Erreur : ' + err.message;
      msg.style.display = 'block';
    }
  });
})();

/* TrustGlyph v1.0 links */
window.TG_LINKS = Object.assign(window.TG_LINKS || {}, { pricing: "/pricing", report: "/reports/state-of-ai-2026", leaderboard: "/leaderboard" });

/* ===== TrustGlyph CHECKOUT_LINKS (à remplir après création Polar) ===== */
window.CHECKOUT_LINKS = window.CHECKOUT_LINKS || {
  pro: "#",
  business: "#",
  enterprise: "#"
};

window.TG_goToCheckout = function(plan) {
  var url = (window.CHECKOUT_LINKS && window.CHECKOUT_LINKS[plan]) || "#";
  if (!url || url === "#") {
    window.location.href = "/pricing?plan=" + encodeURIComponent(plan);
    return;
  }
  window.location.href = url;
};
