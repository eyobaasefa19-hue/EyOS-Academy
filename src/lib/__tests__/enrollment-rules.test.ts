import { describe, it, expect } from 'vitest';
import { decideEnrollment } from '../enrollment-rules';
import { CATALOG } from '../catalog';

const fake = {
  'free-one': { slug: 'free-one', title: 'F', subtitle: 's', description: 'd', category: 'c', price: 0 },
  'paid-one': { slug: 'paid-one', title: 'P', subtitle: 's', description: 'd', category: 'c', price: 500 },
} as unknown as typeof CATALOG;

describe('decideEnrollment', () => {
  it('ያልታወቀ slug → not_found (404)', () => {
    expect(decideEnrollment('no-such-course', fake).kind).toBe('not_found');
  });
  it('ዋጋ ያለው ኮርስ → payment_required (402)', () => {
    expect(decideEnrollment('paid-one', fake).kind).toBe('payment_required');
  });
  it('ነፃ ኮርስ → free እና ግቤቱን ይመልሳል', () => {
    const d = decideEnrollment('free-one', fake);
    expect(d.kind).toBe('free');
    if (d.kind === 'free') expect(d.entry.slug).toBe('free-one');
  });
  it('በእውነተኛ ካታሎግ ያሉ ኮርሶች በሙሉ ውሳኔ ይሰጣሉ', () => {
    for (const slug of Object.keys(CATALOG)) {
      const k = decideEnrollment(slug).kind;
      expect(['free', 'payment_required']).toContain(k);
    }
  });
});
