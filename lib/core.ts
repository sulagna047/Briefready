export type Label = "confirmed" | "unclear";
export type Point = { slot: number; label: Label; quote: string; note: string; start?: number; end?: number };

// 13-decision checklist (weight: 3 changes what is built, 2 effort or timing, 1 delivery detail)
export const SLOTS = [
  { id: 1, name: "Goal", w: 3, q: "What should the website achieve?", note: "Decides the whole shape: a simple information site, or one built to grow reach.", kw: /\b(goal|so that|in order to|sell|promote|inform|showcase|grow|attract)\b/i },
  { id: 2, name: "Who the site is for", w: 2, q: "Who is the website for?", note: "Shapes tone, language and the pages visitors need.", kw: /\b(customers?|clients?|visitors?|audience|students?)\b/i },
  { id: 3, name: "Pages", w: 3, q: "How many pages do you need, and which ones?", note: "Page count drives most of the effort.", kw: /\b(\d+|one|two|three|four|five|single)[- ]pages?\b/i },
  { id: 4, name: "Key features", w: 3, q: "Which features must it have (login, blog, booking, gallery)?", note: "Each feature adds design, build and testing work.", kw: /\b(login|sign ?up|blog|gallery|booking|search|dashboard|chat|menu|contact form)\b/i },
  { id: 5, name: "Ordering or payment", w: 3, q: "Should customers order or pay online?", note: "Online ordering adds a catalogue, cart, payments and order emails; without it a contact button is enough.", kw: /\b(order|cart|checkout|payments?|shop|store)\b/i },
  { id: 6, name: "Visual style", w: 2, q: "What style do you want, and can you share examples?", note: "An unclear style causes repeated revision rounds.", kw: /\b(modern|style|colou?rs?|logo|brand|theme)\b/i },
  { id: 7, name: "Content supplied", w: 2, q: "Who will supply the text and photos?", note: "If the client supplies them, work waits for their files; if the builder does, writing and photography are added.", kw: /\b(content|photos?|images?|copy)\b/i },
  { id: 8, name: "Deadline", w: 2, q: "Is there a fixed date?", note: "A fixed date means the scope is trimmed to fit; no date means it can be planned in stages.", kw: /\b(deadline|before [a-z0-9 ]+|within \d+ \w+|asap|urgent|quickly|\d+ (days?|weeks?|months?))\b/i },
  { id: 9, name: "Budget and payment terms", w: 2, q: "What is the budget, and how will payment work?", note: "Budget limits scope and sets the payment schedule.", kw: /(\bbudget\b|\brs\.?\s?\d|\binr\b|\bprice\b|\bcost\b|\$\d|₹\s?\d)/i },
  { id: 10, name: "Revisions and extras", w: 1, q: "How many revision rounds are included?", note: "Sets what counts as extra work.", kw: /\b(revisions?|rounds?)\b/i },
  { id: 11, name: "Approver and feedback time", w: 1, q: "Who approves the work, and how fast can they give feedback?", note: "Slow approvals are a common cause of delay.", kw: /\b(approve[sd]?|approval|sign.?off|feedback)\b/i },
  { id: 12, name: "Hosting and domain", w: 1, q: "Who arranges hosting and the domain name?", note: "Decides what must be set up and paid for at launch.", kw: /\b(hosting|domain|server)\b/i },
  { id: 13, name: "Handover and definition of done", w: 1, q: "What counts as finished?", note: "Design approval only, or a live site with hosting and handover.", kw: /\b(handover|hand over|training|go live|maintenance)\b/i },
];
const LATIN_VAGUE = "modern|simple|quickly|asap|soon|user-friendly|clean|nice|good|fast|easy|professional|attractive|beautiful";
const INDIC_VAGUE = "आधुनिक|जल्दी|जल्द|सरल|आसान|अच्छा|अच्छी|बढ़िया|सुंदर|प्रोफेशनल|तेज़|तेज|ಆಧುನಿಕ|ಬೇಗ|ಸರಳ|ಸುಲಭ|ಒಳ್ಳೆಯ|ಸುಂದರ|ವೃತ್ತಿಪರ|ವೇಗ|jaldi|acha|accha|achha|badhiya|sundar";
export const VAGUE = new RegExp(`\\b(?:${LATIN_VAGUE})\\b|(?:${INDIC_VAGUE})`, "i");
// Hindi, Kannada and Hinglish keywords for the rule-based reader (JavaScript word boundaries do not work for these scripts)
const D = "[\\d०-९೦-೯]";
export const INDIC: Record<number, RegExp> = {
  1: /(बेच|प्रचार|बिक्री|ಮಾರಾಟ|ಪ್ರಚಾರ)/, 2: /(ग्राहक|छात्र|विद्यार्थी|ಗ್ರಾಹಕ|ವಿದ್ಯಾರ್ಥಿ)/,
  3: new RegExp(`${D}+\\s*(पेज|पृष्ठ|ಪುಟ)`), 4: /(लॉगिन|ब्लॉग|गैलरी|बुकिंग|मेन्यू|मेनू|ಲಾಗಿನ್|ಬ್ಲಾಗ್|ಗ್ಯಾಲರಿ|ಬುಕಿಂಗ್|ಮೆನು)/,
  5: /(ऑर्डर|भुगतान|पेमेंट|दुकान|ಆರ್ಡರ್|ಪಾವತಿ|ಅಂಗಡಿ)/, 6: /(आधुनिक|रंग|लोगो|डिज़ाइन|डिजाइन|ಆಧುನಿಕ|ಬಣ್ಣ|ಲೋಗೋ|ವಿನ್ಯಾಸ)/,
  7: /(फोटो|तस्वीर|कंटेंट|ಫೋಟೋ|ಚಿತ್ರ)/, 8: new RegExp(`(जल्दी|जल्द से जल्द|डेडलाइन|ಬೇಗ|ಗಡುವು|jaldi)|${D}+\\s*(दिन|हफ्ते|महीने|ದಿನ|ವಾರ|ತಿಂಗಳು)`),
  9: /(बजट|रुपये|रुपए|₹|ಬಜೆಟ್|ರೂಪಾಯಿ)/, 10: /(बदलाव|संशोधन|ಬದಲಾವಣೆ|ತಿದ್ದುಪಡಿ)/, 11: /(मंजूरी|अनुमोदन|फीडबैक|ಅನುಮೋದನೆ|ಪ್ರತಿಕ್ರಿಯೆ)/,
  12: /(होस्टिंग|डोमेन|ಹೋಸ್ಟಿಂಗ್|ಡೊಮೇನ್)/, 13: /(हैंडओवर|ट्रेनिंग|ಹ್ಯಾಂಡ್‌?ಓವರ್|ತರಬೇತಿ)/,
};

