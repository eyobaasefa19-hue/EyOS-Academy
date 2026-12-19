// P2-02: የ Eyob Lingua ትምህርቶችን ወደ Lesson ሠንጠረዥ ያስገባል።
// ✋ Idempotent: (courseId, order) ተመሳሳይ ከሆነ ያዘምናል፣ አዲስ ድርብ አይፈጥርም።
// ✋ ዳታቤዙን የሚያዘምነው ይህ ስክሪፕት ብቻ ነው፤ migrate deploy አይደለም።
import { PrismaClient } from '@prisma/client';
import { readFileSync } from 'node:fs';

const prisma = new PrismaClient();
const COURSE_SLUG = 'eyoslingua-lessons';

const data = JSON.parse(readFileSync(new URL('../src/data/eyoslingua.json', import.meta.url), 'utf8'));
const lessons = data.lessons;

const course = await prisma.course.findUnique({ where: { slug: COURSE_SLUG } });
if (!course) {
  console.error(`Course "${COURSE_SLUG}" not found. ተማሪ መጀመሪያ መመዝገብ/ኮርሱ መፈጠር አለበት።`);
  process.exit(1);
}

let created = 0;
let updated = 0;

for (let i = 0; i < lessons.length; i++) {
  const l = lessons[i];
  const order = i + 1;
  const content = JSON.stringify({
    description: l.desc || '',
    grammar: l.grammar || [],
    vocab: l.vocab || [],
  });
  const existing = await prisma.lesson.findFirst({ where: { courseId: course.id, order } });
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
  if (existing) {
    await prisma.lesson.update({ where: { id: existing.id }, data: fields });
    updated += 1;
  } else {
    await prisma.lesson.create({ data: fields });
    created += 1;
  }
}

console.log(`done: total=${lessons.length} created=${created} updated=${updated}`);
await prisma.$disconnect();
