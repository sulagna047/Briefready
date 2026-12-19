import fs from "fs";
let key, model = process.argv[2] || "gemini-3.5-flash";
for (const l of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) { const m = l.match(/^GEMINI_API_KEY=(.*)$/); if (m) key = m[1].trim(); }
const t = Date.now();
try {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": key }, signal: AbortSignal.timeout(90000),
    body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with the single word OK" }] }] }),
  });
  console.log(model, "status", r.status, "in", ((Date.now() - t) / 1000).toFixed(1), "seconds");
  console.log((await r.text()).slice(0, 300));
} catch (e) { console.log(model, "failed after", ((Date.now() - t) / 1000).toFixed(1), "seconds:", String(e).slice(0, 100)); }