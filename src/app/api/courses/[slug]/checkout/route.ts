import { sameOriginOrError } from '../../../../../lib/origin';
import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../../lib/prisma';
import { requireUser, authErrorResponse } from '../../../../../lib/auth';
import { rateLimit } from '../../../../../lib/rate-limit';
import { CATALOG } from '../../../../../lib/catalog';
import { initializeTransaction } from '../../../../../lib/chapa';
import { PAYMENTS_ENABLED } from '../../../../../lib/payments';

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

  const rl = await rateLimit(`checkout:${profile.id}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: 'ብዙ ጥያቄ ልከዋል፤ እባክዎ ቆይተው ይሞክሩ።' }, { status: 429 });
  }

  // ዋጋው ሁልጊዜ ከ server catalog ነው — ከ client አይቀበልም
  const { slug } = await params;
  const entry = CATALOG[slug];
  if (!entry) return NextResponse.json({ error: 'ኮርሱ አልተገኘም' }, { status: 404 });
  if (entry.price > 0 && !PAYMENTS_ENABLED) {
    return NextResponse.json({ error: 'ክፍያው ገና አልነቃም፤ በቅርቡ ይገኛል።', code: 'PAYMENTS_DISABLED' }, { status: 503 });
  }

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

    // ነፃ ኮርስ: ወዲያውኑ ይመዝገብ
    if (entry.price <= 0) {
      await prisma.enrollment.upsert({
        where: { userId_courseId: { userId: profile.id, courseId: course.id } },
        update: {},
        create: { userId: profile.id, courseId: course.id },
      });
      return NextResponse.json({ success: true, enrolled: true });
    }

    // ለተከፈለ ኮርስ: አስቀድሞ የተከፈለ ከሆነ አትክፈል
    const already = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: profile.id, courseId: course.id } },
    });
    if (already) return NextResponse.json({ success: true, enrolled: true });

    // P1-05: ከ1 ሰዓት በላይ የቆዩ PENDING ክፍያዎች ለዚህ ተማሪና ኮርስ → FAILED
    await prisma.payment.updateMany({
      where: {
        userId: profile.id,
        courseId: course.id,
        status: 'PENDING',
        createdAt: { lt: new Date(Date.now() - 60 * 60 * 1000) },
      },
      data: { status: 'FAILED' },
    });

    const txRef = `eyos-${randomUUID()}`;
    await prisma.payment.create({
      data: {
        userId: profile.id,
        courseId: course.id,
        amount: Math.round(entry.price * 100), // ሳንቲም
        currency: 'ETB',
        status: 'PENDING',
        txRef,
      },
    });

    const origin = req.nextUrl.origin;
    let checkoutUrl: string;
    try {
      checkoutUrl = await initializeTransaction({
        amount: entry.price,
        currency: 'ETB',
        email: profile.email,
        firstName: profile.fullName || profile.username || 'Student',
        lastName: 'EyOS',
        txRef,
        returnUrl: `${origin}/api/payments/verify?tx_ref=${encodeURIComponent(txRef)}`,
        title: 'EyOS Academy',
        description: entry.title,
      });
    } catch (initErr) {
      // Chapa ካልጀመረ ክፍያው ወዲያው FAILED — PENDING አይቀርም
      await prisma.payment.updateMany({
        where: { txRef, status: 'PENDING' },
        data: { status: 'FAILED' },
      });
      throw initErr;
    }

    return NextResponse.json({ success: true, checkoutUrl });
  } catch (error) {
    const msg = error instanceof Error ? error.message : '';
    // ክፍያ ገና ካልነቃ (ቁልፍ የለም) — ተማሪው «እንደገና ይሞክሩ» እንዳያይ ግልጽ መልዕክት
    if (msg.includes('not configured')) {
      return NextResponse.json({ error: 'ክፍያው ገና አልነቃም፤ በቅርቡ ይገኛል።', code: 'PAYMENTS_DISABLED' }, { status: 503 });
    }
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'ክፍያውን መጀመር አልተቻለም፤ እንደገና ይሞክሩ።' }, { status: 500 });
  }
}
