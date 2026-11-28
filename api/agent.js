import { SCEN } from "../scenarios.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const KEY = process.env.GEMINI_API_KEY;
const SB_URL = process.env.SUPABASE_URL;
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
async function saveBrief(row) {
  if (!SB_URL || !SB_KEY) return null;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/briefs`, {
      method: "POST",
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify(row),
    });
    if (!r.ok) return null;
    const j = await r.json();
    return j[0] ? { id: j[0].id, created_at: j[0].created_at } : null;
  } catch (e) { return null; }
}
const RULES = "You are Paperflite's Meeting Prep Copilot. Use ONLY the data given or returned by tools. Never invent facts, numbers, names or history. If something is unknown, say it is unknown.";

const FALLBACK = process.env.GEMINI_FALLBACK_MODEL;
const urlFor = m => `https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function gemini(body) {
  const models = FALLBACK ? [MODEL, FALLBACK] : [MODEL];
  let lastErr;
  for (const m of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const r = await fetch(urlFor(m), {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": KEY },
        body: JSON.stringify(body),
      });
      const j = await r.json();
      if (r.ok) return j;
      lastErr = new Error(j.error?.message || `Gemini returned ${r.status}`);
      if (![429, 500, 503].includes(r.status)) break;
      await sleep(2000 * (attempt + 1));
    }
  }
  throw lastErr;
}

function parseJSONLoose(text) {
  let t = String(text || "").replace(/```json|```/g, "").trim();
  try { return JSON.parse(t); } catch (e) {}
  const i = t.indexOf("{"), j = t.lastIndexOf("}");
  if (i >= 0 && j > i) t = t.slice(i, j + 1);
  t = t.replace(/,\s*([}\]])/g, "$1");            // trailing commas
  try { return JSON.parse(t); } catch (e) { return undefined; }
}

async function geminiJSON(prompt) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const j = await gemini({
      contents: [{ role: "user", parts: [{ text: attempt === 0 ? prompt : prompt + "\n\nYour previous reply was not valid JSON. Return ONLY one valid JSON object: double-quoted keys and strings, no comments, no trailing commas." }] }],
      generationConfig: { responseMimeType: "application/json", temperature: attempt === 0 ? 0.3 : 0 },
    });
    const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    const out = parseJSONLoose(text);
    if (out !== undefined) return out;
  }
  throw new Error("The model returned malformed JSON twice.");
}

