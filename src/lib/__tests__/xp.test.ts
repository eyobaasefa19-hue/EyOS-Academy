import { describe, it, expect, vi } from 'vitest';

// Prisma ን አንጠቀምም — ንጹህ ሎጂክ ብቻ
vi.mock('../prisma', () => ({ prisma: {} }));

import { levelFromXp, XP_RULES } from '../xp';

describe('levelFromXp', () => {
  it('ከ0 እስከ 999 XP ደረጃ 1 ነው', () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(999)).toBe(1);
  });
  it('በ1000 XP ደረጃ 2 ይሆናል', () => {
    expect(levelFromXp(1000)).toBe(2);
  });
  it('ድንበሩን በትክክል ይቆርጣል', () => {
    expect(levelFromXp(2999)).toBe(3);
    expect(levelFromXp(3000)).toBe(4);
  });
});

describe('XP_RULES', () => {
  it('የትምህርት ማጠናቀቂያ 15 XP እና 5 ሳንቲም ነው', () => {
    expect(XP_RULES.LESSON_COMPLETE.xp).toBe(15);
    expect(XP_RULES.LESSON_COMPLETE.coins).toBe(5);
  });
  it('የAI ቻት ዕለታዊ ገደብ 50 XP ነው', () => {
    expect(XP_RULES.AI_CHAT.dailyXpCap).toBe(50);
  });
  it('የልምምድ ዕለታዊ ገደብ 60 XP ነው', () => {
    expect(XP_RULES.PRACTICE.dailyXpCap).toBe(60);
  });
});
