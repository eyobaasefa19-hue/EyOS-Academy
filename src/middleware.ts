import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

/**
 * የመጀመሪያ መከላከያ: ያልገባ ተጠቃሚን ያባርራል።
 * ⚠️ Role (Admin) ማረጋገጥ እዚህ አይደረግም (Edge ላይ Prisma አይሰራም)፤
 *    በ requireAdminPage() / requireAdmin() ውስጥ በ server ይደረጋል።
 */
export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // API → JSON 401 (redirect ሳይሆን)
    if (request.nextUrl.pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'እባክዎ መጀመሪያ ይግቡ (Unauthorized)', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    // ገጾች
    '/dashboard/:path*',
    '/admin/:path*',
    '/profile/:path*',
    '/courses/:id/learn/:path*',
    '/lessons/ai-chat/:path*',
    // API
    '/api/chat/:path*',
    '/api/lessons/:path*',
    '/api/user/:path*',
  ],
};
