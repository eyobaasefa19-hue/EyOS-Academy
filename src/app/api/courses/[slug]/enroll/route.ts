import { sameOriginOrError } from '../../../../../lib/origin';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { requireUser, authErrorResponse } from '../../../../../lib/auth';
import { rateLimit } from '../../../../../lib/rate-limit';
import { decideEnrollment } from '../../../../../lib/enrollment-rules';

export const runtime = 'nodejs';

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const originErr = sameOriginOrError(req);
  if (originErr) return originErr;

  let profile;
  try {
    profile = await requireUser();
  } catch (e) {
    return authErrorResponse(e);
  }

  const rl = await rateLimit(`enroll:${profile.id}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'ብዙ ጥያቄ ልከዋል፤ እባክዎ ቆይተው ይሞክሩ።' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  const { slug } = await params;
  const decision = decideEnrollment(slug);
  if (decision.kind === 'not_found') {
    return NextResponse.json({ error: 'ኮርሱ አልተገኘም' }, { status: 404 });
  }
  if (decision.kind === 'payment_required') {
    return NextResponse.json(
      { error: 'ይህ ኮርስ የክፍያ ስርዓት ገና ስላልተጀመረ አሁን መመዝገብ አይቻልም።', code: 'PAYMENT_REQUIRED' },
      { status: 402 }
    );
  }
  const entry = decision.entry;

  try {
    const course = await prisma.course.upsert({
      where: { slug: entry.slug },
      update: {},
      create: {
        slug: entry.slug,
        title: entry.title,
        subtitle: entry.subtitle,
        description: entry.description,
        category: entry.category,
        price: entry.price,
        isPublished: true,
      },
    });

    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: profile.id, courseId: course.id } },
      update: {},
      create: { userId: profile.id, courseId: course.id },
    });

    return NextResponse.json({ success: true, enrolled: true, slug: entry.slug });
  } catch (error) {
    console.error('Enroll error:', error);
    return NextResponse.json({ error: 'ምዝገባው አልተሳካም፤ እንደገና ይሞክሩ።' }, { status: 500 });
  }
}
