import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { Prisma, type UserProfile } from '@prisma/client';
import { prisma } from './prisma';

export class AuthError extends Error {
  status: 401 | 403;
  constructor(status: 401 | 403, message: string) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

async function createSupabaseServerClient() {
  // Next 15: cookies() async ነው
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component ውስጥ ሲጠራ cookie መጻፍ አይቻልም — middleware ያድሰዋል።
          }
        },
      },
    }
  );
}

export type SessionUser = { authId: string; email: string };

/** ከ Supabase session (cookie) ላይ የገባውን ተጠቃሚ ያረጋግጣል። JWT በ Supabase server ይረጋገጣል (getUser)። */
export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) return null;
  // ያልተረጋገጠ email በመጠቀም ሌላ ሰው ፕሮፋይል እንዳይወስድ
  if (!user.email_confirmed_at) return null;

  return { authId: user.id, email: user.email.toLowerCase() };
}

/**
 * የአሁኑን ተጠቃሚ UserProfile ያመጣል:
 *  1) በ authId  2) በ email (የድሮ ረድፎች — authId ያስሩላቸዋል)  3) ከሌለ ይፈጥራል።
 */
export async function getCurrentProfile(): Promise<UserProfile | null> {
  const session = await getSessionUser();
  if (!session) return null;

  const byAuthId = await prisma.userProfile.findUnique({
    where: { authId: session.authId },
  });
  if (byAuthId) return byAuthId;

  const byEmail = await prisma.userProfile.findFirst({
    where: { email: { equals: session.email, mode: 'insensitive' } },
  });
  if (byEmail) {
    // ይህ email ከሌላ auth መለያ ጋር ታስሯል → አትስጥ
    if (byEmail.authId && byEmail.authId !== session.authId) return null;
    return prisma.userProfile.update({
      where: { id: byEmail.id },
      data: { authId: session.authId },
    });
  }

  const defaultName = session.email.split('@')[0];
  try {
    return await prisma.userProfile.create({
      data: {
        authId: session.authId,
        email: session.email,
        username: defaultName,
        fullName: defaultName,
        xpPoints: 100,
        coins: 100,
        streak: 1,
        currentLevel: 1,
      },
    });
  } catch (e) {
    // ሁለት ጥያቄዎች በአንድ ጊዜ ከመጡ (race) ሁለተኛው እዚህ ይደርሳል
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
      return prisma.userProfile.findUnique({ where: { authId: session.authId } });
    }
    throw e;
  }
}

/** API routes: ያልገባ ከሆነ AuthError(401) ይወረውራል። */
export async function requireUser(): Promise<UserProfile> {
  const profile = await getCurrentProfile();
  if (!profile) throw new AuthError(401, 'እባክዎ መጀመሪያ ይግቡ (Unauthorized)');
  return profile;
}

/** API routes: Admin ካልሆነ AuthError(403) ይወረውራል። */
export async function requireAdmin(): Promise<UserProfile> {
  const profile = await requireUser();
  if (profile.role !== 'ADMIN') throw new AuthError(403, 'ይህን ለማድረግ ፈቃድ የለዎትም (Forbidden)');
  return profile;
}

/** Server Components / Server Actions: ያልገባ → /login, Admin ያልሆነ → /dashboard */
export async function requireAdminPage(): Promise<UserProfile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect('/login');
  if (profile.role !== 'ADMIN') redirect('/dashboard');
  return profile;
}

/** try/catch ውስጥ: AuthError ከሆነ JSON response ይመልሳል፤ ሌላ ከሆነ እንደገና ይወረውራል። */
export function authErrorResponse(e: unknown): NextResponse {
  if (e instanceof AuthError) {
    return NextResponse.json(
      { error: e.message, code: e.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN' },
      { status: e.status }
    );
  }
  throw e;
}
