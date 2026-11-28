const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

// GET /api/briefs?scenario=northwind  -> latest saved brief for that meeting
// POST /api/briefs {brief_id, rating: 1|-1, section} -> saves rep feedback
export default async function handler(req, res) {
  if (!SB_URL || !SB_KEY) { res.status(200).json({ enabled: false, briefs: [] }); return; }
  const h = { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` };
  try {
    if (req.method === "GET") {
      const s = String(req.query.scenario || "").replace(/[^a-z0-9_-]/gi, "");
      if (!s) { res.status(400).json({ error: "scenario required" }); return; }
      const r = await fetch(`${SB_URL}/rest/v1/briefs?scenario=eq.${s}&select=id,created_at,model,facts,brief,trail&order=created_at.desc&limit=1`, { headers: h });
      const briefs = r.ok ? await r.json() : [];
      const c = await fetch(`${SB_URL}/rest/v1/briefs?select=id&scenario=eq.${s}`, { headers: { ...h, Prefer: "count=exact", Range: "0-0" } });
      const total = Number((c.headers.get("content-range") || "").split("/")[1]) || briefs.length;
      res.status(200).json({ enabled: true, briefs, total });
      return;
    }
    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const rating = b.rating === 1 ? 1 : b.rating === -1 ? -1 : 0;
      if (!b.brief_id || !rating) { res.status(400).json({ error: "brief_id and rating required" }); return; }
      const r = await fetch(`${SB_URL}/rest/v1/feedback`, {
        method: "POST",
        headers: { ...h, "Content-Type": "application/json" },
        body: JSON.stringify({ brief_id: b.brief_id, rating, section: String(b.section || "brief").slice(0, 40) }),
      });
      res.status(r.ok ? 200 : 500).json({ ok: r.ok });
      return;
    }
    res.status(405).json({ error: "Use GET or POST" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
