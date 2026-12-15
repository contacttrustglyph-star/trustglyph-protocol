import urllib.request, json

def verify_domain(domain: str) -> dict:
    url = f"https://{domain}/.well-known/trustglyph.json"
    try:
        with urllib.request.urlopen(url, timeout=5) as r:
            manifest = json.loads(r.read().decode())
            return {"verified": True, "tier": manifest.get("tier", "T1"), "manifest": manifest}
    except Exception:
        return {"verified": False, "tier": "T0"}

if __name__ == "__main__":
    print(verify_domain("example.com"))
