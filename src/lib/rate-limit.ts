/**
 * ቀላል in-memory sliding-window rate limiter።
 * ⚠️ በ serverless (Vercel) ላይ እያንዳንዱ instance የራሱ memory ስላለው ግምታዊ ጥበቃ ነው።
 *    ለጠንካራ ገደብ Upstash Redis (@upstash/ratelimit) ወይም Vercel Firewall rate-limit ይጠቀሙ።
 */
type Bucket = number[];
const buckets = new Map<string, Bucket>();
let lastSweep = 0;

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();

  if (now - lastSweep > 60_000) {
    lastSweep = now;
    buckets.forEach((hits, k) => {
      if (hits.length === 0 || now - hits[hits.length - 1] > windowMs * 2) buckets.delete(k);
    });
  }

  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - hits[0])) / 1000)) };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { ok: true };
}
