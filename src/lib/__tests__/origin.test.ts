import { describe, it, expect } from 'vitest';
import { sameOriginOrError } from '../origin';

// የCSRF ጥበቃ (P1-09)፦ ለውጥ የሚያደርጉ ጥያቄዎች ከራሳችን ድረ-ገጽ ብቻ ይሁኑ።
// ይህ ንጹህ ፈተና ነው — ዳታቤዝ ወይም አውታረ-መረብ አያስፈልግም።

function req(headers: Record<string, string>): Request {
  return new Request('https://ey-os-academy.vercel.app/api/x', {
    method: 'POST',
    headers,
  });
}

describe('sameOriginOrError', () => {
  it('ከራሳችን host የመጣ Origin ይፈቀዳል (null ይመልሳል)', () => {
    const r = req({ host: 'ey-os-academy.vercel.app', origin: 'https://ey-os-academy.vercel.app' });
    expect(sameOriginOrError(r)).toBeNull();
  });

  it('Origin ከሌለ (አገልጋይ-ለአገልጋይ) ይፈቀዳል', () => {
    const r = req({ host: 'ey-os-academy.vercel.app' });
    expect(sameOriginOrError(r)).toBeNull();
  });

  it('የሌላ ድረ-ገጽ Origin ይታገዳል (403)', async () => {
    const r = req({ host: 'ey-os-academy.vercel.app', origin: 'https://evil.example.com' });
    const res = sameOriginOrError(r);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(403);
    const body = await res!.json();
    expect(body.code).toBe('FORBIDDEN_ORIGIN');
  });

  it('ልክ ያልሆነ Origin ይታገዳል (403)', () => {
    const r = req({ host: 'ey-os-academy.vercel.app', origin: 'not a url' });
    const res = sameOriginOrError(r);
    expect(res).not.toBeNull();
    expect(res!.status).toBe(403);
  });

  it('ተመሳሳይ ስም ግን የተለየ ወደብ/ንዑስ-ጎራ ይታገዳል', () => {
    const r = req({ host: 'ey-os-academy.vercel.app', origin: 'https://ey-os-academy.vercel.app.evil.com' });
    expect(sameOriginOrError(r)).not.toBeNull();
  });
});
