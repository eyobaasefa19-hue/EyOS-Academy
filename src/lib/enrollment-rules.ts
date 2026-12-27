import { CATALOG, type CatalogCourse } from './catalog';

/**
 * የምዝገባ ውሳኔ (ንጹህ ሎጂክ — ዳታቤዝ የለም)።
 * - not_found: ኮርሱ በካታሎግ የለም → 404
 * - payment_required: ዋጋ አለው → 402 (ክፍያ ገና ስላልተጀመረ)
 * - free: ነፃ ነው → ወደ ምዝገባ ይቀጥላል
 */
export type EnrollDecision =
  | { kind: 'not_found' }
  | { kind: 'payment_required' }
  | { kind: 'free'; entry: CatalogCourse };

export function decideEnrollment(
  slug: string,
  catalog: Record<string, CatalogCourse> = CATALOG,
): EnrollDecision {
  const entry = catalog[slug];
  if (!entry) return { kind: 'not_found' };
  if (entry.price > 0) return { kind: 'payment_required' };
  return { kind: 'free', entry };
}
