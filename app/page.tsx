"use client";
import { useEffect, useState } from "react";
import { Spinner } from "./Splash";
import { SLOTS, mask, build, readiness, reportText, reportCsv, looksLikeWebsite, said, GROUP, Row } from "@/lib/core";

const EX: Record<string, string> = {
  English: "Hi! I run a small bakery. Please build a modern website quickly. We want people to see our menu and order cakes. Need it before the launch event. Call me on 98765 43210.",
  "हिन्दी": "नमस्ते! मेरी एक छोटी बेकरी है। मुझे एक आधुनिक वेबसाइट चाहिए, जल्दी बन जाए। लोग मेन्यू देख सकें और केक ऑर्डर कर सकें। मेरा बजट 20000 रुपये है।",
  "ಕನ್ನಡ": "ನಮಸ್ಕಾರ! ನನ್ನದು ಒಂದು ಸಣ್ಣ ಬೇಕರಿ. ನನಗೆ ಆಧುನಿಕ ವೆಬ್‌ಸೈಟ್ ಬೇಕು, ಬೇಗ ಮಾಡಿಕೊಡಿ. ಜನರು ಮೆನು ನೋಡಬಹುದು ಮತ್ತು ಕೇಕ್ ಆರ್ಡರ್ ಮಾಡಬಹುದು. ನನ್ನ ಬಜೆಟ್ 20000 ರೂಪಾಯಿ.",
};
const STEPS = ["Hiding contact details…", "Reading the request…", "Checking every quote…", "Writing your questions…"];
const badge: Record<string, string> = { confirmed: "bg-forest text-white", unclear: "bg-amber-200 text-amber-900", missing: "bg-red-200 text-red-900" };
const mk: Record<string, string> = { confirmed: "bg-sage", unclear: "bg-amber-200" };
const card = "rounded-2xl p-5 shadow-sm";
const inp = "w-full rounded-lg border border-sage bg-white px-2 py-1 text-sm";
const btn = "rounded-xl bg-forest px-4 py-2 text-sm font-medium text-white disabled:opacity-40";
const impact = (slot: number) => { const w = SLOTS.find((s) => s.id === slot)?.w ?? 1; return w === 3 ? "High" : w === 2 ? "Medium" : "Low"; };
type Q = { slot: number; q: string; note: string; tailored?: boolean };

function Original({ t, pts }: { t: string; pts: any[] }) {
  const s = pts.filter((p) => p.start != null).sort((a, b) => a.start - b.start);
  let i = 0; const out: any[] = [];
  s.forEach((p, k) => { if (p.start < i) return; out.push(t.slice(i, p.start)); out.push(<mark key={k} className={`rounded px-0.5 ${mk[p.label]}`}>{t.slice(p.start, p.end)}</mark>); i = p.end; });
  out.push(t.slice(i));
  return <p className="whitespace-pre-wrap leading-7">{out}</p>;
}

