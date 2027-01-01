import { prisma } from "./prisma";

/**
 * P0-03: የኮርስ ዋጋ ምንጭ ዳታቤዙ ነው (ካታሎጉ አይደለም)።
 * ክፍያ መጀመርም ሆነ ማረጋገጥ ዋጋውን ከዚህ ብቻ ያነባሉ።
 */
export type PricedCourse = { id: string; slug: string; title: string; price: number };

/** ኮርሱን በslug ያገኛል። ካልተገኘ ወይም ካልታተመ null። */
export async function getPricedCourseBySlug(slug: string): Promise<PricedCourse | null> {
  if (!slug) return null;
  const c = await prisma.course.findUnique({
    where: { slug },
    select: { id: true, slug: true, title: true, price: true, isPublished: true },
  });
  if (!c || !c.isPublished || !c.slug) return null;
  return { id: c.id, slug: c.slug, title: c.title, price: c.price };
}

/**
 * የተከፈለው መጠን ከዋጋው ጋር ይስማማ? (ቁጥር ለቁጥር፤ ሳንቲም ለሳንቲም)
 * - payment.amount (ሳንቲም) = expected × 100
 * - Chapa የመለሰው መጠን (ETB) = expected
 */
export function priceMatches(expectedEtb: number, paidCents: number, chapaEtb: number): boolean {
  return Math.round(expectedEtb * 100) === paidCents && Math.abs(chapaEtb - expectedEtb) < 0.01;
}
