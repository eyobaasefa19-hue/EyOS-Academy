import { prisma } from './prisma';

export const APP_TZ = 'Africa/Addis_Ababa';

/** P2-05: በቀን የሚያስፈልግ የእንቅስቃሴ ብዛት (ዒላማ)። */
export const DAILY_GOAL = 3;
/** ዕለታዊ ግብ በመቶኛ (ከ100 አይበልጥም) */
export function dailyGoalPercent(todayActivities: number): number {
  return Math.min(100, Math.round((todayActivities / DAILY_GOAL) * 100));
}

/** ዛሬ (በ Addis Ababa ሰዓት) ቀን "YYYY-MM-DD" */
export function addisDay(d: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: APP_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

/** ቀን "YYYY-MM-DD" ላይ ቀን መቀነስ (የ UTC ሒሳብ — ቀኑ ብቻ ስለሆነ ደህና ነው) */
function shiftDay(day: string, delta: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d) + delta * 86_400_000;
  return new Date(t).toISOString().slice(0, 10);
}

/** ለዛሬ አንድ እንቅስቃሴ ይመዘግባል (idempotent በቀን አንድ ረድፍ)። */
export async function recordActivity(userId: string): Promise<void> {
  const day = addisDay();
  await prisma.studyLog.upsert({
    where: { userId_day: { userId, day } },
    update: { activities: { increment: 1 } },
    create: { userId, day, activities: 1 },
  });
}

/**
 * ተከታታይ ቀናት።
 *  - ዛሬ ካለ → ዛሬ ጀምሮ ወደ ኋላ።
 *  - ዛሬ ገና ካልነበረ → ትናንት ጀምሮ (ዛሬ እስኪያደርጉ ድረስ streak አይሰበርም)።
 */
export async function computeStreak(userId: string): Promise<{ streak: number; todayActivities: number }> {
  const today = addisDay();
  const rows = await prisma.studyLog.findMany({
    where: { userId },
    orderBy: { day: 'desc' },
    take: 400,
    select: { day: true, activities: true },
  });
  const set = new Map(rows.map((r) => [r.day, r.activities]));
  const todayActivities = set.get(today) ?? 0;

  let cursor = todayActivities > 0 ? today : shiftDay(today, -1);
  let streak = 0;
  while (set.get(cursor) && (set.get(cursor) as number) > 0) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return { streak, todayActivities };
}
