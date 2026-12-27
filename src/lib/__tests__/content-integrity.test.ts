import { describe, it, expect } from 'vitest';
import { LESSON_PACKS } from '../lesson-packs';
import { CATALOG } from '../catalog';

// ይዘቱ ዳታቤዝ ላይ ከመግባቱ በፊት የሚያልፍ ቅድመ-ፍተሻ።
// ቀደም ሲል የተሳሳተ ቅርጸት (exercise እንደ ጽሑፍ) build አፍርሶ ነበር — ይህ ፈተና ያንን ይይዛል።

describe('lesson packs (ይዘት ታማኝነት)', () => {
  const packs = Object.entries(LESSON_PACKS);

  it('ቢያንስ አንድ ፓኬጅ አለ', () => {
    expect(packs.length).toBeGreaterThan(0);
  });

  for (const [slug, lessons] of packs) {
    describe(slug, () => {
      it('ቢያንስ አንድ ትምህርት አለው', () => {
        expect(lessons.length).toBeGreaterThan(0);
      });

      it('ለእያንዳንዱ ትምህርት ርዕስ አለው (ባዶ አይደለም)', () => {
        lessons.forEach((l, i) => {
          expect(typeof l.title, `ትምህርት ${i + 1}`).toBe('string');
          expect(l.title.trim().length, `ትምህርት ${i + 1}`).toBeGreaterThan(0);
        });
      });

      it('exercise ነገር ወይም ባዶ ነው (ጽሑፍ አይደለም)', () => {
        lessons.forEach((l, i) => {
          const ex: unknown = l.exercise;
          if (ex === undefined || ex === null) return;
          expect(typeof ex, `ትምህርት ${i + 1}`).toBe('object');
          expect(typeof (ex as { instruction?: unknown }).instruction, `ትምህርት ${i + 1}`).toBe('string');
        });
      });

      it('የፈተና መልስ ቁጥር በምርጫዎች ክልል ውስጥ ነው', () => {
        lessons.forEach((l, i) => {
          (l.quiz ?? []).forEach((q, j) => {
            expect(q.options.length, `ትምህርት ${i + 1} ጥ${j + 1}`).toBeGreaterThanOrEqual(2);
            expect(Number.isInteger(q.answer), `ትምህርት ${i + 1} ጥ${j + 1}`).toBe(true);
            expect(q.answer >= 0 && q.answer < q.options.length, `ትምህርት ${i + 1} ጥ${j + 1}`).toBe(true);
          });
        });
      });
    });
  }
});

describe('catalogue (ካታሎግ) ወጥነት', () => {
  const entries = Object.entries(CATALOG);

  it('እያንዳንዱ ኮርስ ልዩ slug አለው፣ ቁልፉ ከslug ጋር ይዛመዳል', () => {
    for (const [key, course] of entries) {
      expect(course.slug).toBe(key);
    }
    const slugs = entries.map(([, c]) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('ዋጋ ቁጥር እና ዜሮ ወይም ከዚያ በላይ ነው', () => {
    for (const [, c] of entries) {
      expect(typeof c.price).toBe('number');
      expect(c.price).toBeGreaterThanOrEqual(0);
    }
  });

  it('ርዕስ፣ ምድብ እና መግለጫ አለ', () => {
    for (const [, c] of entries) {
      expect(c.title.trim().length).toBeGreaterThan(0);
      expect(c.category.trim().length).toBeGreaterThan(0);
      expect(c.subtitle.trim().length).toBeGreaterThan(0);
    }
  });

  it('የትምህርት ፓኬጅ ያላቸው ኮርሶች በካታሎግ ውስጥ ናቸው', () => {
    for (const slug of Object.keys(LESSON_PACKS)) {
      expect(CATALOG[slug], slug).toBeDefined();
    }
  });
});
