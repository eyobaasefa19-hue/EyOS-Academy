import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.mock ከላይ ስለሚነሳ፣ ተለዋዋጩ በ vi.hoisted ውስጥ መታወጅ አለበት
const { findMany } = vi.hoisted(() => ({ findMany: vi.fn() }));
vi.mock('../prisma', () => ({ prisma: { studyLog: { findMany } } }));

import { dailyGoalPercent, addisDay, computeStreak, DAILY_GOAL } from '../streak';

beforeEach(() => {
  findMany.mockReset();
});

describe('dailyGoalPercent', () => {
  it('ዒላማው 3 ነው', () => {
    expect(DAILY_GOAL).toBe(3);
  });
  it('ምንም እንቅስቃሴ ከሌለ 0%', () => {
    expect(dailyGoalPercent(0)).toBe(0);
  });
  it('1 እንቅስቃሴ ~33%', () => {
    expect(dailyGoalPercent(1)).toBe(33);
  });
  it('ዒላማው ሲደርስ 100%', () => {
    expect(dailyGoalPercent(3)).toBe(100);
  });
  it('ከዒላማ በላይ ቢሆን ከ100% አይበልጥም', () => {
    expect(dailyGoalPercent(10)).toBe(100);
  });
});

describe('addisDay (Africa/Addis_Ababa, UTC+3)', () => {
  it('ከእኩለ ሌሊት በኋላ አዲስ ቀን ነው', () => {
    // 21:30 UTC = 00:30 በአዲስ አበባ (በሚቀጥለው ቀን)
    expect(addisDay(new Date('2026-12-26T21:30:00Z'))).toBe('2026-12-27');
  });
  it('ከእኩለ ሌሊት በፊት ያለው ቀን ይቆያል', () => {
    // 20:59 UTC = 23:59 በአዲስ አበባ
    expect(addisDay(new Date('2026-12-26T20:59:00Z'))).toBe('2026-12-26');
  });
});

describe('computeStreak', () => {
  it('ዛሬ ካለ ዛሬ ጀምሮ ይቆጥራል', async () => {
    const today = addisDay();
    findMany.mockResolvedValue([{ day: today, activities: 2 }]);
    const r = await computeStreak('u1');
    expect(r.todayActivities).toBe(2);
    expect(r.streak).toBe(1);
  });
  it('ዛሬ ባይኖርም ትናንት ካለ streak አይሰበርም', async () => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - 1);
    const yesterday = addisDay(d);
    findMany.mockResolvedValue([{ day: yesterday, activities: 1 }]);
    const r = await computeStreak('u1');
    expect(r.todayActivities).toBe(0);
    expect(r.streak).toBe(1);
  });
  it('ክፍተት ካለ ይቆማል', async () => {
    const today = addisDay();
    findMany.mockResolvedValue([
      { day: today, activities: 1 },
      { day: '1999-01-01', activities: 1 },
    ]);
    const r = await computeStreak('u1');
    expect(r.streak).toBe(1);
  });
});
