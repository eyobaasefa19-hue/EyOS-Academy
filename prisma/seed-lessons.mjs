// P2-02: የ Eyob Lingua ትምህርቶችን ወደ Lesson ሠንጠረዥ ያስገባል።
// ✋ Idempotent: (courseId, order) ተመሳሳይ ከሆነ ያዘምናል፣ ድርብ አይፈጥርም።
// ✋ ዳታቤዙን የሚነካው ይህ ስክሪፕት ብቻ ነው።
import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';

// ግልጽ ቅድመ-ሁኔታ ፍተሻ (ስህተቱ ምክንያቱ እንዲታይ)
if (!process.env.DATABASE_URL) {
  console.error('❌ DIRECT_URL (GitHub Secret) አልተዋቀረም ወይም ባዶ ነው።');
  console.error('   GitHub → Settings → Secrets and variables → Actions → New repository secret → name: DIRECT_URL');
  process.exit(1);
}

const prisma = new PrismaClient();
const COURSE_SLUG = 'eyoslingua-lessons';

try {
  const data = JSON.parse(readFileSync(new URL('../src/data/eyoslingua.json', import.meta.url), 'utf8'));
  const lessons = data.lessons;
  console.log(`ℹ️ ${lessons.length} ትምህርቶች ከ JSON ተነበዋል`);

  const course = await prisma.course.findUnique({ where: { slug: COURSE_SLUG } });
  if (!course) {
    console.error(`❌ ኮርስ "${COURSE_SLUG}" በዳታቤዝ አልተገኘም። ተማሪ መመዝገብ/ኮርሱ መፈጠር አለበት።`);
    process.exit(1);
  }
  console.log(`ℹ️ ኮርስ ተገኝቷል: ${course.title}`);

  let created = 0;
  let updated = 0;
  for (let i = 0; i < lessons.length; i++) {
    const l = lessons[i];
    const order = i + 1;
    const content = JSON.stringify({ description: l.desc || '', grammar: l.grammar || [], vocab: l.vocab || [] });
    const fields = {
      title: l.title,
      chapterTitle: l.level || null,
      duration: null,
      content,
      videoUrl: null,
      order,
      isFreePreview: true,
      courseId: course.id,
    };
    const existing = await prisma.lesson.findFirst({ where: { courseId: course.id, order } });
    if (existing) {
      await prisma.lesson.update({ where: { id: existing.id }, data: fields });
      updated += 1;
    } else {
      await prisma.lesson.create({ data: fields });
      created += 1;
    }
  }
  console.log(`✅ done: total=${lessons.length} created=${created} updated=${updated}`);
} catch (err) {
  console.error('❌ ስህተት፦', err?.message || err);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
