import { prisma } from './prisma';

/**
 * P1-06: በዳታቤዝ የተመሠረተ የጥያቄ ገደብ (fixed window)።
 * ✅ ሁሉም serverless instances አንድ ቆጣሪ ይጋራሉ (በmemory ላይ አይመሰረትም)።
 * ✅ አንድ atomic SQL upsert — ሁለት ጥያቄ በአንድ ጊዜ ቢመጡ ቆጠራው አይጠፋም።
 * ⚠️ ዳታቤዙ ቢወድቅ ፈቃድ ይሰጣል (fail-open) ድረ-ገጹ እንዳይቆም፣ ስህተቱ ይመዘገባል።
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  const resetAt = new Date(Date.now() + windowMs);
  try {
    const rows = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "count"   = CASE WHEN "RateLimit"."resetAt" < (now() AT TIME ZONE 'UTC') THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" < (now() AT TIME ZONE 'UTC') THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
      RETURNING "count", "resetAt"
    `;
    const row = rows[0];
    if (!row || row.count <= limit) return { ok: true };
    const untilMs = new Date(row.resetAt).getTime() - Date.now();
    return { ok: false, retryAfterSec: Math.max(1, Math.ceil(untilMs / 1000)) };
  } catch (err) {
    console.error('rateLimit db error (fail-open):', err);
    return { ok: true };
  }
}