export default async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "Use POST" }); return; }
  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const sc = SCEN[body.scenario];
  if (!sc) { res.status(400).json({ error: "Unknown scenario" }); return; }
  if (!KEY) { res.status(500).json({ error: "GEMINI_API_KEY is not set on the server" }); return; }

  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-cache");
  const send = o => res.write(JSON.stringify(o) + "\n");

  try {
    // ---------- Step 1: the agent investigates with tools ----------
    send({ type: "step", step: 1 });
    const S = sc.sources, facts = [], seen = new Set();
    const words = q => String(q || "").toLowerCase().split(/\W+/).filter(w => w.length > 2);
    const match = (rows, q) => { const w = words(q); if (!w.length) return rows; return rows.filter(r => w.some(x => (r[1] + " " + r[2]).toLowerCase().includes(x))); };
    const fmt = rows => rows.length ? rows.map(r => ({ id: r[0], when: r[1], signal: r[2] })) : "No matching signals.";
    const trailLog = [];
    const trail = (src, text, fact) => { trailLog.push([src, text, !!fact]); send({ type: "trail", src, text, fact: !!fact }); };

    const TOOLS = {
      get_meeting: () => { trail("CRM", "Read the meeting, deal and attendees"); return { meeting: sc.meeting, deal: sc.deal, attendees: sc.attendees }; },
      get_engagement: ({ contact }) => {
        const rows = contact ? match(S.paperflite, String(contact).split(" ")[0]) : S.paperflite;
        trail("Paperflite", contact ? `Checked what ${contact} engaged with (${rows.length})` : `Checked all content engagement (${rows.length})`);
        return fmt(rows);
      },
      get_crm_history: () => { trail("CRM", "Read CRM notes and contacts"); return fmt(S.crm); },
      search_conversations: ({ query }) => { const r = match(S.conversations, query); trail("Calls & emails", `Searched for “${query}” (${r.length} found)`); return fmt(r); },
      search_web: ({ query }) => { const r = match(S.external, query); trail("Web", `Searched for “${query}” (${r.length} found)`); return fmt(r); },
      record_fact: (f) => {
        const k = String(f.text || "").toLowerCase();
        if (!k || seen.has(k)) return { note: "already recorded" };
        seen.add(k);
        const id = "F" + (facts.length + 1);
        facts.push({ id, text: f.text, source: f.source, attendee: f.attendee, type: f.type, raw: f.raw || [] });
        trail("Noted", String(f.text), true);
        return { id };
      },
    };

    const decls = [
      { name: "get_meeting", description: "Meeting details, deal summary and attendee list. Call this first." },
      { name: "get_engagement", description: "Paperflite content and Deal Room engagement: views, time spent, pages, internal shares, chat, mutual action plan, AI Probability. Optional contact name to filter to one person.",
        parameters: { type: "OBJECT", properties: { contact: { type: "STRING" } } } },
      { name: "get_crm_history", description: "CRM notes, contacts with roles, competitor fields." },
      { name: "search_conversations", description: "Keyword search over past call transcripts and emails. Use names or topics.",
        parameters: { type: "OBJECT", properties: { query: { type: "STRING" } }, required: ["query"] } },
      { name: "search_web", description: "Keyword search over company news, LinkedIn profiles and review sites.",
        parameters: { type: "OBJECT", properties: { query: { type: "STRING" } }, required: ["query"] } },
      { name: "record_fact", description: "Save one finding for the brief. raw must list the signal ids it comes from.",
        parameters: { type: "OBJECT", properties: {
          text: { type: "STRING" },
          source: { type: "STRING", enum: ["paperflite", "crm", "conversation", "external"] },
          attendee: { type: "STRING" },
          type: { type: "STRING", enum: ["engagement", "commitment", "objection", "change", "context", "risk", "gap"] },
          raw: { type: "ARRAY", items: { type: "STRING" } } }, required: ["text", "source", "raw"] } },
    ];

    const contents = [{ role: "user", parts: [{ text: `${RULES}
You are investigating before ${sc.meeting.rep}'s meeting. Goal: gather the evidence for a sharp, specific prep brief.
Work like a good analyst: start with get_meeting, then decide which sources to check for each attendee. Follow leads: if someone is new, check what they read and what others said about them; if a profile is missing, search conversations for that person; if a competitor appears, check the web for it. Don't repeat a tool call with the same input.
Call record_fact for every deal-relevant finding (8 to 16 facts), each citing the signal ids it came from. Record gaps (missing profile, no history) as type "gap".
When you have enough, reply with one word: DONE.` }] }];

    for (let turn = 0; turn < 14; turn++) {
      const j = await gemini({ contents, tools: [{ functionDeclarations: decls }], generationConfig: { temperature: 0.2 } });
      const c = j.candidates?.[0]?.content;
      if (!c) break;
      contents.push(c);
      const calls = (c.parts || []).filter(p => p.functionCall);
      if (!calls.length) break;
      const parts = calls.map(p => {
        const { name, args } = p.functionCall;
        let result;
        try { result = TOOLS[name] ? TOOLS[name](args || {}) : { error: "Unknown tool" }; }
        catch (e) { result = { error: e.message }; }
        return { functionResponse: { name, response: { result } } };
      });
      contents.push({ role: "user", parts });
    }
    if (!facts.length) throw new Error("The agent finished without recording any evidence.");

    // ---------- Step 1b: verify each fact against its raw signals ----------
    trail("Check", "Verifying each fact against its source");
    const allRows = [...S.paperflite, ...S.crm, ...S.conversations, ...S.external];
    const withRaw = facts.map(f => ({ id: f.id, text: f.text, raw: (f.raw || []).map(id => { const r = allRows.find(x => x[0] === id); return r ? `${r[0]}: ${r[2]}` : `${id}: (missing)`; }) }));
    try {
      const v = await geminiJSON(`${RULES}
VERIFY. For each fact, compare it with its raw signals. A fact is "ok" only if every claim in it is stated in the raw signals. If it adds or distorts anything (wrong person, wrong cause, wrong number), return "fix" with a corrected text that uses only the raw signals. If no raw signal supports it at all, return "drop". Gaps (something missing or unknown) are ok if the raw signals show the absence.
Return JSON only: {"results":[{"id":"F1","verdict":"ok|fix|drop","text":"corrected text, only if fix"}]}
FACTS: ${JSON.stringify(withRaw)}`);
      for (const r of (v.results || [])) {
        const i = facts.findIndex(f => f.id === r.id);
        if (i < 0) continue;
        if (r.verdict === "drop") { trail("Check", `Dropped ${r.id}: not supported by its source`); facts.splice(i, 1); }
        else if (r.verdict === "fix" && r.text) { trail("Check", `Corrected ${r.id}: ${r.text}`, true); facts[i].text = r.text; }
      }
    } catch (e) { trail("Check", "Verification skipped (model busy)"); }
    if (!facts.length) throw new Error("No facts survived verification.");

    // ---------- Step 2: reason ----------
    send({ type: "step", step: 2 });
    const an = await geminiJSON(`${RULES}
STEP 2 — REASON. Given these facts about an upcoming sales meeting, decide what matters.
Return JSON only: {"deal_size":"smb|midmarket|enterprise","history":"none|light|rich","what_changed":[{"text":"","cites":["F1"]}],"conflicts":[{"text":"","cites":[]}],"open_loops":[{"text":"","owner":"You|Buyer|Both","cites":[]}],"win_condition":{"text":"","cites":[]},"stances":[{"name":"","stance":"champion|neutral|skeptic|unknown","cites":[]}]}
Conflicts means stakeholders whose signals disagree, or a score that hides a blocker. Do not average them away.
MEETING: ${JSON.stringify(sc.meeting)} DEAL: ${JSON.stringify(sc.deal)} ATTENDEES: ${JSON.stringify(sc.attendees)}
FACTS: ${JSON.stringify(facts)}`);

    // ---------- Step 3: write ----------
    send({ type: "step", step: 3 });
    const brief = await geminiJSON(`${RULES}
STEP 3 — WRITE THE BRIEF for the rep, ${sc.meeting.rep}. It must be readable in 2 minutes. Write plainly, like a sharp sales manager talking to the rep. No buzzwords.
HARD RULE: every talking point, change, open loop, watch-out and attendee line must cite fact ids in "cites". If you cannot cite it, leave it out.
tldr_cites must include the facts behind all three TL;DR sentences, not just one. Every attendee must have a non-empty "tip". In "read", list everything that attendee did in Paperflite (views, forwards, Deal Room chat messages, downloads); write "Nothing yet" only if no Paperflite fact mentions them.
Sizing: smb → 2 talking points, 1 attendee, very short. midmarket → 3–4 talking points. enterprise → 4 talking points and make conflicts explicit in watchouts.
If history is "none": talking points focus on what they read before the call, and add 3–4 discovery questions.
For attendees with no findable profile, say so in "tip" and suggest a question to learn about them.
Return JSON only:
{"tldr":["3 short sentences: where the deal stands, the risk, how to win this meeting"],"tldr_cites":["F1"],"goal":"one sentence outcome for this meeting","attendees":[{"name":"","title":"","stance":"champion|neutral|skeptic|unknown","read":"what they engaged with in Paperflite, or 'Nothing yet'","cares":"","tip":"","cites":[]}],"changes":[{"text":"","cites":[]}],"open_loops":[{"text":"","owner":"You|Buyer|Both","cites":[]}],"talking_points":[{"say":"what to say or do, imperative","why":"the evidence, in plain words","cites":[]}],"watchouts":[{"text":"","cites":[]}],"next_step":{"text":"","cites":[]},"questions":["optional discovery questions"],"confidence":"one sentence on what the brief is built from and what is unverified"}
MEETING: ${JSON.stringify(sc.meeting)} DEAL: ${JSON.stringify(sc.deal)} ATTENDEES: ${JSON.stringify(sc.attendees)}
ANALYSIS: ${JSON.stringify(an)}
FACTS: ${JSON.stringify(facts)}`);

    // Drop citations that point to facts that don't exist
    const ids = new Set(facts.map(f => f.id));
    const clean = o => { if (Array.isArray(o)) return o.map(clean); if (o && typeof o === "object") { for (const k in o) { if (k === "cites" || k === "tldr_cites") o[k] = (o[k] || []).filter(x => ids.has(x)); else o[k] = clean(o[k]); } } return o; };
    send({ type: "step", step: 4 });
    const finalBrief = clean(brief);
    const saved = await saveBrief({ scenario: body.scenario, model: MODEL, facts, brief: finalBrief, trail: trailLog });
    send({ type: "result", facts, brief: finalBrief, id: saved?.id || null, at: saved?.created_at || null });
  } catch (e) {
    send({ type: "error", message: e.message || "Generation failed" });
  }
  res.end();
}
