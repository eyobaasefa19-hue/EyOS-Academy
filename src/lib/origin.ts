import { NextResponse } from 'next/server';

/**
 * P1-09: ለውጥ የሚያደርጉ ጥያቄዎች (POST/PUT) ከራሳችን ድረ-ገጽ ብቻ ይሁኑ።
 * Origin ካለ ከ host ጋር መዛመድ አለበት። Origin ካልተላከ (አገልጋይ-ለአገልጋይ) ይፈቀዳል።
 * ክፍያ verify (GET) ይህንን አይጠቀምም።
 */
export function sameOriginOrError(req: Request): NextResponse | null {
  const origin = req.headers.get('origin');
  if (!origin) return null;
  const host = req.headers.get('host');
  try {
    if (new URL(origin).host === host) return null;
  } catch {
    // ያልተገባ Origin → ከታች 403
  }
  return NextResponse.json(
    { error: 'ጥያቄው ከተፈቀደ ምንጭ አይደለም', code: 'FORBIDDEN_ORIGIN' },
    { status: 403 }
  );
}
