import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { prisma } from '../../../../../lib/prisma';
import { requireAdmin, authErrorResponse } from '../../../../../lib/auth';
import { sameOriginOrError } from '../../../../../lib/origin';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const originErr = sameOriginOrError(req);
  if (originErr) return originErr;

  let me;
  try {
    me = await requireAdmin();
  } catch (e) {
    return authErrorResponse(e);
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: 'ልክ ያልሆነ ጥያቄ' }, { status: 400 });
  }
  const b = (raw ?? {}) as { id?: unknown; role?: unknown };
  const id = typeof b.id === 'string' ? b.id : '';
  const role = b.role;
  if (!id || (role !== 'STUDENT' && role !== 'ADMIN')) {
    return NextResponse.json({ error: 'ልክ ያልሆነ ጥያቄ' }, { status: 400 });
  }
  if (id === me.id && role !== 'ADMIN') {
    return NextResponse.json({ error: 'ራስዎን ከAdmin ማውረድ አይቻልም' }, { status: 400 });
  }

  const before = await prisma.userProfile.findUnique({ where: { id }, select: { role: true } });
  if (!before) {
    return NextResponse.json({ error: 'ተጠቃሚው አልተገኘም' }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.userProfile.update({ where: { id }, data: { role } }),
    prisma.adminAuditLog.create({
      data: {
        id: randomUUID(),
        actorId: me.id,
        action: 'SET_ROLE',
        targetId: id,
        before: before.role,
        after: role,
      },
    }),
  ]);

  return NextResponse.json({ ok: true, id, role });
}
