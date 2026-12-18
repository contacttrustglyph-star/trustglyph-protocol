export async function onRequestGet(context) {
  let dbOk = false;
  try {
    if (context.env && context.env.DB) {
      await context.env.DB.prepare("SELECT 1 AS ok").first();
      dbOk = true;
    }
  } catch {}
  return new Response(
    JSON.stringify({
      status: "ok",
      protocol: "TrustGlyph",
      version: "0.2",
      db: dbOk ? "ok" : "unavailable",
      timestamp: new Date().toISOString()
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
      }
    }
  );
}
