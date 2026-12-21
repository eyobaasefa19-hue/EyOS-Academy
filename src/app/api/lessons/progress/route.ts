import { recordActivity } from '../../../../lib/streak';
import { sameOriginOrError } from '../../../../lib/origin';
import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { requireUser, authErrorResponse } from '../../../../lib/auth';
import { rateLimit } from '../../../../lib/rate-limit';
import { awardXp } from '../../../../lib/xp';

export async function POST(req: Request) {
  const originErr = sameOriginOrError(req);
  if (originErr) return originErr;

  let profile;
  try {
    profile = await requireUser();
  } catch (e) {
    return authErrorResponse(e);
  }

  const rl = await rateLimit(`progress:${profile.id}`, 30, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'ብዙ ጥያቄ ልከዋል፤ እባክዎ ቆይተው ይሞክሩ።' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  let body: { lessonId?: unknown; isCompleted?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const lessonId = typeof body.lessonId === 'string' ? body.lessonId.trim() : '';
  const isCompleted = body.isCompleted === undefined ? true : body.isCompleted === true;

  if (!lessonId || lessonId.length > 100) {
    return NextResponse.json({ error: 'Lesson ID ያስፈልጋል' }, { status: 400 });
  }

  try {
    // ትምህርቱ በ DB ውስጥ መኖሩን ያረጋግጣል (ሽልማቱን ከ client ሳይሆን ከ server ደንብ ብቻ)
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { id: true, courseId: true, isFreePreview: true },
    });

    // ⚠️ ኮርሶች ገና mock data ናቸው (Phase 2: ኮርሶችን ከ DB ማንበብ)።
    // እስከዚያ ድረስ በ localStorage ይቀመጣሉ፤ እዚህ ምንም አይጻፍም፣ ሽልማትም አይሰጥም።
    if (!lesson) {
      return NextResponse.json({ success: true, persisted: false, rewardGiven: false });
    }

    // መዳረሻ፦ ነፃ ቅድመ-እይታ ወይም ምዝገባ ያስፈልጋል
    if (!lesson.isFreePreview) {
      const enrolled = await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: profile.id, courseId: lesson.courseId } },
        select: { id: true },
      });
      if (!enrolled) {
        return NextResponse.json(
          { error: 'ይህንን ትምህርት ለመጨረስ መጀመሪያ ይመዝገቡ።', code: 'NOT_ENROLLED' },
          { status: 403 }
        );
      }
    }

    const progress = await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: profile.id, lessonId } },
      update: { isCompleted },
      create: { userId: profile.id, lessonId, isCompleted },
    });

    // ሽልማት ለመጀመሪያ ጊዜ መጨረስ ብቻ፤ ደግሞ ማጠናቀቅ/ማስቀረት XP አያስገኝም (XpEvent unique)።
  await recordActivity(profile.id).catch(() => {});
    const reward = isCompleted ? await awardXp(profile.id, 'LESSON_COMPLETE', lessonId) : null;

    return NextResponse.json({
      success: true,
      persisted: true,
      progress,
      rewardGiven: reward?.awarded ?? false,
      newXp: reward?.xpPoints ?? profile.xpPoints,
      newCoins: reward?.coins ?? profile.coins,
      level: reward?.level,
    });
  } catch (error) {
    console.error('Lesson Progress API Error:', error);
    return NextResponse.json({ error: 'የትምህርቱን ሂደት መመዝገብ አልተቻለም' }, { status: 500 });
  }
}
