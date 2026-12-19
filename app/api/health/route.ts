// Open /api/health in the browser to see whether Gemini answers and why not. Shows no secrets.
export const dynamic = "force-dynamic";
export const maxDuration = 30;
export async function GET() {
  const key = process.env.GEMINI_API_KEY; const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  if (!key) return Response.json({ ok: false, model, problem: "GEMINI_API_KEY is not set" });
  try {
    const r = await fetch(`${process.env.GEMINI_BASE || "https://generativelanguage.googleapis.com"}/v1beta/models/${model}:generateContent`, {
      method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with the single word OK" }] }] }),
    });
    return Response.json({ ok: r.ok, status: r.status, model, reply: (await r.text()).slice(0, 400) });
  } catch (e) { return Response.json({ ok: false, model, problem: String(e).slice(0, 200) }); }
}
