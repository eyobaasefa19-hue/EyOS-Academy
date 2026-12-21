import { sameOriginOrError } from '../../../../lib/origin';
import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../../../lib/prisma';
import { requireUser, authErrorResponse } from '../../../../lib/auth';
import { levelFromXp } from '../../../../lib/xp';
import { computeStreak, dailyGoalPercent } from '../../../../lib/streak';

const profileInclude = {
  enrollments: {
    include: { course: { include: { lessons: { select: { id: true, order: true } } } } },
  },
  progress: true,
} satisfies Prisma.UserProfileInclude;

type FullProfile = Prisma.UserProfileGetPayload<{ include: typeof profileInclude }>;

async function loadFullProfile(id: string): Promise<FullProfile> {
  return prisma.userProfile.findUniqueOrThrow({ where: { id }, include: profileInclude });
}

function buildUserResponse(user: FullProfile, study: { streak: number; todayActivities: number }) {
  const completedIds = new Set(user.progress.filter((p) => p.isCompleted).map((p) => p.lessonId));

  const currentXP = user.xpPoints ?? 0;
  const currentLevel = levelFromXp(currentXP); // ሁልጊዜ ከ XP የሚሰላ (stored level አይታመንም)
  const levelProgressPercent = Math.min(100, Math.round(((currentXP % 1000) / 1000) * 100));

  const enrolledCourses = user.enrollments.map((enrollment) => {
    const course = enrollment.course;
    const totalLessons = course.lessons.length;
    const completedLessons = course.lessons.filter((l) => completedIds.has(l.id)).length;
    // P3-02: ተማሪው ያቆመበት ትምህርት (የመጀመሪያው ያልተጠናቀቀ ቅደም ተከተል)። ሁሉም ከተጠናቀቀ የመጨረሻው።
    const ordered = [...course.lessons].sort((a, b) => a.order - b.order);
    const firstOpen = ordered.find((l) => !completedIds.has(l.id));
    const resumeOrder = ordered.length === 0 ? null : (firstOpen ? firstOpen.order : ordered[ordered.length - 1].order);
    return {
      resumeOrder,
      id: course.slug ?? course.id,
      title: course.title,
      description: course.description || '',
      thumbnail: course.thumbnail || null,
      totalLessons,
      completedLessons,
      progressPercentage: totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0,
    };
  });

  const base = {
    id: user.id,
    email: user.email,
    fullName: user.fullName || user.username,
    avatarUrl: user.avatarUrl || null,
    bio: user.bio || null,
    role: user.role,
    xpPoints: currentXP,
    coins: user.coins ?? 0,
    streakDays: study.streak,
    currentLevel,
    levelProgressPercent,
  };

  return NextResponse.json({
    success: true,
    user: {
      ...base,
      username: user.username || user.fullName || user.email.split('@')[0],
      streak: study.streak,
      // ዕለታዊ ግብ = ዛሬ ከ DAILY_GOAL እንቅስቃሴዎች ስንቱ ተሠርቷል (%)
      dailyGoalPercent: dailyGoalPercent(study.todayActivities),
    },
    profile: base,
    stats: {
      totalCompletedLessons: completedIds.size,
      totalEnrolledCourses: user.enrollments.length,
    },
    enrolledCourses,
  });
}

async function handleRead() {
  try {
    const profile = await requireUser();
    const [full, study] = await Promise.all([loadFullProfile(profile.id), computeStreak(profile.id)]);
    return buildUserResponse(full, study);
  } catch (e) {
    try {
      return authErrorResponse(e);
    } catch {
      console.error('Profile read error:', e);
      return NextResponse.json({ error: 'የተማሪ መረጃ ማግኘት አልተቻለም' }, { status: 500 });
    }
  }
}

// ማንነት ሁል ጊዜ ከ session ነው — ከ query/body የሚመጣ email ችላ ይባላል።
export async function GET() {
  return handleRead();
}

// ለድሮ ደንበኞች (dashboard) ተኳሃኝነት — body ችላ ይባላል
export async function POST() {
  return handleRead();
}

const MAX_NAME = 80;
const MAX_BIO = 300;
const MAX_AVATAR_URL = 2048;
const MAX_AVATAR_DATA = 200_000; // ~150KB ምስል (client አስቀድሞ ይጨመቃል)
const DATA_IMAGE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function validateAvatar(v: unknown): { ok: true; value: string | null } | { ok: false } {
  if (v === null || v === '') return { ok: true, value: null };
  if (typeof v !== 'string') return { ok: false };
  if (v.startsWith('data:')) {
    return v.length <= MAX_AVATAR_DATA && DATA_IMAGE.test(v) ? { ok: true, value: v } : { ok: false };
  }
  if (v.length > MAX_AVATAR_URL) return { ok: false };
  try {
    return new URL(v).protocol === 'https:' ? { ok: true, value: v } : { ok: false };
  } catch {
    return { ok: false };
  }
}

// PUT — ፕሮፋይል ማስተካከያ (fullName, bio, avatarUrl ብቻ)
// Email መቀየር በ Supabase Auth (supabase.auth.updateUser) ነው እንጂ እዚህ አይደለም።
export async function PUT(req: Request) {
  const originErr = sameOriginOrError(req);
  if (originErr) return originErr;

  let profile;
  try {
    profile = await requireUser();
  } catch (e) {
    return authErrorResponse(e);
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const data: Prisma.UserProfileUpdateInput = {};

    if (body.fullName !== undefined) {
      const name = typeof body.fullName === 'string' ? body.fullName.trim() : '';
      if (!name || name.length > MAX_NAME) {
        return NextResponse.json({ error: `ስም ከ 1 እስከ ${MAX_NAME} ፊደላት መሆን አለበት` }, { status: 400 });
      }
      data.fullName = name;
      data.username = name;
    }

    if (body.bio !== undefined) {
      if (body.bio !== null && (typeof body.bio !== 'string' || body.bio.length > MAX_BIO)) {
        return NextResponse.json({ error: `Bio ከ ${MAX_BIO} ፊደላት መብለጥ የለበትም` }, { status: 400 });
      }
      data.bio = body.bio === null ? null : (body.bio as string).trim();
    }

    if (body.avatarUrl !== undefined) {
      const avatar = validateAvatar(body.avatarUrl);
      if (!avatar.ok) {
        return NextResponse.json({ error: 'የፎቶ አድራሻው ትክክል አይደለም ወይም ከመጠን በላይ ትልቅ ነው' }, { status: 400 });
      }
      data.avatarUrl = avatar.value;
    }

    const updated = await prisma.userProfile.update({
      where: { id: profile.id },
      data,
      select: { id: true, email: true, fullName: true, username: true, bio: true, avatarUrl: true },
    });

    return NextResponse.json({ success: true, message: 'ፕሮፋይል በትክክል ተስተካክሏል', user: updated });
  } catch (error) {
    console.error('Profile PUT Error:', error);
    return NextResponse.json({ error: 'ፕሮፋይሉን ማዘመን አልተቻለም፤ እባክዎ እንደገና ይሞክሩ' }, { status: 500 });
  }
}