export type Row = { id: number; name: string; w: number; q: string; note: string; status: "confirmed" | "unclear" | "missing"; quote?: string };

// Contacts and any names on the hide list become tokens before anything leaves the server
export function mask(t: string, hide: string[] = []) {
  const map: Record<string, string> = {}; let n = 0; let s = t;
  for (const h of hide.map((x) => x.trim()).filter((x) => x.length > 1))
    s = s.replace(new RegExp(h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (v) => { const k = `[NAME_${++n}]`; map[k] = v; return k; });
  const masked = s.replace(/[\w.+-]+@[\w-]+\.[\w.]+|https?:\/\/\S+|www\.\S+|\+?[\d०-९೦-೯][\d०-९೦-೯\s-]{8,}[\d०-९೦-೯]/g, (v) => { const k = `[CONTACT_${++n}]`; map[k] = v; return k; });
  return { masked, map };
}
const unmask = (s: string, map: Record<string, string>) => s.replace(/\[(?:CONTACT|NAME)_\d+\]/g, (k) => map[k] ?? k);
const q = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

// Exact-match quote finder (whitespace and case tolerant, Unicode safe)
export function findQuote(text: string, quote: string) {
  const words = q(quote).trim().split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const re = new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+"), "iu");
  const m = re.exec(q(text));
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}

// The code, not the AI, decides what is Confirmed
export function verify(masked: string, map: Record<string, string>, raw: Point[], original: string) {
  const points: Point[] = []; const rejected: Point[] = [];
  for (const p of raw) {
    if (!SLOTS.some((s) => s.id === p.slot)) continue;
    const f = findQuote(masked, p.quote);
    if (!f) { rejected.push(p); continue; }
    const quote = unmask(masked.slice(f.start, f.end), map);
    const g = findQuote(original, quote);
    let label: Label = p.label;
    if (VAGUE.test(quote)) label = "unclear";
    const nums = p.note.match(/\d+/g) || [];
    if (nums.some((n) => !quote.includes(n))) label = "unclear";
    points.push({ ...p, label, quote, start: g?.start, end: g?.end });
  }
  return { points, rejected };
}

// Basic mode: no AI. Confirmed only when the match contains a number
export function fallback(text: string): Point[] {
  const pts: Point[] = [];
  for (const s of SLOTS) {
    const m = s.kw.exec(text) ?? INDIC[s.id]?.exec(text);
    if (m) pts.push({ slot: s.id, label: /\d/.test(m[0]) && !VAGUE.test(m[0]) ? "confirmed" : "unclear", quote: m[0], note: "Found by pattern match", start: m.index, end: m.index + m[0].length });
  }
  return pts;
}
export const looksLikeWebsite = (t: string) => /\b(web ?sites?|web ?pages?|landing page|web ?app|online store|e-?commerce|portfolio|blog|online shop|site)\b|वेबसाइट|साइट|वेबपेज|ವೆಬ್.?ಸೈಟ್|ಸೈಟ್/i.test(t);

export function toRows(points: Point[]): Row[] {
  return SLOTS.map((s) => {
    const ps = points.filter((p) => p.slot === s.id);
    const c = ps.find((p) => p.label === "confirmed");
    return { id: s.id, name: s.name, w: s.w, q: s.q, note: s.note, status: c ? "confirmed" : ps.length ? "unclear" : "missing", quote: (c || ps[0])?.quote } as Row;
  });
}
export type Tailored = Record<number, { q: string; why: string }>;
export const GROUP: Record<number, string> = { 1: "Purpose and audience", 2: "Purpose and audience", 3: "What gets built", 4: "What gets built", 5: "What gets built", 6: "What gets built", 7: "What gets built", 8: "Time and money", 9: "Time and money", 10: "Change control", 11: "Decisions and delivery", 12: "Decisions and delivery", 13: "Decisions and delivery" };

// Questions the AI writes for this request are kept only if they are real questions about a real decision
export function cleanTailored(raw: unknown): Tailored {
  const out: Tailored = {};
  if (!Array.isArray(raw)) return out;
  for (const x of raw as any[]) {
    const slot = Number(x?.slot), q = String(x?.question ?? x?.q ?? "").trim(), why = String(x?.why ?? "").trim();
    if (SLOTS.some((s) => s.id === slot) && q.length >= 10 && q.length <= 220 && q.endsWith("?") && !/https?:|www\./i.test(q + why)) out[slot] = { q, why: why.slice(0, 220) };
  }
  return out;
}

// Brief, checklist and ranked questions are built from the rows (weight x openness, goal first)
export function build(rows: Row[], tailored: Tailored = {}) {
  const ok = (r: Row) => r.status === "confirmed";
  const questions = rows.filter((r) => !ok(r)).map((r) => ({ r, score: r.id === 1 ? 99 : r.w * (r.status === "missing" ? 1 : 0.7) }))
    .sort((a, b) => b.score - a.score).slice(0, 5)
    .map((x) => ({ slot: x.r.id, q: tailored[x.r.id]?.q ?? x.r.q, note: tailored[x.r.id]?.why || x.r.note, tailored: !!tailored[x.r.id] }));
  const brief = rows.map((r) => `${r.name}: ${ok(r) ? (r.quote ? `"${r.quote}"` : "Confirmed by you") : "To be confirmed"}`).join("\n");
  const checklist = rows.map((r) => `[${ok(r) ? "x" : " "}] ${r.name}${ok(r) ? "" : " (to be confirmed)"}`).join("\n");
  return { questions, brief, checklist };
}

export function readiness(rows: Row[]) {
  const open = rows.filter((r) => [1, 3, 4, 5].includes(r.id) && r.status !== "confirmed");
  const n = rows.filter((r) => r.status === "confirmed").length;
  if (!open.length) return { label: "Ready to quote", tone: "bg-forest text-white", note: "The main decisions are settled." };
  if (n >= 8) return { label: "Almost ready", tone: "bg-amber-200 text-amber-900", note: `Still open: ${open.map((r) => r.name).join(", ")}.` };
  return { label: "Not ready to quote", tone: "bg-red-200 text-red-900", note: `Key decisions still open: ${open.map((r) => r.name).join(", ")}.` };
}
export const said = (r: Row) => (r.status === "missing" ? "Not mentioned" : (r.quote ?? "") + (r.status === "unclear" ? " (vague)" : ""));
export function reportText(rows: Row[], qs: { q: string }[]) {
  const t = ["| Decision | Status | Client said |", "|---|---|---|", ...rows.map((r) => `| ${r.name} | ${r.status} | ${said(r)} |`)];
  const rd = readiness(rows);
  return `BRIEFREADY REPORT\n${rd.label}. ${rd.note}\n\n${t.join("\n")}\n\nQuestions for the client\n${qs.map((x, i) => `${i + 1}. ${x.q}`).join("\n")}\n`;
}
export function reportCsv(rows: Row[], qs: { slot?: number; q: string }[]) {
  const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const lines = [["Group", "Decision", "Status", "Client said", "Next step"].map(esc).join(",")];
  rows.forEach((r) => lines.push([GROUP[r.id], r.name, r.status, said(r), r.status === "confirmed" ? "Settled" : (qs.find((x) => x.slot === r.id)?.q ?? r.q)].map(esc).join(",")));
  return lines.join("\n");
}

export const hiddenCounts = (map: Record<string, string>) => ({ contacts: Object.keys(map).filter((k) => k.startsWith("[CONTACT")).length, names: Object.keys(map).filter((k) => k.startsWith("[NAME")).length });
