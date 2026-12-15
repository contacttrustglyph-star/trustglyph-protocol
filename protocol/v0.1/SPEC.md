# TrustGlyph Protocol v0.1 (MIT)

## 1. Objectif
Standard ouvert, lisible par machine et ancré au DNS pour vérifier l'identité d'un éditeur, sa politique robots IA et la provenance (humain / IA) du contenu, en conformité avec l'Article 50 de l'EU AI Act.

## 2. Manifeste
URL : `https://<domain>/.well-known/trustglyph.json`

## 3. Ancrage DNS
TXT : `trustglyph-verification=<cle_publique_Ed25519_base64>`

## 4. Niveaux
- T0 : absent
- T1 : manifeste auto-déclaré
- T2 : manifeste + TXT DNS vérifié (badge "Verified by TrustGlyph")
