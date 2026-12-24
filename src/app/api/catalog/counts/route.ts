import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';

export const runtime = 'nodejs';

/**
 * የኮርሶች የትምህርት ብዛት (ለሕዝብ)። ቁጥር ብቻ ይመልሳል — ምንም የተጠቃሚ ዳታ የለም።
 * ለካታሎግ ገጽ ብቻ ነው የሚያገለግለው።
 */
export async function GET() {
  try {
    const courses = await prisma.course.findMany({
      where: { slug: { not: null } },
      select: { slug: true, _count: { select: { lessons: true } } },
    });
    const counts: Record<string, number> = {};
    for (const c of courses) {
      if (c.slug) counts[c.slug] = c._count.lessons;
    }
    return NextResponse.json(counts, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    });
  } catch (err) {
    console.error('catalog counts error:', err);
    return NextResponse.json({}, { status: 200 });
  }
}
