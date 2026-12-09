import { NextRequest, NextResponse } from "next/server";

// In-memory sliding-window limiter (per server process). Enough to stop floods and
// scripted spam on a single-instance deployment; swap for Redis if we ever scale out.
type Bucket = { hits: number[] };
const buckets = new Map<string, Bucket>();
let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [k, b] of buckets) {
    if (!b.hits.length || now - b.hits[b.hits.length - 1] > 60 * 60_000) buckets.delete(k);
  }
}

/** Client address. The last X-Forwarded-For entry is the one added by our own proxy.
 *  Set TRUST_CF_IP=1 only if the site is reachable exclusively through Cloudflare. */
export function clientIp(req: NextRequest): string {
  if (process.env.TRUST_CF_IP === "1") {
    const cf = req.headers.get("cf-connecting-ip");
    if (cf) return cf.trim();
  }
  return req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() || "unknown";
}

/** Returns a 429 response when `name` was hit more than `max` times by this client in `windowMs`, else null. */
export function rateLimit(req: NextRequest, name: string, max: number, windowMs: number): NextResponse | null {
  const now = Date.now();
  sweep(now);
  const key = `${name}:${clientIp(req)}`;
  const b = buckets.get(key) ?? { hits: [] };
  b.hits = b.hits.filter((t) => now - t < windowMs);
  if (b.hits.length >= max) {
    const retry = Math.max(1, Math.ceil((b.hits[0] + windowMs - now) / 1000));
    buckets.set(key, b);
    return NextResponse.json(
      { error: "יותר מדי בקשות. נסו שוב בעוד כמה דקות." },
      { status: 429, headers: { "Retry-After": String(retry) } },
    );
  }
  b.hits.push(now);
  buckets.set(key, b);
  return null;
}
