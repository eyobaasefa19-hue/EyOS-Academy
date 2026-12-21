import { recordActivity } from '../../../../lib/streak';
import { sameOriginOrError } from '../../../../lib/origin';
import { NextRequest, NextResponse } from 'next/server';
import { requireUser, authErrorResponse } from '../../../../lib/auth';
import { rateLimit } from '../../../../lib/rate-limit';
import { awardXp } from '../../../../lib/xp';

export const runtime = 'nodejs';

const ACTIVITIES = ['VOCABULARY', 'PRACTICAL_HUB', 'PRONUNCIATION'] as const;
type Activity = (typeof ACTIVITIES)[number];

export async function POST(req: NextRequest) {
  const originErr = sameOriginOrError(req);
  if (originErr) return originErr;

  let profile;
  try {
    profile = await requireUser();
  } catch (e) {
    return authErrorResponse(e);
  }

  const rl = await rateLimit(`practice:${profile.id}`, 20, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'ብዙ ጥያቄ ልከዋል፤ እባክዎ ቆይተው ይሞክሩ።' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  let body: { activity?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const activity = body.activity as Activity;
  if (!ACTIVITIES.includes(activity)) {
    return NextResponse.json({ error: 'Unknown activity' }, { status: 400 });
  }

  // refId = እንቅስቃሴ + UTC ቀን → በቀን አንዴ ብቻ ሽልማት
  const day = new Date().toISOString().slice(0, 10);
  try {
  await recordActivity(profile.id).catch(() => {});
    const result = await awardXp(profile.id, 'PRACTICE', `${activity}:${day}`);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error('Practice award error:', error);
    return NextResponse.json({ error: 'ሽልማቱን መመዝገብ አልተቻለም' }, { status: 500 });
  }
}
