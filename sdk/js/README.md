# trustglyph

Official JavaScript SDK for the **TrustGlyph Protocol** — verify AI provenance, crawler rules and EU AI Act Article 50 compliance.

## Install
\`\`\`bash
npm install trustglyph
\`\`\`

## Usage
\`\`\`js
import { verifyDomain } from "trustglyph";

const res = await verifyDomain("openai.com");
console.log(res);
// { verified: true/false, tier: "T0" | "T1" | "T2" | "T3", manifest: {...} }
\`\`\`

## Links
- Live scanner: https://trustglyph-scan.pages.dev/
- Article 50 guide: https://trustglyph-scan.pages.dev/compliance/eu-ai-act-article-50
- GitHub: https://github.com/contacttrustglyph-star/trustglyph-protocol
