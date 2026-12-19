import fs from "node:fs";
import path from "node:path";

const START = parseInt(process.argv[2] || "0", 10);
const COUNT = parseInt(process.argv[3] || "200", 10);
const BASE = process.env.TG_BASE || "https://trustglyph-scan.pages.dev";
const SECRET = process.env.CRON_SECRET;

if (!SECRET) { console.error("Missing CRON_SECRET"); process.exit(1); }

function findCsv() {
  const cwd = process.cwd();
  const candidates = fs.readdirSync(cwd).filter(f => f.toLowerCase().endsWith(".csv"));
  if (candidates.length === 0) throw new Error("Aucun fichier .csv trouvé dans " + cwd);
  // Préférer top-1m.csv s'il existe
  const top = candidates.find(f => f.toLowerCase() === "top-1m.csv");
  return top ? path.join(cwd, top) : path.join(cwd, candidates[0]);
}

function parseDomains(file) {
  const raw = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean);
  const out = [];
  for (const line of raw) {
    // Ignorer éventuel en-tête texte
    if (/rank|domain/i.test(line) && !/^\d/.test(line.trim())) continue;
    const parts = line.split(",");
    // Trouver la colonne qui ressemble à un domaine (contient un point, pas d'espace)
    const dom = parts.find(p => p && p.includes(".") && !p.includes(" "));
    if (dom) out.push(dom.trim().toLowerCase());
  }
  return out;
}

const csvPath = findCsv();
const allDomains = parseDomains(csvPath);
const domains = allDomains.slice(START, START + COUNT);

console.log(`CSV: ${csvPath} | Total: ${allDomains.length} | Slice: ${START}..${START + COUNT} (${domains.length})`);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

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
    console.log(`${domain} -> ${res.status} ${data.grade || "?"} ${data.score ?? "?"}`);
  } catch (e) {
    console.error(`${domain} -> ERR ${e.message}`);
  }
}

async function main() {
  const concurrency = 4;
  let i = 0;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (i < domains.length) {
      const d = domains[i++];
      await scanOne(d);
      await sleep(180);
    }
  }));
  console.log("Batch terminé:", domains.length);
}
main().catch(e => { console.error(e); process.exit(1); });
