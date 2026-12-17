import urllib.request, json

def verify_domain(domain: str) -> dict:
    clean = domain.replace("https://","").replace("http://","").split("/")[0]
    try:
        with urllib.request.urlopen(f"https://{clean}/.well-known/trustglyph.json", timeout=5) as r:
            m = json.loads(r.read().decode())
            v = m.get("protocol") == "TrustGlyph"
            return {"verified": v, "tier": m.get("tier","T1") if v else "T0", "manifest": m}
    except Exception:
        return {"verified": False, "tier": "T0"}

__version__ = "0.1.0"
