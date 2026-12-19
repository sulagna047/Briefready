// Shared rate limit. With Upstash Redis (set up in Vercel Storage) the count is shared by every server instance.
// Without it, a per-instance memory counter is used, which is weaker because Vercel runs several instances.
const mem = new Map<string, number[]>();
export async function allowed(ip: string, limit = 20, windowSec = 600): Promise<boolean> {
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  if (url && token) {
    try {
      const key = `briefready:rl:${ip}:${Math.floor(Date.now() / (windowSec * 1000))}`;
      const r = await fetch(`${url}/pipeline`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify([["INCR", key], ["EXPIRE", key, windowSec]]), signal: AbortSignal.timeout(2000) });
      const d = await r.json();
      return Number(d?.[0]?.result) <= limit;
    } catch { /* fall back to memory if the store is unreachable */ }
  }
  const now = Date.now(); const recent = (mem.get(ip) ?? []).filter((t) => now - t < windowSec * 1000);
  if (recent.length >= limit) return false;
  mem.set(ip, [...recent, now]);
  return true;
}
