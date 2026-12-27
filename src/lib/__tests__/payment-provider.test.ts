import { describe, it, expect } from 'vitest';
import { activeProvider, type PaymentProvider } from '../payment-provider';

const fakeTelebirr: PaymentProvider = {
  name: 'telebirr',
  initialize: async () => ({ redirectUrl: 'https://example.test/pay' }),
  verify: async (reference) => ({ status: 'PENDING', reference }),
};

describe('activeProvider', () => {
  it('ክፍያ ተዘግቷል ከሆነ ምንም አቅራቢ አይመለስም', () => {
    expect(activeProvider(false, [fakeTelebirr])).toBeNull();
  });
  it('ክፍያ ከነቃ የመጀመሪያውን አቅራቢ ይመልሳል', () => {
    expect(activeProvider(true, [fakeTelebirr])?.name).toBe('telebirr');
  });
  it('ክፍያ ከነቃ ግን አቅራቢ ከሌለ null', () => {
    expect(activeProvider(true, [])).toBeNull();
  });
});
