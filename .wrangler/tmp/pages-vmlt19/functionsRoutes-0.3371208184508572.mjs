import { onRequestPost as __api_lead_js_onRequestPost } from "/workspaces/trustglyph-protocol/functions/api/lead.js"
import { onRequestGet as __api_scan_js_onRequestGet } from "/workspaces/trustglyph-protocol/functions/api/scan.js"
import { onRequestPost as __api_scan_js_onRequestPost } from "/workspaces/trustglyph-protocol/functions/api/scan.js"
import { onRequestGet as __compliance_eu_ai_act_article_50_js_onRequestGet } from "/workspaces/trustglyph-protocol/functions/compliance/eu-ai-act-article-50.js"
import { onRequestGet as __ai_bots__bot__js_onRequestGet } from "/workspaces/trustglyph-protocol/functions/ai-bots/[bot].js"
import { onRequestGet as __scan__domain__js_onRequestGet } from "/workspaces/trustglyph-protocol/functions/scan/[domain].js"
import { onRequestGet as __badge_svg_js_onRequestGet } from "/workspaces/trustglyph-protocol/functions/badge.svg.js"
import { onRequestGet as __sitemap_xml_js_onRequestGet } from "/workspaces/trustglyph-protocol/functions/sitemap.xml.js"
import { onRequest as ___middleware_js_onRequest } from "/workspaces/trustglyph-protocol/functions/_middleware.js"

export const routes = [
    {
      routePath: "/api/lead",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_lead_js_onRequestPost],
    },
  {
      routePath: "/api/scan",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_scan_js_onRequestGet],
    },
  {
      routePath: "/api/scan",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_scan_js_onRequestPost],
    },
  {
      routePath: "/compliance/eu-ai-act-article-50",
      mountPath: "/compliance",
      method: "GET",
      middlewares: [],
      modules: [__compliance_eu_ai_act_article_50_js_onRequestGet],
    },
  {
      routePath: "/ai-bots/:bot",
      mountPath: "/ai-bots",
      method: "GET",
      middlewares: [],
      modules: [__ai_bots__bot__js_onRequestGet],
    },
  {
      routePath: "/scan/:domain",
      mountPath: "/scan",
      method: "GET",
      middlewares: [],
      modules: [__scan__domain__js_onRequestGet],
    },
  {
      routePath: "/badge.svg",
      mountPath: "/",
      method: "GET",
      middlewares: [],
      modules: [__badge_svg_js_onRequestGet],
    },
  {
      routePath: "/sitemap.xml",
      mountPath: "/",
      method: "GET",
      middlewares: [],
      modules: [__sitemap_xml_js_onRequestGet],
    },
  {
      routePath: "/",
      mountPath: "/",
      method: "",
      middlewares: [___middleware_js_onRequest],
      modules: [],
    },
  ]