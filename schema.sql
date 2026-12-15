CREATE TABLE IF NOT EXISTS scans (
  domain TEXT PRIMARY KEY,
  score INTEGER,
  tier TEXT,
  manifest_present INTEGER,
  dns_verified INTEGER,
  article50_ready INTEGER,
  ai_rules_json TEXT,
  report_json TEXT,
  updated_at TEXT
);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT,
  domain TEXT,
  plan TEXT,
  created_at TEXT
);
