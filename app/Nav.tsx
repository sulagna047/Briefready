"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function Nav() {
  const p = usePathname();
  const tab = (href: string, label: string) => <Link href={href} className={`rounded-full px-4 py-1.5 text-sm font-medium ${p === href ? "bg-forest text-white" : "text-forest hover:bg-sage/50"}`}>{label}</Link>;
  return (
    <header className="flex flex-wrap items-center gap-3 bg-mint px-6 py-3 print:hidden">
      <span className="grid h-8 w-8 grid-cols-2 gap-0.5 rounded-lg bg-forest p-1.5">{[0, 1, 2, 3].map((i) => <i key={i} className="rounded-sm bg-white/90" />)}</span>
      <b className="text-lg">BriefReady</b>
      <nav className="ml-4 flex gap-1">{tab("/", "For freelancers")}{tab("/client", "For clients")}</nav>
      <span className="ml-auto hidden text-sm text-forest md:block">Vague request in, clear brief out</span>
    </header>
  );
}
