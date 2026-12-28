import { prisma } from "../../../lib/prisma";
import { requireAdminPage } from "../../../lib/auth";

export const dynamic = "force-dynamic";

const ROLE_STYLE: Record<string, string> = {
  ADMIN: "bg-rose-500/15 text-rose-300",
  STUDENT: "bg-slate-500/15 text-slate-300",
};

export default async function AdminAuditPage() {
  await requireAdminPage();

  const logs = await prisma.adminAuditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // የኢሜይል ካርታ — ለተዋናይና ለዒላማ ተጠቃሚዎች
  const ids = Array.from(new Set(logs.flatMap((l) => [l.actorId, l.targetId])));
  const users = ids.length
    ? await prisma.userProfile.findMany({
        where: { id: { in: ids } },
        select: { id: true, email: true },
      })
    : [];
  const emailOf = new Map(users.map((u) => [u.id, u.email]));

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 pb-24 pt-24 text-slate-200">
      <header className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-300">Admin</p>
        <h1 className="text-2xl font-black text-white">የአድሚን ኦዲት መዝገብ</h1>
        <p className="text-sm text-slate-400">የመጨረሻዎቹ 50 የሚና ለውጦች — ማን፣ ለማን፣ ከምን ወደ ምን፣ መቼ።</p>
      </header>

      {logs.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-slate-400">
          ገና ምንም የሚና ለውጥ አልተመዘገበም
        </p>
      )}

      <ul className="divide-y divide-white/5 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
        {logs.map((l) => (
          <li key={l.id} className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
              <span>{l.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}</span>
              <span className="font-mono text-[10px] text-slate-500">{l.action}</span>
            </div>
            <p className="text-sm text-white">
              <span className="font-bold">{emailOf.get(l.actorId) ?? "ያልታወቀ"}</span>
              {" ሚናውን ቀይሯል — "}
              <span className="font-bold">{emailOf.get(l.targetId) ?? "ያልታወቀ"}</span>
            </p>
            <div className="flex items-center gap-2 text-[11px]">
              <span className={`rounded-full px-2 py-1 font-bold ${ROLE_STYLE[l.before ?? ""] ?? ""}`}>{l.before ?? "—"}</span>
              <span className="text-slate-500">→</span>
              <span className={`rounded-full px-2 py-1 font-bold ${ROLE_STYLE[l.after ?? ""] ?? ""}`}>{l.after ?? "—"}</span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
