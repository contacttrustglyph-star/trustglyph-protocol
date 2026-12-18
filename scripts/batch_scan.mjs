// Usage: CRON_SECRET="..." node scripts/batch_scan.mjs
const BASE = process.env.TG_BASE || "https://trustglyph-scan.pages.dev";
const SECRET = process.env.CRON_SECRET;
if (!SECRET) {
  console.error("Missing CRON_SECRET env var");
  process.exit(1);
}

const DOMAINS = [
  "openai.com","anthropic.com","perplexity.ai","google.com","bing.com","cloudflare.com",
  "github.com","gitlab.com","microsoft.com","apple.com","amazon.com","meta.com","x.com",
  "linkedin.com","reddit.com","wikipedia.org","stackoverflow.com","wordpress.org","shopify.com",
  "stripe.com","vercel.com","netlify.com","heroku.com","digitalocean.com","aws.amazon.com",
  "azure.microsoft.com","notion.so","figma.com","canva.com","slack.com","zoom.us","dropbox.com",
  "nytimes.com","washingtonpost.com","theguardian.com","bbc.co.uk","cnn.com","reuters.com",
  "apnews.com","bloomberg.com","ft.com","wsj.com","economist.com","lemonde.fr","lefigaro.fr",
  "france24.com","rfi.fr","liberation.fr","mediapart.fr","lesechos.fr","spiegel.de","zeit.de",
  "faz.net","sueddeutsche.de","corriere.it","repubblica.it","elpais.com","elmundo.es","publico.pt",
  "ec.europa.eu","europa.eu","europarl.europa.eu","edpb.europa.eu","cnil.fr","bundesdatenschutz.org",
  "harvard.edu","mit.edu","stanford.edu","ox.ac.uk","cam.ac.uk","sorbonne-universite.fr","ens.psl.eu",
  "cnrs.fr","inria.fr","ethz.ch","epfl.ch","kuleuven.be","uva.nl","tudelft.nl",
  "lemonde.fr","lepoint.fr","bfmtv.com","francetvinfo.fr","20minutes.fr","huffingtonpost.fr",
  "numerama.com","frandroid.com","01net.com","clubic.com","korben.info","next.ink","macg.co",
  "boursorama.com","bnpparibas.com","societegenerale.com","credit-agricole.fr","lcl.fr",
  "laposte.fr","sncf-connect.com","airfrance.fr","doctolib.fr","impots.gouv.fr","service-public.fr",
  "michelin.com","renault.com","stellantis.com","loreal.com","lvmh.com","totalenergies.com",
  "decathlon.fr","carrefour.fr","fnac.com","darty.com","cdiscount.com","amazon.fr"
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function scanOne(domain) {
  try {
    const res = await fetch(`${BASE}/api/scan`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SECRET}`
      },
      body: JSON.stringify({ domain })
    });
    const data = await res.json().catch(() => ({}));
    console.log(`${domain} -> ${res.status} grade=${data.grade || "?"} score=${data.score ?? "?"}`);
  } catch (e) {
    console.error(`${domain} -> ERROR`, e.message);
  }
}

async function main() {
  const concurrency = 4;
  let i = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (i < DOMAINS.length) {
      const d = DOMAINS[i++];
      await scanOne(d);
      await sleep(250);
    }
  });
  await Promise.all(workers);
  console.log("Batch terminé:", DOMAINS.length, "domaines.");
}

main();
