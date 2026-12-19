// Lists the Gemini models your key can use. Run: npm run models
import fs from "fs";
let key = process.env.GEMINI_API_KEY;
if (!key && fs.existsSync(".env.local")) for (const l of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) { const m = l.match(/^GEMINI_API_KEY=(.*)$/); if (m) key = m[1].trim(); }
if (!key) { console.log("No GEMINI_API_KEY found. Add it to .env.local first."); process.exit(1); }
const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
if (!r.ok) { console.log("Google replied", r.status, "- check your key."); process.exit(1); }
const list = (await r.json()).models.filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace("models/", ""));
const flash = list.filter((n) => n.includes("flash") && !/(image|tts|live|audio|thinking|lite)/.test(n));
console.log("Models that work with this app (put one in GEMINI_MODEL):\n");
console.log((flash.length ? flash : list).join("\n"));
