import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { verifyTransaction } from '../../../../lib/chapa';

export const runtime = 'nodejs';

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

  // አስቀድሞ ከተረጋገጠ ዳግም አትጨምር
  if (payment.status === 'COMPLETED') {
    return NextResponse.redirect(`${origin}/dashboard?paid=1`);
  }

  try {
    const result = await verifyTransaction(txRef);
    // መጠኑ እና ገንዘቡ ከዚህ ኮርስ ዋጋ ጋር መዛመዱን አረጋግጥ
    const amountOk = result.paid && result.amount >= payment.amount && result.currency === 'ETB';

    if (!amountOk) {
      await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
      return NextResponse.redirect(`${origin}/courses/${slug}?paid=0`);
    }

    await prisma.$transaction([
      prisma.payment.update({ where: { id: payment.id }, data: { status: 'COMPLETED' } }),
      prisma.enrollment.upsert({
        where: { userId_courseId: { userId: payment.userId, courseId: payment.courseId } },
        update: {},
        create: { userId: payment.userId, courseId: payment.courseId },
      }),
    ]);

    return NextResponse.redirect(`${origin}/dashboard?paid=1`);
  } catch (error) {
    console.error('Payment verify error:', error);
    return NextResponse.redirect(`${origin}/courses/${slug}?paid=0`);
  }
}
