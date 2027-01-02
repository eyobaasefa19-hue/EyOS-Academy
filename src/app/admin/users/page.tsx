import { revalidatePath } from "next/cache";
import { prisma } from "../../../lib/prisma";
import { requireAdminPage } from "../../../lib/auth";
import RoleButton from "./RoleButton";
import { LESSON_PACKS, type LessonItem } from "../../../lib/lesson-packs";
import { Card } from "../../../components/ui/Card";
import { Badge } from "../../../components/ui/Badge";
import { PageHeader } from "../../../components/ui/PageHeader";
import { Shield, Users as UsersIcon, BookOpen, ScrollText } from "lucide-react";
import Link from "next/link";

/** P2-02: የ Eyob Lingua ትምህርቶችን ወደ Lesson ሠንጠረዥ አስገባ (idempotent)። Admin ብቻ። */
async function seedLessons() {
  "use server";
  await requireAdminPage();
  // ሁሉም ፓኬጆች (ኮርስ slug → ትምህርቶች)። ኮርሱ DB ውስጥ ከሌለ ይዘለላል።
  for (const [slug, lessons] of Object.entries(LESSON_PACKS)) {
    const course = await prisma.course.findUnique({ where: { slug } });
    if (!course) continue;
    for (let i = 0; i < lessons.length; i++) {
      const l: LessonItem = lessons[i];
      const order = i + 1;
      const fields = {
        title: l.title,
        chapterTitle: l.level || null,
        duration: null,
        content: JSON.stringify({
          description: l.desc || "",
          objectives: l.objectives || [],
          grammar: l.grammar || [],
          vocab: l.vocab || [],
          examples: l.examples || [],
          exercise: l.exercise || null,
          commonMistakes: l.commonMistakes || [],
          quiz: l.quiz || [],
        }),
        videoUrl: null,
        order,
        isFreePreview: true,
        courseId: course.id,
      };
      const existing = await prisma.lesson.findFirst({ where: { courseId: course.id, order } });
      if (existing) {
        await prisma.lesson.update({ where: { id: existing.id }, data: fields });
      } else {
        await prisma.lesson.create({ data: fields });
      }
    }
  }
  revalidatePath("/admin/users");
}


export default async function AdminUsersPage() {
  const me = await requireAdminPage();
  const users = await prisma.userProfile.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    select: { id: true, email: true, fullName: true, role: true, createdAt: true },
  });

  const admins = users.filter((u) => u.role === "ADMIN").length;

  return (
    <main className="relative mx-auto max-w-4xl space-y-8 overflow-hidden px-4 pb-24 pt-24 text-slate-200 sm:px-6">
      <div className="pointer-events-none absolute -top-40 -left-40 h-[26rem] w-[26rem] rounded-full bg-indigo-600/15 blur-[120px]" />

      <PageHeader
        eyebrow="Admin"
        title="ተጠቃሚዎችና ሚናዎች"
        description="ለመጨረሻዎቹ 100 ተጠቃሚዎች። ራስዎን ከAdmin ማውረድ አይቻልም።"
        actions={
          <Link
            href="/admin/audit"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-xs font-bold text-slate-200 transition hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            <ScrollText className="h-4 w-4" aria-hidden="true" /> የኦዲት መዝገብ
          </Link>
        }
      />

      {/* ─── ስታቲስቲክስ ─── */}
      <section aria-label="ማጠቃለያ" className="grid grid-cols-2 gap-3 sm:gap-4">
        <Card padding="sm" className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft" aria-hidden="true">
            <UsersIcon className="h-5 w-5 text-indigo-300" />
          </span>
          <div>
            <p className="text-[11px] text-slate-400">ተጠቃሚዎች</p>
            <p className="text-lg font-black tabular-nums text-white">{users.length}</p>
          </div>
        </Card>
        <Card padding="sm" className="flex items-center gap-3 p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger-soft" aria-hidden="true">
            <Shield className="h-5 w-5 text-rose-300" />
          </span>
          <div>
            <p className="text-[11px] text-slate-400">አድሚኖች</p>
            <p className="text-lg font-black tabular-nums text-white">{admins}</p>
          </div>
        </Card>
      </section>

      {/* ─── የትምህርት ዳታ መጫኛ ─── */}
      <Card padding="md" className="flex flex-col gap-4 rounded-2xl bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success-soft" aria-hidden="true">
            <BookOpen className="h-4 w-4 text-emerald-300" />
          </span>
          <p className="text-xs leading-relaxed text-slate-400">
            የ«Everyday English» ትምህርቶችን ወደ ዳታቤዙ ያስገባል። ድጋሚ ቢጫኑ ምንም ነገር አይባዛም።
          </p>
        </div>
        <form action={seedLessons}>
          <button
            type="submit"
            className="rounded-xl bg-success px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            📚 83 ትምህርቶችን ወደ DB አስገባ
          </button>
        </form>
      </Card>

      {/* ─── ዝርዝር ─── */}
      <Card padding="none" className="overflow-hidden rounded-2xl bg-white/[0.03]">
        <ul className="divide-y divide-white/5" aria-label="ተጠቃሚዎች">
          {users.map((u) => (
            <li key={u.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">{u.fullName || u.email}</p>
                <p className="truncate text-xs text-slate-400">{u.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={u.role === "ADMIN" ? "danger" : "neutral"}>{u.role}</Badge>
                {u.id === me.id ? (
                  <span className="text-xs text-slate-400">(እርስዎ)</span>
                ) : (
                  <RoleButton
                    id={u.id}
                    nextRole={u.role === "ADMIN" ? "STUDENT" : "ADMIN"}
                    label={u.role === "ADMIN" ? "ወደ ተማሪ ቀይር" : "Admin አድርግ"}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
        {users.length === 0 && (
          <p className="p-8 text-center text-sm text-slate-400">ገና ምንም ተጠቃሚ የለም</p>
        )}
      </Card>
    </main>
  );
}
