"use client";
import { useEffect, useState } from "react";
import { Spinner } from "../Splash";
import { build } from "@/lib/core";

const inp = "w-full rounded-xl border border-sage bg-white p-3 text-sm leading-6 focus:outline-none focus:ring-2 focus:ring-forest";
const btn = "rounded-xl bg-forest px-5 py-2 font-medium text-white disabled:opacity-40";
type Q = { q: string; why: string };

export default function Client() {
  const [text, setText] = useState("");
  const [qs, setQs] = useState<Q[]>([]); const [ans, setAns] = useState<string[]>([]); const [linked, setLinked] = useState(false);
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [out, setOut] = useState(""); const [copied, setCopied] = useState(false);

  useEffect(() => { // questions sent by the freelancer arrive in the link
    const m = location.hash.match(/q=([^&]+)/);
    if (!m) return;
    try { const a = JSON.parse(decodeURIComponent(m[1])); if (Array.isArray(a) && a.length) { setQs(a.slice(0, 8).map((q: unknown) => ({ q: String(q), why: "" }))); setAns(a.slice(0, 8).map(() => "")); setLinked(true); } } catch { /* ignore a broken link */ }
  }, []);

  async function getQuestions() {
    setBusy(true); setErr(""); setQs([]); setOut("");
    try {
      const r = await fetch("/api/review", { method: "POST", cache: "no-store", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, hide: [] }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Something went wrong.");
      const b = build(d.rows, d.tailored || {}).questions;
      setQs(b.map((x) => ({ q: x.q, why: x.note }))); setAns(b.map(() => ""));
    } catch (e: any) { setErr(e.message || "Something went wrong. Try again."); }
    setBusy(false);
  }
  function make() {
    const lines = qs.map((x, i) => `${i + 1}. ${x.q}\n   ${ans[i]?.trim() || "Not sure yet"}`);
    setOut(`Hello,\n\n${text.trim() ? `My request: ${text.trim()}\n\n` : ""}Here are my answers:\n\n${lines.join("\n\n")}\n\nThank you.`);
  }
  async function copy() { try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { alert("Copy failed. Select the text and press Ctrl+C."); } }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <section className="rounded-2xl bg-sand p-5">
        <h1 className="text-xl font-semibold">Tell us what you need</h1>
        <p className="mt-1 text-sm text-ink/70">Write a few lines about your project, in English, Hindi or Kannada. We will ask a few simple questions, then give you a clear message to send to your developer.</p>
        {linked ? <p className="mt-3 rounded-xl bg-mint p-3 text-sm">Your developer sent you these questions. Answer what you can, and write &quot;Not sure&quot; if you are unsure.</p> : (<>
          <textarea className={inp + " mt-3 h-28"} placeholder="For example: I need a website for my bakery" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} />
          <p className="mt-3 text-xs text-ink/70">By clicking Agree and get my questions, you agree that your text is sent to Google&apos;s Gemini API to write the questions. Please do not include personal or confidential details.</p>
          <button disabled={text.trim().length < 15 || busy} onClick={getQuestions} className={btn + " mt-3 inline-flex items-center gap-2"}>{busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}{busy ? "Thinking…" : "Agree and get my questions"}</button>
          {err && <p className="mt-2 text-sm text-red-700">{err}</p>}</>)}
      </section>
      {busy && <div className="grid place-items-center py-10"><Spinner label="Writing your questions…" /></div>}
      {qs.length > 0 && (<section className="rounded-2xl bg-mint p-5">
        <h2 className="mb-3 text-lg font-semibold">Your questions</h2>
        <div className="space-y-4">{qs.map((x, i) => (<div key={i}><label className="block text-sm font-medium">{i + 1}. {x.q}</label>{x.why && <p className="text-xs text-ink/60">Why we ask: {x.why}</p>}
          <textarea className={inp + " mt-1 h-16"} value={ans[i] ?? ""} onChange={(e) => setAns(ans.map((a, k) => (k === i ? e.target.value : a)))} placeholder="Your answer (optional)" /></div>))}</div>
        <button onClick={make} className={btn + " mt-4"}>Create my clear message</button>
      </section>)}
      {out && (<section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-2 text-lg font-semibold">Your message</h2>
        <pre className="whitespace-pre-wrap rounded-xl bg-canvas p-3 text-sm leading-6">{out}</pre>
        <div className="mt-3 flex flex-wrap gap-2"><button onClick={copy} className={btn}>{copied ? "Copied" : "Copy message"}</button>
          <a className={btn + " inline-block"} href={`mailto:?subject=${encodeURIComponent("My project request")}&body=${encodeURIComponent(out)}`}>Open in email</a></div>
      </section>)}
    </main>
  );
}
