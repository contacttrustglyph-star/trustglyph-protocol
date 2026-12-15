import { runScan } from "../_lib/scanner.js";
export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    return Response.json(await runScan(body.domain, context.env));
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const domain = url.searchParams.get("domain");
  if (!domain) return Response.json({ error: "domain query param required" }, { status: 400 });
  try { return Response.json(await runScan(domain, context.env)); }
  catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