export default function Home() {
  const [text, setText] = useState(""); const [hide, setHide] = useState("");
  const [res, setRes] = useState<any>(null); const [rows, setRows] = useState<Row[]>([]); const [qs, setQs] = useState<Q[]>([]);
  const [editQ, setEditQ] = useState<number | null>(null); const [busy, setBusy] = useState(false); const [step, setStep] = useState(0);
  const [err, setErr] = useState(""); const [done, setDone] = useState("");
  const hideList = hide.split(",").map((x) => x.trim()).filter(Boolean);
  const preview = mask(text, hideList).masked;
  const tailored = res?.tailored ?? {};
  useEffect(() => { if (!busy) return; setStep(0); const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1800); return () => clearInterval(t); }, [busy]);

  function update(r: Row[]) { setRows(r); setQs(build(r, tailored).questions); setEditQ(null); }
  const setStatus = (id: number, status: Row["status"]) => update(rows.map((x) => (x.id === id ? { ...x, status } : x)));

  async function run() {
    setBusy(true); setErr(""); setRes(null); setRows([]); setQs([]); setEditQ(null); // never show a previous result
    try {
      const r = await fetch("/api/review", { method: "POST", cache: "no-store", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, hide: hideList }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Something went wrong.");
      setRes(d); setRows(d.rows); setQs(build(d.rows, d.tailored || {}).questions);
    } catch (e: any) { setErr(e.message || "Something went wrong. Try again."); }
    setBusy(false);
  }
  async function copy(name: string, t: string) {
    try { await navigator.clipboard.writeText(t); setDone(name); setTimeout(() => setDone(""), 1500); } catch { alert("Copy failed. Select the text and press Ctrl+C."); }
  }
  function csv() { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\uFEFF" + reportCsv(rows, qs)], { type: "text/csv" })); a.download = "briefready-report.csv"; a.click(); }
  const n = (s: string) => rows.filter((r) => r.status === s).length;
  const rd = rows.length ? readiness(rows) : null;
  const goal = rows.find((r) => r.id === 1);
  const nextStep = (r: Row) => (r.status === "confirmed" ? "Settled" : qs.find((x) => x.slot === r.id)?.q ?? r.q);
  let lastGroup = "";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <section className={`${card} bg-sand print:hidden`}>
        <h1 className="mb-1 text-xl font-semibold">Client request</h1>
        <p className="mb-2 text-sm text-ink/70">Paste the message you received, in English, Hindi, Kannada or a mix. You get a report of what is clear, vague or missing, and questions to send back.</p>
        <textarea className={inp + " h-32 p-3 leading-6"} placeholder="Paste a client request here" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} />
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink/70">Try an example:</span>
          {Object.keys(EX).map((k) => <button key={k} className="rounded-full bg-white px-3 py-1 text-forest underline" onClick={() => setText(EX[k])}>{k}</button>)}
          <input className={inp + " max-w-xs"} placeholder="Hide names (comma separated)" value={hide} onChange={(e) => setHide(e.target.value)} />
        </div>
        {text && <details className="mt-2 text-sm text-ink/70"><summary className="cursor-pointer">What will be sent to the AI</summary><p className="mt-1 whitespace-pre-wrap rounded-lg bg-white p-2">{preview}</p></details>}
        <p className="mt-3 text-xs text-ink/70">By clicking Agree and review, you agree that the text, with contact details hidden, is sent to Google&apos;s Gemini API, which may use it to improve Google products. Please do not paste personal or confidential details.</p>
        <button disabled={text.trim().length < 15 || busy} onClick={run} className={btn + " mt-2 inline-flex items-center gap-2"}>{busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}{busy ? "Reviewing…" : "Agree and review"}</button>
        {text.trim().length < 15 && <span className="ml-3 text-xs text-ink/60">Paste or choose an example first (at least 15 characters).</span>}
        {err && <p className="mt-2 text-sm text-red-700">{err}</p>}
      </section>

      {busy && <div className="grid place-items-center py-16"><Spinner label={STEPS[step]} /></div>}
      {!res && !busy && <section className={`${card} mt-5 bg-mint`}><h2 className="mb-2 font-semibold">How it works</h2><ol className="list-decimal space-y-1 pl-5 text-sm"><li>Paste a client request, or click an example.</li><li>Click Agree and review.</li><li>BriefReady marks 13 project decisions as confirmed, unclear or missing, quoting the client&apos;s words, and writes questions for this request.</li></ol></section>}

      {res && rd && (<div className="mt-6 space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className={`${card} bg-sage`}><p className="text-xs uppercase tracking-wide">Readiness</p><p className={`mt-1 inline-block rounded-full px-3 py-1 text-sm font-semibold ${rd.tone}`}>{rd.label}</p><p className="mt-2 text-sm">{rd.note}</p></div>
          <div className={`${card} bg-mint`}><p className="text-xs uppercase tracking-wide">Decisions confirmed</p><p className="text-3xl font-semibold">{n("confirmed")}<span className="text-lg"> / {rows.length}</span></p>
            <div className="my-2 h-2 rounded-full bg-white"><div className="h-2 rounded-full bg-forest" style={{ width: `${(n("confirmed") / rows.length) * 100}%` }} /></div><p className="text-sm">{n("unclear")} unclear · {n("missing")} missing</p></div>
          <div className={`${card} bg-sand`}><p className="text-xs uppercase tracking-wide">Draft</p><p className="mt-1 text-sm">Review before sending. {res.mode === "ai" ? `Read by the AI (${res.model}).` : "Read in basic mode."}</p></div>
        </div>
        <div className="grid gap-4 md:grid-cols-3 print:hidden">
          <div className="rounded-2xl border border-forest/30 bg-white p-4 text-sm"><p className="text-xs font-semibold uppercase text-forest">Improvement 1 · Fork Questions</p><p className="mt-1">{qs.length} questions ranked by how much each answer changes the work{qs.some((x) => x.tailored) ? ", written for this request." : "."}</p></div>
          <div className="rounded-2xl border border-forest/30 bg-white p-4 text-sm"><p className="text-xs font-semibold uppercase text-forest">Improvement 2 · Goal check</p><p className="mt-1">{goal?.status === "confirmed" ? <>Goal stated: “{goal.quote}”</> : <>No clear goal found, so “{qs[0]?.q}” is asked first.</>}</p></div>
          <div className="rounded-2xl border border-forest/30 bg-white p-4 text-sm"><p className="text-xs font-semibold uppercase text-forest">Improvement 3 · Privacy masking</p><p className="mt-1">{res.hidden.contacts + res.hidden.names > 0 ? `${res.hidden.contacts} contact detail(s) and ${res.hidden.names} name(s) hidden before the AI call.` : "No contact details found. Masking runs on every request."}</p></div>
        </div>
        <div className="space-y-2">
          {res.mode === "basic" && <p className="rounded-xl bg-amber-100 p-3 text-sm">Basic mode: the AI was not used, so fewer points were found and the questions are standard ones. <b>Why:</b> {res.reason}</p>}
          {!looksLikeWebsite(res.original) && <p className="rounded-xl bg-amber-100 p-3 text-sm">This does not look like a website request. BriefReady reviews website projects, so most decisions show as missing.</p>}
          {res.rejected.length > 0 && <p className="rounded-xl bg-red-100 p-3 text-sm"><b>Could not verify:</b> {res.rejected.length} AI point(s) were removed because their quote is not in the request.</p>}
        </div>

        <section className={`${card} bg-white`}>
          <div className="mb-1 flex flex-wrap items-center gap-2 print:hidden">
            <h2 className="mr-auto text-lg font-semibold">Project report</h2>
            <button className={btn} onClick={() => copy("report", reportText(rows, qs))}>{done === "report" ? "Copied" : "Copy report"}</button>
            <button className={btn} onClick={csv}>Download CSV</button>
            <button className={btn} onClick={() => window.print()}>Print / Save as PDF</button>
          </div>
          <h2 className="mb-2 hidden text-lg font-semibold print:block">BriefReady project report</h2>
          <p className="mb-2 text-xs text-ink/60 print:hidden">Think a label is wrong? Click the coloured status and choose another one. The questions update.</p>
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead><tr className="bg-forest text-white"><th className="p-2">Decision</th><th className="p-2">Status</th><th className="p-2">What the client said</th><th className="p-2">Next step</th></tr></thead>
            <tbody>{rows.map((r) => { const g = GROUP[r.id] !== lastGroup; lastGroup = GROUP[r.id]; return (<>
              {g && <tr key={"g" + r.id}><td colSpan={4} className="bg-mint px-2 py-1 text-xs font-semibold uppercase tracking-wide text-forest">{GROUP[r.id]}</td></tr>}
              <tr key={r.id} className="border-b border-sand align-top">
                <td className="p-2 font-medium">{r.name}</td>
                <td className="p-2"><select title="Click to change this label" aria-label={`Status for ${r.name}`} className={`cursor-pointer rounded-full px-2 py-0.5 text-xs font-medium ${badge[r.status]}`} value={r.status} onChange={(e) => setStatus(r.id, e.target.value as Row["status"])}><option value="confirmed">✓ Confirmed</option><option value="unclear">~ Unclear</option><option value="missing">✕ Missing</option></select></td>
                <td className="p-2">{r.status === "missing" ? <span className="text-ink/50">Not mentioned</span> : said(r)}</td>
                <td className="p-2 text-ink/80">{nextStep(r)}</td></tr></>); })}</tbody></table></div>
        </section>

        <section className={`${card} bg-mint`}>
          <div className="mb-2 flex flex-wrap items-center gap-2 print:hidden"><h2 className="mr-auto text-lg font-semibold">Questions to send the client</h2>
            <button className={btn} onClick={() => copy("q", qs.map((x, i) => `${i + 1}. ${x.q}`).join("\n"))}>{done === "q" ? "Copied" : "Copy questions"}</button>
            <button className={btn} onClick={() => copy("link", `${location.origin}/client#q=${encodeURIComponent(JSON.stringify(qs.map((x) => x.q)))}`)}>{done === "link" ? "Link copied" : "Copy link for the client"}</button></div>
          <h2 className="mb-2 hidden text-lg font-semibold print:block">Questions to send the client</h2>
          <table className="w-full text-left text-sm"><thead><tr className="bg-forest text-white"><th className="w-8 p-2">#</th><th className="p-2">Question</th><th className="p-2">Impact</th><th className="p-2">Why it matters to the build</th></tr></thead>
            <tbody>{qs.map((x, i) => (<tr key={x.slot} className="border-b border-white align-top"><td className="p-2">{i + 1}</td>
              <td className="p-2">{editQ === x.slot ? <input autoFocus aria-label={`Question ${i + 1}`} className={inp} value={x.q} onChange={(e) => setQs(qs.map((y) => (y.slot === x.slot ? { ...y, q: e.target.value } : y)))} onBlur={() => setEditQ(null)} /> : <>{x.q} <button className="ml-1 text-xs text-forest underline print:hidden" onClick={() => setEditQ(x.slot)}>edit</button></>}</td>
              <td className="p-2">{impact(x.slot)}</td><td className="p-2 text-ink/80">{x.note}</td></tr>))}</tbody></table>
          <p className="mt-2 text-xs text-ink/60 print:hidden">The client answers in their own words. The link opens a simple page where they can answer and send you a clear reply.</p>
        </section>

        <section className={`${card} bg-sand`}><h2 className="mb-2 text-lg font-semibold">Original request</h2><Original t={res.original} pts={res.points} />
          <p className="mt-3 text-xs"><mark className="bg-sage px-1">Confirmed</mark> <mark className="bg-amber-200 px-1">Unclear or vague</mark> Missing items have no quote.</p></section>
      </div>)}
    </main>
  );
}
