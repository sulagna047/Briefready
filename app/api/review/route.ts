import { NextResponse } from "next/server";
import { z } from "zod";
import { toRows } from "@/lib/core";
import { review } from "@/lib/review";
import { allowed } from "@/lib/ratelimit";

export const maxDuration = 60;
const Body = z.object({ text: z.string().min(15).max(5000), hide: z.array(z.string()).max(20).default([]) });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!(await allowed(ip))) return NextResponse.json({ error: "Too many reviews in a short time. Please wait a few minutes." }, { status: 429 });
  let body: z.infer<typeof Body>;
  try { body = Body.parse(await req.json()); } catch { return NextResponse.json({ error: "Paste a request of 15 to 5,000 characters." }, { status: 400 }); }
  const r = await review(body.text, body.hide);
  return NextResponse.json({ ...r, original: body.text, rows: toRows(r.points) }, { headers: { "cache-control": "no-store" } });
}
