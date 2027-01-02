import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export const runtime = "nodejs";
// ሕዝባዊ ዝርዝር — ለ60 ሰከንድ ይቆያል (ለተጠቃሚ የተለየ መረጃ የለም)
export const revalidate = 60;

/**
 * የታተሙ ኮርሶች ዝርዝር (P0-03)። ሚስጥር ወይም የተጠቃሚ መረጃ አይካተትም።
 * ዋጋውና ርዕሱ ከDB ነው — ክፍያው ከሚጠቀምበት ምንጭ ጋር አንድ ዓይነት።
 */
export async function GET() {
  try {
    const rows = await prisma.course.findMany({
      where: { isPublished: true, slug: { not: null } },
      orderBy: { createdAt: "asc" },
      select: {
        slug: true,
        title: true,
        subtitle: true,
        category: true,
        price: true,
        discountPrice: true,
        thumbnail: true,
      },
    });
    return NextResponse.json({ courses: rows });
  } catch (err) {
    console.error("catalog courses error:", err);
    return NextResponse.json({ error: "ዝርዝሩን ማምጣት አልተቻለም" }, { status: 500 });
  }
}
