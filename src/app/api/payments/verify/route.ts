import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { verifyTransaction } from '../../../../lib/chapa';
import { CATALOG } from '../../../../lib/catalog';

export const runtime = 'nodejs';

/**
 * Chapa ከከፈለ በኋላ ተጠቃሚውን እዚህ ይመልሰዋል።
 * ደንቦች:
 *  - ዋጋው ሁልጊዜ ከ server catalog ነው (ከ DB ወይም ከ Chapa ምላሽ ብቻ አይደለም)።
 *  - Chapa "success" ካላለ → PENDING ይቀራል (ተጠቃሚው ዳግም ሊሞክር ይችላል)።
 *  - ዋጋ/ገንዘብ ካልተዛመደ → FAILED (ምዝገባ የለም)።
 *  - ሁለት ጥሪዎች ቢመጡ እንኳ enrolment አንድ ጊዜ ብቻ (conditional update + transaction)።
 */
export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;
  const txRef = req.nextUrl.searchParams.get('tx_ref') || '';
  if (!txRef) return NextResponse.redirect(`${origin}/dashboard?paid=0`);

  const payment = await prisma.payment.findUnique({
    where: { txRef },
    include: { course: true },
  });
  if (!payment) return NextResponse.redirect(`${origin}/dashboard?paid=0`);

  const slug = payment.course.slug || '';
  const courseUrl = `${origin}/courses/${slug}?paid=0`;

  if (payment.status === 'COMPLETED') {
    return NextResponse.redirect(`${origin}/dashboard?paid=1`);
  }
  if (payment.status !== 'PENDING') {
    return NextResponse.redirect(courseUrl);
  }

  try {
    const result = await verifyTransaction(txRef);

    // Chapa ገና "success" አላለም → PENDING ይቀራል
    if (!result.paid) {
      return NextResponse.redirect(courseUrl);
    }

    // ዋጋ = server catalog (ቁጥር ለቁጥር)፤ ገንዘብ = ETB
    const expected = CATALOG[slug]?.price;
    const priceOk =
      expected !== undefined &&
      payment.amount === Math.round(expected * 100) &&
      Math.abs(result.amount - expected) < 0.01;
    const currencyOk = result.currency === 'ETB' && payment.currency === 'ETB';

    if (!priceOk || !currencyOk) {
      console.error('Payment mismatch', { txRef, expected, paid: payment.amount / 100, chapa: result.amount, cur: result.currency });
      await prisma.payment.updateMany({
        where: { id: payment.id, status: 'PENDING' },
        data: { status: 'FAILED' },
      });
      return NextResponse.redirect(courseUrl);
    }

    // አንድ ጊዜ ብቻ "ያዝ" → ከዚያ enrolment (በአንድ transaction)
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.payment.updateMany({
        where: { id: payment.id, status: 'PENDING' },
        data: { status: 'COMPLETED' },
      });
      if (claimed.count === 1) {
        await tx.enrollment.upsert({
          where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
          update: {},
          create: { userId: payment.userId, courseId: payment.courseId },
        });
      }
    });

    return NextResponse.redirect(`${origin}/dashboard?paid=1`);
  } catch (error) {
    console.error('Payment verify error:', error);
    return NextResponse.redirect(courseUrl);
  }
}
