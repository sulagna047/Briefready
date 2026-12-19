"use client";
import { useEffect, useState } from "react";
export function Spinner({ label }: { label?: string }) {
  return (<div className="text-center"><span className="mx-auto block h-12 w-12 animate-spin rounded-full border-4 border-sage border-t-forest" />{label && <p className="mt-3 text-sm text-forest">{label}</p>}</div>);
}
// Shown from the first paint until the app has loaded in the browser
export default function Splash() {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setTimeout(() => setOn(false), 350); return () => clearTimeout(t); }, []);
  if (!on) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-canvas"><Spinner label="Loading BriefReady…" /></div>;
}
