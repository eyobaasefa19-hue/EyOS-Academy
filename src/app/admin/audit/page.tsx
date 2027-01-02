import Link from "next/link";
import { ArrowLeft, ArrowRight, ScrollText, UserRound } from "lucide-react";
import { prisma } from "../../../lib/prisma";
import { requireAdminPage } from "../../../lib/auth";
import { Card } from "../../../components/ui/Card";
import { Badge, type Tone } from "../../../components/ui/Badge";
import { PageHeader } from "../../../components/ui/PageHeader";
import { EmptyState } from "../../../components/ui/EmptyState";

export const dynamic = "force-dynamic";

// የድርጊት ስሞች በአማርኛ (ያልታወቀ ድርጊት ቃል በቃል ይታያል)
const ACTION_LABEL: Record<string, string> = {
  SET_ROLE: "የሚና ለውጥ",
};

const ROLE_TONE: Record<string, Tone> = {
  ADMIN: "danger",
  STUDENT: "neutral",
};

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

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
    <main className="relative mx-auto max-w-3xl space-y-8 overflow-hidden px-4 pb-24 pt-24 text-slate-200 sm:px-6">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[26rem] w-[26rem] rounded-full bg-fuchsia-600/10 blur-[120px]" />

      <PageHeader
        eyebrow="Admin"
        title="የአድሚን ኦዲት መዝገብ"
        description="የመጨረሻዎቹ 50 የሚና ለውጦች — ማን፣ ለማን፣ ከምን ወደ ምን፣ መቼ።"
        actions={
          <Link
            href="/admin/users"
            className={`inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-bold text-slate-200 transition hover:bg-white/[0.08] ${FOCUS}`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> ተጠቃሚዎች
          </Link>
        }
      />

      {logs.length === 0 ? (
        <EmptyState
          icon={<ScrollText className="h-6 w-6" />}
          title="ገና ምንም የሚና ለውጥ አልተመዘገበም"
          description="ማንኛውም የአድሚን ለውጥ እዚህ ይመዘገባል።"
        />
      ) : (
        <Card padding="none" className="overflow-hidden rounded-3xl bg-white/[0.03]">
          <ul className="divide-y divide-white/5" aria-label="የኦዲት መዝገቦች">
            {logs.map((l) => {
              const actor = emailOf.get(l.actorId) ?? "ያልታወቀ";
              const target = emailOf.get(l.targetId) ?? "ያልታወቀ";
              return (
                <li key={l.id} className="space-y-3 p-5">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-400">
                    <time dateTime={l.createdAt.toISOString()} className="tabular-nums">
                      {l.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Addis_Ababa" })}
                    </time>
                    <Badge tone="accent" className="font-mono text-[10px]">
                      {ACTION_LABEL[l.action] ?? l.action}
                    </Badge>
                  </div>

                  <p className="flex flex-wrap items-center gap-2 text-sm text-white">
                    <UserRound className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="font-bold">{actor}</span>
                    <span className="text-slate-400">ሚናውን ቀይሯል</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    <span className="font-bold">{target}</span>
                  </p>

                  <div className="flex items-center gap-2 text-[11px]" aria-label="ከ → ወደ">
                    <Badge tone={ROLE_TONE[l.before ?? ""] ?? "neutral"}>{l.before ?? "—"}</Badge>
                    <span className="text-slate-500" aria-hidden="true">→</span>
                    <Badge tone={ROLE_TONE[l.after ?? ""] ?? "neutral"}>{l.after ?? "—"}</Badge>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </main>
  );
}
