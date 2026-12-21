import { recordActivity } from '../../../lib/streak';
import { sameOriginOrError } from '../../../lib/origin';
import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { requireUser, authErrorResponse } from '../../../lib/auth';
import { rateLimit } from '../../../lib/rate-limit';
import { getAiResponse, AiConfigError } from '../../../lib/gemini';
import { awardXp } from '../../../lib/xp';

export const runtime = 'nodejs';

const MAX_MESSAGE_LENGTH = 1000;
const MIN_LENGTH_FOR_XP = 10; // "a", "hi" በመላክ XP እንዳይታረስ

export async function POST(req: NextRequest) {
  const originErr = sameOriginOrError(req);
  if (originErr) return originErr;

  // 1. Authentication
  let profile;
  try {
    profile = await requireUser();
  } catch (e) {
    return authErrorResponse(e);
  }

  // 2. Rate limit: በደቂቃ 10 መልእክት
  const rl = await rateLimit(`chat:${profile.id}`, 10, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { error: 'ብዙ መልእክት በፍጥነት ልከዋል፤ እባክዎ ትንሽ ቆይተው ይሞክሩ።' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  // 3. Input validation
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON format in request body.' }, { status: 400 });
  }

  const raw = (body as { message?: unknown })?.message;
  const message = typeof raw === 'string' ? raw.trim() : '';
  if (!message) {
    return NextResponse.json({ error: 'No valid message provided.' }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `መልእክቱ ከ ${MAX_MESSAGE_LENGTH} ፊደላት መብለጥ የለበትም።` },
      { status: 400 }
    );
  }

  // 4. AI reply (የውስጥ ስህተት ዝርዝር ለ client አይመለስም)
  let reply: string;
  try {
    reply = await getAiResponse(message);
  } catch (e) {
    console.error('Gemini API Route Error:', e);
    if (e instanceof AiConfigError) {
      return NextResponse.json({ error: 'AI Tutor ለጊዜው አይገኝም።' }, { status: 503 });
    }
    return NextResponse.json(
      { error: 'ከ AI Tutor ጋር መገናኘት አልተቻለም፤ እባክዎ እንደገና ይሞክሩ።' },
      { status: 502 }
    );
  }

  await recordActivity(profile.id).catch(() => {});
  // 5. XP — በ server ብቻ፣ በdaily cap
  let xp = null;
  if (message.length >= MIN_LENGTH_FOR_XP) {
    try {
      xp = await awardXp(profile.id, 'AI_CHAT', randomUUID());
    } catch (e) {
      console.error('Chat XP award failed:', e);
    }
  }

  return NextResponse.json({ reply, xp });
}
