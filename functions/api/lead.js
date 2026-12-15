export async function onRequestPost(context) {
  try {
    const { email, domain, plan } = await context.request.json();
    if (!email || !email.includes("@")) return Response.json({ error: "Valid email required" }, { status: 400 });
    if (context.env && context.env.DB) {
      await context.env.DB.prepare(`CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, domain TEXT, plan TEXT, created_at TEXT)`).run();
      await context.env.DB.prepare(`INSERT INTO leads (email, domain, plan, created_at) VALUES (?,?,?,?)`).bind(email, domain || "", plan || "waitlist", new Date().toISOString()).run();
    }
    return Response.json({ ok: true, message: "Registered. We will contact you at " + email });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
