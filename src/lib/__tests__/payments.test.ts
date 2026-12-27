import { describe, it, expect } from 'vitest';
import { PAYMENTS_ENABLED } from '../payments';

// የክፍያ መቀያየሪያ — ቅርጸቱ ትክክል መሆኑን ብቻ ይፈትሻል።
// ዋጋው (true/false) ሆን ተብሎ አይፈተሽም፤ ክፍያ ሲነቃ ቴስቱ እንዳይሰበር።
describe('PAYMENTS_ENABLED', () => {
  it('ቡሊያን ነው (true ወይም false)', () => {
    expect(typeof PAYMENTS_ENABLED).toBe('boolean');
  });
});
