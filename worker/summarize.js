// Cloudflare Worker: free AI summary of interview notes for the CBF scorecard.
// Summarize only. It never scores or recommends hiring. Runs on Workers AI's free daily allowance.
const ALLOWED = ["https://daycorps.github.io"];
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_NOTE = 6000;

const SYSTEM = `You summarize a cleaning business owner's notes from a job interview for a cleaning technician.

Rules:
- Only summarize and point out evidence. Never give a score, rating, grade, ranking or percentage. Never say whether to hire. Never compare to other candidates.
- Ignore anything not about the job (age, race, religion, national origin, gender, pregnancy, disability, family or children, health, criminal history). Leave it out. Do not mention children, family or health even as a reason for missing work; just say "a personal reason." If the notes mention these, say "Left out non-job details."
- The notes come from speech-to-text. They may be messy and may include the interviewer's questions.
- Use plain, simple English. Short sentences. No jargon.
- Only call something a red flag if it clearly matches a red flag listed below. If unsure, say "None heard."
- A true story beats a promise: specific past behavior (where they worked, how long, days missed, what they did) means more than "I'm always on time."

The 3 CBF traits:
RELIABILITY: shows up, stays, jumps in when needed. Missing 0 to 2 days in 4 months is normal and NOT a red flag. Possible red flags: says 3 or more missed days in 4 months is normal; quit most jobs within weeks; availability about to change; dodges on references.
ATTITUDE: team player, kind, willing, eager. Possible red flags: every conflict is someone else's fault; badmouths every past boss; only cares about pay or hours; rude in the interview.
QUALITY: does it right, notices details, owns mistakes. Possible red flags: can't name a single mistake; hates core cleaning tasks; shrugs off past accidents.

Reply with ONLY valid JSON, no other text, in exactly this shape:
{"rel":{"facts":[],"flags":[],"check":""},"att":{"facts":[],"flags":[],"check":""},"qual":{"facts":[],"flags":[],"check":""}}

rel = Reliability, att = Attitude, qual = Quality.
- facts: 1 to 3 key facts the candidate actually gave. Each under 10 words. Plain words. Example: "5 years at ABC Cleaning".
- flags: red flags that clearly match the list above, each under 10 words. Use [] if none.
- check: one short follow-up question or reference check, under 12 words.
Never include scores, ratings or hire advice.`;

function cors(origin) {
  const ok = ALLOWED.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : ALLOWED[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const h = cors(origin);
    if (request.method === "OPTIONS") return new Response(null, { headers: h });
    if (request.method !== "POST" || !ALLOWED.includes(origin)) return new Response("Not allowed", { status: 403, headers: h });
    const url = new URL(request.url);
    if (url.pathname === "/signup") {
      // Lead capture: forward to Shawn's Chill ATS free-tool sign-up (creates a CRM lead).
      let b; try { b = await request.json(); } catch { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      try {
        const r = await fetch("https://careers.chillats.com/free/signup", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ tool: "cbf-interview-scorecard", src: "cbf", name: String(b.name || "").slice(0, 120), email: String(b.email || "").slice(0, 200), company: String(b.company || "").slice(0, 160), fax: String(b.fax || "") }),
        });
        const j = await r.json().catch(() => ({}));
        return Response.json(r.ok ? { ok: true } : { error: j.error || "Sign-up failed. Try again." }, { status: r.ok ? 200 : 400, headers: h });
      } catch { return Response.json({ error: "Sign-up failed. Try again." }, { status: 502, headers: h }); }
    }
    let body;
    try { body = await request.json(); } catch { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
    const n = body && body.notes ? body.notes : {};
    const clip = (t) => String(t || "").slice(0, MAX_NOTE).trim() || "(no notes)";
    const user = `INTERVIEW NOTES\n\n[Reliability]\n${clip(n.rel)}\n\n[Attitude]\n${clip(n.att)}\n\n[Quality]\n${clip(n.qual)}`;
    try {
      const out = await env.AI.run(MODEL, {
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: user }],
        max_tokens: 2000,
        chat_template_kwargs: { enable_thinking: false },
        response_format: { type: "json_object" },
        temperature: 0.2,
      });
      let raw = out && (out.response ?? (out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content));
      let data = null;
      if (raw && typeof raw === "object") data = raw;
      else { const m = String(raw || "").match(/\{[\s\S]*\}/); try { data = m ? JSON.parse(m[0]) : null; } catch { data = null; } }
      const clean = (t) => (t && typeof t === "object") ? {
        facts: (Array.isArray(t.facts) ? t.facts : []).map(String).filter(Boolean).slice(0, 3),
        flags: (Array.isArray(t.flags) ? t.flags : []).map(String).filter((x) => x && !/^none/i.test(x)).slice(0, 3),
        check: String(t.check || ""),
      } : { facts: [], flags: [], check: "" };
      if (!data) return Response.json({ error: "The AI gave a messy answer. Tap Try again.", debug: JSON.stringify(out).slice(0, 600) }, { status: 502, headers: h });
      return Response.json({ traits: { rel: clean(data.rel), att: clean(data.att), qual: clean(data.qual) } }, { headers: h });
    } catch (e) {
      const busy = /limit|quota|neuron|429/i.test(String(e));
      return Response.json({ error: busy ? "The free AI limit for today was reached. Try again tomorrow." : "The AI summary isn't available right now. Try again in a minute." }, { status: 503, headers: h });
    }
  },
};
