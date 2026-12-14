import { Prisma } from '@prisma/client';
import { prisma } from './prisma';

/**
 * የXP/Coin ደንቦች — ከ client በፍጹም አይመጡም።
 * dailyXpCap: በUTC ቀን ውስጥ ከዚህ source ሊገኝ የሚችል ከፍተኛ XP።
 */
export const XP_RULES = {
  LESSON_COMPLETE: { xp: 15, coins: 5, dailyXpCap: null as number | null },
  AI_CHAT: { xp: 5, coins: 0, dailyXpCap: 50 as number | null },
  PRACTICE: { xp: 20, coins: 5, dailyXpCap: 60 as number | null },
} as const;

export type XpSource = keyof typeof XP_RULES;

export const levelFromXp = (xp: number) => Math.floor(xp / 1000) + 1;

export type AwardResult = {
  awarded: boolean;
  reason?: 'already_awarded' | 'daily_cap';
  xpPoints: number;
  coins: number;
  level: number;
};

function startOfUtcDay() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * ሽልማት ይሰጣል (idempotent): (userId, source, refId) አንዴ ብቻ።
 * የ XP ድምር፣ Coins እና Level በአንድ transaction ውስጥ ይዘምናሉ።
 */
export async function awardXp(
  userId: string,
  source: XpSource,
  refId: string
): Promise<AwardResult> {
  const rule = XP_RULES[source];

  try {
    return await prisma.$transaction(async (tx) => {
      if (rule.dailyXpCap !== null) {
        const agg = await tx.xpEvent.aggregate({
          _sum: { xp: true },
          where: { userId, source, createdAt: { gte: startOfUtcDay() } },
        });
        if ((agg._sum.xp ?? 0) + rule.xp > rule.dailyXpCap) {
          const u = await tx.userProfile.findUniqueOrThrow({ where: { id: userId } });
          return {
            awarded: false,
            reason: 'daily_cap' as const,
            xpPoints: u.xpPoints,
            coins: u.coins,
            level: levelFromXp(u.xpPoints),
          };
        }
      }

      await tx.xpEvent.create({
        data: { userId, source, refId, xp: rule.xp, coins: rule.coins },
      });

      const updated = await tx.userProfile.update({
        where: { id: userId },
        data: {
          xpPoints: { increment: rule.xp },
          coins: { increment: rule.coins },
          lastActive: new Date(),
        },
      });

      const level = levelFromXp(updated.xpPoints);
      if (level !== updated.currentLevel) {
        await tx.userProfile.update({ where: { id: userId }, data: { currentLevel: level } });
      }

      return { awarded: true, xpPoints: updated.xpPoints, coins: updated.coins, level };
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      const u = await prisma.userProfile.findUniqueOrThrow({ where: { id: userId } });
      return {
        awarded: false,
        reason: 'already_awarded',
        xpPoints: u.xpPoints,
        coins: u.coins,
        level: levelFromXp(u.xpPoints),
      };
    }
    throw e;
  }
}
